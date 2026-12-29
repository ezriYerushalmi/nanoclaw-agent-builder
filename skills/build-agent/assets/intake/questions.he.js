window.QUESTIONS = {
  ui: {
    lang: "he", dir: "rtl",
    title: "בואו נכיר את הסוכן שלך",
    intro: "כמה שאלות קצרות, בערך שלוש דקות. אפשר לדלג על כל שאלה: תשובה ריקה פירושה ״תציעו לי״.",
    privacy: "הדף נמצא רק במחשב שלך. לא לכתוב כאן סיסמאות או מפתחות.",
    finish: "סיימתי, להעתיק את התשובות",
    copied: "התשובות הועתקו! עכשיו לחזור ל-Claude, להדביק וללחוץ Enter. הוא ישאל רק על מה שעדיין פתוח.",
    copyYourself: "יש להעתיק את הטקסט שלמטה, לחזור ל-Claude, להדביק וללחוץ Enter.",
    resultLabel: "התשובות שלך", resultHeader: "התשובות שלי לגבי הסוכן:", details: "(פירוט)", blank: "(ריק, אשמח להצעה)",
  },
  sections: [
    { title: "הרעיון", questions: [
      { id: "purpose", ask: "במה הסוכן יעזור לך?", text: "long", example: "למשל: לזכור דברים בשבילי, לנהל רישום, לסכם לי את היום, לענות על שאלות של הצוות" },
      { id: "situations", ask: "שניים או שלושה מצבים אמיתיים שבהם הוא יעזור", hint: "מה קורה, מה שולחים לו, ומה מקבלים בחזרה?", text: "long", example: "כש…, הוא…" },
      { id: "name", ask: "איך נקרא לו?", hint: "אפשר להחליט אחר כך.", text: "short" },
    ] },
    { title: "השיחה איתו", questions: [
      { id: "people", ask: "מי ידבר איתו?", options: [["me", "רק אני"], ["close", "אני ואנשים קרובים"], ["team", "צוות או לקוחות"], ["unsure", "עוד לא ברור לי"]] },
      { id: "rights", ask: "האם האחרים יכולים לראות הכול ולשנות דברים?", showIf: { people: ["close", "team"] }, options: [["same", "כן, בדיוק כמוני"], ["chat", "רק לשאול"], ["mixed", "תלוי במי"], ["unsure", "עוד לא ברור לי"]], text: "short", example: "מי יכול לעשות מה?" },
      { id: "channel", ask: "איפה נוח לך לדבר איתו?", options: [["telegram", "Telegram"], ["whatsapp", "WhatsApp"], ["slack", "Slack"], ["discord", "Discord"], ["imessage", "iMessage"], ["email", "אימייל"], ["other", "משהו אחר"], ["unsure", "תציעו לי"]], text: "short", example: "משהו אחר? מה?" },
      { id: "whatsapp-number", ask: "יש לך מספר נפרד בשביל ה-WhatsApp שלו?", hint: "עם המספר האישי, WhatsApp עלולה לחסום את החשבון, ורק לך תהיה אפשרות לדבר עם הסוכן.", showIf: { channel: ["whatsapp"] }, options: [["separate", "כן, או שאפשר להשיג"], ["own", "רק המספר האישי"], ["unsure", "עוד לא ברור לי"]] },
    ] },
    { title: "מה הוא יודע לעשות", questions: [
      { id: "information", ask: "לאיזה מידע הוא יצטרך גישה?", many: true, options: [["messages", "רק מה שאשלח לו"], ["calendar", "יומן"], ["mail", "אימייל"], ["files", "קבצים או מסמכים"], ["web", "האינטרנט"], ["service", "אפליקציה, אתר או מכשיר אחר"]], text: "short", example: "אילו בדיוק?" },
      { id: "media", ask: "יישלחו אליו גם דברים שאינם טקסט?", many: true, options: [["photos", "תמונות"], ["voice", "הודעות קוליות"], ["documents", "מסמכים"]] },
      { id: "actions", ask: "האם הוא יכול לבצע פעולות מחוץ לצ'אט, כמו לשלוח או להזמין?", options: [["none", "לא, רק לענות לי"], ["ask", "כן, אבל לשאול אותי קודם"], ["some", "דברים קטנים לבד"], ["unsure", "תציעו לי"]] },
      { id: "proactive", ask: "האם הוא יכתוב לך מיוזמתו?", many: true, options: [["never", "לא"], ["reminders", "תזכורות"], ["summary", "סיכום קבוע"], ["alerts", "כשמשהו קורה"]] },
      { id: "timing", ask: "מתי מתאים, ומתי הוא חייב להיות בשקט?", showIf: { proactive: ["reminders", "summary", "alerts"] }, text: "short", example: "למשל: כל בוקר ב-8, לא אחרי 22:00, לא בשבת" },
    ] },
    { title: "האופי שלו", questions: [
      { id: "style", ask: "איך הוא ידבר?", many: true, options: [["friendly", "חברי"], ["businesslike", "ענייני"], ["funny", "עם הומור"], ["short", "תשובות קצרות"], ["detailed", "תשובות מפורטות"], ["emojis", "עם אימוג'ים"]] },
      { id: "never", ask: "יש משהו שאסור לו לעשות או להגיד?", text: "short" },
    ] },
    { title: "דברים מעשיים", questions: [
      { id: "provider", ask: "איזה חשבון AI כבר יש לך?", only: "fresh", options: [["claude", "Claude"], ["chatgpt", "ChatGPT"], ["other", "אחר"], ["none", "אין"], ["unsure", "עוד לא ברור לי"]] },
      { id: "budget", ask: "כמה הוא יכול לעלות בחודש, מעבר למה שכבר משולם היום?", options: [["zero", "בלי תוספת"], ["low", "קצת"], ["open", "כמה שצריך, במידה סבירה"], ["unsure", "תציעו לי"]], text: "short", example: "סכום מקסימלי, אם יש" },
      { id: "computer", ask: "המחשב הזה דולק כל הזמן?", hint: "הסוכן עובד רק כשהמחשב שלו דולק.", only: "fresh", options: [["always", "כן"], ["sometimes", "לא תמיד"], ["another", "יש לי מחשב אחר שדולק תמיד"]] },
      { id: "level", ask: "איך Claude יסביר לך דברים?", options: [["simple", "בפשטות, בלי מונחים טכניים"], ["some", "קצת פירוט זה בסדר"], ["technical", "יש לי רקע טכני"]] },
      { id: "more", ask: "עוד משהו שכדאי לדעת?", text: "long" },
    ] },
  ],
};
