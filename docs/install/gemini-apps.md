# Installing SKILVEX Studio in Gemini Apps

Gemini Apps support the open `SKILL.md` format through **Customize -> Skills** on the web (`gemini.google.com`) and mobile interfaces.

---

## Step 1: Prepare the Single-Install Folder (Recommended)

Clone or download `SKILVEX-Studio` locally and locate **`bundles/skilvex-studio/`**. Installing this single folder gives Gemini access to all 8 specialists automatically through progressive disclosure—you do not need to upload 8 folders individually.

*(If you only want one specific domain, upload an individual folder under `skills/<skill-name>/` instead.)*

---

## Step 2: Import into Gemini Apps

1. Open [gemini.google.com](https://gemini.google.com) (or the Gemini mobile app).
2. Open the **Menu** and select **Customize** (tap **More** first if hidden).
3. Open **Skills**.
4. Choose to import/upload a skill folder and select **`bundles/skilvex-studio/`**.
5. Review the parsed name (`skilvex-studio`), description, and instructions, then save.

---

## Usage in Conversations

- **Automatic Activation:** Describe your goal naturally; Gemini triggers `skilvex-studio`, classifies the domain, and reads only the matched specialist playbook from `references/`.
- **Explicit Triggering:** Type `@skilvex-studio` or `/skilvex-studio` in chat.

---

## Platform Capabilities & Limitations

- **Filesystem Access:** Gemini Apps run in a cloud conversation context and **cannot read or edit your local machine repository**. Paste or attach target code, briefs, or Google Workspace files directly in chat.
- **Script Execution:** Standard Gemini Apps chats do not run local shell commands (`Node.js` scripts in `scripts/`). All 8 SKILVEX Studio playbooks function completely in pure-Markdown mode without shell execution.
- **Network & Connectors:** External access relies solely on built-in Gemini Search and enabled Google Workspace extensions.
