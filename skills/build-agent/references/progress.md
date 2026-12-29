# Saving progress and resuming

One folder per agent: `~/.agent-builder/<agent-slug>/`. Create it private (`umask 077` before `mkdir -p`). No secrets, ever.

| File | Holds | Save when |
|---|---|---|
| `requirements.md` | Language, technical level, answers by topic, assumptions (marked), scenarios, open questions | After every answered topic |
| `plan.md` | Approved plan and design, change log (`plan-template.md`) | On approval and on every change |
| `progress.md` | Current state and steps, below | After every verified step |
| `backup/<timestamp>/` | Copies of anything you changed that existed before | Before the change |

The slug must be free everywhere, not only here: see "Choosing the slug" in `build.md`.

While the question page is open, before there is a slug, `~/agent-builder-intake/` holds it. If it is still there at the start of a run and no build is in progress, ask whether they finished the page and want to paste the answers, or want it opened again.

## progress.md

```markdown
# <Agent name>: progress
Status: interviewing | planned | approved | installing | building | testing | complete
Route: fresh | new-agent | enhance
Checkout: <absolute path>
Agent group: <id, folder>            (one line per agent, if several)
Template: <templates/slug, or none>  (one line per agent, if several)
Gateway: <kind>   Provider: <name>   Channel: <type>
Next: <one sentence>

## Steps
- [x] <step> | evidence: <what was checked, when> | recheck: <read-only command>
- [~] <step> | started, not verified: <what to look at first>
- [ ] <step>

## Resources created
- <kind>: <name> = <id>

## Test results
| # | Scenario | Result | Evidence | Date |

## Limitations and follow-ups
```

Mark a step `[~]` *before* doing something that changes state, and `[x]` after verifying. An interruption then leaves an honest trail.

## Resuming

1. Read all three files. Speak in the saved language.
2. If the service isn't answering, start it first (ask them to open Docker if needed). "Can't check" is not "missing".
3. Verify reality before trusting the checkmarks. Run `scripts/inspect.sh <checkout>`, then the `recheck` commands of the steps the next one depends on.
4. Reconcile. **Reality wins:**
   - Marked done but missing → tell the user, reopen the step.
   - Marked `[~]` → find out whether it took effect *before* running it again.
   - Exists but not recorded → match it by name and id; record it if it is yours, ask if you're unsure.
   - A schedule step was interrupted → it may already be live and sending. Look before anything else: find it (`build.md` §7), pause it, check its run history, and tell the user if it has been sending.
   - Checkout moved or updated → find it again, and re-check the commands the remaining steps use.
5. Say in two sentences what is done and what is next, and continue. Don't repeat the interview or ask for approval again unless the plan must change.

A build saved by an older version of this skill may have only `plan.md` and `progress.md`, with eight phases. Use its answers, extract the requirements from the plan, and convert the steps after checking them. Check its personality step in particular: older versions wrote it to `groups/<folder>/CLAUDE.md`, which NanoClaw overwrites. The original text may survive in the plan; move it to the right place (`personality-template.md`).
