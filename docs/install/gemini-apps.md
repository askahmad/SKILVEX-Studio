# Installing SKILVEX Studio in Gemini Apps

Gemini Apps support the open `SKILL.md` format through the **Customize -> Skills** workflow on the web (`gemini.google.com`) and mobile interfaces.

---

## Step 1: Prepare Skill Folders

Clone or download `SKILVEX-Studio` locally so you have access to individual skill directories:
- `skills/master-orchestrator/`
- `skills/premium-frontend-designer/`
- `skills/fullstack-engineer/`
- `skills/professional-video-director/`
- `skills/motion-graphics-expert/`
- `skills/advanced-prompt-engineer/`
- `skills/ai-automation-engineer/`

Each directory contains a root `SKILL.md` plus lightweight Markdown files in `references/` and `assets/`.

---

## Step 2: Import into Gemini Apps

1. Open [gemini.google.com](https://gemini.google.com) (or the Gemini mobile app).
2. Open the **Menu** and select **Customize** (tap **More** first if hidden).
3. Open **Skills**.
4. Choose to create/import a skill and **upload the skill folder** (e.g., `skills/master-orchestrator`) or its `SKILL.md` along with its `references/` and `assets/` files.
5. Review the parsed name, description, and instructions, then save the skill.
6. Repeat for each skill you want available in your Gemini account.

---

## Usage in Conversations

- **Automatic Activation:** Describe your goal naturally; Gemini matches your request against each skill's frontmatter `description`.
- **Explicit Triggering:** Type `/` or `@` followed by the skill name (for example `@master-orchestrator` or `/fullstack-engineer`) to apply a specific specialist explicitly.

---

## Platform Capabilities & Limitations

- **Filesystem Access:** Gemini Apps operate in a cloud conversation context and **cannot read or write local repositories on your computer**. Paste or attach target code, schemas, or Google Workspace docs directly in chat.
- **Script Execution:** Standard Gemini Apps chats do not execute arbitrary local shell scripts or CLI test runners. All 7 SKILVEX Studio skills are designed as **pure-Markdown engineering playbooks** so every workflow, checklist, and template functions cleanly without local shell execution.
- **Network & Connectors:** External data access relies solely on built-in Gemini Search and enabled Google Workspace extensions (Docs, Drive, Gmail, Sheets) rather than custom skill scripts.
- **Reference File Types:** Markdown (`.md`), plain text (`.txt`), JSON, and supported document/image attachments work best; avoid uploading binary executables inside skill folders.
