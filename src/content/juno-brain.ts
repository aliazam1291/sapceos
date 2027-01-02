import { dossierFacts } from "./juno-facts";
import type { Kind, Knowledge, Skill, Thing } from "./juno-things";
import { placeOf, places } from "./places";

/**
 * How Juno understands a question, on any page. She is not a chat model: every
 * answer is written here, or made from the content files (juno-things.ts), and
 * she picks the one that fits. No question leaves the visitor's browser.
 *
 * `answers` holds what she says about Ali. `asks` is the words people use for
 * it. Add an answer by adding a row; projects, articles and tools need nothing.
 * `ask()` at the bottom reads a question in this order: small talk, something
 * to open, a thing by name, a follow-up, a skill, then the closest answer.
 */
export type Card = { title: string; line?: string; img?: string; href: string };
export type Answer = {
  id: string;
  asks: string;
  say: string;
  /** For "tell me more". */
  more?: string;
  go?: { label: string; href: string };
  /** What to offer next: an answer's id, or a question in words. */
  then?: string[];
  stats?: { value: string; label: string }[];
  cards?: Card[];
  /** Attach the first few of this kind as cards. */
  show?: Kind;
  /** The page she is taking you to. */
  nav?: string;
  /** What the next question will be about. */
  about?: string;
};
/** What was said before, and where the visitor is. */
export type Context = { path?: string; last?: Answer; about?: string; told?: string[] };

const { role, org, email, calendly, lookingFor, openTo, degree, school, cgpa, resume, awaiting } = dossierFacts;
const write = (subject: string) => `mailto:${email}?subject=${encodeURIComponent(subject)}`;

export const answers: Answer[] = [
  // Small talk
  { id: "hello", asks: "hello hi hey namaste yo", say: "Hello. I’m Juno, Ali’s co-pilot. Ask me about the work, the experience, or how to reach Ali.", then: ["best", "recruiter", "call"] },
  { id: "you", asks: "who are you juno robot bot chatgpt human jarvis", say: "I’m Juno. I answer from what Ali has written on this site, and nothing else, so I won’t make things up. I’m here day and night.", more: "I know every project, article and free tool here by name. Ask a follow-up and I’ll remember what we were on.", then: ["help", "best", "privacy"] },
  { id: "help", asks: "help can ask questions topics confused lost stuck", say: "Ask in your own words. I can tell you about a project, what came of it, a skill, or a job. I can also take you to any page.", then: ["What did Ali do at MapMyIndia?", "Does Ali know SQL?", "Show me a case study", "Take me to the design work"] },
  { id: "privacy", asks: "privacy listening", say: "I run inside your browser. Your questions are not sent to anyone, unless you choose to email one to Ali.", then: ["you", "help"] },
  { id: "thanks", asks: "thanks thank bye goodbye great cool nice awesome perfect", say: "Any time. I don’t sleep.", then: ["call", "play"] },
  { id: "sorry", asks: "wrong useless stupid bad dumb", say: "Sorry, that missed. Tell me in a few plain words what you were after, or pick one of these.", then: ["projects", "experience", "email"] },
  { id: "fine", asks: "feeling", say: "All systems fine, thank you. What would you like to know about Ali?", then: ["best", "ali", "recruiter"] },
  { id: "no", asks: "nope", say: "All right. Ask me something else whenever you like.", then: ["best", "recruiter", "play"] },
  { id: "joke", asks: "joke funny laugh", say: "A tangle walks into a sprint planning. It leaves as eleven tickets.", then: ["how", "play"] },

  // Who Ali is
  { id: "ali", asks: "introduce yourself summary background bio person", say: `Ali Azam Kazmi is ${role} at ${org} in New Delhi: a product owner who also designs and builds. Ali owns three products at work and runs DumbMoney.`, more: "It started with engineering in Chennai, then a design studio, then code. The product work grew out of doing all three at once.", go: { label: "About Ali", href: "/about" }, then: ["best", "journey", "looking"] },
  { id: "where", asks: "location based city live relocate relocation remote onsite hybrid delhi india country", say: `New Delhi, and ${openTo.replace(/^Based in New Delhi, /i, "")}.`, go: { label: "For recruiters", href: "/hire" }, then: ["looking", "call"] },
  { id: "languages", asks: "speak language languages english hindi", say: "English and Hindi.", then: ["where", "tech"] },
  { id: "personal", asks: "age old married single girlfriend wife family religion birthday hobbies hobby", say: "I keep to the work, so that one isn’t mine to answer.", then: ["ali", "journey"] },
  { id: "motto", asks: "motto quote philosophy believe belief", say: "“A jack of all trades is a master of none, but oftentimes better than a master of one.” Ali keeps that one close.", go: { label: "How Ali decides", href: "/decisions" }, then: ["how", "ali"] },

  // For people who are hiring: four steps, each leading to the next
  { id: "recruiter", asks: "recruiter recruiting hiring hr talent candidate vacancy", say: `The short version, in four taps. First, the role: ${lookingFor}. ${openTo}.`, go: { label: "The recruiter page", href: "/hire" }, then: ["proof", "resume", "call"] },
  { id: "proof", asks: "proof evidence prove results numbers metrics outcomes achievements impact measured", say: "Measured at work, and each one has a page behind it.", stats: [{ value: "4×", label: "collections, Mappls Shop" }, { value: "80%", label: "less manual work, Mappls Shop" }, { value: "~40%", label: "faster dashboards" }], more: "Also on record: 200,000+ users on Vahan Shakti and 10,000+ active vehicles on Mappls Intouch. Projects with no measured result say so on their page.", go: { label: "See how each was measured", href: "/flight-data" }, then: ["resume", "best", "call"] },
  { id: "looking", asks: "looking role roles job hire open opportunity opportunities available availability position want next apm", say: `${lookingFor}. ${openTo}.`, go: { label: "For recruiters", href: "/hire" }, then: ["proof", "resume", "call"] },
  { id: "why", asks: "reason fit suitable strength strengths special different unique stand", say: "Because Ali does the whole job: finds the problem, draws the answer, writes some of the code, and checks what changed. At Mappls Shop that meant 4× collections and 80% less manual work.", go: { label: "How it was done", href: "/missions/mappls-shop-admin" }, then: ["proof", "weakness", "resume"] },
  { id: "weakness", asks: "weakness weaknesses weak gap gaps concern concerns bad downside", say: "Fair question. The official product title is recent, July 2026, though the product work goes back to March 2025. And some projects have no measured result yet. Their pages say so.", go: { label: "What was measured, and what wasn’t", href: "/flight-data" }, then: ["proof", "experience", "call"] },
  { id: "resume", asks: "resume cv pdf download", say: "One page, as a PDF.", go: { label: "Open the résumé", href: resume }, then: ["call", "experience"] },
  { id: "call", asks: "call book meeting schedule calendly talk slot interview calendar", say: "Pick any free time and it’s booked.", go: { label: "Book a call", href: calendly }, then: ["email", "resume"] },
  { id: "notice", asks: "notice period salary ctc compensation joining join date expected pay package references reference lpa", say: `I don’t have that one. ${awaiting} It’s best to ask directly.`, go: { label: "Ask Ali", href: write("A question about a role") }, then: ["call", "looking"] },
  { id: "email", asks: "email contact reach message mail write touch", say: `Email is best: ${email}.`, go: { label: "Write to Ali", href: `mailto:${email}` }, then: ["call", "links"] },
  { id: "phone", asks: "phone whatsapp", say: "There is no phone number on the site. Email reaches Ali, or you can book a call.", go: { label: "Book a call", href: calendly }, then: ["email", "links"] },
  { id: "links", asks: "linkedin github behance medium figma profile profiles social socials", say: "Ali is on LinkedIn, GitHub and Behance.", cards: [{ title: "LinkedIn", line: "Work history", href: "https://linkedin.com/in/ali-azam-kazmi" }, { title: "GitHub", line: "Code", href: "https://github.com/aliazam1291" }, { title: "Behance", line: "Design", href: "https://www.behance.net/aliak8" }], then: ["email", "resume"] },

  { id: "leaving", asks: "leaving quit resign", say: `Ali hasn’t written about that here, so I won’t guess. What is written is what Ali wants to do next: ${lookingFor}.`, go: { label: "Ask Ali", href: write("A question about a role") }, then: ["looking", "call"] },
  { id: "close", asks: "close dismiss hide shut", say: "Press Esc, or the cross at the top, and I’ll step aside.", then: ["help"] },

  { id: "voice", asks: "voice aloud", say: "I can. Press the speaker at the top and I’ll read my answers out loud.", then: ["you", "help"] },
  { id: "now", asks: "lately nowadays", say: "WatchSense, a CRM that helps shops remember their customers and win them back. At work, Ali is looking after three products.", about: "watchsense", go: { label: "See WatchSense live", href: "https://watchsensecrm.com/" }, then: ["owned", "Tell me about DumbMoney", "best"] },

  // The work
  { id: "best", asks: "best proudest biggest greatest favourite favorite top strongest", say: "Mappls Shop. Renewals used to be billed by hand. Now customers renew and pay for themselves.", stats: [{ value: "4×", label: "collections" }, { value: "80%", label: "less manual work" }, { value: "6,500+", label: "users" }], about: "mappls-shop-admin", go: { label: "How it was done", href: "/missions/mappls-shop-admin" }, then: ["What did Ali do on it?", "projects", "how"] },
  { id: "projects", asks: "project projects work portfolio product products shipped built app apps", say: "the problem, what was decided, what Ali owned and what was measured. Start with these.", show: "project", go: { label: "All projects", href: "/missions" }, then: ["best", "cases", "lab"] },
  { id: "owned", asks: "owns owned ownership three", say: "Three: Mappls Shop, Mappls Intouch and Indane Yatra Mitra.", show: "project", go: { label: "All projects", href: "/missions" }, then: ["best", "pm"] },
  { id: "cases", asks: "case cases study studies teardown teardowns analysis", say: "Other people’s products, taken apart to see what is wrong and what would fix it. Three to start with.", show: "case", go: { label: "All case studies", href: "/field-notes" }, then: ["projects", "writing"] },
  { id: "writing", asks: "writing blog article articles essay essays read guide guides posts post", say: "Guides and essays, mostly on AI and product work.", show: "writing", go: { label: "All writing", href: "/writing" }, then: ["cases", "tools"] },
  { id: "tools", asks: "tool tools free calculator generator template templates", say: "Free tools for product work and Claude Code. They run in your browser, with no sign-up.", show: "tool", go: { label: "All free tools", href: "/tools" }, then: ["writing", "play"] },
  { id: "lab", asks: "experiment experiments lab side personal prototypes research", say: "Things Ali built alone, to find something out.", show: "lab", go: { label: "All experiments", href: "/lab" }, then: ["projects", "tech"] },
  { id: "clients", asks: "client clients customers brands companies enterprise", say: "At work: Indian Oil, VinFast, Tata Power and Toyota Logistics. Through the Smaak.ux studio, 10+ more, from a spice brand to a Web3 company.", go: { label: "See the studio’s clients", href: "/studio" }, then: ["studio", "projects"] },
  { id: "studio", asks: "smaak studio design designs designer brand branding logo logos poster ui ux identity graphic", say: "Smaak.ux is Ali’s design studio: websites, brands and apps for 10+ clients.", show: "design", go: { label: "See the design work", href: "/studio" }, then: ["freelance", "price"] },
  { id: "freelance", asks: "freelance freelancer website build make redesign project mvp landing ecommerce shop store", say: "Yes. Ali takes on websites, brands and apps through Smaak.ux. Send a few lines about what you need and when.", go: { label: "Tell Ali about it", href: write("A project for Smaak.ux") }, then: ["price", "studio", "call"] },
  { id: "mess", asks: "problem mess trouble broken slow advice improve business", say: "That is what Ali likes best. Say what is going wrong in an email, or talk it through on a call.", go: { label: "Bring the mess", href: write("I have a mess") }, then: ["call", "how", "freelance"] },
  { id: "price", asks: "price prices pricing cost charge rate rates quote budget fee fees", say: "That depends on the work, so there is no fixed price or date here. Send a few lines about it and Ali will answer.", go: { label: "Ask for a quote", href: write("Freelance work") }, then: ["studio", "call"] },
  { id: "revenue", asks: "revenue earn earned earning earnings profit profitable turnover sales money", say: "Ali doesn’t share amounts of money. What can be said: collections on Mappls Shop are 4× what they were by hand.", go: { label: "The Mappls Shop story", href: "/missions/mappls-shop-admin" }, then: ["proof", "best"] },

  { id: "hard", asks: "hardest toughest hard difficult challenging challenge tricky complicated complex", say: "Ali hasn’t named a hardest. The knottiest one written up is Mappls Shop: people had been deciding the rules in their heads, and those had to be written down before anything could be built.", about: "mappls-shop-admin", go: { label: "How it was done", href: "/missions/mappls-shop-admin" }, then: ["What was the result?", "how", "best"] },
  { id: "scale", asks: "scale largest", say: "Vahan Shakti has the most people on it. Mappls Intouch and Mappls Shop follow.", stats: [{ value: "200,000+", label: "users, Vahan Shakti" }, { value: "10,000+", label: "active vehicles, Mappls Intouch" }, { value: "6,500+", label: "users, Mappls Shop" }], about: "vahan-shakti", go: { label: "How each was measured", href: "/flight-data" }, then: ["best", "projects"] },
  { id: "store", asks: "playstore android ios store google", say: "Mappls Intouch and Indane Yatra Mitra are both on Google Play. Ali owns both products.", cards: [{ title: "Mappls Intouch", line: "On Google Play", href: "https://play.google.com/store/apps/details?id=intouch.mappls.app" }, { title: "Indane Yatra Mitra", line: "On Google Play", href: "https://play.google.com/store/apps/details?id=iocl.cvtms.mappls" }], then: ["Tell me about Indane Yatra Mitra", "Tell me about Intouch", "projects"] },
  { id: "industries", asks: "industry industries domain domains sector sectors field b2b b2c saas", say: "Software for businesses, mostly: energy, cars, power and government at work. Outside it, shopping deals, a CRM for shops, and brands from spices to interiors.", go: { label: "All projects", href: "/missions" }, then: ["clients", "projects"] },
  { id: "story", asks: "failed failure fail conflict disagree disagreement pressure mistake mistakes", say: "That story isn’t written here, and I won’t make one up. It’s a good one to ask Ali on a call.", go: { label: "Book a call", href: calendly }, then: ["how", "weakness", "hard"] },

  // The experience
  { id: "journey", asks: "journey story career path history timeline life", say: `Engineering in Chennai, a festival for 20,000 people, internships, a studio, then ${org}: joined as a developer in September 2024, doing product work from March 2025, promoted in July 2026.`, go: { label: "Every role", href: "/mission-history" }, then: ["pm", "education", "resume"] },
  { id: "experience", asks: "experience years senior seniority level worked jobs", say: `At ${org} since September 2024, doing product work since March 2025. Before that, internships in 2023 and a freelance studio that is still open.`, go: { label: "Every role", href: "/mission-history" }, then: ["What did Ali do at MapMyIndia?", "internships", "pm"] },
  { id: "internships", asks: "intern internship internships trainee", say: "Four, all while at university. At Datamatics, data extraction got 30% more accurate and task completion went up 15%. At Wise Work, React for most of 2023. Before those, a campus role at Green Monk Energy and graphic design at Tech Analogy.", go: { label: "Every role", href: "/mission-history" }, then: ["journey", "education"] },
  { id: "title", asks: "title designation position current currently now present", say: `${role} at ${org}, since July 2026. Before that, Associate Software Developer there from September 2024.`, go: { label: "Every role", href: "/mission-history" }, then: ["pm", "owned"] },
  { id: "pm", asks: "pm manager management owner prd prds requirements stakeholder stakeholders roadmap backlog", say: `The title is ${role}. The work is product work: requirements, user flows, product documents and releases for three products.`, go: { label: "How Ali decides", href: "/decisions" }, then: ["owned", "switch", "how"] },
  { id: "switch", asks: "move moved switch switched engineer developer transition change became", say: "Because Ali was already doing the product half. AI made building faster. Deciding what to build is still slow, and that is the part Ali wants to own.", go: { label: "The essay on it", href: "/writing/the-bottleneck-moved" }, then: ["pm", "tech"] },
  { id: "team", asks: "team teams lead led leader leadership manage managed people collaborate", say: "At work Ali plans two-week sprints for a team of ten. At university Ali led 50+ people to run Milan, a festival for 20,000.", go: { label: "Roles and leadership", href: "/about" }, then: ["pm", "how"] },
  { id: "jira", asks: "", say: "Yes. Ali plans two-week sprints in Jira for a team of ten.", go: { label: "How Ali works", href: "/decisions" }, then: ["team", "how", "pm"] },
  { id: "how", asks: "process method approach decide decision decisions prioritise prioritize prioritisation framework", say: "Four steps. Find the decision nobody has made, draw it before writing much, build it with the team, then check what happened.", go: { label: "Seven real decisions", href: "/decisions" }, then: ["best", "writing"] },
  { id: "tech", asks: "technical code coding coder programming program skills skill stack engineer engineering", say: "Yes, Ali still writes code: React, Angular, TypeScript and Node, plus Figma for design.", more: "On the way there: Python and OpenCV for text recognition, D3 for charts, Three.js for this site. Ask me about any one by name.", go: { label: "What each project used", href: "/flight-data" }, then: ["Does Ali know SQL?", "ai", "pm"] },
  { id: "software", asks: "software adobe", say: "Figma for design, with Adobe and Spline. Claude, Gemini and ChatGPT alongside the code.", go: { label: "What each project used", href: "/flight-data" }, then: ["tech", "ai", "studio"] },
  { id: "ai", asks: "ai claude chatgpt gemini vibe agents llm artificial intelligence machine", say: "Every day. Ali prototypes with AI coding tools, writes about AI products, and made free tools for Claude Code.", go: { label: "Writing on AI", href: "/writing" }, then: ["tools", "site", "switch"] },
  { id: "education", asks: "education educated studied college university degree school cgpa srm graduate graduated graduation btech marks", say: `${degree} at ${school}, with a CGPA of ${cgpa}.`, go: { label: "Education and roles", href: "/mission-history" }, then: ["certificates", "journey"] },
  { id: "mba", asks: "mba masters postgraduate iim", say: `No MBA is listed. Ali has a ${degree} from SRM, and Technical Product Management from Aha!.`, go: { label: "Education and roles", href: "/mission-history" }, then: ["certificates", "experience"] },
  { id: "certificates", asks: "certificate certificates certification certifications certified course courses google aws aha", say: "Google’s four UX certificates, two from AWS Academy, and Technical Product Management from Aha!.", go: { label: "See them", href: "/about" }, then: ["education", "tech"] },
  { id: "awards", asks: "award awards won win prize hackathon ideathon", say: "Ali won the GitHub SRM Ideathon, and was recognised for leading the 50-person team behind Milan.", go: { label: "About Ali", href: "/about" }, then: ["team", "education"] },

  // The site
  { id: "play", asks: "play game games fun fly jet bored entertain", say: "Good. I fly in that one. Twelve jets, each carrying a real piece of work.", go: { label: "Take off", href: "/fly" }, then: ["tools", "site"] },
  { id: "site", asks: "site built made animation next.js three.js 3d portfolio", say: "Ali designed this site and built it with Claude. Next.js, TypeScript and a lot of 3D drawn in code.", go: { label: "The site in numbers", href: "/flight-data" }, then: ["tech", "play"] },
  { id: "faq", asks: "faq frequently common", say: "There is a page for those, in Ali’s own words.", go: { label: "Common questions", href: "/faq" }, then: ["recruiter", "help"] },
];

export const starters = ["recruiter", "best", "cases", "journey", "play"];
export const label: Record<string, string> = {
  hello: "Say hello", you: "Who are you?", help: "What can I ask?", privacy: "Who sees my questions?", ali: "Who is Ali?", where: "Where is Ali based?",
  recruiter: "I’m hiring", proof: "The proof", looking: "What role is Ali after?", weakness: "Any weaknesses?", resume: "The résumé", call: "Book a call",
  notice: "Notice period?", clients: "Who are the clients?", hard: "What was hardest?", scale: "Which has the most users?", industries: "Which industries?", email: "How do I get in touch?", links: "LinkedIn and others", best: "What’s the best work?", projects: "See the projects", owned: "Which products?",
  cases: "Show me a case study", writing: "Something to read", tools: "Free tools", lab: "Experiments", studio: "Design work", freelance: "Can Ali build something for me?",
  price: "What does it cost?", journey: "Tell me the story", experience: "How much experience?", internships: "And the internships?", pm: "Is Ali a product manager?",
  switch: "Why move from engineering?", team: "Has Ali led a team?", how: "How does Ali work?", tech: "Can Ali code?", ai: "And AI?", education: "Education",
  certificates: "Certificates", play: "Something fun", site: "How was this made?",
};

/* ---------- reading the words ---------- */

const dull = new Set(
  "a an the is are was were am be been do does did done of to in on at for and or but so i im you he she they it its his her him hers their them me my mine your yours can could would will shall should may might must tell please show give get got with what whats who whos how hows when where why which has have had ali alis azam kazmi about any some this that these those there here then than also just really very much many more one ones thing things like kind sort way bit okay ok let lets us we our if from by as into up out over again ever currently see know want need think find say said ask asking question wondering curious interested ka ki ke ko se aur bhi tell describe explain actually basically quickly etc sir hey juno sirji plz pls".split(" "),
);
/** Words that mean the same. Some are Hindi, because some visitors will use it. */
const same: Record<string, string> = {
  kaun: "who", hai: "is", kya: "what", kaam: "work", kam: "work", naukri: "job", padhai: "education", padhaai: "education", kahan: "where", kaha: "where", batao: "tell", bataiye: "tell", dikhao: "show", kaise: "how", kyun: "why", paisa: "salary", paise: "salary", sampark: "contact", anubhav: "experience", shukriya: "thanks", dhanyavaad: "thanks",
  u: "you", ur: "your", r: "are", wat: "what", wht: "what", abt: "about", exp: "experience", edu: "education", proj: "project", projs: "projects", nos: "numbers", no: "no", pls: "please", thx: "thanks", ty: "thanks", tysm: "thanks", msg: "message", num: "number", dev: "developer", mgr: "manager", biz: "business", qualification: "education", qualifications: "education", curriculum: "resume", biodata: "resume", employer: "company", employers: "companies", firm: "company", organisation: "company", organization: "company", wage: "salary", remuneration: "salary", gig: "freelance", gigs: "freelance", hired: "hire", employ: "hire", chat: "talk", meet: "meeting", discuss: "talk", appointment: "meeting", college: "college", javascript: "javascript", accomplishments: "achievements", accomplishment: "achievements",
};

export const words = (s: string) =>
  s
    .toLowerCase()
    .replace(/\b(next|node|react|vue|three|d3) js\b/g, "$1.js")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .split(/[^a-z0-9.+#]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ""))
    .filter(Boolean)
    .map((w) => same[w] ?? w);
const stem = (w: string) => (w.length > 4 ? w.replace(/(ing|ies|es|s|ed)$/, "") : w);

/** How many letters apart two words are, swapped neighbours counting as one. */
function apart(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 2) return 9;
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  return d[a.length][b.length];
}

const index = answers.map((a) => ({ a, keys: new Set(words(a.asks).map(stem)) }));
const often = new Map<string, number>();
for (const { keys } of index) for (const k of keys) often.set(k, (often.get(k) ?? 0) + 1);

const by = (id: string) => answers.find((a) => a.id === id)!;

/** Questions whose meaning is in the whole sentence, not its rare words. First match wins. */
const whole: [RegExp, string][] = [
  [/different from (chatgpt|a chatbot|other|siri|alexa)/, "you"],
  [/impact of (his|alis|your|the) work|measure success/, "proof"],
  [/(manage|managed|handle|handled) .*budget|do differently|biggest lesson/, "story"],
  [/(download|install|get|try) (the |his |your )?apps?$/, "store"],
  [/open source|\bfonts?\b/, "site"],
  [/\bfresher\b|entry level/, "experience"],
  [/associate project owner/, "title"],
  [/e ?commerce|\bretail\b|\bfintech\b|health ?care|\bedtech\b/, "industries"],
  [/(opening|office|working) hours/, "call"],
  [/^i (run|own|have) (a|an|my) (?!(problem|mess|question|issue|idea|minute))/, "freelance"],
  [/(a|any|his|alis) decisions?\b/, "how"],
  [/(need|want|looking for) (a |an |someone to )?(new )?(website|logo|app|designer|brand|landing page|freelancer|developer)\b/, "freelance"],
  [/^who is juno|remember me/, "you"],
  [/can you (speak|talk)|read (it )?(out|aloud)|your voice/, "voice"],
  [/(building|working on|making|doing) (now|these days|lately|right now|at the moment)|^whats new$|latest project|newest project/, "now"],
  [/^lets (connect|talk|chat)|(work|connect|collaborate) with (ali|him|you)$/, "email"],
  [/superpower|best at|good at what/, "why"],
  [/surpris|fun fact|interesting fact/, "journey"],
  [/how long (does|do|will|would) .*(take|need)/, "price"],
  [/(talk|talked|speak|spoken|interview|interviewed) (to|with) (the )?(customers|users)/, "how"],
  [/^(close|go away|shut up|stop|hide|dismiss)$/, "close"],
  [/(why|is|are) .*(leav(e|ing)|quit|resign)/, "leaving"],
  [/(talk|speak|chat) (to|with) (a |an |the )?(human|person|real)/, "email"],
  [/(only|just) have (a|one|two|few|five) |in a hurry|quick(est)? (version|summary)/, "recruiter"],
  [/(something|anything|most|whats) (cool|impressive|interesting|great|special)|what problems?|impress me/, "best"],
  [/^tell me everything|^everything$|where (do|should) i (start|begin)/, "help"],
  [/(which|what|where) .*\bintern(ed|s|ship|ships)?\b/, "internships"],
  [/(where|see|show|read|look at) .*\b(code|repo|repos|repositories)\b/, "links"],
  [/\b(contract|part time|consulting) (work|basis|role|project|job)\b/, "freelance"],
  [/(copy|steal|use|like|love) (this|your|the) (site|website|design)|(site|website) is /, "site"],
  [/time ?zone/, "where"],
  [/\b(mobile|android|ios|phone) (apps?|experience|development)/, "store"],
  [/(experience|worked|work|built|build|building|made) .*\bai\b/, "ai"],
  [/(alone|solo|by himself|team project|with a team)$/, "team"],
  [/(time|when) (ali|he|you) (failed|disagreed|was wrong|struggled)|handle(s|d)? (conflict|pressure|failure|disagreement|criticism)|biggest (mistake|failure|regret)/, "story"],
  [/\b(hardest|toughest|most (difficult|challenging|complex))\b/, "hard"],
  [/(most|highest|largest) (number of )?(users|people)|how many users$|biggest scale/, "scale"],
  [/\b(play store|app store|playstore|google play)\b/, "store"],
  [/\b(industry|industries|domains?|sectors?|b2b|saas)\b/, "industries"],
  [/\b(start|join|joining) (immediately|now|soon|tomorrow|right away|next)|immediately/, "notice"],
  [/(willing|ready|happy|can|will|open) .*(move|relocate|shift|travel)|(move|relocate|shift) to\b/, "where"],
  [/\bpromot(ed|ion)\b/, "title"],
  [/\bbefore (mapmyindia|mappls|this job|that)\b|\bfirst (job|role)\b|start(ed)? (his|ali) career/, "journey"],
  [/(how long|since when|how many (years|months)) .*(mapmyindia|mappls|there|current)/, "experience"],
  [/\bmilan\b|festival/, "team"],
  [/what (did|has) (ali|he|you) (study|studied)|\b(major|stream|branch)\b/, "education"],
  [/(design|ux|ui|daily) (tools?|software)|(tools?|software) (does|do|did) (ali|he|you) use/, "software"],
  [/management style|work style|working style|style of work/, "how"],
  [/^what else( can you (do|tell me))?$/, "help"],
  [/(want|need|like) to (hire|use|pay) (ali|him|you) for (a |an |my |our )?(website|site|logo|app|design|brand)/, "freelance"],
  [/\b(app|web|ui|ux|website|product|graphic) design(s|er|ing)?\b(?!.*tool)/, "studio"],
  [/^(hi|hello|hey|yo|namaste|good (morning|afternoon|evening))( there| juno| ali)?$/, "hello"],
  [/^how are you|how is it going|hows it going|^whats up$|^sup$/, "fine"],
  [/^(no|nope|nah|no thanks|no thank you|not now|nothing)$/, "no"],
  [/\b(thats|this is|you are|you were|youre) (so |very |just |really )?(wrong|useless|stupid|bad|dumb|not helpful|not right|rubbish)|not what i (meant|asked)|didnt (answer|understand)|dont understand me/, "sorry"],
  [/\b(who sees|do you (store|save|record|keep)|is this private|are you (listening|recording))/, "privacy"],
  [/^(who|what) are you\b|^are you (real|an?|human|ai|chatgpt)\b|your name|who made you|^(and )?you$/, "you"],
  [/what (can|should|do) i ask|what can you do|how (do|does) (this|you) work$|what do you know|^help( me)?$|^(im |i am )?(lost|confused|stuck)$/, "help"],
  [/\b(i am|im|we are|were) (a |an )?(recruiter|recruiting|hiring|hr|from hr|looking (for|to hire))|hiring manager/, "recruiter"],
  [/^(who is|whos|about|tell me about|introduce|what about|what is) (ali|he|him|her|them|this (guy|person|man))( azam)?( kazmi)?( do| really)?$|^ali( azam)?( kazmi)?$|(who|what) is ali|tell me about yourself|introduce yourself/, "ali"],
  [/\b(notice period|when can (ali|he|you|they) (start|join)|how soon|immediate joiner|serving notice|salary|ctc|compensation|references?)\b/, "notice"],
  [/\b(phone|mobile (number|no)|whatsapp|call(ing)? number|contact number)\b/, "phone"],
  [/how (can|do|should) (i|we) (reach|contact|message|email|write)|get in touch|contact (details|info)/, "email"],
  [/\bwhy (should|would|hire|ali|him|you)\b.*|what makes (ali|him|you) (different|special|good|stand)|good fit|right (person|fit)/, "why"],
  [/weakness|what (is|are) (ali|he|his|your) .*(bad|worst|weak)|not good at|red flags?|downsides?/, "weakness"],
  [/\b(revenue|profit|profitable|turnover|how much (money|did .* (make|earn)|does .* (make|earn)))\b/, "revenue"],
  [/(can|could|will|would|do|does) (you|ali|he|they) .*(build|make|design|create|redesign|develop|do) (me |us |my |our )(a |an )?|(need|want|looking for) (a |an |someone to )?(new )?(website|logo|app|designer|brand|landing page|freelancer|developer)|(build|make|design) (me|us|my|our)\b|available for freelance|take freelance|hire .* for (a )?(project|freelance)/, "freelance"],
  [/\b(i have|i got|ive got|weve got|we have|theres) (a |an |some )?(problem|mess|issue|idea)|help (me |us )?(with )?(my|our)|my (app|site|website|product|team|business) (is|has|isnt)/, "mess"],
  [/\b(led|lead|leads|managed|manage|manages|leadership) (a |an |any |the )?(team|people)|how big .* team|team size|work(s|ed)? (in|with) (a )?team|leadership/, "team"],
  [/why (did|does|do) .*(move|switch|leave engineering|want to be|become)|why (product|pm)\b|from engineer/, "switch"],
  [/(is|was|are) (ali|he|you|they) (really |actually |already )?(a |an )?(product manager|pm|product owner|apm)\b/, "pm"],
  [/(current|present|exact|official|job) (role|title|position|designation)|what (is|does) (ali|he|you|they)('?s)? (do|work as)|whats (his|your|alis) (role|title|job)|what is (his|your|alis|their) (role|title|job|designation)|where does (ali|he) work|who does (ali|he) work for/, "title"],
  [/(what|which) (role|roles|job|jobs|position|positions|kind of (role|job|work)|sort of (role|job|work)).*(want|look|after|interest|open|seek)|open to (work|roles|offers|new)|looking for (a )?(job|work|role)|available for (work|hire)|is (ali|he) available/, "looking"],
  [/(products?|what) (does|do|did) (ali|he|you) own|owns? (which|what)|product ownership|owned products/, "owned"],
  [/how many (years|months)|years of experience|how (long|experienced|senior)/, "experience"],
  [/(which|what) (companies|clients|brands|customers)|worked (for|with) (which|what|any)|notable clients/, "clients"],
  [/(who|how) (made|built|designed|created|was) (this|the|your) (site|website|portfolio|page)|(this|the) (site|website|portfolio) (made|built)|what is this (site|website)/, "site"],
  [/(where|which).*(study|studied|college|university|school|graduate)|alma mater/, "education"],
  [/(how|what).*(decide|prioriti|approach|process|method|work style|way of working)|how does (ali|he) work|how do(es)? (you|ali|he) (think|work)/, "how"],
  [/does (ali|he) (still )?(code|program)|can (ali|he|you|they) (still )?(code|program)|is (ali|he) technical/, "tech"],
  [/(use|uses|using|know|knows|good with|work with|about) ai\b|^(and )?ai$/, "ai"],
  [/hobb|married|girlfriend|boyfriend|\bhow old\b|\bage\b|religion|\bfamily\b/, "personal"],
  [/(measured|biggest|key|best|main) (results|numbers|metrics|impact|outcomes?)|what (results|impact|numbers)|any (results|proof|numbers)/, "proof"],
  [/(best|proudest|favou?rite|biggest|strongest|top|greatest|most (proud|important|impactful)) (work|project|product|thing|achievement)|most proud/, "best"],
];

/** The places she can take someone, by the words people use for them. */
const doors: [RegExp, string][] = [
  [/\b(design|designs|studio|brand|brands|logos)\b/, "/studio"],
  [/\b(case stud(y|ies)|teardowns?)\b/, "/field-notes"],
  [/\b(writing|blog|articles?|essays?|guides)\b/, "/writing"],
  [/\b(tools?|calculators?)\b/, "/tools"],
  [/\b(experience|career|jobs|history|timeline)\b/, "/mission-history"],
  [/\b(game|jet|fly)\b/, "/fly"],
  [/\b(contact)\b/, "/contact"],
  [/\b(experiments?|lab)\b/, "/lab"],
  [/\b(decisions?|decides?)\b/, "/decisions"],
  [/\b(recruiters?|hire|hiring)\b/, "/hire"],
  [/\bdumb ?money\b/, "/dumbmoney"],
  [/\b(faq|common questions)\b/, "/faq"],
  [/\b(projects?|work|products?|portfolio)\b/, "/missions"],
  [/\b(about|bio)\b/, "/about"],
  [/\b(home|start|beginning|front page)\b/, "/"],
];
const nameOf = (href: string) => (href === "/faq" ? "Common questions" : (places.find((p) => p.href === href)?.label ?? "it"));

/* ---------- things with a name ---------- */

const EMPTY: Knowledge = { things: [], skills: [] };
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const flat = (s: string) => words(s).join(" ");
const has = (text: string, phrase: string) => new RegExp(`(^|\\s)${esc(phrase)}s?(?=\\s|$)`).test(text);

/** The thing a question names, the longest name winning. A skill with a longer name is not a thing. */
function named(text: string, { things, skills }: Knowledge): Thing | undefined {
  let best: Thing | undefined, size = 0;
  for (const t of things)
    for (const n of [flat(t.name), ...t.names.map(flat)])
      if (n.length > size && has(text, n)) [best, size] = [t, n.length];
  return skills.some((s) => flat(s.name).length > size && has(text, flat(s.name))) && KNOWS.test(text) ? undefined : best;
}

/** Too common in titles to point at one. */
const LOOSE = /^(work|works|working|use|used|user|users|first|last|made|good|best|time|people|team|new|write|read|job|jobs|next|work|industr(y|ies))$/;

/** The thing whose title shares most with the question: "the one about customer feedback". */
function titled(text: string, { things }: Knowledge): Thing | undefined {
  const q = [...new Set(words(text).filter((w) => !LOOSE.test(w) && !dull.has(w) && !KINDS.some(([r]) => r.test(w))).map(stem))];
  const kind = KINDS.find(([r]) => words(text).some((w) => r.test(w)))?.[1];
  if (!q.length) return;
  let best: Thing | undefined, top = 0;
  for (const t of things) {
    const keys = new Set(words(`${t.name} ${t.names.join(" ")}`).filter((w) => !dull.has(w)).map(stem));
    const hit = q.filter((w) => w.length > 2 && keys.has(w)).length;
    const n = hit >= 2 || (hit === 1 && q.length === 1) ? hit / q.length + hit / keys.size / 2 + (t.kind === kind ? 0.3 : 0) : 0;
    if (hit / q.length >= 0.6 && n > top) [best, top] = [t, n];
  }
  return best;
}

const KINDS: [RegExp, Kind, string][] = [
  [/^(designs?|brand(s|ing)?|logos?)$/, "design", "studio"],
  [/^(case|cases|stud(y|ies)|teardowns?)$/, "case", "cases"],
  [/^(projects?|products?|apps?)$/, "project", "projects"],
  [/^(articles?|essays?|guides?|blogs?|posts?|writing|read)$/, "writing", "writing"],
  [/^(tools?|calculators?|generators?)$/, "tool", "tools"],
  [/^(experiments?|lab)$/, "lab", "lab"],
];
const card = (t: Thing): Card => ({ title: t.name, line: t.stats?.[0] ? `${t.stats[0].value} ${t.stats[0].label}` : undefined, img: t.img, href: t.href });
const out = (href: string) => /^https?:/.test(href);
const openLabel = (t: Thing) => (out(t.href) ? (t.kind === "design" ? "See it on Behance" : "See it live") : t.kind === "tool" ? "Open the tool" : t.kind === "job" ? "See it in full" : t.kind === "writing" || t.kind === "case" ? "Read it" : t.kind === "lab" || t.href === "/studio" ? "See it with the others" : "Read the full story");

type Facet = "say" | "more" | "mine" | "result" | "stack";
const facets: [RegExp, Facet][] = [
  [/\b(results?|outcomes?|impact|numbers?|metrics?|measured|success|successful|achieved?|did it work|how did it go|worked out|what changed|users?|uses it|who uses|rating|downloads?|installs?|happened|effect)\b/, "result"],
  [/\b(stack|tech|technology|technologies|built (with|in|using|on)|made (with|in|using)|frameworks?|coded|written in)\b/, "stack"],
  [/\b((his|your|alis|their) (part|role|job|contribution|work)|role|part|owned?|responsib\w*|contribut\w*|alone|who (built|made|designed|did)|did (ali|he|you|they) (do|build|make|design|own|decide)|ali do|he do|involved)\b/, "mine"],
  [/\b(more|details?|deeper|elaborate|explain|continue|expand|go on|why|how|challenge|hard|difficult|problem|interesting)\b/, "more"],
];
const facetOf = (text: string) => facets.find(([r]) => r.test(text))?.[1];
const NEXT: Record<Facet, string> = { say: "", more: "Tell me more", mine: "What did Ali do on it?", result: "What was the result?", stack: "What was it built with?" };
const tools2 = (s: string[]) => (s.length < 2 ? s.join("") : `${s.slice(0, -1).join(", ")} and ${s.at(-1)}`);

/** One side of one thing, and the sides not told yet as what to ask next. */
function speak(t: Thing, want: Facet, told: string[], k: Knowledge): Answer {
  const text: Record<Facet, string | undefined> = { say: t.say, more: t.more, mine: t.mine, result: t.result, stack: t.stack?.length ? `${tools2(t.stack)}.` : undefined };
  const order: Facet[] = ["say", "more", "mine", "result", "stack"];
  const key = (f: Facet) => `${t.id}:${f}`;
  // "Tell me more" walks through what has not been said.
  const f = want === "more" ? order.find((x) => text[x] && !told.includes(key(x)) && x !== "say") : want;
  const left = order.filter((x) => x !== "say" && x !== f && text[x] && !told.includes(key(x)));
  const then = left.slice(0, 2).map((x) => NEXT[x]);
  const near = k.things.filter((x) => x.kind === t.kind && x.id !== t.id && !told.includes(`${x.id}:say`));
  if (near.length) then.push(`Another ${WORD[t.kind]}`);
  const base = { asks: "", about: t.id, go: { label: openLabel(t), href: t.href }, then };
  if (!f) return { ...base, id: `${t.id}:end`, say: "That is all I have on it. The page itself has the rest." };
  if (!text[f]) return { ...base, id: key(f === "mine" ? "say" : f), say: f === "stack" ? "What it was built with isn’t written down here, so I won’t guess." : f === "result" ? "No result is written down for that one, so I won’t claim any." : t.say };
  return { ...base, id: key(f), say: text[f]!, ...(f === "say" ? { cards: t.img ? [{ title: t.name, img: t.img, href: t.href }] : undefined, stats: t.stats?.slice(0, 2) } : f === "result" ? { stats: t.stats } : {}) };
}
const WORD: Record<Kind, string> = { project: "project", case: "case study", writing: "article", tool: "tool", design: "design piece", lab: "experiment", job: "job", company: "company" };

/** The one thing a page is about. A page that lists many is about none of them. */
const onPage = (path: string | undefined, k: Knowledge) => k.things.find((t) => t.href === path && !/^(design|lab|job)$/.test(t.kind));

/* ---------- skills ---------- */

/** What people ask about that is not on Ali's list: an honest no, not a shrug. */
const NOT_LISTED = "kubernetes docker golang rust php laravel ruby rails swift kotlin graphql vue vue.js svelte tableau powerbi looker mixpanel amplitude excel salesforce sap hubspot django flask azure gcp firebase redux webpack unity blender webflow wordpress shopify framer sketch marketing accounting sales hadoop spark snowflake databricks pytorch langchain selenium jenkins terraform redis kafka postgres postgresql cobol perl scala c# .net notion asana trello".split(" ");
const SPELT: Record<string, string> = { js: "JavaScript", ts: "TypeScript", node: "Node.js", nodejs: "Node.js", nextjs: "Next.js", reactjs: "React", nestjs: "Nest.js", d3: "D3.js", threejs: "Three.js", three: "Three.js", springboot: "Spring Boot", spring: "Spring Boot", photoshop: "Adobe Suite", illustrator: "Adobe Suite", adobe: "Adobe Suite", s3: "AWS S3", aws: "AWS S3", api: "REST APIs", apis: "REST APIs", mongo: "MongoDB", scrum: "Agile / Scrum", agile: "Agile / Scrum", sprints: "Sprint planning", seo: "SEO & growth", wireframe: "Wireframing", wireframes: "Wireframing", prototype: "Prototyping", prd: "PRD writing", prds: "PRD writing", stories: "User story mapping", stakeholders: "Stakeholder management", stakeholder: "Stakeholder management", requirements: "Requirements gathering", research: "UX research", usability: "Usability testing", roadmaps: "Roadmapping", python: "Python", cpp: "C++" };
const KNOWS = /\b(know|knows|use|uses|used|using|work with|works with|worked with|experience (with|in|of)|good (at|with|in)|skilled|familiar|proficient|expert|comfortable|code in|codes in|write|writes|learn|learnt|hands on|do|does)\b/;
const ABLE = /\b(can|does|did|is|has|do|are|have) (ali|he|you|they)\b/;
const AB = /\b(a b|ab|split) test(s|ing)?\b/;

function skill(text: string, k: Knowledge): Answer | undefined {
  const w = words(text), rest = w.filter((x) => !dull.has(x) && !KNOWS.test(x) && !/^(experience|good|skilled|familiar|proficient|expert|comfortable|hands|skill|skills|language|tool)$/.test(x));
  const asked = KNOWS.test(text) || rest.length <= 2;
  if (!asked || !k.skills.length) return;
  const no = AB.test(text) ? "A/B testing" : /\bpower bi\b/.test(text) ? "Power BI" : rest.find((x) => NOT_LISTED.includes(x));
  const found: Skill[] = [];
  for (const s of k.skills) if (rest.length && has(flat(text), flat(s.name))) found.push(s);
  for (const x of rest) {
    const s = SPELT[x] && k.skills.find((y) => y.name === SPELT[x]);
    if (s && !found.includes(s) && !found.some((f) => flat(f.name).includes(x))) found.push(s);
  }
  // "React Native" is one thing, not two.
  const mine = found.filter((s) => !found.some((o) => o !== s && flat(o.name).startsWith(`${flat(s.name)} `)));
  if (!mine.length && !no) return;
  const over = mine.length && rest.length > mine.reduce((n, s) => n + words(s.name).length, 0) + 2;
  if (over) return;
  const nice = no && (/^(a\/b|power)/i.test(no) ? no : no.replace(/^./, (c) => c.toUpperCase()));
  const used = [...new Set(mine.flatMap((s) => s.used))];
  const say = [
    mine.length ? `Yes, ${tools2(mine.map((s) => s.name))} ${mine.length > 1 ? "are" : "is"} on Ali’s list.${used.length ? ` ${used.length > 2 ? `${used.length} projects here used ${mine.length > 1 ? "them" : "it"}, ${used.slice(0, 2).join(" and ")} among them.` : `It was used on ${tools2(used)}.`}` : ""}` : "",
    nice ? `${nice} isn’t ${mine.length ? "listed" : "on Ali’s list here"}, so I can’t say yes to it.` : "",
  ].filter(Boolean);
  const first = k.things.find((t) => used.includes(t.name));
  return { id: "skill", asks: "", say: say.join(" "), about: first?.id, go: { label: "What each project used", href: "/flight-data" }, then: [...(first ? [`Tell me about ${first.name}`] : []), "tech", mine.length ? "ai" : "email"] };
}

/* ---------- the closest answer ---------- */

/** Every answer that shares words with the question, best first. Rarer words count for more. */
function rank(q: string[]) {
  return index
    .map(({ a, keys }) => {
      let n = 0, hits = 0;
      for (const w of q) {
        const hit = keys.has(w) ? w : w.length > 3 ? [...keys].find((k) => k.length > 3 && Math.abs(k.length - w.length) < 3 && (k.startsWith(w) || w.startsWith(k))) : undefined;
        if (hit) (n += 1 / often.get(hit)!), hits++;
      }
      return { a, n, share: q.length ? hits / q.length : 0 };
    })
    .filter((r) => r.n > 0)
    .sort((a, b) => b.n - a.n);
}

/** Put back letters that slipped, using only words she knows. */
function mend(text: string, k: Knowledge) {
  const known = new Set([...often.keys(), ...dull, ...Object.values(same), ...answers.flatMap((a) => words(a.asks)), ...k.things.flatMap((t) => words(`${t.name} ${t.names.join(" ")}`)), ...k.skills.flatMap((s) => words(s.name)), ...Object.keys(SPELT), ...NOT_LISTED, ..."learn learned learning short version page take open result outcome stack built detail different another problem measured weakness recruiter company companies name does happened number team".split(" ")]);
  const list = [...known].filter((x) => x.length > 3);
  return words(text)
    .map((w) => {
      if (w.length < 5 || known.has(w) || known.has(stem(w)) || /\d/.test(w)) return w;
      const room = w.length > 7 ? 2 : 1;
      let best = w, top = room + 1;
      for (const x of list) {
        if (x[0] !== w[0] && !(x[0] === w[1] && x[1] === w[0])) continue;
        const d = apart(w, x);
        if (d < top) [best, top] = [x, d];
      }
      return best;
    })
    .join(" ");
}

const fill = (a: Answer, k: Knowledge, told: string[] = []): Answer => {
  if (!a.show) return a;
  const count = a.id === "projects" && k.things.filter((t) => t.kind === "project").length;
  const all = k.things.filter((t) => t.kind === a.show && (a.show !== "design" || t.img));
  const fresh = all.filter((t) => !told.includes(t.id));
  return { ...a, say: count ? `${count} projects, each with its own page: ${a.say}` : a.say, cards: (fresh.length > 2 ? fresh : all).slice(0, 3).map(card) };
};
export const answer = (id: string, k: Knowledge = EMPTY) => fill(by(id), k);

/** She has nothing. `near` is the closest she has, so it is not a dead end. */
export function lost(q: string): Answer {
  const near = rank(words(q).filter((w) => !dull.has(w)).map(stem)).map((r) => r.a.id).filter((id) => label[id]).slice(0, 2);
  return {
    id: "lost",
    asks: "",
    say: near.length ? "I’m not sure I have that one, and I’d rather not guess. Did you mean one of these? If not, I can put your question in an email." : "I don’t know that one, and I’d rather not guess. Ali will. I can put your question in an email.",
    go: { label: "Send it to Ali", href: `${write("A question from your site")}&body=${encodeURIComponent(q)}` },
    then: [...near, "help", "projects"].slice(0, 4),
  };
}

const GO = /^(please |can you |could you |juno )*(take me|bring me|fly me|go|navigate|open|jump|visit|lets go)\b/;
const SHOW = /^(please |can you |could you |juno )*(show|see|view|i want to see|let me see|where (is|are|can i (see|find)))\b/;
/** Every word of a follow-up is one of these: nothing new was named. */
const thin = new Set("more result results outcome outcomes impact number numbers metric metrics measured success successful achieve achieved work worked well go went happened stack tech technology built made build make using framework frameworks coded part role job contribution own owned responsible responsibility alone designed design decide decided detail details deeper elaborate continue expand further on why how challenge hard hardest difficult problem interesting show open link page live take visit read users rating involved did that it users used project product app tool article case study piece first last effect change changed who what".split(" "));

/** The answer that fits, or null when none does. */
export function ask(question: string, ctx: Context = {}, k: Knowledge = EMPTY): Answer | null {
  const text = words(question.slice(0, 300)).join(" ");
  if (!text) return null;
  const found = read(text, ctx, k);
  if (found) return found;
  // Only when the words as typed lead nowhere: a good word is never "corrected".
  const mended = mend(text, k);
  return mended === text ? null : read(mended, ctx, k);
}

function read(text: string, ctx: Context, k: Knowledge): Answer | null {
  const told = ctx.told ?? [];
  const here = onPage(ctx.path, k);
  const bare = text.replace(/^(and|so|ok|okay|well|but|then|also|please|um|hey juno|juno) /, "");
  const last = k.things.find((t) => t.id === ctx.about) ?? here;
  let thing = named(bare, k);
  if (ABLE.test(bare) && /\bjira\b/.test(bare)) return by("jira");
  // "Can he write user stories?" is about Ali, not the user story tool.
  const able = ABLE.test(bare) && !/you have/.test(bare) ? skill(bare, k) : undefined;
  if (able && (!thing || thing.kind === "tool" || thing.kind === "writing" || thing.kind === "case")) return able;
  const content = words(bare).filter((w) => !dull.has(w));

  // "Yes" takes the first thing she offered.
  if (/^(yes|yeah|yep|yup|sure|ok|okay|please|yes please|go ahead|do it|haan|ha)$/.test(text)) {
    const first = ctx.last?.then?.[0];
    if (first) return label[first] ? fill(by(first), k, told) : read(flat(first), ctx, k);
    return answer("help", k);
  }

  // "Another one", "what else", "next".
  if (/^(show me |tell me |give me |see )?(another|next|something else|what else|anything else|any other|others?|one more)\b/.test(bare)) {
    const kind = KINDS.find(([r]) => words(bare).some((w) => r.test(w)))?.[1] ?? last?.kind;
    const next = kind && k.things.find((t) => t.kind === kind && t.id !== last?.id && !told.includes(`${t.id}:say`) && (kind !== "design" || t.img));
    if (next) return speak(next, "say", told, k);
    if (kind) return { ...by("projects"), id: "all", say: "That is all of them. Something different?", show: undefined, then: ["projects", "cases", "tools", "studio"].filter((x) => by(x).show !== kind) };
  }

  // Go somewhere, when they say so.
  const going = GO.test(bare), showing = SHOW.test(bare);
  if (going || (showing && /\b(the|your|his|alis|all|my) /.test(bare))) {
    if (thing && going) return out(thing.href) ? speak(thing, "say", told, k) : { id: `go:${thing.id}`, asks: "", say: `Taking you to ${thing.name}.`, nav: thing.href, about: thing.id, then: ["What was the result?", "What did Ali do on it?"] };
    if (!thing && !/\b(resume|cv|result|results|email|certificates?|proof|numbers|best)\b/.test(bare)) {
      const door = doors.find(([r]) => r.test(bare))?.[1];
      if (door && content.filter((w) => !/^(go|take|bring|open|navigate|fly|jump|visit|page|section|view|all|find)$/.test(w)).length < 4) return { id: `go:${door}`, asks: "", say: door === ctx.path ? "You are already there." : `Taking you to ${nameOf(door)}.`, nav: door === ctx.path ? undefined : door, then: PAGE[door]?.then ?? ["best", "help"] };
      if (going && last && /\b(it|that|this|there|page)\b/.test(bare) && !out(last.href)) return { id: `go:${last.id}`, asks: "", say: `Taking you to ${last.name}.`, nav: last.href, about: last.id, then: ["What was the result?", "projects"] };
    }
  }

  // The name itself is not part of the question: "impact effort matrix" asks for no result.
  const facet = facetOf(thing ? [flat(thing.name), ...thing.names.map(flat)].sort((a, b) => b.length - a.length).reduce((t, n) => t.replace(n, " "), bare) : bare);
  const fixed = whole.find(([r]) => r.test(bare))?.[1];

  // Money is never answered by a project's page.
  if (fixed === "revenue" || fixed === "journey" || fixed === "experience" || (fixed === "title" && (!thing || thing.kind === "job")) || fixed === "leaving" || fixed === "freelance" || fixed === "story" || fixed === "industries" || fixed === "store" || fixed === "sorry" || fixed === "privacy" || fixed === "recruiter" || fixed === "notice") return by(fixed);
  if (thing && fixed !== "site" && fixed !== "freelance") {
    return speak(thing, facet && !(facet === "more" && !told.includes(`${thing.id}:say`)) ? facet : "say", told, k);
  }

  // A follow-up: nothing new is named, so it is about the last thing. "Show me a case study" is a new one.
  const fresh = showing && !/\b(this|that|it)\b/.test(bare) && content.some((w) => KINDS.some(([r]) => r.test(w)));
  if (!fresh && words(bare).every((w) => dull.has(w) || thin.has(w)) && !fixed) {
    const pick = /^(what is|whats|describe|explain|summari[sz]e|about|tell me about) (this|it|that)( page| project| one| article| tool)?$|^(the )?short version$/.test(bare);
    if (last && pick) return speak(last, "say", [], k);
    if (last && (facet || showing || going)) return facet ? speak(last, facet, told, k) : speak(last, "say", told, k);
    if (facet === "more" && ctx.last) {
      if (ctx.last.more && !told.includes(`${ctx.last.id}:more`)) return { ...ctx.last, id: `${ctx.last.id}:more`, say: ctx.last.more, more: undefined, stats: undefined, cards: undefined };
      const on = ctx.last.then?.find((x) => label[x] && !told.includes(x));
      if (on) return fill(by(on), k, told);
    }
    if (showing && ctx.last?.go) return { ...ctx.last, id: `${ctx.last.id}:show`, say: "Here it is." };
    if (facet === "more" && /\bmore\b/.test(bare)) return { id: "which", asks: "", say: "Happily. More about what?", then: ["best", "experience", "cases", "journey"] };
  }
  if (/^(the )?short version$|\bthis (page|project|article|tool|case study)\b/.test(bare)) {
    if (here) return speak(here, "say", [], k);
    const place = ctx.path && placeOf(ctx.path);
    if (place && PAGE[place.href]) return { id: `here:${place.href}`, asks: "", say: PAGE[place.href].say, then: PAGE[place.href].then };
  }

  // A skill by its full name comes before "AI" on its own.
  const known = skill(bare, k);
  if (known && (!fixed || (fixed === "ai" && k.skills.some((s) => flat(s.name).length > 3 && has(bare, flat(s.name)))))) return known;
  if (fixed) return fill(by(fixed), k, told);

  // "Show me a case study", "any free tools?"
  if (content.length && content.every((w) => KINDS.some(([r]) => r.test(w)) || /^(free|good|other|all|list|example|examples|sample|samples|his|view|client|work|new|latest|recent|interesting)$/.test(w))) {
    const kind = KINDS.find(([r]) => content.some((w) => r.test(w)));
    if (kind) return fill(by(kind[2]), k, told);
  }

  const q = [...new Set(content.map(stem))], [top] = rank(q), near = titled(bare, k);
  // A title that shares two real words beats one loose word in an answer.
  if (near && (!top || top.share < 0.75)) return speak(near, "say", told, k);
  return top && top.share >= 0.5 ? fill(top.a, k, told) : null;
}

/** A question with two halves gets two answers: "where is he based and can he code?" */
export function askAll(question: string, ctx: Context = {}, k: Knowledge = EMPTY): Answer[] {
  const halves = question.split(/[?;]|\band\b|,/i).map((s) => s.trim()).filter(Boolean);
  if (halves.length === 2 && !named(flat(question), k)) {
    const two = halves.map((h) => ask(h, ctx, k));
    if (two[0] && two[1] && two[0].id !== two[1].id && two.every((a) => by(a!.id)) && !two.some((a) => a!.nav || a!.id === "skill")) return [{ ...two[0], then: undefined }, two[1]];
  }
  return [ask(question, ctx, k) ?? lost(question)];
}

/* ---------- where the visitor is ---------- */

/** What she says first on a page, and what is worth asking there. */
const PAGE: Record<string, { say: string; then: string[] }> = {
  "/": { say: "This is the front page: the work, and how it gets done.", then: starters },
  "/missions": { say: "These are the products Ali worked on. Name one and I’ll give you the short version.", then: ["best", "owned", "proof"] },
  "/field-notes": { say: "Case studies of real products. Tell me one you use and I’ll see if it’s here.", then: ["Tell me about the Uber one", "Another case study", "how"] },
  "/studio": { say: "This is the design work, for clients and for Ali’s own projects.", then: ["freelance", "price", "clients"] },
  "/smaak": { say: "This is Smaak.ux, Ali’s studio. It is open for work.", then: ["freelance", "price", "studio"] },
  "/tools": { say: "These tools are free and need no sign-up. What are you working on?", then: ["Tell me about the RICE calculator", "Tell me about the PRD generator", "writing"] },
  "/writing": { say: "Guides and essays. Tell me a subject and I’ll look for it.", then: ["Anything on writing a PRD?", "Anything on AI agents?", "cases"] },
  "/mission-history": { say: "Every role, in order.", then: ["What did Ali do at MapMyIndia?", "internships", "resume"] },
  "/about": { say: "This page is who Ali is. I can give you the short version.", then: ["ali", "team", "certificates"] },
  "/hire": { say: "Hiring? I can do this in four taps.", then: ["recruiter", "proof", "resume", "call"] },
  "/decisions": { say: "Seven decisions, and what each was based on.", then: ["how", "best", "weakness"] },
  "/dumbmoney": { say: "This is Ali’s own company.", then: ["Who started DumbMoney?", "What was the result?", "Tell me about WatchSense"] },
  "/lab": { say: "Things Ali built alone, to find something out.", then: ["Another experiment", "tech", "projects"] },
  "/contact": { say: "I can help you pick the quickest way to reach Ali.", then: ["call", "email", "links"] },
};
export const firstWords = (path: string, k: Knowledge = EMPTY): { say: string; then: string[]; about?: string } => {
  const t = onPage(path, k);
  if (t) return { say: `You’re looking at ${t.name}. Want the short version?`, then: ["The short version", ...(t.result && t.kind !== "case" ? ["What was the result?"] : []), ...(t.mine && t.kind === "project" ? ["What did Ali do on it?"] : []), `Another ${WORD[t.kind]}`], about: t.id };
  const p = placeOf(path)?.href ?? path;
  return PAGE[path] ?? PAGE[p] ?? { say: "Ask me anything about Ali’s work.", then: starters };
};
