# Interview guide

The goal is to understand the agent well enough to design it, with as few questions as possible. This is a conversation, not a form.

## Opening: three questions

Introduce yourself in two sentences: you'll figure out together what the agent should do, show a plan, then build it. Then ask, one at a time (start with question 2 if they aren't sure what they want yet; a name is easier afterwards):

1. **"What would you like to call your agent?"** Offer to come back to it later. Make a slug from it: lowercase ASCII letters, digits and single hyphens. Transliterate other scripts (נועה → `noa`). Keep the display name exactly as they wrote it.
2. **"What would you like it to help you with?"**
3. **"Tell me about two or three real situations where you'd use it. What happens, what do you send it, and what do you get back?"**

If they already said some of this, confirm it instead of asking.

### If they have no clear idea

Ask what part of their week is repetitive, easy to forget or annoying. Then offer three or four *varied* examples suited to what you know about them, such as: keeping track of something they send it, a short summary at a set time, answering a group's recurring questions, watching something and alerting them, drafting text in their style, looking things up in their own documents. Recommend one that would be useful within a day.

### Turning stories into scenarios

Rewrite each story as: **When** ‹trigger›, **it** ‹does this›, **and I can tell it worked because** ‹visible result›. If the result is vague, ask about that. With three or more scenarios, ask which matters most; it gets built first. Otherwise start with the first. These scenarios later become the acceptance tests.

## Requirements: ask only what matters

Go through the topics below. For each one: already known → skip. Can be looked up → look it up. Safe default and low stakes → apply it and list it in the summary as an assumption. Otherwise ask.

A simple agent (one person, chat only, no outside services) should need about five more questions: channel, when it may write first, AI provider together with budget, whether this computer stays on, and any gap in the scenarios. Assume the rest (owner only, friendly and short) and let them correct it in the summary. Go deep only where a scenario involves other people, private data, outside services, actions, or running unattended.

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

## Closing the interview

Read back a short summary: who it's for, the scenarios, the channel, what it may and may not do, and **your assumptions, marked as such**. Ask: "Did I get that right? What's missing?" Update `requirements.md` and continue.

For the **Enhance** route, skip the opening. Read the agent's current instructions and settings, tell them what you see in two sentences, and ask what should be different. Interview only the topics the change touches.
