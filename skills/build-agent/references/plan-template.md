# Plan

Two parts. **Show the user part A only**, in their language, on about one screen. Save both to `plan.md`. Fill in their real answers; delete lines that don't apply.

Ask at the end: "Does this look right? Want to change anything before I build it?" Offer *Build it* / *Change something*. Silence, or "looks interesting", is not approval. Record the approval date and version. If the plan changes later, add a line to the change log.

## Part A: what the user approves

```markdown
# <Agent name>

**In one sentence:** <who it helps, with what, where>

**What it will do**
1. ⭐ When <…>, it <…>. You'll know it worked because <…>.
2. …

**How you'll talk to it:** <channel, direct or group, who else can>

**What it connects to**
- <service or data>: <only looks / can change> (needs from you: <sign in, approve, …>)

**What it does on its own:** <schedule in words, time zone, quiet hours / nothing>

**What it will always ask you first:** <…>
**What it can't or won't do:** <…>

**Expected monthly cost:** <range> (<assumptions, prices checked on date>)

**Privacy and safety**
- <where the data is kept, and which outside companies receive it, including the AI provider>
- <if it reads outside content and knows private things: whether it could leak them, and what limits that>
- <each real risk in one sentence, and what they decided>

**How we'll build it**
1. First conversation: it answers you on <channel>
2. <capability> …
3. Testing with your own examples, then handover

**What I need from you:** <accounts, a phone, about N minutes at step X>
**Assumptions I made:** <…>
```

## Part B: technical design (kept for the build; show on request)

```markdown
## Design
- Route: <fresh / new agent / enhance>. Checkout: <path, version>
- Agent group: <new, or existing id and folder>. Template: <templates/slug / in place because …> (one line per agent)
- Isolation: <one agent / separate agents, why>
- Provider and model: <…>. Gateway: <…>. Credential scope: <per agent / whole install>
- Outbound network: <open / through the gateway only, with which allowed sites>. `cli_scope`: <…>

## Capabilities
| Scenario | Mechanism | Exists? (where confirmed) | Access | Enforced by | If it fails |
|---|---|---|---|---|---|

## Access rules
| Who | May | Enforced by |
|---|---|---|

## Data
| What | Where | Who writes | Duplicate key | Kept for | Backup |
|---|---|---|---|---|---|

## Schedules
| Name | When (time zone) | Wakes the model? | Sends to |
|---|---|---|---|

## Steps
1. <step> → verified by <check>

## Acceptance tests
| # | From scenario | Do | Expect | Evidence |
|---|---|---|---|---|

## Known limitations
## Change log
- <date> v1 approved
```
