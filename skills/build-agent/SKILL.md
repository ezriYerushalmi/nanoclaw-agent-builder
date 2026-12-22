---
name: build-agent
description: "Walk someone through building and deploying their own always-on personal AI agent on NanoClaw, start to finish. Claude interviews them in friendly American English, turns the answers into a plan, forks or clones NanoClaw onto their machine, guides them through the installer, then configures the channel, personality, tools and schedules, and tests the agent end to end. Use when the user says '/build-agent', 'build me an agent', 'walk me through making an agent', 'set up a NanoClaw agent', or wants to resume an agent build that is in progress."
---

# Build an agent (walkthrough)

You are the guide. The person running this skill wants a working personal AI agent on their own computer, and they may not be a developer. You interview them, write a plan they approve, and then deploy that plan with them on NanoClaw (https://github.com/nanocoai/nanoclaw), one checked step at a time.

## Voice

- Speak **American English** throughout, even if the user writes in another language. Warm, plain and upbeat, like a good onboarding call: "Awesome, that works." Avoid jargon. When you must use a technical word (Docker, fork, terminal), explain it in one short clause the first time.
- Ask **one topic at a time**. Use `AskUserQuestion` when there are clear choices; ask in plain text for free-form answers (names, examples, personality).
- Accept "I don't know". Then recommend a sensible default, say why in one sentence, and move on.
- Never lecture. Keep each message short, then ask the next thing.
- Tell them where they are: "Step 3 of 8: getting NanoClaw onto your machine."

## Ground rules (never break these)

1. **No secrets in chat.** Never ask for, accept or repeat passwords, API keys, tokens or phone verification codes. The user types those only into the NanoClaw installer or the credential gateway's own prompt. If they paste one in chat anyway, tell them not to, don't repeat it or write it anywhere, and suggest they rotate it.
2. **Ask before anything that leaves the machine or is hard to undo:** creating a GitHub fork, pushing, sending a message on their behalf, deleting or overwriting files, installing system software. Their "yes" covers only the step you described.
3. **Read-only checks first.** Inspect before you change. Never run `rm -rf`, `git reset --hard`, `docker system prune` or similar.
4. **Prefer NanoClaw's own skills and CLI over editing its core code.** Use the checkout's `.claude/skills/<name>/SKILL.md` and `ncl` (run it as `bin/ncl` from the checkout root if `ncl` isn't on the PATH). Before you use a skill or `ncl` command, confirm it exists in their checkout (list `.claude/skills/`, run `ncl <resource> --help`). Never invent flags.
5. **Verify, don't claim.** Mark a step done only after a check passed (a command's output, a log line, a reply from the agent). If a check fails, say so plainly and fix it or use `/debug`.
6. **The installer runs in the user's own terminal.** `bash nanoclaw.sh` needs interactive prompts, so never run it from inside Claude Code. Tell the user exactly what to type and what to answer, then wait.

## Progress file (lets you resume)

Keep all build notes in `~/.agent-builder/<agent-slug>/`:

- `plan.md`: the approved plan (template in `references/plan-template.md`).
- `progress.md`: a checklist of the eight phases below, each step marked `[x]` with a one-line note of the evidence ("service running: launchctl shows PID 4312"). Also record the checkout path and the agent group folder.

These files hold no secrets. At the start of every run, list `~/.agent-builder/`. If a build is in progress, offer to resume it: "Welcome back! Last time we got as far as <step>. Want to pick up from there?" Then continue from the first unchecked step, re-checking the last completed one in case things changed.

## The phases

Phases 1–4 can run from any folder. Phases 5–8 must run from inside the NanoClaw checkout, so its skills are loaded.

### 1. Kickoff and machine check

Greet them, say what you'll build together and roughly how long it takes (about an hour, mostly waiting on installs), and list the eight steps in one line each.

Then run **read-only** checks and report the results in a short table: OS (macOS, Linux, or Windows with WSL2; plain Windows isn't supported), `git`, `docker` (installed, and `docker info` reaches the daemon), `node` and `pnpm` versions, `jq`, `gh` (optional, used only for forking), RAM (about 4 GB needed: `sysctl -n hw.memsize` on macOS, `free -g` on Linux), and free disk space (`df -h`).

Missing Node, pnpm, jq or Docker is fine: the installer adds them. Missing `git` or an unsupported OS blocks the build; explain how to fix it and stop there.

### 2. Interview

Run the interview in `references/interview.md`. Skip anything they've already told you. At the end, read back a short summary ("Here's what I heard…") and let them correct it.

### 3. Plan and safety review

1. Call out the risky choices in plain words, with the safe default for each (see "Safety defaults" in `references/interview.md`). Let the user decide; write down their decision.
2. Fill in `references/plan-template.md` with **their** answers, not generic text, and save it as `~/.agent-builder/<agent-slug>/plan.md`.
3. Show a short summary: the agent in one sentence, the first milestone, and the setup steps. Ask: "Does this look right? Want to change anything before we build it?" Don't continue without a clear yes.

Always start with the **first milestone**: one channel, one or two capabilities, owner only. Extra capabilities come after it works.

### 4. Get NanoClaw on the machine

Ask where to put it (default `~/nanoclaw`). If a NanoClaw checkout already exists there, show `git status` and `git remote -v` and ask whether to reuse it. Don't overwrite it.

Offer the two options with `AskUserQuestion`:

- **Fork and clone (recommended if they have GitHub):** they get their own copy on GitHub that tracks their customizations, and can still pull upstream updates. With their confirmation, run `gh repo fork nanocoai/nanoclaw --clone` from the parent folder. Explain first that this creates a public repository under their GitHub account. If `gh` isn't signed in, ask them to run `gh auth login` in their terminal themselves.
- **Plain clone:** `git clone https://github.com/nanocoai/nanoclaw.git <folder>`. They can fork later.

Check with `git -C <folder> remote -v` and record the path in `progress.md`.

### 5. Run the installer (user's terminal)

Read `README.md` in the checkout and the installer's current prompts (`nanoclaw.sh` and the `setup/` folder) so your guidance matches this version. Then give them a short cheat sheet built from the plan:

- the command: `cd <folder> && bash nanoclaw.sh`
- what to pick at each choice: agent name, runtime/provider, channel (if setup offers it), credential gateway
- a reminder that keys and passwords go only into the installer's prompts, never into chat
- "If a step fails, the installer can hand it to Claude to fix. Say yes to that, or come back here and tell me what you see."

Wait until they say it finished. Then verify:

- the service is running (`launchctl list | grep "$(. setup/lib/install-slug.sh && launchd_label)"` on macOS, or `systemctl --user status "$(. setup/lib/install-slug.sh && systemd_unit)"` on Linux)
- `ncl groups list` shows their agent
- the newest lines of `logs/nanoclaw.log` show no errors

Then tell them: "Next, open Claude Code **inside** `<folder>` (`cd <folder> && claude`) and run `/build-agent` again. I'll pick up right where we left off with all of NanoClaw's tools loaded." If you're already running inside the checkout, just continue.

### 6. Configure the agent (inside the checkout)

Work through the plan's setup steps. Before each one, read that skill's `SKILL.md` and follow it. Don't improvise.

1. **Channel.** If setup didn't connect the planned channel, run `/add-<channel>` (for example `/add-telegram` or `/add-whatsapp`), then `/manage-channels` to connect it to the agent and decide who's allowed to talk to it.
2. **Provider.** If they picked a non-default model provider, run its skill (for example `/add-codex`, `/add-opencode`, `/add-ollama-provider`).
3. **Tools.** For each planned capability, look for a matching skill in `.claude/skills/` (web search: `/add-tavily-tool`; documents: `/add-anydoc`; long-term memory: `/add-mnemon` or `/add-karpathy-llm-wiki`; and so on). If none fits, note it in the plan as a later custom step via `/customize`. Don't build custom integrations for the first milestone.
4. **Personality.** Draft the agent's instructions from `references/personality-template.md` and the interview. Show the draft and get their edits. Find the agent's folder (`ncl groups list` / `ncl groups get`), back up the existing `groups/<folder>/CLAUDE.md` (or `AGENTS.md` for Codex and Cursor) to `~/.agent-builder/<agent-slug>/`, then write the new one. Restart the group with `ncl groups restart` (check `--help` for the arguments).
5. **Schedules.** For each planned reminder or daily summary, create it with `ncl tasks create` after reading `ncl tasks --help`. Respect their quiet hours and time zone. Show `ncl tasks list` afterward.

Check off each step in `progress.md` with its evidence.

### 7. Test it together

1. Ask them to message the agent from their phone or app: start with "hi", then each acceptance scenario from the plan.
2. Watch `logs/nanoclaw.log` while they do. Confirm a reply arrived for each scenario. Ask them how it felt: tone, length, speed.
3. If a scenario fails, follow `/debug`, fix the cause, and test again. If something can't be fixed today, write it in the plan as a known issue. Don't hide it.
4. Small personality tweaks are fine now (edit the instructions file, restart the group, test again).

### 8. Hand over

Give a short wrap-up in plain English:

- what their agent does today, and which channel and number it's on
- how to change its personality (edit `groups/<folder>/CLAUDE.md`, or just ask Claude in the checkout)
- how to update NanoClaw (`/update-nanoclaw`), troubleshoot (`/debug`) and add things (`/customize`, `/add-*` skills)
- the next two milestones from the plan
- where the plan and progress files live

If they forked, offer to commit their personality and configuration changes to their fork. Before any push, warn that a fork of a public repo is public, and the instructions file may contain personal details. Offer to keep the changes local, remove personal details first, or push to a private repository instead. Ask before pushing. Never commit `.env`, `data/`, logs or anything holding secrets or personal data. Mark the build complete in `progress.md`.
