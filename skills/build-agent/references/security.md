# Security and reliability

Apply what the agent's capabilities call for. A chat-only agent for one person needs little; an agent that touches other people, money, private data or the outside world needs all of it.

## Who enforces what

Be exact with yourself and the user about this. Only the first column is protection.

| Enforced (holds even if the agent is tricked) | Only requested (the agent usually complies) |
|---|---|
| Who can reach it: `--unknown-sender-policy`, `--sender-scope known`, `members`, `roles` | "Only answer the owner" in the instructions |
| Which *accounts* it can use: keys granted in the gateway, per agent or for the whole install (below) | "Don't use X" |
| Which websites it can reach: **only if you turn it on**; by default, any | "Don't send this anywhere" |
| Which files it sees: container isolation, mount allowlist, read-only mounts | "Don't look in that folder" |
| Actions held by the gateway for approval | "Ask me before sending" |
| Separate agents: separate memory, files and conversations | "Don't tell Dana what I said" |

If a "must never" has only the second kind, either remove the access that makes it possible or tell the user it is not guaranteed.

## Defaults

- **Access:** owner only. Strangers are refused, or held for the owner's approval (approving someone adds them **permanently**; `bin/ncl members remove` undoes it). Never set a chat to `public` without explaining that anyone who finds it can talk to the agent and use its abilities.
- **Rights:** one owner. Make someone an admin only if they should approve actions and change the agent.
- **Different audiences, different agents.** One agent shares its memory across all its chats.
- **Services:** read-only first, one account, narrowest scope, granted to as few agents as the gateway allows.
- **Files:** a dedicated folder, read-only. Never a home folder, `.ssh`, password stores or browser profiles.
- **`cli_scope`:** controls what the agent can manage in NanoClaw. The first owner agent may be given `global`. Unless the user wants it to manage other agents, set `group` (`disabled` also stops it from creating reminders): `bin/ncl groups config update --id <id> --cli-scope group`.
- **Data:** kept on this machine. It is *meant* to go only to the AI provider, the chat app and the connected services, but unless the network is restricted nothing technically stops it from going elsewhere. Say this plainly in the plan.

## Is a key per agent, or for the whole install?

Read the installed gateway's skill; they differ. At the time of writing OneCLI grants keys per agent, and Iron Proxy grants them to the whole install. When it is the whole install, **every agent there can use every granted key**: separate agents keep memory and files apart, but not service access. For audiences that must not share it, use a gateway with per-agent grants, a separate NanoClaw install, or don't connect the service. Test it: from the agent that should *not* have access, try a harmless read.

## Approvals

Decide for each action: **free** (harmless, reversible), **ask first**, or **never** (don't connect it).

- Before promising an enforced approval, read the installed gateway's skill to learn what it can hold. Capabilities differ: some keys can only be on or off, and a broad "allow" may let through a request you meant to hold. Then test that the action really waits, both through the normal tool and as a direct request to the same address, and that "no" and no answer both stop it.
- If the gateway can't hold it, the choices are: a read-only credential, a draft the user sends, a host-side extension that enforces it, or an instruction-only "ask first" that the user accepts knowingly. For money, deletion or messages to other people, don't recommend the last one.

## Prompt injection

Anything the agent reads can try to instruct it: web pages, emails, documents, group messages. The instructions tell it to treat these as information, but assume that will sometimes fail. So look at the combination: **reads untrusted content + holds private data + can send outward**. **Assume the third is always true:** the agent has a shell and, by default, open internet access. Holding one action, such as sending email, doesn't stop data from leaving another way.

So when an agent reads untrusted content *and* holds private data, in order of preference:

1. Remove one of the two, or split it into two agents that don't share data.
2. Restrict the network: `NANOCLAW_EGRESS_LOCKDOWN=true` (`docs/SECURITY.md`) sends all traffic through the gateway, **and** the gateway must allow only listed sites or hold the rest for approval. Either one alone isn't enough. It affects every agent on the install and needs a restart, so ask first. If agents then refuse to start, set it back to `false`, restart, and find out why the gateway couldn't join. Then test: a request from the agent to an unrelated harmless site must be blocked or held.
3. If neither fits, write the leak risk in the plan in plain words and let the user decide.

Explain it to the user with an example from their own scenario.

## Reliability

- **Fail visibly.** When a service is down, the agent says so; it doesn't guess or go silent.
- **No duplicates.** Retries, restarts and repeated messages must not record or send twice.
- **Notice silence.** A scheduled job that stopped looks the same as "nothing to report". Show the user how to check (`handover.md`), or plan a regular sign of life if the job matters.
- **Survive restarts.** Records live in the agent's data folder or memory, not only in the conversation.
- **No open fallback.** If the gateway is down, the agent stops. Don't bypass it to "get it working".

## Before handover

- [ ] Stored access settings match the plan (read back, not assumed)
- [ ] An unapproved account was refused, or this is listed as untested
- [ ] No credential appears in the template, instructions, agent config, build notes or anything about to be shared. Search for key *names* and known prefixes, and don't print matches
- [ ] For every key, you know which agents can use it, and the user does too
- [ ] You tested whether the agent can reach an unrelated site, and the plan says so
- [ ] `cli_scope` was read back and matches the plan
- [ ] Every "ask first" was tested with yes and no
- [ ] Every remaining risk is in the plan, in plain words
