# NanoClaw Agent Builder

A [Claude Code](https://claude.com/claude-code) skill that walks you through building your own always-on personal AI agent, from "I have an idea" to "it's answering me on my phone."

Run `/build-agent` and Claude:

1. **Checks your machine** (read-only) to see whether it's ready.
2. **Interviews you** in plain American English: what the agent should do, who talks to it, where you chat with it (Telegram, WhatsApp, Slack…), what it may do on its own, and how it should sound.
3. **Writes a plan** you approve, including a safety review of the risky choices.
4. **Gets [NanoClaw](https://github.com/nanocoai/nanoclaw) onto your machine**: forks it to your GitHub (recommended) or clones it.
5. **Guides you through the installer** with a cheat sheet that matches your plan.
6. **Configures the agent**: channel, model provider, tools, a personality file written from your answers, and scheduled messages.
7. **Tests it with you** end to end.
8. **Hands it over**: how to tweak, update and grow it.

Halfway through, Claude asks you to reopen Claude Code inside your new NanoClaw folder and run `/build-agent` again, so NanoClaw's own tools are loaded. It saves its progress in `~/.agent-builder/<your-agent>/`, so you can stop at any point and run `/build-agent` again to pick up where you left off.

## Requirements

- macOS or Linux (Windows through WSL2), with about 4 GB of free RAM
- `git`
- Claude Code
- A computer that stays on, because the agent lives there
- Optional: the GitHub CLI (`gh`), if you want your own fork

NanoClaw's installer adds Node.js, pnpm, jq and Docker if they're missing.

## Install

**As a Claude Code plugin:**

```
/plugin marketplace add ezriYerushalmi/nanoclaw-agent-builder
/plugin install nanoclaw-agent-builder@nanoclaw-agent-builder
```

**Or as a plain personal skill:**

```bash
git clone https://github.com/ezriYerushalmi/nanoclaw-agent-builder.git
mkdir -p ~/.claude/skills && cp -R nanoclaw-agent-builder/skills/build-agent ~/.claude/skills/
```

Then open Claude Code anywhere and type `/build-agent` (with the plugin install it's also available as `/nanoclaw-agent-builder:build-agent`).

## Safety by design

- Claude never asks for your passwords, API keys or codes. You type those only into NanoClaw's installer or its credential gateway. The agent itself never holds them.
- Anything that leaves your machine or is hard to undo (creating a fork, pushing, messaging someone) needs your explicit OK first.
- Your first version is deliberately small: one channel, one or two jobs, owner only. You grow it once it works.

## What's inside

```
skills/build-agent/
  SKILL.md                         # the walkthrough
  references/interview.md          # interview questions and safety defaults
  references/plan-template.md      # the plan Claude fills in with you
  references/personality-template.md
```

NanoClaw is a separate open-source project by its own authors. This skill uses NanoClaw's own installer, skills and `ncl` CLI, and doesn't change NanoClaw's core.

## License

MIT
