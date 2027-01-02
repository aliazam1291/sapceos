import { dossierFacts } from "./juno-facts";

/**
 * What Juno can answer on any page, at any hour. She is not a chat model: each
 * answer below is written from facts already on the site, and she picks the one
 * that fits the question. No question leaves the visitor's browser.
 * `asks` is the words people use for it. Add an answer by adding a row.
 */
export type Answer = { id: string; asks: string; say: string; go?: { label: string; href: string }; then?: string[] };

const { role, org, email, calendly, lookingFor, openTo, degree, school, cgpa, resume, awaiting } = dossierFacts;

export const answers: Answer[] = [
  { id: "hello", asks: "hello hi hey namaste good morning evening yo", say: "Hello. I’m Juno, Ali’s co-pilot. Ask me about the work, the experience, or how to reach Ali.", then: ["best", "looking", "call"] },
  { id: "you", asks: "who are you juno what are you robot bot ai chatgpt real human jarvis", say: "I’m Juno. I answer from what Ali has written on this site, and nothing else, so I won’t make things up. I’m here day and night.", then: ["ali", "best", "site"] },
  { id: "ali", asks: "who is ali about tell me introduce yourself summary background bio", say: `Ali Azam Kazmi is ${role} at ${org} in New Delhi: a product owner who also designs and builds. Ali owns three products at work and runs DumbMoney.`, go: { label: "About Ali", href: "/about" }, then: ["best", "journey", "looking"] },
  { id: "looking", asks: "looking for role job hire hiring open opportunity available position want next recruiter", say: `${lookingFor}. ${openTo}.`, go: { label: "For recruiters", href: "/hire" }, then: ["resume", "call", "notice"] },
  { id: "resume", asks: "resume cv résumé pdf download", say: "One page, as a PDF.", go: { label: "Open the résumé", href: resume }, then: ["experience", "call"] },
  { id: "call", asks: "call book meeting schedule calendly talk slot interview", say: "Pick any free time and it’s booked.", go: { label: "Book a call", href: calendly }, then: ["email", "resume"] },
  { id: "email", asks: "email contact reach message mail write phone number linkedin get in touch", say: `Email is best: ${email}.`, go: { label: "Write to Ali", href: `mailto:${email}` }, then: ["call", "resume"] },
  { id: "best", asks: "best work project proudest biggest result impact achievement success strongest numbers metrics outcome shop mappls billing renewals", say: "Mappls Shop. Renewals used to be billed by hand. Now customers renew and pay for themselves: 4× collections and 80% less manual work.", go: { label: "How it was done", href: "/missions/mappls-shop-admin" }, then: ["projects", "how", "dumbmoney"] },
  { id: "projects", asks: "projects work portfolio products shipped built show all", say: "Every project has its own page: the problem, what was decided, what Ali owned and what was measured.", go: { label: "All projects", href: "/missions" }, then: ["best", "intouch", "indane"] },
  { id: "intouch", asks: "intouch operations app vehicles", say: "Mappls Intouch is one of the three products Ali owns. It has 10,000+ active vehicles on it, with room for 50,000.", go: { label: "Read about Intouch", href: "/missions/intouch" }, then: ["indane", "best"] },
  { id: "indane", asks: "indane yatra mitra roles rating google play store indian oil", say: "Indane Yatra Mitra shows each person only what they answer for. It was rated 4.5 out of 5 on Google Play, from 12 reviews in November 2026.", go: { label: "Read about it", href: "/missions/indane-yatra-mitra" }, then: ["intouch", "best"] },
  { id: "dumbmoney", asks: "dumbmoney dumb money company startup founder cpo business coupon venture own", say: "DumbMoney is Ali’s own company, started with Akshat Somani. It finds coupon codes and checks each one before it goes live.", go: { label: "The DumbMoney story", href: "/dumbmoney" }, then: ["watchsense", "studio"] },
  { id: "watchsense", asks: "watchsense watch sense crm shops building now currently", say: "WatchSense is what Ali is building now. It helps shops remember their customers and win them back.", go: { label: "See it live", href: "https://watchsensecrm.com" }, then: ["dumbmoney", "projects"] },
  { id: "studio", asks: "smaak studio design freelance brand logo website poster client clients designer ui", say: "Smaak.ux is Ali’s design studio: websites, brands and apps for 10+ clients.", go: { label: "See the design work", href: "/studio" }, then: ["price", "email"] },
  { id: "price", asks: "price cost charge rate freelance quote budget much", say: "That depends on the work, so there is no price list here. Send a few lines about it and Ali will answer.", go: { label: "Ask for a quote", href: `mailto:${email}?subject=Freelance%20work` }, then: ["studio", "call"] },
  { id: "journey", asks: "journey story start career path history timeline experience years worked companies jobs", say: `Engineering in Chennai, a festival for 20,000 people, two internships, a studio, then ${org}: joined as a developer in September 2024, doing product work from March 2025, promoted in July 2026.`, go: { label: "Every role", href: "/mission-history" }, then: ["pm", "education", "resume"] },
  { id: "experience", asks: "experience years senior level how long", say: `At ${org} since September 2024, doing product work since March 2025. Before that, two internships in 2023 and a freelance studio that is still open.`, go: { label: "Every role", href: "/mission-history" }, then: ["journey", "pm"] },
  { id: "pm", asks: "product manager pm title owner why move engineer switch prd requirements stakeholder", say: `The title is ${role}. The work is product work: requirements, user flows, product documents and releases for three products.`, go: { label: "How Ali decides", href: "/decisions" }, then: ["how", "tech"] },
  { id: "how", asks: "how process method approach decide work way think prioritise", say: "Four steps. Find the decision nobody has made, draw it before writing much, build it with the team, then check what happened.", go: { label: "Seven real decisions", href: "/decisions" }, then: ["best", "writing"] },
  { id: "tech", asks: "technical code coding programming skills stack react angular typescript languages engineer", say: "Yes, Ali still writes code: React, Angular, TypeScript and Node, plus Figma for design.", go: { label: "What each project used", href: "/flight-data" }, then: ["ai", "pm"] },
  { id: "ai", asks: "ai claude chatgpt gemini vibe agents llm artificial intelligence", say: "Every day. Ali prototypes with AI coding tools, writes about AI products, and made free tools for Claude Code.", go: { label: "Writing on AI", href: "/writing" }, then: ["tools", "site"] },
  { id: "education", asks: "education study college university degree school cgpa srm", say: `${degree} at ${school}, with a CGPA of ${cgpa}.`, go: { label: "Education and roles", href: "/mission-history" }, then: ["certificates", "journey"] },
  { id: "certificates", asks: "certificate certification google aws ux course", say: "Google’s four UX certificates, two from AWS Academy, and Technical Product Management from Aha!.", go: { label: "See them", href: "/about" }, then: ["education", "tech"] },
  { id: "where", asks: "where location based city live relocate remote delhi india", say: `New Delhi, and ${openTo.replace(/^./, (c) => c.toLowerCase())}.`, go: { label: "For recruiters", href: "/hire" }, then: ["looking", "call"] },
  { id: "notice", asks: "notice period salary ctc compensation joining date start expected pay package references", say: `I don’t have that one. ${awaiting} It’s best to ask directly.`, go: { label: "Ask Ali", href: `mailto:${email}?subject=A%20question%20about%20a%20role` }, then: ["call", "looking"] },
  { id: "tools", asks: "tools free calculator generator rice user story sprint prd template", say: "Eleven free tools for product work and Claude Code. No sign-up.", go: { label: "Open the tools", href: "/tools" }, then: ["writing", "play"] },
  { id: "writing", asks: "writing blog article essay read write posts", say: "Case studies of other people’s products, and guides on AI and product work.", go: { label: "All writing", href: "/writing" }, then: ["tools", "how"] },
  { id: "play", asks: "play game fun fly jet bored", say: "Good. I fly in that one. Twelve jets, each carrying a real problem.", go: { label: "Take off", href: "/fly" }, then: ["tools", "site"] },
  { id: "site", asks: "site website built made this next.js three.js 3d", say: "Ali designed this site and built it with Claude. Next.js, TypeScript and a lot of 3D drawn in code.", go: { label: "The site in numbers", href: "/flight-data" }, then: ["tech", "play"] },
  { id: "thanks", asks: "thanks thank you bye great cool nice awesome", say: "Any time. I don’t sleep.", then: ["call", "play"] },
  { id: "joke", asks: "joke funny laugh", say: "A tangle walks into a sprint planning. It leaves as eleven tickets.", then: ["how", "play"] },
];

const dull = new Set("a an the is are was were do does did of to in on at for and or i you he she they it his her their my me your can could would will tell please show give with what whats who how when where why which has have had ali alis azam kazmi about any some this that be take go open see know want".split(" "));
const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .split(/[^a-z0-9.+]+/)
    .map((w) => w.replace(/^\.|\.$/g, ""))
    .filter(Boolean);
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ies|es|s|ed)$/, "") : w);

const index = answers.map((a) => ({ a, keys: new Set(words(a.asks).map(stem)) }));
const often = new Map<string, number>();
for (const { keys } of index) for (const k of keys) often.set(k, (often.get(k) ?? 0) + 1);

/** Short questions made only of small words, which the matching would throw away. */
const whole: [RegExp, string][] = [
  [/^(who|what) are you|^are you (real|an? )|your name/, "you"],
  [/^(who is|whos|about|tell me about) (ali|he|him|this|you)\b(?!.*(compan|stud|product))/, "ali"],
  [/how (can|do) i (reach|contact)|get in touch/, "email"],
  [/^why (should|hire)|why ali/, "best"],
];

/** The answer that fits, or null when none does. Rarer words count for more. */
export function ask(question: string): Answer | null {
  const plain = words(question).join(" ");
  const fixed = whole.find(([r]) => r.test(plain));
  if (fixed) return answers.find((a) => a.id === fixed[1])!;
  const q = [...new Set(words(question).filter((w) => !dull.has(w)).map(stem))];
  let best: Answer | null = null, top = 0;
  for (const { a, keys } of index) {
    let n = 0;
    for (const w of q) {
      const hit = keys.has(w) ? w : w.length > 3 ? [...keys].find((k) => k.length > 3 && (k.startsWith(w) || w.startsWith(k))) : undefined;
      if (hit) n += 1 / often.get(hit)!;
    }
    if (n > top) [best, top] = [a, n];
  }
  return best;
}

export const starters = ["best", "looking", "journey", "resume", "play"];
export const label: Record<string, string> = {
  best: "What’s the best work?", looking: "What role is Ali after?", journey: "Tell me the story", resume: "Show me the résumé", play: "Something fun",
  call: "Book a call", notice: "Notice period?", email: "How do I get in touch?", projects: "See every project", how: "How does Ali work?",
  dumbmoney: "What is DumbMoney?", watchsense: "What’s being built now?", studio: "Design work", price: "What does it cost?", intouch: "Tell me about Intouch",
  indane: "And Indane Yatra Mitra?", pm: "Is Ali a product manager?", education: "Education", experience: "How much experience?", writing: "Something to read",
  tech: "Can Ali code?", ai: "And AI?", tools: "Free tools", site: "How was this made?", certificates: "Certificates", ali: "Who is Ali?",
};
