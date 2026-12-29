# Interview guide

The goal is to understand the agent well enough to design it, with as little effort from the user as possible: **the easy questions together on one page, then a short conversation only about what needs thought.**

## 1. The question page

Use it for a new agent, unless the user prefers to talk, already described the agent in detail, or can't open a browser on this computer (for example over SSH or from a phone). Then ask the same things in the chat; see "Without the page".

1. **Language.** The one you are speaking with them (`SKILL.md`, "Their language"): only the command means English. `assets/intake/` has `questions.he.js` and `questions.en.js`. For another language, translate `questions.en.js` into `$HOME/agent-builder-intake/questions.js` (create the folder; write `$HOME`, since `~` inside quotes fails): translate the visible text, set `lang` and `dir`, and keep every `id`, option value, `showIf` and `only` unchanged. If Node is available, check the file with `node --check`.
2. **Skip what you know.** List the ids already answered in the chat or visible on the machine. For `people`, `channel` and `proactive` add the option value, such as `people=team`, because follow-up questions depend on it. Use `fresh` when NanoClaw isn't installed yet, otherwise `existing`.
3. **Open it:**

   ```bash
   bash "<this skill's folder>/scripts/open-intake.sh" "<questions file>" fresh name,people=team
   ```

   If it says `opened: no`, give them the page's path to open themselves, or continue in the chat. If they say the page is blank or blocked, don't troubleshoot it; continue in the chat.
4. **Tell them**, in their language: "I opened a short page with a few quick questions, about three minutes. Skip whatever you like. At the end press the button, come back here and paste." Then wait. Mention once that they can also just answer here.
5. **When they paste**, save the answers to `requirements.md` right away (no name yet: use a free working slug such as `my-agent`, and rename the folder once the name is chosen, before anything is built). Then run `scripts/open-intake.sh --done`. If they closed the page before finishing, run the command in step 3 again; most browsers keep what was typed.

The answers are the user's own words about what they want. They don't approve anything: installing, spending and connecting still need the plan. If a password or key slipped in, treat it as in `SKILL.md`, rule 1, and don't save it. The browser may keep what was typed on the page until the next time the page is used, so also ask them to delete it there before you run `--done`.

## 2. Going deeper in the chat

First show that you read it: two or three sentences on the agent as you understand it. Then look for what is still open, and ask only that, one question at a time, most important first:

- **Scenarios** without a clear trigger or result (see below)
- **Consequences** of an answer: other people, private data, actions outside the chat, a service whose access you must check
- **Contradictions,** such as "only answer me" together with a scenario that sends messages
- **Blank or "you suggest"** where a wrong guess would matter. Otherwise choose a default and list it as an assumption

Never repeat a question the page already answered. A simple agent often needs no more than one to three questions here; if nothing is open, go straight to the summary. A complex one gets a real conversation, using the table below.

### If they have no clear idea

Ask what part of their week is repetitive, easy to forget or annoying. Then offer three or four *varied* examples suited to what you know about them, such as: keeping track of something they send it, a short summary at a set time, answering a group's recurring questions, watching something and alerting them, drafting text in their style, looking things up in their own documents. Recommend one that would be useful within a day.

### Turning stories into scenarios

Rewrite each story as: **When** ‹trigger›, **it** ‹does this›, **and I can tell it worked because** ‹visible result›. If the result is vague, ask about that. With three or more scenarios, ask which matters most; it gets built first. Otherwise start with the first. These scenarios later become the acceptance tests.

## 3. What to find out

The page gives a first answer to most of these topics; the table says what to complete. For each one: already known → skip. Can be looked up → look it up. Safe default and low stakes → apply it and list it in the summary as an assumption. Otherwise ask.

Go deep only where a scenario involves other people, private data, outside services, actions, or running unattended.

| Topic | Ask when | What to find out | Default |
|---|---|---|---|
| **People** | They mention anyone else, or a group | Only them, or others? Who may only chat, and who may see private data or change things? What happens when a stranger writes? | Owner only; strangers get no access |
| **Channel** | Always | Where they already chat; direct chat or group; in groups, answer everything or only when addressed. **Before the plan**, read the channel skill's requirements and warnings and settle anything that changes the plan (for WhatsApp: a separate number, or their own with its ban risk and self-chat limits) | Whatever is already connected; otherwise the app they use daily, if supported |
| **Language and personality** | They care about style, or others will talk to it; otherwise confirm in the summary | Language(s), tone, reply length, emojis, humor, things it must never do or say | Their language, friendly, short |
| **Information** | A scenario needs facts the agent won't get in the message | Where it lives today, how fresh it must be, read-only or changeable, how private | Read-only, minimum needed |
| **Outside services** | A scenario touches another app, device or site | Which service and account, what exactly it reads or changes, do they have access rights | Read-only first |
| **Actions** | It changes something outside the chat | Which actions may run alone, which need a yes each time, which are never allowed | Ask before each action |
| **Proactive messages** | It should ever write first | What triggers it, when, how often is too often, quiet hours, time zone, what to do when there is nothing to report | Off unless a scenario needs it; silent when nothing to report |
| **Memory and records** | It must remember things over time | Notes and preferences, or exact records to count and search? How long to keep them? Can they be corrected or deleted? | Built-in memory |
| **Photos, voice, documents** | A scenario includes them | Which kinds, what should happen with each | None |
| **AI provider and budget** | Fresh install, or a new paid service; one combined question | A subscription or API account they already have; a comfortable monthly limit; any requirement to keep data local | Reuse the installed provider, or what they already pay for |
| **Where it runs** | Fresh install | Is this computer always on? If not: accept offline hours, or another machine? | This computer |

### Asking well

- Ask about life, not technology. "Should it be able to change your calendar, or only look?" rather than "read or write scope?"
- Give a consequence with each option: "It asks you first (safer)" / "It just does it (faster; mistakes reach other people)".
- If two answers conflict (for example "fully automatic" and "never make a mistake"), point it out kindly and ask which matters more.
- If they mention something regulated or high-stakes (medical, legal, financial, children, other people's private data), ask what the agent must *not* do, and plan for human confirmation.
- Never ask them to pick a database, protocol, container setting or library. That's your job.

## Without the page

Introduce yourself in two sentences, then ask, one at a time: what they'd like help with; two or three real situations (what happens, what they send, what they get back); what to call it. For a simple agent, about five more: channel, when it may write first, AI provider together with budget, whether this computer stays on, and any gap in the scenarios. Assume the rest (owner only, friendly and short) and let them correct it in the summary.

## Choosing the name

Make a slug from the name: lowercase ASCII letters, digits and single hyphens. Transliterate other scripts (נועה → `noa`). Keep the display name exactly as they wrote it. No name yet? Suggest two or three in the summary.

## Closing the interview

Read back a short summary: who it's for, the scenarios, the channel, what it may and may not do, and **your assumptions, marked as such**. Ask: "Did I get that right? What's missing?" Update `requirements.md` and continue.

For the **Enhance** route, skip the page and the opening. Read the agent's current instructions and settings, tell them what you see in two sentences, and ask what should be different. Interview only the topics the change touches.
