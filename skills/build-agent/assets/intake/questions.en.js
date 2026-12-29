window.QUESTIONS = {
  ui: {
    lang: "en", dir: "ltr",
    title: "Let's get to know your agent",
    intro: "A few quick questions, about three minutes. Skip anything you like: a blank answer means “you suggest”.",
    privacy: "This page is only on your computer. Please don't write passwords or keys here.",
    finish: "Done, copy my answers",
    copied: "Copied! Go back to Claude, paste, and press Enter. Claude will ask only about what's still open.",
    copyYourself: "Copy the text below, go back to Claude, paste it and press Enter.",
    resultLabel: "Your answers", resultHeader: "My answers for the agent:", details: "(details)", blank: "(blank, please suggest)",
  },
  sections: [
    { title: "The idea", questions: [
      { id: "purpose", ask: "What would you like your agent to help you with?", text: "long", example: "For example: remember things for me, keep a log, sum up my day, answer my team's questions" },
      { id: "situations", ask: "Describe two or three real situations", hint: "What happens, what do you send it, and what do you get back?", text: "long", example: "When I…, it…" },
      { id: "name", ask: "What should we call it?", hint: "You can decide later.", text: "short" },
    ] },
    { title: "Talking to it", questions: [
      { id: "people", ask: "Who will talk to it?", options: [["me", "Only me"], ["close", "Me and people I trust"], ["team", "A team or customers"], ["unsure", "Not sure"]] },
      { id: "rights", ask: "May the others see everything and change things?", showIf: { people: ["close", "team"] }, options: [["same", "Yes, same as me"], ["chat", "They may only ask"], ["mixed", "It depends on the person"], ["unsure", "Not sure"]], text: "short", example: "Who may do what?" },
      { id: "channel", ask: "Where would you like to chat with it?", options: [["telegram", "Telegram"], ["whatsapp", "WhatsApp"], ["slack", "Slack"], ["discord", "Discord"], ["imessage", "iMessage"], ["email", "Email"], ["other", "Something else"], ["unsure", "You suggest"]], text: "short", example: "Something else? Which?" },
      { id: "whatsapp-number", ask: "Do you have a separate number for its WhatsApp?", hint: "With your own number, WhatsApp may block the account, and only you can talk to the agent.", showIf: { channel: ["whatsapp"] }, options: [["separate", "Yes, or I can get one"], ["own", "Only my own number"], ["unsure", "Not sure"]] },
    ] },
    { title: "What it can do", questions: [
      { id: "information", ask: "What will it need to know or reach?", many: true, options: [["messages", "Only what I send it"], ["calendar", "Calendar"], ["mail", "Email"], ["files", "Files or documents"], ["web", "The internet"], ["service", "Another app, site or device"]], text: "short", example: "Which ones exactly?" },
      { id: "media", ask: "Will you send it more than text?", many: true, options: [["photos", "Photos"], ["voice", "Voice messages"], ["documents", "Documents"]] },
      { id: "actions", ask: "May it do things outside the chat, such as sending or booking?", options: [["none", "No, only answer me"], ["ask", "Yes, but ask me first"], ["some", "Small things on its own"], ["unsure", "You suggest"]] },
      { id: "proactive", ask: "Should it ever write to you first?", many: true, options: [["never", "No"], ["reminders", "Reminders"], ["summary", "A regular summary"], ["alerts", "When something happens"]] },
      { id: "timing", ask: "When is a good time, and when must it stay quiet?", showIf: { proactive: ["reminders", "summary", "alerts"] }, text: "short", example: "For example: mornings at 8, never after 10 pm" },
    ] },
    { title: "Its character", questions: [
      { id: "style", ask: "How should it talk?", many: true, options: [["friendly", "Friendly"], ["businesslike", "Businesslike"], ["funny", "With humor"], ["short", "Short answers"], ["detailed", "Detailed answers"], ["emojis", "With emojis"]] },
      { id: "never", ask: "Is there anything it must never do or say?", text: "short" },
    ] },
    { title: "Practical things", questions: [
      { id: "provider", ask: "Which AI account do you already have?", only: "fresh", options: [["claude", "Claude"], ["chatgpt", "ChatGPT"], ["other", "Another one"], ["none", "None"], ["unsure", "Not sure"]] },
      { id: "budget", ask: "How much may it cost per month, beyond what you already pay?", options: [["zero", "Nothing extra"], ["low", "A little"], ["open", "Whatever it needs, within reason"], ["unsure", "You suggest"]], text: "short", example: "A maximum amount, if you have one" },
      { id: "computer", ask: "Is this computer on all the time?", hint: "The agent works only while its computer is on.", only: "fresh", options: [["always", "Yes"], ["sometimes", "Not always"], ["another", "I have another one that is"]] },
      { id: "level", ask: "How should Claude explain things to you?", options: [["simple", "Simply, without technical terms"], ["some", "Some detail is fine"], ["technical", "I'm technical"]] },
      { id: "more", ask: "Anything else worth knowing?", text: "long" },
    ] },
  ],
};
