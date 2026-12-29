# Building the capabilities

One capability at a time: build → restart → test → record. Confirm every command with `bin/ncl <resource> help` in this checkout; the examples show intent, not guaranteed syntax.

## Choosing the slug

NanoClaw recognizes a template's agent by its plugin name. A reused name would **update the other agent** and erase its personality and tools. Before writing `templates/<slug>/`, make sure the slug appears in none of these: `templates/`, any agent's `groups/*/plugins/` (the inspector lists both), `~/.agent-builder/`. If it is taken by something else, choose another, such as `noa-2`; the display name can stay the same.

## Check before you create

| Resource | Look first | Then |
|---|---|---|
| Agent | `bin/ncl groups list` | Reuse the recorded id. `groups create --template` updates an agent already made from that template; **never add `--new`** unless the user wants a second one |
| Chat | `bin/ncl messaging-groups list` | Reuse the row for the same platform id |
| Connection | `bin/ncl wirings list` | One per agent and chat |
| Schedule | `bin/ncl tasks list --group <id>` | **Creating again makes a duplicate.** See §7 for finding an existing one |
| Tool server | `bin/ncl groups config get --id <id>` | The same name replaces it. Check whose it is first |
| Folder access | Same command | Add once |
| Installed skill | Its files or import already present | Its own SKILL.md says how to refresh |
| Credential | The gateway's list of names, never values | Reuse; attach to this agent if needed |

Before changing an existing agent, copy its `instructions.prepend.md` into `backup/<timestamp>/`, and save its settings straight to a file there without displaying them (`umask 077; bin/ncl groups config get --id <id> --json > <file>`): an older setup may hold a key in them. If you find key names with real values, don't show them; suggest moving that key to the gateway and replacing it, then remove the value from the saved copy.

## 1. The template (new agents)

Read `docs/templates.md` for the exact format in this checkout. Start with the smallest version:

```
templates/<slug>/
├── plugin.json
└── ai.nanoco.nanoclaw/context/instructions.md
```

```json
{
  "$schema": "https://agent-plugins.org/schemas/1.0.0/plugin.schema.json",
  "name": "<slug>",
  "version": "0.1.0",
  "description": "<one line>",
  "extensions": { "ai.nanoco.nanoclaw": { "agentName": "<display name>" } }
}
```

Add as the plan requires: `skills/<name>/SKILL.md`, `mcp.json`, a folder for tool code, `ai.nanoco.nanoclaw/tasks/*.md`, extra context files (they must be mentioned in `instructions.md`). No secrets and no private facts about the owner beyond what the instructions need; a template is meant to be shareable.

If the display name has no Latin letters or digits, NanoClaw would name the folder `unnamed`. Put a Latin version in `agentName`, then after stamping set the real name: `bin/ncl groups update <id> --name "<display name>"`. The personality uses the real name from the start. If it answers to its name in a group, check the trigger pattern too (`bin/ncl wirings list`): it keeps the old name.

## 2. Stamp, and later restamp

```bash
bin/ncl templates list
bin/ncl groups create --template <slug> --timezone <Area/City>   # creates it, or shows an update plan if it exists
bin/ncl groups create --template <slug> --id <group-id> --yes    # applies the update
bin/ncl groups restart --id <group-id>
```

- **A brand-new agent must be *created*. If the first command answers with an update plan, the slug collides with another agent: stop, don't add `--yes`, rename.**
- Read any `templateReport` in the output: listed items were **skipped**.
- In the update plan, `CUSTOMIZED` means the live copy has edits the update would erase. Bring them into the template first.
- A new agent has no chat yet; connect it (`install.md` step 4).

## 3. Ready-made capabilities

Read the matching skill's SKILL.md fully and follow it, for this agent only. Some change the shared container image or core files, which affects every agent on the install; say so when others exist. Packages for one agent go through `bin/ncl groups config add-package`, with a pinned version, then a restart with `--rebuild`.

## 4. Custom capabilities

Work down this list and stop at the first that does the job:

1. **Instruction-only skill** in the template's `skills/`.
2. **The service's official MCP server**, declared in `mcp.json` (or `config add-mcp-server` for an agent without a template). Pin the version. Prefer the service's own publisher; look at who maintains it, and tell the user when it is third-party code.
3. **Your own small MCP server**, shipped inside the template and run in the container. For an agent without a template, keep the code in a dedicated host folder, mount it read-only (`/manage-mounts`, then `bin/ncl groups config add-mount`), and register it with `bin/ncl groups config add-mcp-server`; its data goes in the agent's workspace.
4. **A host-side extension**, only when `architecture.md` calls for it, written as a NanoClaw skill per `docs/skill-guidelines.md`, with a test for each integration point and a `REMOVE.md`.

For your own tool:

- Verify the real API first: official docs, one read-only call, and the actual response.
- Offer narrow, purpose-named tools ("add entry", "list entries between dates"), not "run any query" or "call any URL".
- Validate types, sizes and ranges. Return clear errors the agent can explain. Never report success before it is confirmed.
- Set timeouts. Retry only what is safe to repeat, a few times, with growing pauses.
- Prevent duplicates with a key that means something in real life (order number, or customer + items + date), unique in storage. The message ids the agent sees are only numbered within one conversation, and a resent message gets a new one. When a match might be intentional, the agent asks: "Same one, or a new one?"
- Keep data in the plugin's writable data folder (`PLUGIN_DATA`), not beside the code. Store times in UTC; compute days in the user's time zone.
- Ship dependencies bundled or pinned. The plugin folder is read-only at runtime, so nothing can be installed there.
- The container can't see this computer's files unless you mount them. Don't mount more to make something work.
- Write a few tests for the rules that matter, and run them before connecting the tool.

Keep the layers apart: **instructions** say when and how to use a tool, **tools** hold business rules and data handling, **NanoClaw settings and the gateway** hold access and credentials.

## 5. Credentials

Read the installed gateway's skill (`.claude/skills/add-<gateway>/SKILL.md`). In general: the user saves the key in the gateway's own page or prompt; you make sure it is limited to the right host and, **where the gateway supports it, attached to this agent only**; the container sees at most a placeholder. If the gateway grants keys to the whole install, tell the user which other agents could use it (`security.md`). Choose the narrowest access the service offers. Verify with a harmless read. A service whose secret can't travel through the gateway needs a different design; never fall back to putting it in `mcp.json`, `.env` for the agent, or a script.

## 6. People and access

Set what the plan's access table says: `bin/ncl roles`, `members`, the chat's `--unknown-sender-policy`, the connection's `--sender-scope`, and the agent's `--cli-scope` (the first owner agent starts as `global`). Read back the stored values. See `security.md`.

## 7. Schedules

- Read `docs/scheduled-tasks.md`. Template tasks start **paused**; keep them paused until tested and the user agrees to turn them on.
- For an agent without a template: `bin/ncl tasks create --group <id> --name <name> --timezone <Area/City> --recurrence "<cron>" --prompt "<text>"`. **It is live the moment it is created.** Get the user's yes first, then right after creating run `bin/ncl tasks pause <task-id> --group <id>`, read the status back, and record the id.
- To find an existing schedule: the list shows an id made of the name plus a short random ending. Match the beginning, then compare prompt, times and time zone. If there are several, pause them all, keep one, and ask before deleting any you didn't create.
- A scheduled run has no chat attached. The prompt must say where to send the result, using a name from `bin/ncl destinations list`, and what to do when there is nothing to say.
- Put quiet hours in the schedule itself, not only in the instructions.
- For frequent checks, use a script gate so the model wakes only when needed. Test the script on its own first.
- Test with `bin/ncl tasks run <task-id> --group <id>`, then, with the user's yes, `bin/ncl tasks resume <task-id> --group <id>`.
- **A paused task whose time has passed runs the moment it is resumed.** Check its next run first; if it is in the past, move it: `bin/ncl tasks update <task-id> --group <id> --process-after <next time>`. Afterwards confirm the next run in the user's local time.

## 8. After each capability

Restart the agent, run its scenario (`testing.md`), check the error log, update `progress.md`. Tell the user what their agent can do now, in one sentence.
