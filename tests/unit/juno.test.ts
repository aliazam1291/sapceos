import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { answers, ask, askAll, firstWords, label, lost, starters, type Answer, type Context } from "@/content/juno-brain";
import { knowledge } from "@/content/juno-things";
import { missions } from "@/content/missions";
import { skills } from "@/content/profile";

/**
 * The questions are the ones a visitor would type, word for word, spelling
 * mistakes included. The id is the answer they should get. Ids with a colon
 * are one side of one thing: "intouch:result", "go:/studio".
 */
const k = knowledge();
const say = (q: string, ctx: Context = {}) => ask(q, ctx, k)?.id ?? null;

const people: [string, string][] = [
  // Small talk, and about Juno
  ["hi", "hello"], ["hey juno", "hello"], ["good morning", "hello"], ["how are you?", "fine"], ["who are you?", "you"], ["are you a real person?", "you"], ["are you chatgpt", "you"],
  ["what can I ask you?", "help"], ["help", "help"], ["I'm lost", "help"], ["do you save my questions?", "privacy"], ["thanks!", "thanks"], ["that's wrong", "sorry"], ["tell me a joke", "joke"], ["no", "no"],
  // Who Ali is
  ["Who is Ali?", "ali"], ["tell me about yourself", "ali"], ["what does he do?", "title"], ["tell me about ali azam kazmi", "ali"], ["where is he based?", "where"], ["is he open to relocation?", "where"], ["can he work remotely?", "where"], ["what languages does he speak?", "languages"], ["is he married?", "personal"], ["how old is ali", "personal"],
  // Hiring
  ["I'm a recruiter", "recruiter"], ["we are hiring a PM", "recruiter"], ["I am from HR", "recruiter"], ["what role is he looking for?", "looking"], ["is ali open to work?", "looking"], ["is he available for work", "looking"], ["Why should I hire Ali?", "why"], ["what makes him different", "why"], ["what are his weaknesses?", "weakness"], ["any red flags?", "weakness"],
  ["can I see the resume?", "resume"], ["download cv", "resume"], ["resme", "resume"], ["what's his notice period?", "notice"], ["expected salary?", "notice"], ["when can he join?", "notice"], ["what is his ctc", "notice"], ["can I get references", "notice"],
  ["book a call", "call"], ["can we schedule an interview?", "call"], ["how do I contact him?", "email"], ["whats his email", "email"], ["phone number please", "phone"], ["is he on whatsapp?", "phone"], ["linkedin?", "links"], ["do you have a github", "links"],
  // The work
  ["what is his best work?", "best"], ["which project is he most proud of", "best"], ["show me projects", "projects"], ["what has he built?", "projects"], ["which products does he own?", "owned"], ["any proof?", "proof"], ["what results did he get?", "proof"], ["show me a case study", "cases"], ["case studies", "cases"], ["something to read?", "writing"], ["any articles?", "writing"], ["free tools", "tools"], ["which companies has he worked with?", "clients"], ["who are his clients", "clients"],
  ["show me some design work", "studio"], ["does he do logos?", "studio"], ["can you build me a website?", "freelance"], ["I need a logo", "freelance"], ["is he available for freelance?", "freelance"], ["how much do you charge?", "price"], ["what are your rates", "price"], ["my app is a mess", "mess"], ["I have a problem with my business", "mess"],
  ["how much money did mappls shop make?", "revenue"], ["what's the revenue?", "revenue"],
  // One project at a time
  ["tell me about intouch", "intouch:say"], ["what is Mappls Shop?", "mappls-shop-admin:say"], ["what was the result of mappls shop?", "mappls-shop-admin:result"], ["indane yatra mitra", "indane-yatra-mitra:say"], ["what did he do for Indian Oil?", "indane-yatra-mitra:mine|iocl-geortd:mine|clients"], ["vahan shakti numbers", "vahan-shakti:result"], ["what was intouch built with", "intouch:stack"], ["tell me about the fastag project", "fastag-platform:say"], ["what is hermes", "hermes:say"], ["control tower", "control-tower:say"], ["the tata power thing", "tata-power-contracts:say"], ["what did he do for toyota", "toyota-device-health:mine"], ["driver safety", "driver-safety:say"], ["technician app", "technician-app:say"], ["geortd", "iocl-geortd:say"], ["locate", "locate:say"],
  ["what is dumbmoney?", "dumbmoney:say"], ["is dumb money his company", "dumbmoney:say"], ["what is watchsense", "watchsense:say"],
  ["tell me about the uber case study", "uber-driver-retention:say"], ["anything on flipkart?", "flipkart-product-discovery:say"], ["linear vs jira", "linear-vs-jira:say"], ["do you have something about drip pricing", "quick-commerce-drip-pricing:say"],
  ["anything on writing a PRD?", "write-a-prd-with-ai:say"], ["Anything on AI agents?", "ai-agents-you-can-use:say"], ["how do I get cited by chatgpt", "get-cited-by-ai-search:say"], ["customer feedback article", "customer-feedback-analysis-with-ai:say"],
  ["rice calculator", "rice-score-calculator:say"], ["do you have a prd generator?", "prd-generator:say"], ["contrast checker", "color-contrast-checker:say"],
  ["sunder masala", "sunder-masala:say"], ["wolf casa", "wolf-casa:say"], ["handwriting recognition project", "handwritten-text-recognition:say"],
  // Jobs
  ["what did he do at MapMyIndia?", "mapmyindia:mine"], ["tell me about his current job", "mapmyindia:say|title"], ["what did he do at datamatics", "datamatics:say"], ["wise work", "wise-work:say"], ["what's his job title?", "title"], ["what is his current role", "title"], ["is he a product manager?", "pm"], ["how many years of experience?", "experience"], ["how experienced is he", "experience"], ["any internships?", "internships"], ["tell me his story", "journey"], ["why did he move from engineering to product?", "switch"], ["has he led a team?", "team"], ["how big is his team", "team"],
  ["how does he work?", "how"], ["how do you prioritise", "how"], ["where did he study?", "education"], ["what is his cgpa", "education"], ["does he have an mba?", "mba"], ["any certifications?", "certificates"], ["has he won any awards", "awards"],
  // Skills
  ["does he know SQL?", "skill"], ["can he use figma", "skill"], ["React?", "skill"], ["does ali know python", "skill"], ["is he good at react native", "skill"], ["does he know kubernetes", "skill"], ["has he done A/B testing?", "skill"], ["can he code?", "tech"], ["what is his tech stack", "tech"], ["does he use AI?", "ai"],
  // The site
  ["I'm bored", "play"], ["is there a game?", "play"], ["who made this site?", "site"], ["how was this website built", "site"],
  // Going somewhere
  ["take me to the design work", "go:/studio"], ["open the writing page", "go:/writing"], ["show me the design work", "go:/studio"], ["go home", "go:/"], ["take me to contact", "go:/contact"], ["open intouch", "go:intouch"], ["fly me to the free tools", "go:/tools"],
  // Asked in ways nobody planned for
  ["can you tell me what he works on", "projects"], ["what problems has he solved", "best"], ["show me something cool", "best"], ["i only have a minute", "recruiter"], ["give me a summary", "ali"], ["tell me everything", "help"], ["is he technical or non technical", "tech"], ["does he know how to code in react", "skill"],
  ["any experience with payments", "mappls-shop-admin:say"], ["any experience with ai products", "ai"], ["does he do user research", "skill"], ["what did he design for sunder masala", "sunder-masala:say"], ["which brands has he designed", "clients"], ["why does he want to leave mapmyindia", "leaving"], ["which companies did he intern at", "internships"],
  ["can i talk to a human", "email"], ["send him a message", "email"], ["whats the fastest way to reach him", "email"], ["how do i play the game", "play"], ["take me to the game", "go:/fly"], ["close", "close"], ["where can i see his code", "links"], ["is his company profitable", "revenue"], ["how many users does dumbmoney have", "dumbmoney:result"], ["how many downloads does intouch have", "intouch:result"], ["what is the rating of indane yatra mitra", "indane-yatra-mitra:result"],
  ["what should i read first", "writing"], ["how do i choose an ai agent", "ai-agents-you-can-use:say"], ["what is mcp", "claude-mcp-config-generator:say"], ["best prototyping tool", "ai-prototyping-tools-for-product-managers:say"], ["how much does a meeting cost", "meeting-cost-calculator:say"], ["is my text readable", "color-contrast-checker:say"], ["is there a tool for prioritisation", "rice-score-calculator:say"], ["what is a claude.md file", "claude-md-generator:say"], ["sprint planning tool", "sprint-capacity-calculator:say"], ["can i use the tools for free", "tools"],
  ["who uses intouch", "intouch:result"], ["what was your role in vahan shakti", "vahan-shakti:mine"], ["what is his role at dumbmoney", "dumbmoney:mine"], ["who is akshat somani", "dumbmoney:say"], ["has he launched anything from zero", "dumbmoney:say"], ["did he do it alone", "team"], ["this site is amazing", "site"], ["can i copy this website", "site"], ["what timezone is he in", "where"], ["could he do contract work", "freelance"], ["i want to hire him for a website", "freelance"],
  ["what kind of pm is he", "pm"], ["what was the hardest project", "hard"], ["which project had the most users", "scale"], ["did he work on any government projects", "vahan-shakti:say"], ["does he have experience with b2b saas", "industries"], ["what industries has he worked in", "industries"], ["tell me about a time he failed", "story"], ["how does he handle conflict", "story"], ["does he write PRDs", "skill"], ["can he write user stories", "skill"], ["is he good with stakeholders", "skill"], ["what are his strengths", "why"],
  ["how long has he been at mapmyindia", "experience"], ["when was he promoted", "title"], ["what did he do before mapmyindia", "journey"], ["what was his first job", "journey"], ["is he willing to move to bangalore", "where"], ["can he start immediately", "notice"], ["what design tools does he use", "software"], ["what did he study", "education"], ["what is milan", "team"], ["how many projects has he done", "projects"], ["what is his management style", "how"], ["what apps are on the play store", "store"], ["mobile app experience", "store"],
  ["does he have startup experience", "dumbmoney:say"], ["what is his superpower", "why"], ["has he talked to customers", "how"], ["i am looking for a designer", "freelance"], ["do you do branding", "studio"], ["how long does a website take", "price"], ["whats new", "now"], ["what is he building now", "now"], ["does he have a cofounder", "dumbmoney:say"], ["who is juno", "you"], ["can you speak", "voice"], ["i want to work with ali", "email"], ["lets connect", "email"], ["what is vibe coding", "prototype-first-prd-second:say"], ["what is an impact effort matrix", "impact-effort-matrix:say"], ["vinfast", "driver-safety:say"], ["what's hermes built with?", "hermes:stack"], ["open dumbmoney", "go:dumbmoney"],
  ["what was the impact of his work", "proof"], ["is he good at english", "languages"], ["give me an example of his writing", "writing"], ["tell me about a decision he made", "how"], ["what would he do differently", "story"], ["has he managed a budget", "story"], ["where can i download the app", "store"], ["how are you different from chatgpt", "you"], ["what are your opening hours", "call"], ["i run a restaurant and need a menu design", "freelance"], ["does he have ecommerce experience", "industries"], ["what is associate project owner", "title"], ["is he a fresher", "experience"], ["does he know jira", "jira"], ["has he used jira", "jira"], ["should i use linear or jira", "linear-vs-jira:say"], ["what is wrong with quick commerce apps", "quick-commerce-drip-pricing:say"],
  // Spelling, and a little Hindi
  ["resme plese", "resume"], ["wat is intoch", "intouch:say"], ["tell me abot his experiance", "experience"],
  ["experiance", "experience"], ["tell me abut mapls shop", "mappls-shop-admin:say"], ["portfollio", "projects"], ["certifcates", "certificates"], ["kaun hai ali", "ali"], ["resume dikhao", "resume"],
];

describe("Juno", () => {
  it("has at least a hundred real questions to answer", () => expect(people.length).toBeGreaterThanOrEqual(100));

  it.each(people)("%s → %s", (q, id) => expect(id.split("|")).toContain(say(q)));

  it.each(["what is the capital of France", "zxcv", "???", "", "who won the cricket match", "best pizza in delhi", "what is the weather today", "write me a poem about rain", "solve 2x + 3 = 7", "what did he learn", "does he understand data"])("doesn't guess: %s", (q) => expect(say(q)).toBeNull());

  it("says so when it has nothing, and offers to send the question on", () => {
    const a = lost("what is the capital of France");
    expect(a.say).toMatch(/rather not guess/);
    expect(a.go?.href).toContain(encodeURIComponent("what is the capital of France"));
  });

  it("is honest about a skill that isn't on the list", () => {
    expect(ask("does he know kubernetes", {}, k)?.say).toMatch(/isn’t on Ali’s list/);
    expect(ask("does he know A/B testing", {}, k)?.say).toMatch(/A\/B testing isn’t on Ali’s list/);
    expect(ask("does he know react and docker?", {}, k)?.say).toMatch(/^Yes, React.*Docker isn’t listed/);
  });

  it.each(skills.flatMap((g) => g.items))("knows the skill %s", (s) => expect(ask(`does Ali know ${s}?`, {}, k)?.say ?? "").toMatch(/^Yes/));
});

/** A conversation: each line follows from the one before it. */
function talk(...lines: string[]) {
  let ctx: Context = { path: "/", told: [] };
  return lines.map((q) => {
    const a: Answer | null = ask(q, ctx, k);
    if (a) ctx = { ...ctx, last: a, about: a.about ?? ctx.about, told: [...ctx.told!, a.id] };
    return a?.id ?? null;
  });
}

describe("Juno follows the conversation", () => {
  it("knows what “it” is", () => expect(talk("tell me about intouch", "what was the result?", "what did he do on it?", "what was it built with?")).toEqual(["intouch:say", "intouch:result", "intouch:mine", "intouch:stack"]));
  it("has more to say each time", () => {
    const ids = talk("what is mappls shop", "tell me more", "tell me more", "more");
    expect(new Set(ids).size).toBe(4);
    expect(ids.every((i) => i?.startsWith("mappls-shop-admin"))).toBe(true);
  });
  it("ends honestly", () => expect(talk("wolf casa", "more", "more", "more", "more").at(-1)).toBe("wolf-casa:end"));
  it("carries on from an answer about Ali", () => expect(talk("who is ali", "tell me more")).toEqual(["ali", "ali:more"]));
  it("asks which, when nothing came before", () => expect(talk("tell me more")).toEqual(["which"]));
  it("finds another of the same kind", () => {
    const [a, b, c] = talk("tell me about the uber case study", "another one", "another");
    expect(new Set([a, b, c]).size).toBe(3);
    for (const x of [b, c]) expect(k.things.find((t) => `${t.id}:say` === x)?.kind).toBe("case");
  });
  it("takes yes as yes", () => expect(talk("i am a recruiter", "yes", "yes", "yes")).toEqual(["recruiter", "proof", "resume", "call"]));
  it("changes subject when asked to", () => expect(talk("tell me about intouch", "where is he based", "does he know sql")).toEqual(["intouch:say", "where", "skill"]));
  it("starts afresh when asked for a new kind of thing", () => expect(talk("what is mappls shop", "show me a case study")).toEqual(["mappls-shop-admin:say", "cases"]));
  it("takes you to the thing", () => expect(talk("tell me about intouch", "take me there")).toEqual(["intouch:say", "go:intouch"]));
  it("answers both halves of a question", () => expect(askAll("where is he based and can he code?", {}, k).map((a) => a.id)).toEqual(["where", "tech"]));
});

describe("Juno knows the page", () => {
  it("gives the short version of what you are reading", () => {
    expect(say("the short version", { path: "/missions/intouch" })).toBe("intouch:say");
    expect(say("what is this project about", { path: "/missions/hermes" })).toBe("hermes:say");
    expect(say("what was the result?", { path: "/missions/vahan-shakti" })).toBe("vahan-shakti:result");
    expect(say("what is this page", { path: "/studio" })).toBe("here:/studio");
    for (const path of ["/", "/missions", "/studio", "/lab", "/mission-history"]) expect(firstWords(path, k).say).not.toMatch(/looking at/);
  });
  it("has a first line for every thing with a page", () => {
    for (const t of k.things.filter((x) => x.href.startsWith("/") && x.kind !== "job" && x.kind !== "lab" && x.href !== "/studio")) expect(firstWords(t.href, k).say).toContain(t.name);
  });
  it("only offers things it can answer", () => {
    const pages = ["/", "/missions", "/field-notes", "/studio", "/smaak", "/tools", "/writing", "/mission-history", "/about", "/hire", "/decisions", "/dumbmoney", "/lab", "/contact", ...k.things.filter((t) => t.href.startsWith("/")).map((t) => t.href)];
    for (const path of pages)
      for (const x of firstWords(path, k).then) expect(label[x] ? x : say(x, { path }), `${path}: ${x}`).not.toBeNull();
  });
});

describe("Juno's facts", () => {
  it("covers every project on the site", () => {
    for (const m of missions) expect(ask(m.title.split(" — ")[0], {}, k)?.about, m.title).toBe(m.slug);
  });
  it("has a name for every chip, and an answer behind it", () => {
    for (const id of [...starters, ...answers.flatMap((a) => a.then ?? [])]) if (!label[id]) expect(id, `"${id}" has no words on its button`).toContain(" "), expect(say(id, { about: "intouch" }), id).not.toBeNull();
  });
  it("only shows pictures that exist", () => {
    for (const t of k.things) if (t.img) expect(existsSync(`public${t.img}`), t.img).toBe(true);
  });
  it("never gives an amount of money", () => {
    for (const s of [...answers.flatMap((a) => [a.say, a.more ?? ""]), ...k.things.filter((t) => t.kind !== "case").flatMap((t) => [t.say, t.more, t.mine, t.result, ...(t.stats ?? []).map((x) => x.value)])]) expect(s ?? "").not.toMatch(/₹|\$\d|lakh|crore|\bRs\b/i);
  });
  it("quotes only numbers on the record", () => {
    const record = JSON.stringify(missions);
    for (const a of answers.filter((x) => x.id !== "proof")) for (const s of a.stats ?? []) expect(record).toContain(s.value);
    for (const t of k.things) for (const s of t.stats ?? []) expect(record).toContain(s.value.replace(" / 5", ""));
  });
});
