# <Agent name> — build plan

_Created <date> · Checkout: <path, filled in during phase 4>_

## In one sentence

<Who it serves, where, and what it does.>

## What it does (acceptance scenarios)

Write each as "When ___, it ___." Mark the first-milestone ones with ⭐.

- ⭐ When <I send a photo of my lunch>, it <replies with an estimate and logs it once>.
- When …

## People and access

- Owner: <name>, on <channel> as <handle; filled in during setup>
- Others: <who, and chat-only or allowed to change things>
- Strangers: <ignored / polite refusal>

## Channel

<Channel, which account or number, dedicated or personal, and the decision on any risk.>

## Model

<Provider, subscription or API, image or voice needs. Credentials are entered by the owner in the installer or gateway only.>

## Data

<Each source: where it lives, how sensitive it is, and whether it's needed for the first milestone.>

## Actions with side effects

<Each action, plus the preview and confirmation rule. "None" is fine.>

## Proactive messages and schedules

<Each job: what it sends, when, how often. Time zone: <tz>. Quiet hours: <…>.>

## Personality

<Tone, language, reply length, emojis, things it must never do.>

## Safety decisions

<Each risk raised in the interview and what the owner chose.>

## Setup steps (NanoClaw)

Only list skills that exist in the checkout's `.claude/skills/`.

1. Fork or clone NanoClaw to <path>
2. `bash nanoclaw.sh` (user's terminal): agent name <…>, runtime <…>, channel <…>
3. `/add-<channel>` + `/manage-channels` (if setup didn't connect it)
4. <provider skill, if any>
5. <tool skills, one per capability>
6. Personality → `groups/<folder>/CLAUDE.md`
7. Schedules → `ncl tasks create` × <n>
8. End-to-end test of the ⭐ scenarios

## First milestone

<The smallest useful version: one channel, one or two scenarios, owner only.>

## Next two milestones

1. <…>
2. <…>

## Known issues

<Filled in during testing. "None" if none.>
