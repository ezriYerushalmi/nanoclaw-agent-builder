# Installing or reusing NanoClaw

`<checkout>` is the NanoClaw folder. Run commands from its root. Use `bin/ncl` (plain `ncl` may be missing, or may belong to another copy).

NanoClaw's own skills (`/add-telegram`, `/debug`, …) are slash commands only when Claude Code is opened inside the checkout. You don't need the user to switch: read `<checkout>/.claude/skills/<name>/SKILL.md` and follow it from the checkout root. Suggest reopening Claude Code there (`cd <checkout> && claude`, then `/build-agent`) only if folder access gets in the way; progress is saved.

## 1. Is the machine ready?

From `scripts/inspect.sh`:

- **System:** macOS or Linux. Windows needs WSL2, with this work done inside it.
- **Memory:** about 4 GB or more. **Disk:** several free GB for the container image.
- **`git` missing** → help them install it (ask first).
- **Node, pnpm, jq, Docker missing** → fine; NanoClaw's installer handles them.
- **Docker installed but not running** → ask them to start it.
- **Laptop or sleeping computer** → remind them the agent sleeps too. Let them decide on power settings.

Tell the user only the result: "Your computer is ready" or the one thing to fix.

## 2. Which path?

**A working install exists** (service running, `bin/ncl groups list` answers): reuse it. Don't rerun the installer or update NanoClaw as a side effect. If the plan needs a newer version, explain and offer `/update-nanoclaw` as its own step. List the existing agents so you can tell them apart from the new one. Continue at step 4.

**An unfinished or broken install:** read the end of `logs/setup.log`, the failing step's file in `logs/setup-steps/`, and `logs/nanoclaw.error.log`. Follow the checkout's `/debug` skill. The installer can be run again; it continues from what is already there. Don't delete the folder or its `data/` to "start clean".

**An old v1 install** (`generation: v1`): it can't be upgraded in place, and a plain fresh install would ignore its memory and could run two agents on one bot. Explain this and follow the migration section of the current NanoClaw README: clone the new version into a *separate* folder; there the user runs `NANOCLAW_V1_PATH=<old folder> bash migrate-v2.sh` in their own terminal. Then continue at step 4.

**Nothing yet:** step 3.

## 3. Fresh install

1. **Folder.** Suggest `~/nanoclaw`. If it exists and isn't NanoClaw, choose another name.
2. **Get the code.** Default: `git clone https://github.com/nanocoai/nanoclaw.git <checkout>`. Offer a GitHub fork only if they want an online copy of custom code. Explain that a fork of a public project is public; with a yes, `gh repo fork nanocoai/nanoclaw --clone -- <checkout>`. If `gh` isn't signed in, they run `gh auth login` themselves. Verify: `git -C <checkout> remote -v`.
3. **Prepare the agent's template** in `<checkout>/templates/<slug>/` (free slug, see `build.md`) with the personality only (`build.md` step 1), so the agent is born with its character. Tools and schedules come later.
4. **Read this version's installer** (`README.md`, `bash nanoclaw.sh --help`, `setup/auto.ts`), so your guidance matches what they will see.
5. **They run it**, in their own terminal:

   ```bash
   cd <checkout> && bash nanoclaw.sh --template-path <slug>
   ```

   If `--help` doesn't list `--template-path`, leave it out and stamp the agent afterwards (`build.md` step 2).

   Give them a short cheat sheet from the plan: what to choose for the AI provider, channel and credential gateway (take the installer's default unless the plan needs otherwise), and that keys and passwords go only into those prompts. Mention that the first run can take a while. If a step fails, the installer can offer AI help; they can accept it, or tell you what it says without pasting any keys.
6. **Verify yourself** when they say it's done (step 5 below).

## 4. Channel, provider and gateway

Do only what is missing.

- **Channel not installed:** follow `.claude/skills/add-<channel>/SKILL.md`. Its warnings matter: pass on real risks, such as account bans on personal messaging numbers, *before* they connect. If it prints a login code or QR, the user needs to see it.
- **Where the channel skill asks for a token,** don't collect it. Tell the user where to get it, then give them this to run in their own terminal, with the real values filled in (the channel skill names the key; a second bot has its own key name):

  ```bash
  bash "<this skill's folder>/scripts/store-secret.sh" "<checkout>" TELEGRAM_BOT_TOKEN
  ```

  This is for channel tokens only; service keys go in the gateway. Some channels use a value with spaces or symbols (a JSON file, a password), which the script refuses. Then the user opens `<checkout>/.env` in a text editor and adds the line themselves, in the format the channel skill gives, and closes it without showing you.

  Then carry out the rest of the channel skill's steps, skipping any that would put the token in a command. Prove the token works by restarting and seeing the channel connected in `bin/ncl status`.
- **First agent on the install:** follow `init-first-agent`; it also makes the user the owner. **Further chats or agents:** follow `manage-channels`.
- **Connecting an agent to a chat that another agent already answers** makes both of them reply. Give the new agent its own bot or chat, or agree on a trigger word (`bin/ncl wirings help`).
- **Different AI provider:** follow its `add-*` skill. The sign-in runs in the user's terminal: `cd <checkout> && pnpm exec tsx setup/index.ts --step provider-auth <name>`. Then set the provider for this agent only.
- **Gateway:** exactly one per install. Keep the existing one. On a fresh install, if the plan has several agents that must not share service access, or needs approvals, compare the available gateways' skills on exactly those points before choosing.

## 5. Verify

All of these, on every route:

- `bin/ncl status` answers (or `bin/ncl groups list` on older versions), and the planned channel shows as connected
- `bin/ncl groups list` shows the agent once, and `bin/ncl wirings list` shows it connected to the right chat
- `bin/ncl roles list` shows the user as owner
- `logs/nanoclaw.error.log` has no new errors since the start of the step
- **The user sends "hi" from their real device and gets a reply**

Celebrate briefly: it's alive. Then record the ids and continue.
