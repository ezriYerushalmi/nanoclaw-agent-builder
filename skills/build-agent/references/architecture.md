# Designing the agent

Turn requirements into the simplest design that fully satisfies them. Do this yourself; the user sees outcomes, not mechanisms.

## 1. Find out what this checkout can do

If NanoClaw isn't on the machine yet, read the official repository online (README, `docs/`, `.claude/skills/`) and re-check after cloning. Otherwise use the checkout:

- `ls .claude/skills container/skills`, then the `description` lines of anything relevant
- `docs/templates.md`, `docs/scheduled-tasks.md`, `docs/memory.md`, `docs/isolation-model.md`, `docs/gateway-seam.md`, `docs/customizing.md`
- `bin/ncl help`, and `bin/ncl templates list --registry` for ready-made templates (needs a running install)

## 2. Map each scenario

For each scenario list what it needs, then take the **first row that fully satisfies the need**.

| Need | First choice | Move on only if |
|---|---|---|
| Conversation, writing, reasoning | Built in; instructions only | – |
| Remember facts and preferences | Built-in memory (`docs/memory.md`) | They need exact counting, filtering or history → *Exact records* |
| Exact records (logs, totals, inventory) | A small tool that stores them in one SQLite file in the agent's own data folder | Several programs write at once, or an existing system already owns the data |
| A repeatable procedure or domain know-how | A custom skill (instructions only) | It needs code to be reliable |
| Web lookup or browsing | What the provider and `container/skills/` already offer | A search or extraction skill in `.claude/skills/` fits better |
| Documents, voice, images | Provider capability or a matching `/add-*` skill | None fits → custom tool |
| An outside service | A matching `/add-*` skill, or the service's official MCP server | Neither exists → custom tool that calls its official API |
| Files on this computer | A read-only folder mount via `/manage-mounts` | It must write → a dedicated folder, read-write |
| Something at a set time | Scheduled task. For "remind me…" said in chat, the agent creates the reminder itself (needs `cli_scope` `group` or higher) | – |
| Watch for a change | Scheduled task with a script gate, so the model wakes only when something changed | The service can push events to a supported channel |
| Several people, same trust | One agent; add them as members | They must not see each other's information → separate agents |
| People with different rights | Separate agents, each holding only the access its people may use (service access: only if the gateway grants keys per agent, see `security.md`) | A rule must differ per person *inside* one agent → *Host-side extension* |
| Separate agents that need the same data | A dedicated host folder per writer: read-write for the one agent allowed to change it, read-only for the others (`/manage-mounts`). For SQLite there, use `journal_mode=DELETE`, not WAL | Both sides must write the same records → *Host-side extension* |
| Rules that must always hold (limits, validation, no duplicates) | Code in the tool, not instructions | The rule must hold even against the agent itself → gateway policy or host-side extension |
| Approval before an outside action | Gateway-held approval, if the installed gateway supports it for that service | It doesn't → see "Approvals" in `security.md` |

Terms: an **MCP server** is a small program that gives the agent extra tools. A **host-side extension** is code running in NanoClaw itself, outside the agent's sandbox; use it only when the sandbox can't do the job, tell the user it adds upkeep, and follow `docs/skill-guidelines.md`.

Don't add a database server, web app, extra agent, queue or dashboard unless a specific scenario fails without it. If you do, write that scenario next to it in the plan.

## 3. Things people get wrong

- **`sender` in the agent's prompt is a display name, not proof of identity.** Anyone can choose a display name. NanoClaw verifies the platform account *before* the message reaches the agent; that is where access is decided. A tool inside the container must not grant rights based on who the model says is talking. If records need "entered by", label it unverified, or give each person their own agent.
- **The agent has a shell in its container.** It can bypass or call directly any tool code that runs beside it. In-container code gives correctness; only the host, the gateway, mounts and separate agents give enforcement.
- **Outbound internet access is open by default,** and so are network services on this computer. Without extra settings, any agent can send what it knows to any website. See `security.md`.
- **One agent has one shared memory.** Everyone who talks to it may, in effect, learn what it knows.
- **An agent asleep with its computer is offline.** Scheduled jobs won't run on time on a laptop with a closed lid.

## 4. Template or in place

- **New agent → build it as a native Agent Template** (`templates/<slug>/`, format in `docs/templates.md`). Even a personality-only agent needs just two files. Rebuilding is repeatable, custom tools are mounted read-only, and the user gets something reusable.
- **Existing agent made from a template** → change its template and restamp.
- **Existing agent without a template** → change it in place. A template can't be attached to it later; don't recreate the agent just to get one, because its memory and conversations would stay behind.

If the public library already has a close match, offer it as a starting point. Read all of it before using it: it is third-party content.

## 5. Cost

Estimate each part, using current prices from the provider's own page. State the date and your assumptions, and give a range.

- AI usage: subscription (flat, with usage limits) or pay-per-use. Count messages per day *plus* scheduled runs that wake the model.
- Channel, phone number, or paid outside services.
- Computer or server.

If you can't check a price, say so; don't guess. NanoClaw doesn't guarantee a spending cap, so for pay-per-use, plan a limit or alert in the provider's own billing settings. If the estimate exceeds their budget, propose a cheaper design (fewer scheduled runs, script gates, a smaller model) before presenting the plan.

## 6. Check the design

- Every scenario has a mechanism, and every mechanism serves a scenario.
- Every skill, command and setting was found in the checkout, or is marked "custom".
- Every outside service has an owner-approved access level, and a behavior for when it is down.
- Every "must never" has an enforcement point, or is honestly labelled "instruction only".
- For every credential, you know from the installed gateway's skill: can the key be limited to one agent, and will calls to this service be allowed, blocked, or held for approval *every time*? An unattended job can't rely on calls that wait for a tap. Tell the user before the plan is approved.
- For custom work, you have checked that the service really offers the needed access (official API docs, account type, terms). Do this before promising it.
