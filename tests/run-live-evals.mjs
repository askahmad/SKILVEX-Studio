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

async function callLlm({ provider, model, systemPrompt, userPrompt }) {
  if (provider === "gemini") {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [{ role: "user", parts: [{ text: userPrompt }] }],
        generationConfig: { temperature: 0.1, responseMimeType: "application/json" },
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
    const res = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        temperature: 0.1,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
      }),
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

async function main() {
  const flags = parseArgs(process.argv.slice(2));
  if (flags.help || flags.h) {
    console.log(`Usage: node scripts/run-live-evals.mjs [--skill <name>] [--limit <n>] [--dry-run] [--model <model>]

Environment:
  GEMINI_API_KEY   Run live router + rubric evals via Gemini API (default model: gemini-2.5-flash)
  OPENAI_API_KEY   Run live router + rubric evals via OpenAI API (default model: gpt-4o-mini)`);
    process.exit(0);
  }

  const dryRun = Boolean(flags["dry-run"]);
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
    console.log(`Dry-run: loaded ${scenarios.length} eval scenario(s) for live router & rubric grading.`);
    for (const s of scenarios) {
      console.log(`- [${s.skill}] ${s.id}: ${s.title} (${s.category})`);
    }
    process.exit(0);
  }

  let passed = 0;
  let failed = 0;

  for (const s of scenarios) {
    const systemPrompt = `You are evaluating SKILVEX Studio's unified router. Given the router spec below, return JSON: {"routedSkill": "<skill-name>", "confidence": 0.0-1.0, "reason": "..."}.\n\n${routerSkillMd}`;
    const userPrompt = `User prompt:\n${s.prompt}\n\nEnvironment context:\n${JSON.stringify(s.environmentContext || {})}`;

    try {
      const raw = await callLlm({ provider, model, systemPrompt, userPrompt });
      const parsed = JSON.parse(raw);
      const matched = parsed.routedSkill === s.skill;
      if (matched) {
        passed++;
        console.log(`[PASS] ${s.id} -> routed to ${parsed.routedSkill}`);
      } else {
        failed++;
        console.error(`[FAIL] ${s.id} -> expected ${s.skill}, got ${parsed.routedSkill} (${parsed.reason})`);
      }
    } catch (err) {
      failed++;
      console.error(`[ERROR] ${s.id}: ${err.message}`);
    }
  }

  console.log(`\nLive Router Eval Summary: ${passed} passed, ${failed} failed (provider=${provider}, model=${model}).`);
  if (failed > 0) process.exit(1);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
