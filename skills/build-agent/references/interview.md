# Interview guide

Ask in American English, one topic at a time, in this order. The bullets under each topic are follow-ups: use them only when the answer is vague. Offer examples so they're never stuck on a blank page. Skip anything they've already answered.

Open with something like: "Let's figure out what your agent should do. There are no wrong answers, and 'I'm not sure' is totally fine. I'll suggest something."

## 1. The job

"Picture a normal day with your agent. What does it do for you? Give me two or three real examples."

- Examples to offer: "I text it what I ate and it keeps a log", "every morning it sends me my calendar and the weather", "I forward it a receipt and it tracks my spending", "it answers my family's questions about the weekly schedule".
- Ask which one example matters most. That one becomes the first milestone.

## 2. Name

"What should we call it?" Offer two or three fun suggestions based on the job. Use the name to make the slug for `~/.agent-builder/<agent-slug>/` (lowercase, hyphens).

## 3. People

"Who's going to talk to it? Just you, or your partner, family or a team?"

- "Who's allowed to change things (log data, trigger actions), and who can only chat?"
- "What should happen if a stranger messages it?" Default: ignore them, or reply politely that it's private.

## 4. Where you talk to it

"Where do you want to chat with it? Telegram, WhatsApp, Slack, Discord, iMessage, email, or something else?"

- Recommend Telegram for the easiest start (a free bot token, no phone number needed).
- WhatsApp: "Do you have a spare number or SIM you can use? Using your personal number risks getting it banned."

## 5. What it needs to know

"What information does it need? For example your calendar, notes, files, a fitness watch, a smart scale, or nothing at all."

- "Where does that information live today?" and "How private is it?" (health, money and private messages count as sensitive)

## 6. What it's allowed to do

"Should it only answer you, or also do things in the world, like send messages to other people, create calendar events or post somewhere?"

- For anything with side effects, explain that it will show a preview and wait for your OK before acting.

## 7. Reaching out on its own

"Should it ever message you first, like reminders, a daily summary or alerts?"

- "How often is too often?"
- "Any quiet hours, like at night, during work or on weekends and holidays?"
- "What time zone are you in?"

## 8. The brain (model)

"Which AI service do you already pay for or want to use? A Claude subscription, an Anthropic API key, ChatGPT or OpenAI, or a local model?"

- The default is Claude through NanoClaw's standard setup.
- "Does it need to understand photos or voice notes?"

## 9. The computer it runs on

"Where will it live? It needs a computer that stays on: a Mac or PC at home, a home server or a cloud machine."

- Since this walkthrough installs on the current machine, confirm this machine stays on and awake. If it's a laptop that sleeps, explain that the agent is offline while it sleeps.

## 10. Personality

"Last one, and the fun one: how should it talk to you?"

- Tone (friendly, dry, coach-like, professional), language, how long its replies are, emojis yes or no, humor.
- "Anything it must never do or say?" (for example: no medical diagnoses, never share my info with others, never swear)

## Safety defaults

Mention only the ones that apply. Say each in one plain sentence, recommend the safe default, and let the user decide.

- **Personal WhatsApp number:** may get banned for bot-like behavior. Use a dedicated number.
- **Acting in the world:** every action with side effects needs a preview and the owner's explicit OK, which expires if not given.
- **Other people in the chat:** they can talk to it but can't change the owner's data or trigger actions, unless the owner decides otherwise.
- **Sensitive data:** stays on this machine. The agent only sees what it needs.
- **Passwords and keys:** never in the agent's files, instructions or chat. NanoClaw's credential gateway adds them on the way out, so the agent itself never holds them.
- **Proactive messages:** start with fewer. It's easy to add more later, and annoying agents get muted.
- **Personality isn't security:** the instructions file shapes how it behaves; who can do what is enforced by NanoClaw's settings (`/manage-channels`, roles), so set those up too.
