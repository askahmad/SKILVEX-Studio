import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DEFAULT_REPO_ROOT = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const flags = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--dry-run" || arg === "--help" || arg === "-h") {
      flags[arg.replace(/^-+/, "")] = true;
    } else if (arg.startsWith("--")) {
      flags[arg.slice(2)] = argv[i + 1];
      i++;
    }
  }
  return flags;
}

async function callLlm({ provider, model, systemPrompt, userPrompt, jsonMode = true }) {
  if (provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const generationConfig = { temperature: 0.1 };
    if (jsonMode) generationConfig.responseMimeType = "application/json";

    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig,
      }),
    });
    if (!res.ok) {
      throw new Error(`Gemini API ${res.status}: ${await res.text()}`);
    }
    const data = await res.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || "";
  }

  if (provider === "openai") {
    const apiKey = process.env.OPENAI_API_KEY;
    const body = {
      model,
      temperature: 0.1,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    };
    if (jsonMode) body.response_format = { type: "json_object" };

    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify(body),
    });
    if (!res.ok) {
      throw new Error(`OpenAI API ${res.status}: ${await res.text()}`);
    }
    const data = await res.json();
    return data.choices?.[0]?.message?.content || "";
  }

  throw new Error(`Unsupported provider "${provider}".`);
}

export function loadEvalScenarios(repoRoot = DEFAULT_REPO_ROOT, skillFilter = null) {
  const evalsDir = path.join(repoRoot, "evals");
  const files = fs
    .readdirSync(evalsDir)
    .filter((f) => f.endsWith(".evals.json"))
    .sort();

  const scenarios = [];
  for (const file of files) {
    const data = JSON.parse(fs.readFileSync(path.join(evalsDir, file), "utf8"));
    if (skillFilter && data.skill !== skillFilter) continue;
    for (const scenario of data.scenarios || []) {
      scenarios.push({ skill: data.skill, ...scenario });
    }
  }
  return scenarios;
}

async function gradeScenario({ provider, model, routerSkillMd, scenario }) {
  // Stage 1: Router classification
  const routerSystem = `You are evaluating SKILVEX Studio's unified router. Given the router spec below, return JSON: {"routedSkill": "<skill-name>", "confidence": 0.0-1.0, "reason": "..."}.\n\n${routerSkillMd}`;
  const routerUser = `User prompt:\n${scenario.prompt}\n\nEnvironment context:\n${JSON.stringify(scenario.environmentContext || {})}`;
  const routeRaw = await callLlm({ provider, model, systemPrompt: routerSystem, userPrompt: routerUser, jsonMode: true });
  const route = JSON.parse(routeRaw);
  const routeOk = route.routedSkill === scenario.skill;

  // Stage 2: Specialist execution
  const playbookPath = path.join(
    DEFAULT_REPO_ROOT,
    "bundles",
    "skilvex-studio",
    "references",
    `${scenario.skill}--SKILL.md`
  );
  const playbookMd = fs.readFileSync(playbookPath, "utf8");
  const execSystem = `${playbookMd}\n\nEnvironment Context:\n${JSON.stringify(scenario.environmentContext || {})}`;
  const responseText = await callLlm({
    provider,
    model,
    systemPrompt: execSystem,
    userPrompt: scenario.prompt,
    jsonMode: false,
  });

  // Stage 3: LLM-as-a-Judge rubric grading
  const judgeSystem = `You are a strict QA rubric grader. Return JSON:
{
  "passed": boolean,
  "missingMustInclude": string[],
  "violatedMustAvoid": string[],
  "summary": string
}`;
  const judgeUser = `Prompt: ${scenario.prompt}
Expected Workflow Steps: ${JSON.stringify(scenario.expectedWorkflowSteps || [])}
Must Include: ${JSON.stringify(scenario.mustInclude || [])}
Must Avoid: ${JSON.stringify(scenario.mustAvoid || [])}

Candidate Response:
${responseText}`;

  const judgeRaw = await callLlm({ provider, model, systemPrompt: judgeSystem, userPrompt: judgeUser, jsonMode: true });
  const grade = JSON.parse(judgeRaw);

  return {
    id: scenario.id,
    skill: scenario.skill,
    routeOk,
    routedSkill: route.routedSkill,
    rubricOk: Boolean(grade.passed),
    missingMustInclude: grade.missingMustInclude || [],
    violatedMustAvoid: grade.violatedMustAvoid || [],
    summary: grade.summary || "",
  };
}

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  if (flags.help || flags.h) {
    console.log(`Usage: node tests/run-live-evals.mjs [--skill <name>] [--limit <n>] [--mode full|router] [--dry-run] [--model <model>]

Environment:
  GEMINI_API_KEY   Run live router + rubric evals via Gemini API (default model: gemini-2.5-flash)
  OPENAI_API_KEY   Run live router + rubric evals via OpenAI API (default model: gpt-4o-mini)`);
    process.exit(0);
  }

  const dryRun = Boolean(flags["dry-run"]);
  const mode = flags.mode || "full";
  const provider = process.env.GEMINI_API_KEY ? "gemini" : process.env.OPENAI_API_KEY ? "openai" : null;

  if (!provider && !dryRun) {
    console.log("Skipping live behavioral evals: set GEMINI_API_KEY or OPENAI_API_KEY, or pass --dry-run to inspect scenarios.");
    process.exit(0);
  }

  const model = flags.model || (provider === "gemini" ? "gemini-2.5-flash" : "gpt-4o-mini");
  const limit = flags.limit ? Number(flags.limit) : Infinity;
  const scenarios = loadEvalScenarios(DEFAULT_REPO_ROOT, flags.skill || null).slice(0, limit);
  const routerSkillMd = fs.readFileSync(
    path.join(DEFAULT_REPO_ROOT, "bundles", "skilvex-studio", "SKILL.md"),
    "utf8"
  );

  if (dryRun) {
    console.log(`Dry-run (mode=${mode}): loaded ${scenarios.length} eval scenario(s) for live router & rubric grading.`);
    for (const s of scenarios) {
      console.log(`- [${s.skill}] ${s.id}: ${s.title} (${s.category})`);
    }
    process.exit(0);
  }

  let passed = 0;
  let failed = 0;

  for (const s of scenarios) {
    try {
      if (mode === "router") {
        const routerSystem = `You are evaluating SKILVEX Studio's unified router. Given the router spec below, return JSON: {"routedSkill": "<skill-name>", "confidence": 0.0-1.0, "reason": "..."}.\n\n${routerSkillMd}`;
        const routerUser = `User prompt:\n${s.prompt}\n\nEnvironment context:\n${JSON.stringify(s.environmentContext || {})}`;
        const parsed = JSON.parse(await callLlm({ provider, model, systemPrompt: routerSystem, userPrompt: routerUser, jsonMode: true }));
        if (parsed.routedSkill === s.skill) {
          passed++;
          console.log(`[PASS] ${s.id} -> routed to ${parsed.routedSkill}`);
        } else {
          failed++;
          console.error(`[FAIL] ${s.id} -> expected ${s.skill}, got ${parsed.routedSkill}`);
        }
        continue;
      }

      const res = await gradeScenario({ provider, model, routerSkillMd, scenario: s });
      if (res.routeOk && res.rubricOk) {
        passed++;
        console.log(`[PASS] ${res.id} (route=${res.routedSkill}, rubric=pass)`);
      } else {
        failed++;
        console.error(
          `[FAIL] ${res.id} (route=${res.routedSkill}/${res.skill}, rubric=${res.rubricOk}): ${res.summary}`
        );
      }
    } catch (err) {
      failed++;
      console.error(`[ERROR] ${s.id}: ${err.message}`);
    }
  }

  console.log(`\nLive Eval Summary (mode=${mode}): ${passed} passed, ${failed} failed (provider=${provider}, model=${model}).`);
  if (failed > 0) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
