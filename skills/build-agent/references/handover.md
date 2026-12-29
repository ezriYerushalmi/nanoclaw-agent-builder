# Handover and maintenance

Give this to the user in their language, in one short message, and save it as `~/.agent-builder/<slug>/guide.md`. Use their agent's real details, not placeholders.

## What to tell them

1. **What it does now:** the scenarios that passed, and where to talk to it.
2. **Try these:** three to five example messages, in their own words.
3. **What it does on its own,** when, and how to pause it. They can ask the agent, or run `bin/ncl tasks pause <task-id> --group <id>`.
4. **What it can't do:** limitations, untested items, and what depends on instructions rather than enforcement.
5. **Its needs:** the computer awake and online, and Docker running.
6. **Costs:** where to see usage and set a limit with the provider.
7. **Next ideas:** one or two natural additions from the interview. Don't push.

## Looking after it

| They want to | How |
|---|---|
| Change behavior or tone, or add an ability | Run `/build-agent` and say what should change |
| Check that it's alive | Send it a message; `bin/ncl status`; `bin/ncl tasks list --group <id>` shows run history |
| Fix it | `/debug` inside the checkout; start with `logs/nanoclaw.error.log` |
| Update NanoClaw | `/update-nanoclaw` inside the checkout. **Not `git pull`**: the update makes a backup, tests, and can roll back |
| Remove someone's access | `bin/ncl members remove` or `bin/ncl roles revoke`; revoke a service's key in the gateway and at the service |
| Remove NanoClaw | `bash nanoclaw.sh --uninstall --dry-run` shows what would go; it deletes data, so back up first |

If the agent was built from a template, change `templates/<slug>/` and restamp. Direct edits to its instructions are overwritten by the next restamp. Memory, chats and connections survive it.

## Backup

What makes the agent *theirs* isn't in Git: NanoClaw ignores `groups/`, `data/`, `store/`, `.env` and everything under `templates/` except its README. A GitHub fork alone is not a backup.

- **Copy:** `.env`, `data/`, `groups/`, `store/` (if present) and `templates/<slug>/`, plus `~/.agent-builder/<slug>/` and `~/.config/nanoclaw/`.
- **Choose an encrypted destination first** (an encrypted disk image, drive or archive whose password only they type). Don't make an unencrypted copy "for now".
- **Stop the service** before copying, so the databases are consistent. The checkout's docs show how for this system. Start it afterwards and check that it answers.
- **The gateway's stored credentials are separate.** Follow its skill, and keep its database and encryption keys together. Otherwise plan to enter the keys again.
- **It contains private conversations and secrets.** Never put it in a public or shared place.

Offer to make the first backup now, to a place they choose. A backup counts only once the copy has been checked. Set up automatic backups only if they ask.

## Reusable template

If the agent was built as a template, it is already reusable. If they'd like to use it elsewhere or share it, first make a clean copy: remove names, personal facts, ids and private addresses; keep credentials out; add a README with what it does, what must be connected and what is custom. Stamp it once as a *separate* test agent (`--new`) with their OK, check that it works, and remove only that test agent. Sharing or publishing is their decision.

An agent changed in place can be exported the same way: collect its instructions, custom skills and tool definitions into the template format in `docs/templates.md`.

If they want custom code kept on GitHub, use a private repository, show them exactly what will be included, and ask before pushing.

## Close

Mark the build `complete` in `progress.md`, with the test results and limitations.
