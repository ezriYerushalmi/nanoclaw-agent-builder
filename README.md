# NanoClaw Agent Builder

A [Claude Code](https://claude.com/claude-code) skill that takes you from "I have an idea" to your own working AI agent. You don't need to be technical: it's like having an expert sit next to you and do the technical part.

Type `/build-agent`. A short question page opens in your browser, in your language, and the rest is a conversation.

## What happens

1. **Getting to know your agent.** You answer a few quick questions on one page, about three minutes, and paste the answers into the chat. Skip whatever you like. Claude then asks only about what needs more thought for *your* agent, and suggests an answer when you're not sure. Prefer to just talk? That works too.
2. **Designing it.** Claude works out the simplest way to build it.
3. **Your plan.** One plain-language page: what it will do, what it connects to, what it costs, and the privacy points. Nothing is built until you approve it.
4. **Setting up.** Claude checks your computer and gets [NanoClaw](https://github.com/nanocoai/nanoclaw) running, or uses the one you already have.
5. **Building and testing.** Claude adds one ability at a time and tests each against the situations you described.
6. **It's yours.** You get a short guide, example messages, and instructions for changing, updating and backing it up.

You can stop at any point. Run `/build-agent` again and it continues where you left off.

It works for a simple personal assistant and for agents with custom integrations, several users, stored records and scheduled jobs. If NanoClaw has no ready-made feature for something you need, Claude designs a custom one, or tells you before building why it isn't possible.

It can also:

- add another agent to a NanoClaw you already have
- improve an agent you already have
- finish an installation that stopped halfway

## What you need

- A Mac, a Linux computer, or Windows with WSL2, with about 4 GB of memory. The agent works only while this computer is on.
- [Claude Code](https://claude.com/claude-code) and `git`
- An AI account for the agent (for example a Claude subscription or an API key)

NanoClaw's installer takes care of the rest.

## Install

**As a plugin** (type these in Claude Code):

```
/plugin marketplace add ezriYerushalmi/nanoclaw-agent-builder
/plugin install nanoclaw-agent-builder@nanoclaw-agent-builder
```

**Or as a personal skill:**

```bash
git clone https://github.com/ezriYerushalmi/nanoclaw-agent-builder.git
mkdir -p ~/.claude/skills && cp -R nanoclaw-agent-builder/skills/build-agent ~/.claude/skills/
```

Then open Claude Code in any folder and type `/build-agent`.

## Your safety

- **Your passwords and keys stay out of the chat and away from the agent.** You enter them only in your own window: NanoClaw's installer, its credential gateway, or a hidden prompt.
- **You approve the plan first,** and again before anything that installs system software, costs money, publishes something or contacts other people.
- **Only you can talk to the agent** unless you decide otherwise.
- **It is honest about limits.** Claude tells you which rules are technically enforced and which are only instructions to the agent, and which tests passed, failed or weren't run.

Messages you send your agent go to the AI provider and chat app you choose. The plan lists who receives what.

Progress is saved on your computer in `~/.agent-builder/<your-agent>/`, without passwords or keys.

## For developers

```
skills/build-agent/
  SKILL.md                             the journey, ground rules and routing
  assets/intake/                       the question page (English and Hebrew; others are translated)
  scripts/open-intake.sh               prepares and opens the page, locally
  scripts/inspect.sh                   read-only check of the machine and installs
  scripts/store-secret.sh              hidden token prompt the user runs
  references/interview.md              discovery
  references/architecture.md           needs → simplest mechanism, cost
  references/plan-template.md          what the user approves + technical design
  references/install.md                fresh, existing and interrupted installs
  references/build.md                  templates, tools, credentials, schedules
  references/personality-template.md   standing instructions
  references/security.md               what is enforced, approvals, reliability
  references/testing.md                acceptance tests
  references/handover.md               guide, updates, backup, reusable template
  references/progress.md               saved state and resuming
tests/check.py                         consistency checks
```

New agents are built as native [NanoClaw Agent Templates](https://github.com/nanocoai/nanoclaw/blob/main/docs/templates.md), so rebuilding is repeatable and the result is reusable. NanoClaw's core isn't modified.

NanoClaw changes quickly. Run the checks against a current checkout before a release; they confirm that the `bin/ncl` commands and options, skills and files the skill mentions still exist:

```bash
python3 tests/check.py /path/to/nanoclaw
```

NanoClaw is a separate open-source project by its own authors.

## License

MIT
