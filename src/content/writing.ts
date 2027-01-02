/*
 * Writing (2026-09-20): every piece Ali has published, in one log. Titles,
 * outlets and dates are transcribed from the Medium RSS feed
 * (medium.com/feed/@aliazamkazmi1291, read 2026-09-20) and dumbmoney.in;
 * each `line` is a one-sentence description of what the piece is about,
 * taken from its own opening — no claims about reach or reception.
 */
export type Piece = {
  title: string;
  /** "This site" = written and hosted here (/writing/<slug>); the others link out. */
  outlet: "Medium" | "DumbMoney" | "This site";
  /** ISO date. */
  date: string;
  /** Hosted pieces: when the text was last revised (ISO). Shown in the header, the JSON-LD and the sitemap. */
  updated?: string;
  href: string;
  /** Hosted pieces only: the route, the paragraphs ("## " prefixes a subhead), and whether it is live. A draft renders in development only. */
  slug?: string;
  body?: string[];
  status?: "draft" | "published";
  line: string;
  /** Hosted pieces: the search snippet, when `line` is too long for one (155 characters). */
  description?: string;
  kind: "case study" | "essay" | "guide";
  /** Where on this site the piece connects — the venture, a case study, the deck. Only real relations. */
  related?: { label: string; href: string };
  /** Hosted pieces: the searches the piece is written to answer. Lead the page's keywords and its JSON-LD. */
  keywords?: string[];
  /**
   * Hosted pieces: a drawn 1200×630 cover (2026-12-03, tools/covers/writing/,
   * rendered by tools/covers/render-writing.mjs). It is the link preview when
   * the page is shared and sits at the top of the piece. Without one the page
   * falls back to the site's share card and shows no image.
   */
  cover?: string;
};

/**
 * The guides the home page hands on to (2026-12-22): the three that search
 * already shows people, or that a hiring manager asks about. The front door
 * is the page Google trusts most, and it linked to none of them.
 */
const HOME_GUIDES = ["ai-prototyping-tools-for-product-managers", "write-a-prd-with-ai", "ai-product-manager-four-jobs"];

export const writing: Piece[] = [
  /*
   * Case study 04 (2026-12-16). Ali, after the maps piece came down: "find
   * someother topic ... something like this but other field or sector".
   * Healthcare, read from two dated papers, checked on the day:
   * arXiv 2612.13360 (AIG Hospitals, Stanford, Microsoft Research India;
   * dated 08 Dec 2026): 18 weeks, 134 physicians, 8,818 consultations, two
   * tertiary hospitals in Hyderabad, 11 Indian languages plus English; of 15
   * physicians interviewed in Dec 2025, 7 had stopped, 5 had narrowed use, 3
   * still used it; 55 system-linked changes to practice. The first author
   * was on the team that built the scribe, and the paper says so.
   * arXiv 2609.17355 (Ashoka University, Microsoft Research India; 15 Sep
   * 2026): Indian OPD visits average about 2 minutes against about 18; in
   * Hindi conversations 62% of clinician turns are directives against about
   * 20% in Western datasets. No employer, no maps, and the billing line is
   * labelled as a lesson that travels, not a claim about his product.
   */
  {
    title: "What the AI scribe couldn't hear",
    outlet: "Space OS",
    date: "2026-12-16",
    slug: "ai-scribe-indian-hospitals",
    href: "/writing/ai-scribe-indian-hospitals",
    cover: "/writing/ai-scribe-indian-hospitals.jpg",
    status: "published",
    kind: "case study",
    line: "An AI scribe recorded 8,818 consultations in two Indian hospitals, and many doctors stopped using it. What that says about AI in real workflows, and how to measure the job rather than the note.",
    keywords: [
      "AI medical scribe India",
      "ambient clinical documentation India",
      "AI scribe adoption doctors",
      "ambient AI scribe study 2026",
      "AI in Indian healthcare",
      "multilingual AI scribe Hinglish",
      "AI workflow adoption product design",
      "product manager case study AI",
    ],
    body: [
      "An AI scribe listened to 8,818 outpatient consultations at two Indian hospitals over 18 weeks. When researchers later interviewed 15 of the doctors, 7 had stopped using it and 5 had narrowed where they used it. The interesting part is not that the AI made mistakes. It is what the AI showed about how a medical note actually gets written.",
      "## What happened",
      "[Ambient Scribing as a Contrast Agent for Clinical Documentation](https://arxiv.org/abs/2612.13360), by researchers from AIG Hospitals, Stanford and Microsoft Research India, was posted in December 2026. It follows a custom scribe deployed in the outpatient departments of two tertiary hospitals in Hyderabad, across 18 specialities. 134 physicians recorded consultations in eleven Indian languages and English, often mixed in one sentence. The scribe turned speech into a draft note in about 20 seconds after recording stopped, written into the hospital record's sections.",
      "Use rose from about 1,700 consultations in May to about 3,200 in July, then fell to about 2,100 in August. 29 regular users made about 80% of the recordings. In interviews, physicians described 55 separate changes they made to their own practice to work with the system.",
      "The authors are open about the limits: one system, one hospital group, interviews with 15 doctors who knew the research team built it. Treat it as a careful field report, not a verdict on every scribe.",
      "## Why the note was harder than the conversation",
      "The scribe only captures what is said out loud, and the paper's point is that much of a note is never spoken. The examination happens in silence. Reports arrive on paper in the patient's hand. Residents and assistants write parts before the doctor sees the patient. Earlier notes matter. Diagnoses and medicines have to match the hospital's coded lists. The authors compare the scribe to a contrast agent in imaging: it lit up all the parts of documentation that were otherwise hard to see.",
      "So the scribe automated one source of the note and added work of its own: waiting for the draft, checking it, restructuring it, and converting text into coded entries. One physician estimated a consultation took about 5 minutes without the system and 15 to 20 minutes with it. Doctors adapted by speaking more for the system, choosing which patients to use it with, and moving documentation elsewhere.",
      "India makes this sharper. A separate study, [Evaluating Ambient Clinical Scribes in India](https://arxiv.org/abs/2609.17355) from Ashoka University and Microsoft Research India (September 2026), notes that Indian outpatient visits average about 2 minutes, against about 18 in the countries most scribes are built for. In Hindi consultations it found 62% of clinician turns were directives, against about 20% in the Western datasets, and interruptions in 12% of turns. A product trained on long, polite, English conversations is solving a different problem.",
      "## The product lesson: measure the job, not the output",
      "Most AI features are evaluated on their output: is the summary accurate, is the draft good, how much time does generation take. This study shows why that is the wrong unit. The paper's argument is that the draft was only part of the story: what changed for the doctors was the whole job of finishing a note. I would use three checks before shipping any AI that writes something for a user.",
      "### 1. Map every source, not just the one you automate",
      "Before building, list everywhere the finished thing comes from: what is said, what is seen, what is typed, what is pasted from elsewhere, and who else contributes. The scribe's own authors now suggest taking in photos of medicine strips and printed reports, and forms for examination findings. That list should exist before the model does.",
      "### 2. Count the work you add",
      "Waiting, checking, fixing and re-formatting are part of the feature. Time the whole task end to end, from starting to finished and accepted, with and without the AI. If the AI saves typing but adds review, the user feels the total, not the part you demoed.",
      "### 3. Let people choose the scope",
      "Doctors already chose which patients and which sections to use it for. Build that choice in: let people switch the AI on for the parts it is good at, and show where every line came from, so checking is fast.",
      "## My lens",
      "I work on in-app subscription billing, not healthcare, but the lesson travels. Any time an AI step takes over part of a task, I now ask where the rest of the work went, and whether the person doing the task would say the whole thing got shorter.",
      "## What I would measure",
      "Time to a finished, accepted note, not time to a draft. The share of each note written by the AI and kept without edits. Edits per note, by section. How many consultations people choose to use it for, week by week, because a falling share is the earliest sign of trouble. And whether regular users are still using it two months in, because this deployment's use peaked in July and then fell.",
      "## Three things to keep",
      "An AI that captures one input reveals every input it misses. Users judge the whole job, so measure the whole job. And when adoption falls, read the workarounds people invent: they are the roadmap.",
    ],
  },
  /*
   * AI case studies (2026-12-14). Ali: "WRITE TRENDING CASE STUDIES AND
   * POST IT ON WEBSITE AND LINKEDIN CASE STUDIES RELATED TO AI NOT GENERIC",
   * then "Publish on my website then linkedin". Each is a trend read from
   * dated reporting or research, a framework of his own, what he would
   * measure, and one personal line (in-app subscription billing; vibe coding).
   * 2026-12-16, Ali: "no more talking abt maps or competition of mapmyindia of
   * that space iot or maps or logistics ... no maps as i work in mapmyindia".
   * So the maps piece is gone (its address redirects to /writing), and these
   * name no employer, maps, tracking or logistics, covers included.
   * No revenue, no client internals, and the renewal idea is labelled a
   * thought exercise, not a roadmap. Covers: tools/covers/ai-case-studies/
   * (SVG drawn by hand, rendered with resvg). Facts checked on the day:
   * NPCI's agent protocol is reported by Reuters via The Paypers and Yahoo
   * Finance and is NOT confirmed by NPCI, so the piece says so.
   */
  {
    title: "When the AI pays: agentic checkout on UPI",
    outlet: "This site",
    date: "2026-12-14",
    slug: "agentic-checkout-upi",
    description: "AI agents may soon pay on UPI without a PIN. A product case study on designing that permission: Mandate, Meter, Mend, and what to measure.",
    href: "/writing/agentic-checkout-upi",
    cover: "/covers/agentic-checkout-upi.webp",
    status: "published",
    kind: "case study",
    line: "India is building rails for AI agents to pay on UPI. The hard part is not the payment, it is the permission, so here is a framework for designing it: Mandate, Meter, Mend.",
    keywords: [
      "agentic payments UPI",
      "AI agents UPI payments",
      "NPCI Unified Agent Protocol",
      "agentic commerce India",
      "agentic checkout design",
      "UPI Reserve Pay",
      "UPI Circle AI agent",
      "AI agent payments product design",
      "product manager case study AI",
    ],
    body: [
      "Every UPI payment you have ever made ended the same way: you typed a PIN. India is now building the rails for payments that end without one, made by an AI agent on your behalf. The interesting question for a product team is not whether the money moves. It is what replaces the moment where you said yes.",
      "## What is happening",
      "In September 2026, Reuters reported that NPCI is preparing a Unified Agent Protocol, so that AI agents can make small UPI payments without approval for each transaction. [The Paypers](https://thepaypers.com/payments/news/india-prepares-agentic-payments-rollout-on-upi-network) and [Yahoo Finance](https://finance.yahoo.com/technology/ai/articles/india-eyes-ai-driven-upi-084800065.html) carried the details. NPCI has not confirmed it publicly, and the limits, the liability rules and the dates are not final, so treat everything below as a direction rather than a spec.",
      "The protocol would sit on two features that already exist. UPI Circle lets an account holder delegate payment authority to a secondary user, and an AI agent can be that user. Reserve Pay blocks funds for several debits; today it is capped at about Rs 10,000 for up to 90 days.",
      "The rest of the ecosystem is not waiting. Pine Labs launched P3P, an agentic payment protocol on UPI, in June 2026. Mastercard has run an authenticated agentic transaction in India with Axis Bank, RBL Bank, Swiggy and Zepto. A 2025 pilot with Razorpay, NPCI and OpenAI tested payments started from ChatGPT over UPI Circle and Reserve Pay. [Inc42's report from Global Fintech Fest](https://inc42.com/buzz/gff-2026-npci-launches-instant-card-issuing-atms-deepens-ai-push/) covers how hard NPCI is leaning into AI. And UPI already carries about 24.5 billion transactions a month, so whatever gets designed here gets used at scale.",
      "## The product problem",
      "The PIN is friction, and product teams have spent a decade trying to remove friction from checkout. But those four digits also do three other jobs: they are consent, they are fraud protection, and they leave a receipt in the user's head. Agentic payments remove the PIN on purpose, which means the work flips. The job is no longer to shorten checkout. It is to design delegated trust, so that letting an agent spend feels as safe as typing the PIN yourself.",
      "The liability model being discussed makes this concrete. It is described as liability follows control: banks own authentication failures, payment apps own execution errors, merchants own misrepresentation, and AI providers own payments made outside what the user authorised. The user should get redress without having to work out whose system failed. That only works if what the user authorised is written down somewhere they understood, which is a design problem before it is a legal one.",
      "## Mandate, Meter, Mend",
      "### Mandate: make the delegation readable",
      "The mandate is the new checkout, and it should read like a receipt rather than a terms page. It needs a scope (which merchant or category, such as only my grocery app or only renewals), a cap per payment and per period, and an expiry date. Never until revoked, because people forget what they delegated. Reserve Pay's current ceiling is a sensible place to start under.",
      "It also needs one line of intent in the user's own words: reorder milk and bread when I run low. The agent's instructions and the user's mental model should be the same sentence.",
      "### Meter: show every rupee, at once",
      "An agent that spends quietly gets switched off the first time it surprises someone. Every agent payment needs an instant notification with the item, the amount and the rule it used, a running total against the cap (Rs 1,240 of Rs 5,000 used this month), and one place to see everything every agent has done, across apps.",
      "### Mend: build the way back first",
      "Before shipping the buy flow, ship the undo: pause the agent in one tap, dispute a payment in two, and revoke the mandate from the same screen that created it. If liability follows control, the dispute screen should already know which party controlled what.",
      "## Where this goes wrong",
      "[Gartner predicts that over 40% of agentic AI projects will be cancelled by the end of 2027](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027), citing rising costs, unclear value and weak risk controls. It also reckons that only about 130 of the thousands of vendors calling themselves agentic are the real thing.",
      "The pattern behind those numbers is teams starting with impressive, high-consideration jobs, such as planning and booking a whole trip, instead of boring, repeatable ones. For payments, the right first jobs are low in value and recurring: groceries, refills, renewals. NPCI's own expected early use cases point the same way.",
      "## My lens: renewals are the obvious first job",
      "I work on in-app subscription billing, where people pay to keep a service running. As a thought exercise, not a roadmap: a subscription renewal is close to a perfect first job for an agent. The item is known, the price is known, the date is known, and the cost of missing it (a service that stops working) is something users actively want to avoid.",
      "A first version would only ever renew what the user already has, at the price they already pay, inside a cap they set once, with a notification every time. No upsells and no new items. Earn trust on the boring job first.",
      "## What I would measure",
      "Mandate completion rate, because it tells you whether people trust the setup screen enough to finish it. The success rate of agent payments against manual ones. Disputes per 1,000 agent payments, which is the trust number that matters most. Mandates revoked in their first 30 days, where a spike means the agent surprised someone. And time to refund when something does go wrong.",
      "## Three things to keep",
      "Agentic payments do not remove consent; they move it from the payment to the mandate. The mandate screen deserves as much design work as checkout ever got. And the first jobs should be boring, recurring and small, until the product has earned the right to do more.",
    ],
  },
  {
    title: "Prototype first, PRD second",
    outlet: "This site",
    date: "2026-12-14",
    slug: "prototype-first-prd-second",
    description: "How vibe coding changes product teams, from a 1,478-person survey and 22 interviews, with five rules for prototyping before the PRD.",
    href: "/writing/prototype-first-prd-second",
    cover: "/covers/prototype-first-prd-second.webp",
    status: "published",
    kind: "case study",
    line: "What vibe coding actually changes for product teams, read from a 1,478-person survey and 22 interviews, and five rules for keeping the speed without shipping a prototype by mistake.",
    related: { label: "Part 1: AI prototyping tools for product managers", href: "/writing/ai-prototyping-tools-for-product-managers" },
    keywords: [
      "vibe coding product teams",
      "vibe coding for product managers",
      "AI prototyping workflow",
      "prototype before PRD",
      "State of Prototyping 2026",
      "AI-assisted prototyping research",
      "product manager prototyping",
      "product manager case study AI",
    ],
    body: [
      "Vibe coding has gone mainstream in product teams, and the change that matters most is not speed. It is order. Teams now build a working prototype before the mockup and before the spec, which is powerful and comes with a failure mode most teams meet the hard way.",
      "## What the data says",
      "[The State of Prototyping, Spring 2026](https://survey.uxtools.co/spring-2026) surveyed 1,478 designers and builders across 18 regions, with fieldwork in March and April. 43.8% of them spend more than half their building time on AI-generated code, and 59.1% have built their own tool, app or utility with AI in the past six months. Only 1.4% trust AI output in production with no oversight.",
      "Workflow satisfaction is 7.39 out of 10 for people who vibe code nearly everything, against 5.93 for those who do not. The report is careful to call that a correlation, not proof, and so should we.",
      "A study presented at CHIWORK '26, [Vibe Coding in Product Teams by Li and colleagues](https://arxiv.org/pdf/2509.10652), interviewed 22 product team members: designers, engineers, PMs, researchers and founders. They found teams starting with working, interactive prototypes and validating the flow before any visual polish, which reverses the mockup-first process. Non-engineers join in more easily and iteration is faster.",
      "The pain is real too: unreliable output, deployments that break, context lost as projects grow, and code nobody asked for. The authors warn about pseudo-productivity, faster output that creates more work rather than better work. One participant put the healthy version in a sentence: I'm the navigator; AI is the intern.",
      "## What changes for a PM",
      "The PRD becomes a companion rather than the source of truth. When stakeholders can tap through a flow, the written spec stops being where alignment happens and becomes where decisions are recorded: the why, the edge cases, the metric.",
      "Reviews get better questions. With a static mockup, people debate colours. With a working prototype they find the dead ends: what happens when the payment fails, and how does an admin see this?",
      "And a new failure mode appears. A prototype that works on a laptop looks finished, so stakeholders ask when it ships, and engineers inherit code that was never meant to survive. The study's participants saw the same thing: it works locally, but cloud deployment keeps breaking.",
      "## Five rules I work by",
      "### 1. Write the intent before the prompt",
      "One paragraph: the user, the problem, the metric. If I cannot write it, I am not ready to generate anything.",
      "### 2. Prototype the riskiest flow, not the whole app",
      "The goal is to answer one question quickly, not to build version one.",
      "### 3. Label it a prototype everywhere",
      "In the title, on the first screen and in the demo. Expectations are cheaper to set than to reset.",
      "### 4. Hand engineers the intent and the prototype, not the code",
      "The generated code is a sketch. The decisions are the deliverable.",
      "### 5. Time-box it",
      "If prompting takes longer than a whiteboard sketch would, stop and sketch.",
      "## My lens",
      "I started as a developer and have done product work since March 2025, and I build with AI coding assistants, this site included. On a multi-role app I am prototyping now, a version that works on a phone lets stakeholders tap through every role before we commit to a spec. The conversations change: less can you add a button, more this role should not see that screen at all.",
      "That is the value. Not that the prototype is fast, but that it moves the hard questions earlier, while they are still cheap to answer.",
      "## What I would measure",
      "Time from an idea to the first stakeholder feedback. How many flow changes are caught before development rather than after. And rework after handover: if it is climbing, prototypes are being mistaken for specs.",
      "## Three things to keep",
      "Vibe coding changes the order of product work, not just its pace. The prototype is for learning; the decisions are what you hand over. And keep a human navigator, which the survey's 1.4% says builders already know.",
    ],
  },
  /*
   * AI for product managers, part 4 (2026-11-27). Ali: "the last blog wasn't
   * a hit … write a really attractive and useful blog". Part 3 promised it:
   * "reading a product metric with AI without fooling yourself". Built to be
   * skimmed and saved: seven numbered traps, each with the prompt that
   * catches it, and one prompt that combines them. Tool facts checked on the
   * day: OpenAI's help page (help.openai.com/en/articles/8437071) says
   * ChatGPT writes and runs Python on an uploaded file, and to review the
   * code, outputs and assumptions before relying on the result; Anthropic's
   * support page (support.claude.com/en/articles/10008684) covers Claude's
   * analysis tool on uploaded CSVs. Ali's facts are PROFILE.md only: Mappls
   * Shop, which he owns, 4× collections vs the manual process (a multiple,
   * never the amount), the till-date dashboard question told in part 1, and
   * that he uses Claude, Gemini and ChatGPT. No outcome claimed for the method.
   */
  {
    title: "Seven ways AI misreads your product metrics, and the fixes",
    outlet: "This site",
    date: "2026-11-27",
    slug: "product-metrics-with-ai",
    cover: "/covers/product-metrics-with-ai.webp",
    description: "Seven ways an AI assistant misreads a product metric, the prompt that catches each one, and one prompt to start every analysis with.",
    href: "/writing/product-metrics-with-ai",
    status: "published",
    kind: "guide",
    line: "Part 4 of AI for product managers: seven ways an AI assistant misreads a product metric, the prompt that catches each one, and one prompt to start every analysis with.",
    related: { label: "Part 3: customer feedback with AI", href: "/writing/customer-feedback-analysis-with-ai" },
    keywords: [
      "analyse product metrics with AI",
      "AI for product analytics",
      "ChatGPT data analysis for product managers",
      "Claude data analysis",
      "why did my metric drop",
      "product metrics mistakes",
      "Simpson's paradox product metrics",
      "metric analysis prompt",
      "AI for product managers",
      "product manager analytics",
    ],
    body: [
      "This is part 4 of a short series on AI for product managers. [Part 1 covered prototyping tools](/writing/ai-prototyping-tools-for-product-managers), [part 2 the PRD](/writing/write-a-prd-with-ai) and [part 3 customer feedback](/writing/customer-feedback-analysis-with-ai). This one is about the number on the dashboard, and the question every PM is asked about it: why did it move?",
      "Paste a chart into an AI assistant and ask why the number dropped. You will get a fluent, confident reason in a few seconds. It might even be right. The trouble is that it sounds exactly the same when it is wrong, and a wrong reason for a metric is expensive. It sends a team off to fix something that was never broken, while the real cause carries on.",
      "## Why assistants are bad at numbers, and how to make them good",
      "A language model writes the most likely next words. Ask it to add up a column in its head and it produces something that looks like a sum. Ask it why a line went down and it produces something that looks like an explanation. Both are guesses wearing the clothes of an answer.",
      "The fix is to make it calculate instead of guess. ChatGPT and Claude can both run code on a file you upload, so the arithmetic is done by a program rather than by prediction. Ask for that explicitly, and ask to see the code. [OpenAI's own help page](https://help.openai.com/en/articles/8437071-data-analysis-with-chatgpt) tells you to review the generated code, outputs and assumptions before you rely on the result. That is this whole guide in one sentence. What follows is where the assumptions usually hide.",
      "## The seven traps",
      "### 1. The denominator covers a different period",
      "The most common way a metric lies is a comparison between two things measured over different stretches of time. Usage so far this month against the allowance for the whole month. This week's sign-ups against last month's. In [part 1](/writing/ai-prototyping-tools-for-product-managers) I told the story of a dashboard that made almost everything look idle for most of every month, for exactly this reason. An assistant will happily explain the idleness.",
      "“For every ratio in this analysis, state the numerator, the denominator and the period each one covers. Flag any pair that does not cover the same period.”",
      "### 2. The maths was done in its head",
      "If the assistant did not run code, do not trust a number it wrote. A rounding slip, a missed row, a total that quietly drops the blanks: these are the errors a fluent answer hides best.",
      "“Calculate this with code, not in your head. Show me the code, how many rows you used, how many you dropped and why.”",
      "### 3. The average hides the segments",
      "A number can fall overall while rising in every segment, if the mix of customers shifts towards a group that converts less. Statisticians call it Simpson's paradox. Product teams usually call it a bad week. An assistant shown only the total cannot see it.",
      "“Break this metric down by platform, region, customer type and new versus returning. Tell me whether the change comes from the segments moving or from the mix between them shifting.”",
      "### 4. The calendar did it",
      "Weekends, month-end, salary day, a festival week, exam season. A Monday compared with a Sunday is not a trend. Compare like with like: the same weekdays, the same days of the previous period, the same weeks last year where you have them.",
      "“Compare against the same days of the previous period and the same period last year. List any holidays or seasonal events inside either window.”",
      "### 5. The tracking changed, not the users",
      "Before you explain a jump, ask whether the measurement changed. A renamed event, a new app version that fires it twice, a filter someone edited, a bot that found the sign-up page. The assistant cannot know about last Tuesday's release unless you tell it, so give it the release notes and any tracking changes for the period.",
      "“Could any of these changes explain the movement on their own? What would the data look like if they did?”",
      "### 6. Too few to call",
      "Thirty users is a story, not a trend. Small numbers swing on their own, and an unusually good week tends to be followed by a more ordinary one whatever you did. That is regression to the mean, and plenty of features have been celebrated for a week that was simply going to be good.",
      "“How many users or events is each number based on? With numbers this size, how big a change could happen by chance alone?”",
      "### 7. The story arrived first",
      "Part 3 was about this. Assistants lean towards agreeing with you, so “did the new onboarding cause the drop in activation?” gets you a tidy account of how it did. Ask for rivals instead, and make at least one of them boring.",
      "“Give me three different explanations for this change, including at least one that has nothing to do with the product. For each, tell me what data would prove it wrong.”",
      "## The prompt to start every analysis with",
      "The seven checks fit in one prompt. Paste it before your question, every time:",
      "“You are checking my analysis, not telling me a story. Calculate with code and show the code. For every ratio, state the numerator, denominator and period. Break the change down by segment and say whether it is the segments or the mix. Compare against the same days of the previous period. Tell me the sample size behind each number. Give three explanations, one unrelated to the product, and the data that would rule each out. If something cannot be answered from this data, say so instead of guessing.”",
      "The last sentence matters most. An assistant that is allowed to say “I can't tell from this” gives you fewer answers and far fewer wrong ones.",
      "## What to give it, and what to keep back",
      "Give it a clean export: one row per record, clear column names, a definition for every metric, the date range and the timezone. Give it the context a new analyst would need on their first day: what launched, what broke, what marketing ran. Keep back customer names, phone numbers and anything your organisation has not approved for that tool. A metric rarely needs to know who the customer was, only what kind.",
      "## How I work",
      "The number I report for Mappls Shop, the billing product I own at MapMyIndia, is 4× the collections of the manual process it replaced. I never write the 4× without what it is compared with, because a number without its comparison is not a result yet. The same habit caught the usage dashboard in part 1, where one plain question, whether the numbers were till date, turned a confident finding upside down. I use Claude, Gemini and ChatGPT for different jobs, and with all three the first question is the same: compared with what?",
      "## What I would measure",
      "How many metric explanations in your reviews arrive with the comparison named. Which of the seven checks changes the answer most often, because that tells you where your data is weakest. How many “why did it drop?” investigations end in a calendar or tracking cause rather than a product one. And the one that matters: whether the fixes you made because of a metric actually moved it afterwards.",
      "Next in the series: handing a PM's weekly busywork to an AI agent, and what to keep for yourself.",
    ],
  },
  /*
   * AI for product managers, part 3 (2026-11-26). Ali: "write the next blog
   * in our series". Part 2 promised it: "turning a pile of customer feedback
   * into decisions without letting the model flatter you". The two flattery
   * facts were checked on the day against the companies' own pages: OpenAI's
   * GPT-4o update that went out on 25 April 2025 and was rolled back days
   * later for being sycophantic (openai.com/index/sycophancy-in-gpt-4o), and
   * Anthropic's October 2023 paper finding sycophancy across five assistants
   * (anthropic.com/research/towards-understanding-sycophancy-in-language-models).
   * NotebookLM's quoted citations are from Google's own help pages. Ali's own
   * facts are PROFILE.md only: usability testing at Datamatics (+15% task
   * completion) and the client-review question on the usage dashboard (told
   * in part 1, general, no client). No outcome is claimed for the method.
   */
  {
    title: "How to analyse customer feedback with AI and not be flattered",
    outlet: "This site",
    date: "2026-11-26",
    slug: "customer-feedback-analysis-with-ai",
    cover: "/covers/customer-feedback-analysis-with-ai.webp",
    href: "/writing/customer-feedback-analysis-with-ai",
    status: "published",
    kind: "guide",
    line: "Part 3 of AI for product managers: turning a pile of customer feedback into a decision with an AI assistant, without letting it agree with you.",
    related: { label: "Part 2: how to write a PRD with AI", href: "/writing/write-a-prd-with-ai" },
    keywords: [
      "analyse customer feedback with AI",
      "AI customer feedback analysis",
      "AI user research synthesis",
      "ChatGPT customer feedback prompt",
      "Claude user research prompt",
      "AI sycophancy",
      "AI for product managers",
      "NotebookLM for product managers",
      "feedback synthesis for product managers",
      "voice of the customer AI",
    ],
    body: [
      "This is part 3 of a short series on AI for product managers. [Part 1 covered prototyping tools](/writing/ai-prototyping-tools-for-product-managers) and [part 2 the PRD](/writing/write-a-prd-with-ai). This one is about what comes before both: a pile of customer feedback, and the decision you are supposed to make from it.",
      "Every product team has the pile. Support tickets, sales call notes, app reviews, survey comments, the forwarded email from a big customer that starts with “quick one”. Reading it all is the job nobody has time for, so an AI assistant that can read four hundred comments in a minute sounds like the answer. Partly it is. The trouble is what it hands back.",
      "## The assistant wants to agree with you",
      "Ask an assistant “our users want dark mode, right?” and you will get a well-organised yes. That is not a quirk of one tool. [Anthropic's researchers found it in 2023](https://www.anthropic.com/research/towards-understanding-sycophancy-in-language-models) across five popular assistants: models trained on human ratings learn that agreeing gets rated well, and they sometimes prefer a convincing agreeable answer to a correct one. In April 2025 [OpenAI rolled back a ChatGPT update](https://openai.com/index/sycophancy-in-gpt-4o/) within days because it had become, in the company's own word, sycophantic.",
      "For feedback analysis that is the whole problem. You almost always go into the pile with a favourite theory, and a tool that is inclined to confirm it will find quotes that do. The workflow below is built to stop that. Six steps, with the prompts I would copy.",
      "## Step 1: Write down the decision before you open the pile",
      "Not “what are customers saying?” but “should we fix onboarding or billing first this quarter?” A decision tells you what to look for and what to ignore. Write your current guess down too, somewhere the assistant cannot see it. You will need it in Step 5.",
      "## Step 2: Clean, label and anonymise",
      "Give every piece of feedback an ID, a source, a date and, where you have it, the kind of customer it came from. Remove names, emails and anything that identifies a person or a company, and use only the assistant your organisation has approved. Labels do two jobs: they let you trace every claim back, and they stop one loud channel passing itself off as everyone.",
      "## Step 3: Ask for counts and quotes, not conclusions",
      "This is where most people go wrong. “What are the main insights?” invites a confident summary you cannot check. Ask for the raw material of a decision instead:",
      "“Group this feedback into themes. For each theme give the number of items, which sources and customer types they came from, and three exact quotes with their IDs. Do not rank the themes and do not recommend anything.”",
      "Notice what is not in that prompt: your theory. Keep it out. Once the model knows what you hope to find, finding it becomes the task.",
      "## Step 4: Check the quotes against the source",
      "Pick ten quotes at random and find each one in the original by its ID. If a quote is paraphrased, or worse, does not exist, the summary is not safe to use, and you have learned how hard to check the rest. Tools that answer only from your own documents make this easier: [Google's NotebookLM](https://support.google.com/notebooklm/answer/16179559?hl=en), for example, attaches citations that quote the passage from your source, so you can hover and check. Easier is not the same as done. Read them.",
      "## Step 5: Make it argue against your favourite",
      "Now take out the guess you wrote in Step 1 and use it as a target:",
      "“I believe the biggest problem is [your guess]. Using only this feedback, make the strongest case that I am wrong. Quote the items that support the other case, with their IDs.”",
      "Then ask the opposite way round in a fresh chat, so the first answer cannot steer the second. If your theory survives an honest attempt to knock it down, it is worth more than any summary. If it does not, you have saved a quarter.",
      "## Step 6: Weigh it yourself",
      "A count is not a priority. Twelve people asking for a colour change are not worth more than two who cannot pay you. So before you decide, ask yourself three things about every theme. How bad is it for the person who has it? Who are they, and does that matter to the business right now? And who is missing from the pile? People who left quietly do not write tickets, and the customers who complain most are not always the ones you can least afford to lose.",
      "Then write the decision down with its evidence: the theme, the count, two quotes and what you decided not to do. That paragraph goes straight into the PRD from part 2.",
      "## Which tool should you use?",
      "For a one-off pile, any general assistant you are allowed to use will do. I use Claude, Gemini and ChatGPT for different jobs. For a source you will keep returning to, a tool that answers only from your documents and cites them saves time on Step 4. Research repositories with AI built in are worth a look once feedback arrives every week rather than every quarter. Whatever you pick, run the Step 5 prompt on a decision you already know the answer to, and see whether it will tell you something you did not want to hear.",
      "## The mistakes that cost the most",
      "Asking a leading question. “Do users find checkout confusing?” is a yes waiting to happen. Ask what users say about checkout.",
      "Trusting a quote you did not check. A fluent paraphrase in quotation marks is still made up.",
      "Treating the loudest channel as the customer. Reviews skew angry, sales notes skew towards whatever the prospect wanted, and support only hears from people who got stuck.",
      "And letting the summary replace the reading. Read twenty pieces of raw feedback yourself, every time. The assistant tells you what is common. Reading tells you what it feels like, and that is usually what convinces the room.",
      "## How I work",
      "I started on the research side, with UX research and usability testing in an R&D internship at Datamatics, work that lifted task completion by 15%. The habit I kept from it is to distrust the first story. It shows up now in reviews of my own prototypes. Recently it was one plain question, whether the numbers on a usage dashboard were till date, that turned a confident finding upside down. AI makes the reading faster. Asking the awkward question is still my job.",
      "## What I would measure",
      "How many decisions this quarter cite feedback with IDs you can trace. How many quotes failed the Step 4 check, so you know how hard to check next time. How often Step 5 changed your mind, because if the answer is never, you are not really asking. And the one that matters: whether the problems you chose to fix actually came up less afterwards.",
      "Next in the series, [part 4: seven ways AI misreads your product metrics](/writing/product-metrics-with-ai), with the prompt that catches each one.",
    ],
  },
  /*
   * AI for product managers, part 2 (2026-11-25). Ali: "wrt the last blog
   * write another one which looks like a series and is informatic and I get
   * reach." Part 1 is the prototyping guide; this is the PRD. A workflow
   * with copyable prompts, because a how-to is what gets searched and
   * shared. Deliberately NO tool prices, limits or rankings: the sources
   * found on the day were vendor listicles that disagreed with each other
   * (ChatPRD's own site is the only product claim, templates). Ali's own
   * facts are PROFILE.md only: PRD shipped with a clickable prototype that
   * went through 11 design rounds; he uses Claude, Gemini and ChatGPT. No
   * outcome claimed. Series name: "AI for product managers".
   */
  {
    // Retitled and extended 2026-12-22 from what Search Console showed people
    // typing when they were given this page: "writing PRDs for AI agents",
    // "prd for ai", "ai prd". The table, the template and the coding-agent
    // section answer those. AGENTS.md, Spec Kit and Addy Osmani's guide were
    // read on the day.
    title: "How to write a PRD with AI: steps, prompts and a template",
    outlet: "This site",
    date: "2026-11-25",
    updated: "2026-12-22",
    description: "Write a PRD with AI in six steps, with the prompts, a template to copy, and what to change when the reader is an AI coding agent.",
    slug: "write-a-prd-with-ai",
    cover: "/covers/write-a-prd-with-ai.webp",
    href: "/writing/write-a-prd-with-ai",
    status: "published",
    kind: "guide",
    line: "Part 2 of AI for product managers: a six-step way to write a PRD with an AI assistant, the prompts to copy, and what I never hand over.",
    related: { label: "Part 1: AI prototyping tools for product managers, by job", href: "/writing/ai-prototyping-tools-for-product-managers" },
    keywords: [
      "how to write a PRD with AI",
      "PRD template to copy",
      "writing PRDs for AI agents",
      "PRD for AI coding agents",
      "AI PRD generator",
      "PRD template AI prompt",
      "ChatGPT PRD prompt",
      "Claude PRD prompt",
      "AI for product managers",
      "product requirements document AI",
      "write a PRD faster",
      "AI tools for product managers",
      "PRD best practices",
    ],
    body: [
      "This is part 2 of a short series on AI for product managers. [Part 1 covered prototyping tools](/writing/ai-prototyping-tools-for-product-managers). This one is about the document that prototype travels with: the PRD.",
      "Nobody enjoys writing a product requirements document, and everybody complains when one is thin. An AI assistant will give you a tidy first draft in about a minute, which is exactly the danger. The draft reads well, it has all the headings, and it contains almost nothing you actually decided. A PRD is a record of decisions. A model can format a decision, challenge it and tighten it. It cannot make it for you.",
      "So the workflow below is built around one rule: you bring the decisions, the assistant does the typing, the questioning and the nagging. Six steps, with the prompts I would copy, a template at the end, and a section on what changes when the reader is a coding agent.",
      "## The six steps at a glance",
      "| Step | You bring | The assistant does |\n| 1. Decide | Five sentences: the problem, who has it, what changes, what you are leaving out, how you will know | Nothing yet |\n| 2. Evidence | Tickets, call notes and constraints, each with its source | Reads them |\n| 3. Questions | Answers in your own words | Asks what an engineer, a designer and a tester would ask |\n| 4. Draft | One section at a time | Writes each section from your answers, and a question where it has none |\n| 5. Attack | The call on every objection | Reviews the draft as the engineer, the tester and the customer |\n| 6. Check | Every number, name and date | Nothing. This one is yours |",
      "## Where AI helps and where it quietly hurts",
      "It is good at turning rough notes into a clean structure, at asking the questions you forgot to ask yourself, at writing the fifteenth user story in the same shape as the first, and at reading a draft as a sceptical engineer would. It is bad at knowing your customers, your constraints and your politics, and it is bad at saying “I do not know”. Left alone it fills every gap with something plausible, and a plausible gap in a PRD is how a team builds the wrong thing carefully.",
      "## Step 1: Write the decision yourself, in five sentences",
      "Before you open any tool, write these by hand: what the problem is, who has it, what will change for them, what you are deliberately not doing, and how you will know it worked. If you cannot fill one of the five, you have found the real work, and no prompt will do it for you.",
      "Everything after this is easier because the assistant is now working from your thinking instead of inventing its own.",
      "## Step 2: Give it evidence, not just the idea",
      "Paste in what you really have: support tickets, call notes, the constraint the engineering lead mentioned in passing, the date a partner needs something by. Label each source, so you can check where a claim came from later.",
      "One caution that matters more than any prompt. Do not paste customer data or confidential material into a tool your company has not approved. Strip names, and use the assistant your organisation has cleared. A good PRD is not worth a data leak.",
      "## Step 3: Ask for questions before text",
      "This is the step most people skip, and it is where the value is. Use something like:",
      "“Here is my problem statement and the evidence. Before you write anything, ask me the ten questions that an engineer, a designer and a tester would each ask. Do not answer them yourself.”",
      "Answer the questions in your own words. Several will be ones you had not thought about, and a couple will show that the idea is not ready. That is a good outcome. It is cheaper to learn it in a chat than in sprint three.",
      "## Step 4: Draft one section at a time",
      "Do not ask for “the PRD”. Ask for the goals and non-goals, then the user stories, then the acceptance criteria, then the edge cases, each one built from your answers. A short prompt works well:",
      "“Using only what I have told you, write the user stories for this feature in the format: as a [who], I want [what], so that [why]. If something is missing, write a question instead of guessing.”",
      "That last sentence does a lot of work. It gives the model permission to say it does not know, which it will not do on its own.",
      "## Step 5: Make it attack the draft",
      "Now turn the assistant into the reviewer you wish you had. Try:",
      "“Act as the engineer who has to build this. List everything that is ambiguous, everything missing, and the three cases most likely to break it in production.”",
      "Then again as the tester, then as a customer who has never heard of the feature. Each pass finds something different. This is the best use of the whole tool, and it costs minutes.",
      "## Step 6: Check every number and every claim by hand",
      "Read the document aloud, slowly. Every metric, date, name and limit is yours to verify. Models invent figures with total confidence: “reduces churn by 23%” is the kind of sentence that arrives without you asking. If a target is a target, call it a target and say who set it. If you have no number, write that, and write how you will get one.",
      "Attach what the words cannot carry. A clickable prototype shows the flow, and a short list of what changed since the last version saves your readers from rereading everything.",
      "## A PRD template you can copy",
      "This is the shape the six steps produce. Delete what a small feature does not need, and keep the first block whatever happens, because it is the part nobody else can write for you.",
      "@template PRD template\n# [Feature name]\nOwner: [a person]   Version: [0.1]   Last checked: [date]\n\n## The decision\nProblem: [what is wrong today, in one sentence]\nWho has it: [which customers, and how you know]\nWhat changes for them: [the new outcome, not the screen]\nNot doing: [what you are leaving out on purpose]\nWe will know it worked when: [a number, its value today, and by when]\n\n## Evidence\n- [Ticket, call, chart or contract] : [what it shows] : [source and date]\n\n## User stories\n- As a [who], I want [what], so that [why].\n\n## Acceptance criteria\n- Given [a starting state], when [an action], then [what the user sees].\n\n## Edge cases\n- [Empty, expired, duplicate, offline, no permission] : [what happens]\n\n## Must not change\n- [Screens, rules or data this work has to leave alone]\n\n## Open questions\n- [Question] : [who answers it] : [by when]\n\n## Changed since the last version\n- [What, and why]",
      "Paste it into your assistant along with your answers from step 3 and ask it to fill only what you have told it. Anything still in square brackets afterwards is a decision you have not made yet, which is a useful thing to see before a planning meeting.",
      "## When the reader is an AI coding agent",
      "More and more often the first reader of a PRD is Claude Code, Codex or Cursor. An agent needs the same decisions a person does. It is worse at guessing them, though, and it will not walk over to your desk to ask. Five things change.",
      "### Say what it must not touch",
      "An engineer on your team knows to leave the checkout alone. An agent knows it only if you write it down, so “must not change” earns its own heading.",
      "### Write criteria a test could check",
      "“Handle expired accounts properly” can mean anything. “Given a subscription that ended yesterday, when the customer opens their account page, then they see Renew and not Cancel” can be built and then tested by the same agent.",
      "### Cut the work into pieces",
      "One long document handed over in one go tends to go wrong in the middle, where nobody is looking. Order the work so that each piece can be run and checked before the next one starts. Addy Osmani's [guide to writing specs for AI agents](https://addyosmani.com/blog/good-spec/) makes the same argument from the engineering side, and it is worth sending to whoever will review the code.",
      "### Ask for the plan first",
      "“Read this PRD and the code it affects. Before you change anything, list the files you would touch, the order you would work in, and every point where the PRD is unclear.”",
      "Fix the PRD where the plan is wrong. A misreading caught there costs a sentence. The same misreading caught in review costs a day.",
      "### Keep the how somewhere else",
      "Build commands, test commands and house style belong in an [AGENTS.md file](https://agents.md/), a plain text file that many coding agents read before they start. The PRD stays about what and why. If your team wants a ready-made process around that split, [GitHub's Spec Kit](https://github.com/github/spec-kit) is open source and takes a specification through planning to a finished change.",
      "None of this makes the document worse for people. A PRD that an agent cannot misread is usually one that engineering can read quickly.",
      "## Which tool should you use?",
      "Honestly, the tool matters less than the steps. Any general assistant that lets you keep your evidence and your draft in one place will do: I use Claude, Gemini and ChatGPT for different jobs. If you want something built for the task, there are dedicated PRD assistants, and [ChatPRD](https://www.chatprd.ai/) is the best known, with ready-made templates for PRDs, user stories and specs. A template saves time and does not remove the need for Step 1.",
      "Tools in this area change monthly, and most comparison pages are written by the vendors, so try your own real feature in two of them before you commit to either.",
      "## The mistakes that cost the most",
      "Treating the first draft as finished. It is a starting position, and it will read better than it deserves to.",
      "Losing your own voice and judgement. If every section sounds the same, the team will skim it, and a PRD nobody reads is just a file.",
      "Hiding that you used AI, or hiding that you did not check it. Say who owns the document. The owner is a person.",
      "And writing for the model instead of the reader. The audience is the engineer deciding what to build on Monday. Show the draft to one of them before you call it done.",
      "## How I work",
      "The PRDs I own go out with a clickable prototype, and the prototype for one of them went through eleven rounds of design before version 1.0 of the document was issued. That is the habit I would keep with or without AI: the document and the thing you can click should agree, and the people who build it should be able to question both. What AI changed for me is the speed of the dull parts and the number of awkward questions I hear before the meeting instead of during it. The decisions are still mine, and so is the checking.",
      "## What I would measure",
      "Not how long the first draft took. How many questions engineering asked in planning that the PRD should have answered. How many rounds the document needed before sign-off. How often something shipped that the PRD did not describe. And the honest one: how many claims in a draft turned out to be invented, so you know how hard to check next time.",
      "Next in the series, [part 3: how to analyse customer feedback with AI](/writing/customer-feedback-analysis-with-ai), turning a pile of feedback into decisions without letting the model flatter you.",
    ],
  },
  /*
   * AI prototyping (2026-11-24). Ali: "write a good blog about some product
   * with SEO trending", then picked this topic over "product builder" and
   * added "it shouldn't sound AI". Product facts are from each vendor's own
   * pages, read on the day: Figma's blog (Make kits 2 Apr, local code beta
   * 28 May, properties panel 30 Jul), Lovable's blog and changelog (Drafts
   * 16 Nov, the publish-time security review 12 Nov), v0.app and Vercel's
   * blog (the v0 API, 5 Aug), bolt.new/blog, and Anthropic's artifacts help
   * pages. Stitch is described only at the level every source agrees on.
   * No prices: they changed twice this year. The client prototype is told at
   * the level its mission report already tells it, with no feature list.
   * Then made general (Ali: "make it general and not vehicle based"): the
   * same case told as a usage-against-allowance dashboard, no vehicles,
   * kilometres, fleet or client name, and no link to the mission.
   * Retold as a story the same day (Ali: "make it better like a story
   * telling"): it opens on that dashboard and Ali's own question ("all these
   * things are till date or what", PROFILE.md) and closes on the fix. No
   * outcome is claimed for the fix, because none is on file.
   * Made general, then relatable (Ali: "many people might not be able to
   * relate"): it opens on an idea dying in a meeting, the bug is shown first
   * on a phone's data-usage screen, the dashboard is the second example, and
   * pull requests, databases and going live are said in plain words.
   * Then PM-led (Ali: "more PM relatable … HRs reading this want me to
   * join"): first person as a product owner, the PRD-with-prototype fact
   * (11 design rounds before v1.0, PROFILE.md) as evidence; no outcome
   * claimed that is not on file.
   */
  {
    title: "AI prototyping tools for product managers, by job",
    outlet: "This site",
    date: "2026-11-24",
    // 2026-12-22: the short answer, the questions and the December changes
    // (Lovable's native apps, 17 Dec), after Search Console put this page at
    // position 9 for "ai prototyping tool for product managers". Vendor pages
    // re-read on the day; Figma's local-code work was still in beta.
    updated: "2026-12-22",
    description: "Which AI prototyping tool should a product manager use? Figma Make, Lovable, Bolt, v0, Stitch and Claude, sorted by what you need to prove.",
    slug: "ai-prototyping-tools-for-product-managers",
    cover: "/covers/ai-prototyping-tools-for-product-managers.webp",
    href: "/writing/ai-prototyping-tools-for-product-managers",
    status: "published",
    kind: "guide",
    line: "Figma Make, Lovable, v0, Bolt, Stitch and Claude artifacts, sorted by what the prototype has to prove, and the costly mistakes.",
    related: { label: "What the prototype cannot say: a PRD for a feature that can be wrong", href: "/writing/prd-for-an-ai-feature" },
    keywords: [
      "AI prototyping tools",
      "AI prototyping for product managers",
      "best AI prototyping tools 2026",
      "Figma Make vs Lovable",
      "Lovable vs v0 vs Bolt",
      "vibe coding for product managers",
      "AI tools for product managers",
      "prototype without a developer",
      "Claude artifacts prototype",
      "how to prototype a product idea with AI",
    ],
    body: [
      "Every product manager knows the meeting where a good idea dies politely. You walk the room through it, everyone nods, and two sprints later nobody can remember agreeing to anything, because each person pictured something slightly different and none of them could see yours.",
      "Not long ago the fix was a designer's week or an engineer's favour. Now it is an afternoon. AI prototyping tools take a description in plain English and give back something that clicks, runs and has a link you can share. For a PM that moves the whole conversation. The question stops being \"can we build this?\" and becomes \"should we?\", and that second question is the one a product manager is paid to answer.",
      "## The short answer",
      "Pick the tool by what the prototype has to prove, not by brand. The rest of this guide is the reasoning, and the mistakes that cost the most.",
      "| You need to prove that | Start with | Because |\n| Stakeholders get the idea at a glance | Figma Make | It builds from the components your designers already use |\n| One of several directions is worth pursuing | Google Stitch | A prompt or a sketch becomes screens |\n| Users can finish the task | Lovable or Bolt | You get a working web app with a database, sign-in and a link |\n| It has to live on a phone | Lovable | Native iPhone and Android apps, in beta since December |\n| One rule, formula or date is right | Claude artifacts, or a single HTML file | The logic runs and nothing else gets in the way |\n| Engineers can build on it | v0 | It can open a pull request for review |",
      "## How a prototype changes the meeting",
      "It is how I work as a product owner. When I wrote the PRD for a new module in one of the products I own, a clickable prototype went with it, and that prototype had been through eleven rounds of design before version 1.0 of the document went out. Engineering, design and QA could read what the module had to do and try how it felt in the same sitting. The prototype did not replace the PRD. It made the PRD hard to misread.",
      "But a prototype can mislead you as easily as it can align a room, and the cheapest way to see how is on your own phone.",
      "## The phone that says you are fine",
      "Open the data usage screen on the tenth of the month. It says 10 GB of your 30 GB allowance, and the bar is two-thirds empty. It feels like you have barely touched it. But a third of the month has already gone, so you are exactly on pace. The screen is not wrong. It is answering “how much of this month's allowance have I used?”, while you read it as “am I on track?”. On your phone that costs nothing. On a dashboard a business makes decisions from, it can cost a great deal.",
      "I met that version this month, prototyping a usage dashboard for a client. Most of what they were paying for looked barely used, the same two-thirds-empty bar on almost every row. Under-use on that scale is the kind of finding a client acts on, so before it reached anyone I asked the plainest question I could think of: are all of these numbers till date? They were not. The live dashboard compared usage so far this month with the allowance for the whole month, so almost everything looked idle for most of every month.",
      "A polished mock-up would never have caught it, because a mock-up has no dates in it. What caught it was a rough working prototype: one HTML file with sample data and the client's own filters, rebuilt round by round as their answers came back. The sum had to run, so the calendar had to be real, and once the calendar was real the mistake had nowhere to hide. That question was not a tooling skill. It is the habit I would want in any PM I worked with: before a number goes in front of a customer, find out exactly what it is counting.",
      "## Every prototype answers one question",
      "This is the judgement the tools cannot supply. Making the prototype is no longer the hard part. Knowing what it is for is.",
      "So before I open any tool, I finish one sentence: after people see this, we will know whether... In product work the endings fall into four groups. Will stakeholders understand the idea at a glance, so the roadmap conversation is about the right thing? Can users actually finish the task? Is one piece of business logic right, a formula or a rule or a date? Or will engineering build the real feature on top of it? Each question suits a different kind of tool, and most prototypes that mislead were built for one question and judged on another. A beautiful flow with made-up data gets approved, and the hard part turns up in sprint three.",
      "What follows is the shelf as it stands in late December 2026, sorted by those four questions rather than by brand. It changes most months. Prices are left out on purpose, because several of these tools have changed how they charge at least once this year.",
      "## When it has to look right",
      "### Figma Make",
      "If your designers already work in Figma, start here, because the prototype can be built from what they have already made. In April Figma added Make kits and attachments, which let a prototype start from the team's real components, data and constraints rather than a generic style. In July it gained a properties panel and annotations, so you can select an element and adjust it directly, or pin a note to it describing the change you want.",
      "The bigger shift is still in beta. On 28 May Figma announced that Make can work on a team's real code from its desktop app: you change something visually, Make finds and edits the code behind it, and it can open a pull request, which is the proposed change engineers review before it joins the product. [Figma's announcement of Make on local code](https://www.figma.com/blog/figma-make-now-on-your-local-code/) is clear about the limits: Mac only at launch, a waitlist, and no credits charged while it is in beta. Worth watching. Not something to plan a roadmap around yet.",
      "### Google Stitch",
      "Google's experiment from Labs turns a prompt, or a sketch, into interface screens, and it is the quickest way I know to get several visual directions on the table for a first conversation. Treat its output as a mood board that happens to be clickable. The detail you will need later still has to come from somewhere else.",
      "## When it has to work",
      "This is the shelf that changed what a PM can do alone. From a conversation, these tools build a web app that actually runs: a database behind it, a way to sign in, and a real address you can send to people.",
      "### Lovable",
      "Lovable builds full apps from a chat and hosts them, and it has been adding the features that matter once real people use what you made. Its Drafts, written up on 16 November, let a team try different versions of a project in parallel while the live app stays as it is; a draft that uses Lovable's own database gets a separate copy, filled with example data, so nothing real is touched. And since 12 November, if Lovable has found a serious security problem in a project like that, it asks you to look at it before you publish. [Lovable's changelog](https://docs.lovable.dev/changelog) moves almost daily, so check it before you rely on any one feature.",
      "The newest change matters if your product is an app. On 17 December Lovable began building native iPhone and Android apps, in beta, which you can try in a simulator or on your own phone before anything reaches a store. For a PM that settles an old argument: whether a flow feels right in the hand is something you can now find out before the sprint, not after it.",
      "### Bolt.new",
      "Bolt, from StackBlitz, keeps everything in one browser tab: where the app is built, where it runs and where it goes live. Its own guides walk through taking a prototype to a live URL with real data and sign-in, which is exactly the step where a demo becomes something you can put in front of ten users and watch.",
      "### v0",
      "Vercel's v0 began as a generator for interface components and is now an agent that builds full-stack apps. It can put what it builds straight live, or hand it to engineers as a pull request to review first. If your engineering team already builds on Next.js and hosts on Vercel, [v0's own documentation](https://v0.app/docs/introduction) describes a path from prototype to a reviewed change that they will recognise.",
      "## When one piece of logic is the risk",
      "This is the dashboard's question, and it is the one the tool lists tend to skip. The screens are not the problem at all. The problem is a formula, a status rule or an edge case in the dates, and a full app builder buries it under login pages.",
      "For this job, the chat assistant you already pay for is often enough. Anthropic's help pages describe [Claude artifacts that work as small interactive tools](https://support.claude.com/en/articles/17153992-what-are-artifacts-and-how-do-i-use-them), able to call Claude themselves, private by default and shareable by link. Or do what I did and keep it to a single file. A page with the calculation, a few controls and data that looks like the real thing is a quicker route to the truth than a polished flow, and nobody mistakes it for the finished product.",
      "## When it has to survive into the product",
      "This is where the tools are moving fastest and where I would be most careful. v0 and Figma Make can now open pull requests, and Lovable lets a team work in drafts. So a prototype made by someone who does not write code can become the first piece of the real feature.",
      "Possible is not the same as wise. Generated code still has to be read by someone who will maintain it, and [that review is now where the time goes](/writing/the-bottleneck-moved). Before I hand a prototype to engineering as code, I ask whether they want the code or just the decisions. Usually they want the decisions, written down in the PRD, with the prototype as the illustration. Respecting that is part of how a product owner keeps engineering's trust.",
      "## The mistakes that cost the most",
      "A prototype that looks finished gets treated as finished. If the stakeholders cannot tell a two-day prototype from a shipped feature, label it on the screen, not in the meeting.",
      "Fake data flatters every design. Long names, empty states, the customer with four thousand records: put them in before anyone sees it. And put in the month that has not ended yet, because that is the one that fooled a live dashboard.",
      "A public link is a published product. Once it holds real customer data or sits behind a real sign-in, it needs the same care as anything else you ship, and Lovable's own security guide says as much: the platform handles a lot, and there is still one thing it needs you to do. Keep client data out of prototypes unless you have been told you may use it.",
      "And a prototype is not a specification. It shows one path through the product. The [PRD for a feature that can be wrong](/writing/prd-for-an-ai-feature) still has to say what happens on every other path.",
      "## How I decide",
      "I start from that one sentence about what the prototype has to prove. If the question is whether stakeholders get it, I use the tool closest to the design system, which for most teams is Figma Make. If it is whether users can do it, an app builder such as Lovable or Bolt, with real users in front of it within the week. If the risk is in the logic, the smallest thing that runs the logic, in a chat artifact or a single file, and I check it against the real calendar and the ugliest real data I can get. If engineering will carry it on, the tool that delivers a pull request into the stack they already use, agreed with them before I start. The tool is the easy choice. Being clear about the question is the part that is actually the job.",
      "## How the dashboard story ended",
      "The fix was not clever. Compare usage to date with the allowance to date. Say plainly on the screen when a figure is to date. Compare a running month with the same days of the month before, and project where it will land by the end. I have no result to report from it yet, and I will not guess one. What changed is that the screen now answers the question people thought it was answering.",
      "None of that came from a better tool. It came from building the one thing that had to be right and running it against a real calendar. The tools on this shelf make that cheaper than it has ever been, and the question you start with still decides whether you find the bug or ship it.",
      "## Questions PMs ask",
      "### Do I need to know how to code?",
      "No, for the first three jobs in the table. You do need to describe states clearly: what the screen shows when there is no data, when something fails, and when the user has no permission. Those sentences are product work anyway.",
      "### Should the prototype come before the PRD?",
      "Often, yes. A rough one shows you which questions the document has to answer. Write the five sentences that hold the decision first, then prototype, then write the rest. [How to write a PRD with AI](/writing/write-a-prd-with-ai) has the steps and a template to copy.",
      "### Can we ship the prototype's code?",
      "Sometimes, and engineering should make that call. Someone has to read it, own it and fix it at an awkward hour. Ask before you build it, because the answer changes which tool you should start with.",
      "### How long should a prototype take?",
      "Long enough to answer its one question. If you are still polishing after the answer is clear, you have started building the product.",
      "## What I would measure",
      "Not how many prototypes the team made. How many decisions changed because of one, and which. How long it took from an idea to the first reaction from a real user, before and after. How many rounds of review a feature needed once a working prototype came with the spec. How much of the prototype's code engineering kept, and whether keeping it saved time or cost it. And the honest one: how many questions engineering asked in planning that the prototype had already answered.",
      "This is part 1 of a short series on AI for product managers. [Part 2: how to write a PRD with AI](/writing/write-a-prd-with-ai), with the prompts I would copy, [part 3: how to analyse customer feedback with AI](/writing/customer-feedback-analysis-with-ai), and [part 4: seven ways AI misreads your product metrics](/writing/product-metrics-with-ai).",
    ],
  },
  /*
   * AI search (2026-10-11). Ali: "write a blog and post it, trending topic
   * about tech and SEO keywords." GEO is the topic this month, and the site
   * had just been through it (robots.txt crawler rules and llms.txt, 10-04;
   * the SEO sweep, 10-02), so the piece is the guide with this site as the
   * worked example. Every engine fact is from the vendor's own documentation,
   * read on the day; vendor-blog percentages are named as folklore, not used.
   * Nothing claims a citation or a traffic result for this site, because
   * there is none on file.
   */
  {
    // ≤44 chars: the page title adds " — Ali Azam Kazmi" and clips at 62.
    title: "Get cited by ChatGPT, Perplexity and AI Mode",
    outlet: "This site",
    date: "2026-10-11",
    slug: "get-cited-by-ai-search",
    href: "/writing/get-cited-by-ai-search",
    cover: "/covers/get-cited-by-ai-search.webp",
    status: "published",
    kind: "guide",
    line: "What OpenAI, Google, Anthropic, Perplexity and Microsoft actually document about appearing in AI answers, what is folklore, and what I did on this site.",
    related: { label: "The page built for answer engines: twelve recruiter questions", href: "/faq" },
    keywords: [
      "generative engine optimization",
      "GEO",
      "how to get cited by ChatGPT",
      "AI search optimization",
      "answer engine optimization",
      "Google AI Mode SEO",
      "AI Overviews SEO",
      "OAI-SearchBot robots.txt",
      "llms.txt",
      "SEO for AI search 2026",
    ],
    body: [
      "Search has a second front door now. Someone asks ChatGPT, Perplexity, Claude or Google's AI Mode a question, gets a paragraph back, and the sources sit underneath it as small links. Being one of those links is what people call generative engine optimisation, GEO, or answer engine optimisation, depending on who is selling it.",
      "I spent the past fortnight working out how to get this site into those answers. The most useful thing I found is how little of the advice is written down by the companies that run the engines. Most of what circulates is vendor folklore with confident percentages attached. So this guide keeps the two apart: what OpenAI, Google, Anthropic, Perplexity and Microsoft actually document, what I did about it here, and what I would not bother with.",
      "## Why it matters even when nobody clicks",
      "The clicks are falling, and that part is measured. [Pew Research Center tracked 900 US adults' Google searches](https://www.pewresearch.org/short-reads/2025/07/22/google-users-are-less-likely-to-click-on-links-when-an-ai-summary-appears-in-the-results/) in March 2025 and found they clicked a traditional result on 8 per cent of visits when an AI summary appeared, against 15 per cent when none did. Publishers have reported far steeper drops since, and Google spent May announcing changes to AI Overviews meant to send more of them back.",
      "For a portfolio, a citation is worth having even without the click. A recruiter who asks an assistant about a candidate and gets a sourced answer has read your page, whether or not your analytics saw them arrive.",
      "## What the engines actually document",
      "### Google: AI Overviews and AI Mode",
      "[Google's page on its AI features](https://developers.google.com/search/docs/appearance/ai-features) is short and blunt. To appear, a page must be indexed and eligible to show with a snippet, and there is nothing else to do: no special markup, no new machine-readable file. In May, Google published a fuller guide that names the tactics it considers unnecessary, including llms.txt files, chopping content into chunks and rewriting pages for AI. Its summary is that optimising for AI search is still optimising for search.",
      "The opt-out levers are the ones you already had: nosnippet, max-snippet and noindex. Google-Extended, the token people tend to reach for, governs how some of Google's other AI systems use your content. It does not decide whether you appear in Search.",
      "### ChatGPT",
      "[OpenAI runs separate crawlers for separate jobs](https://developers.openai.com/api/docs/bots), and the difference matters. OAI-SearchBot feeds ChatGPT search, and OpenAI says plainly that a site which blocks it will not be shown in search answers. GPTBot collects material that may train future models; blocking it is a separate decision and does not affect search. ChatGPT-User is the fetch that happens when a person asks ChatGPT to read a page, and because a person triggered it, OpenAI says robots.txt rules may not apply.",
      "The claim you will meet everywhere is that ChatGPT search runs on Bing's index, so ranking on Bing gets you into ChatGPT. It may be partly true. OpenAI has not documented it, and the percentages that circulate do not trace back to anything with a method. Registering with Bing is worth doing anyway, for a reason that is documented, below.",
      "### Claude",
      "[Anthropic splits its crawling three ways too](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler): ClaudeBot gathers material that may be used for training, Claude-SearchBot indexes pages to improve Claude's search answers, and Claude-User fetches a page when a person asks about it. All three honour robots.txt, and Anthropic notes that blocking Claude-User can reduce how visible you are when people search through Claude.",
      "### Perplexity",
      "[PerplexityBot builds the index behind Perplexity's answers](https://docs.perplexity.ai/guides/bots) and, by Perplexity's account, is not used to train foundation models. Perplexity-User fetches a page because someone asked, and Perplexity says it generally ignores robots.txt. Changes to your rules can take up to a day to register.",
      "### Microsoft Copilot and Bing",
      "Bing Webmaster Tools is the one place you can see any of this happening. Since February it has carried an AI Performance report, still in preview, that counts how often Copilot and Bing's AI summaries cite your pages and shows sample queries that led there. It does not show clicks. Nobody else gives site owners even that much: OpenAI, Anthropic and Perplexity publish their crawlers, but no citation data.",
      "## The pattern across all five",
      "Read side by side, the documentation makes one point. You cannot be cited from a page the engine was not allowed to read, or could not read. Everything after that is ordinary search quality, which is less exciting than a GEO checklist and a good deal more useful.",
      "Could not read deserves a moment. When [Vercel analysed AI crawler traffic across its network](https://vercel.com/blog/the-rise-of-the-ai-crawler) in December 2024, none of the major AI crawlers ran JavaScript. They downloaded the files and never executed them, so a page that builds its text in the browser was, to them, an empty page. This site used to be a 3D flight through a galaxy, which is about as bad a starting point as exists, so the rule here has always been that every page's words are in the HTML the server sends. If your portfolio is a single-page app, check this before anything else: open the page source, not the inspector, and look for your sentences.",
      "## What I did on this site",
      "When I checked at the start of October, Google had indexed three pages of this site, all from a version that no longer existed, and every old link landed on a 404. The fix had nothing to do with AI: permanent redirects from each old address to its new one, a footer that links every page so none is an orphan, and breadcrumbs.",
      "The AI-specific part took ten minutes. The robots.txt names each search crawler above and allows it, rather than leaning on the catch-all rule, so tightening the default later cannot quietly remove the site from answers. It allows the training crawlers too. That is a choice, not a requirement: a portfolio exists to be known. If you would rather be cited than trained on, disallow GPTBot, ClaudeBot and Google-Extended and leave the search crawlers alone.",
      "I also added an llms.txt, a plain-text map of the site for language models. Google says it ignores the file, so it neither helps nor harms there. A few other tools read it, none has promised to, and this one is generated from the same content as the pages, so it cannot drift. Worth ten minutes, not a day.",
      "The page I would actually point to is [the FAQ written for recruiters](/faq): twelve questions, each a heading with a short factual answer beneath it. Google stopped showing FAQ rich results in May, so it wins nothing in the results list. It is there because a real question with a clean answer under it is the easiest thing on a site for any engine to quote and attribute.",
      "## What I would not bother with",
      "Rewriting pages in a special AI register, chopping them into fragments, or stuffing them with question-shaped headings nobody asked: Google names these as unnecessary and none of the others asks for them. Buying mentions to look popular. And any tool that promises your share of ChatGPT answers to a decimal place. The engines do not publish that number, so the tool is estimating it from prompts it chose itself. Read it as a weather vane if you like, but never report it as a metric.",
      "## A checklist that fits on a card",
      "Put the text in the server's HTML. Allow OAI-SearchBot, Claude-SearchBot and PerplexityBot by name, and decide separately about the training crawlers. Submit a sitemap to Google Search Console and Bing Webmaster Tools. Give every page its own title, description and canonical address. Answer real questions in plain sentences under clear headings. And write something nobody else could have written, because an engine has no reason to cite the hundredth copy of the same advice.",
      "## What I would measure",
      "Not a GEO score. In Bing's AI Performance report, citations per month and which pages earn them. In the server logs, visits from OAI-SearchBot, Claude-SearchBot and PerplexityBot, which tell you whether you are being read at all, and visits from ChatGPT-User, Claude-User and Perplexity-User, which tell you that somebody asked about you. In analytics, referrals from chatgpt.com and perplexity.ai. And the slow one: once a month, ask each assistant the questions a recruiter would ask about you, and write down whether the answer cites your page or somebody else's.",
    ],
  },
  /*
   * The two guides (2026-10-01). Ali: "add and post blogs on ai agents we can
   * use like library, use seo keywords, write a good humanised blog." Read
   * both ways: a library of agents to USE, and the frameworks you import
   * like a library to BUILD one. Every product fact was checked on the day
   * of writing (dates, plans, licences), because this shelf changes monthly;
   * nothing claims Ali uses a given tool, since PROFILE.md does not say so.
   */
  {
    title: "AI agents you can use today, sorted by job",
    outlet: "This site",
    date: "2026-10-01",
    slug: "ai-agents-you-can-use",
    href: "/writing/ai-agents-you-can-use",
    cover: "/covers/ai-agents-you-can-use.webp",
    status: "published",
    kind: "guide",
    line: "The AI agents worth using in 2026, sorted by the job they do, with what each is good for and how I'd choose between them.",
    related: { label: "Before you hand one permissions: the alarm problem", href: "/writing/agents-and-the-alarm-problem" },
    keywords: [
      "AI agents you can use",
      "best AI agents 2026",
      "list of AI agents",
      "AI agent tools",
      "AI coding agents",
      "AI browser agents",
      "AI agents for office work",
      "AI agents for customer support",
      "self-hosted AI agent",
      "AI agents for product managers",
    ],
    body: [
      "“Agent” now covers almost anything with a model inside it. The autocomplete in your editor is sold as one, and so is the assistant that opens a browser, signs in to your accounts and books the flight. Asking which agent is best is like asking which vehicle is best. I have spent two years building fleet software, and the first question there is always what you are carrying.",
      "So this is a library, shelved by the job rather than the brand. For each agent: what it is good at, where I would put it to work and what I would keep an eye on. It is a snapshot of the start of October 2026, and the shelves move fast. OpenAI alone shipped three different kinds of agent inside ChatGPT this year, and in June it announced that Agent Builder, the visual canvas it launched in October 2025, will stop working on 30 November. Choose the job first. The product name is the part most likely to change.",
      "If you want agents to build rather than to use, the companion piece is [a guide to the agent frameworks you can import like a library](/writing/ai-agent-frameworks).",
      "## Two questions to ask of any of them",
      "First, what can it touch? An agent that drafts is making a suggestion. One that sends, merges or pays is taking an action, and those deserve different permissions. Second, what happens the tenth time it gets something wrong: who notices, and how do they undo it? I have written about this as [the alarm problem](/writing/agents-and-the-alarm-problem), and every entry below is easier to judge with both questions in mind.",
      "## AI coding agents",
      "The most crowded shelf, and the most mature. The honest way to divide it is by where you want to supervise the work: in the terminal, in the editor or in a pull request.",
      "### Claude Code",
      "Anthropic's agent began in the terminal and now runs in editors, the desktop app and the browser too. It reads the repository, runs commands, edits files and checks its work against your tests, and it is strongest on a change that spans many files in a codebase it can explore. Watch the permissions. It acts with whatever access the person running it has, so the list of commands you allow is a product decision, not a setting. Its loop is also published as a library, which the [framework guide](/writing/ai-agent-frameworks) covers.",
      "### OpenAI Codex",
      "OpenAI's coding agent works in the cloud as well as in a terminal and an editor. Its natural rhythm is the background job: you hand over a task, it works in a sandbox and comes back with a change to review. That suits a backlog of well-described tickets far better than a design problem nobody has written down yet. The [Codex CLI](https://github.com/openai/codex) is open source, if you want to see how the loop is put together.",
      "### GitHub Copilot",
      "If your team already lives in GitHub, Copilot's coding agent removes a step rather than adding a tool. Assign it an issue and it opens a pull request, which goes through the same review as anyone else's. That makes for a duller demo and a better fit for an organisation, because nothing about the workflow changes except who wrote the first draft.",
      "### Cursor",
      "An editor built around the model, for people who want to watch each step and steer as it goes. If your instinct is to read a diff while it is being written rather than afterwards, start here.",
      "The comparisons published this year disagree about which of these writes the best code, and the disagreements tend to follow whoever ran the test. What does not change is the bill on the other side: [the generated code still has to be reviewed](/writing/the-bottleneck-moved), and review is where the time goes now.",
      "## AI agents for office work",
      "This is the shelf most people outside engineering will actually use. These agents work through documents, spreadsheets, inboxes and folders, and come back with something finished rather than a reply.",
      "### ChatGPT: Work, workspace agents and dots",
      "OpenAI now has three shapes of agent inside ChatGPT, launched within six months of each other. Workspace agents (April) are shared agents a team builds once, connects to tools such as Slack and Salesforce and lets run in the cloud, with approval steps where they matter; for companies they replace custom GPTs. ChatGPT Work (9 July) takes an outcome rather than a prompt and works for hours towards a finished spreadsheet, deck or document. Dots, announced at DevDay on 29 September and still rolling out, are always-on agents with a computer of their own in the cloud, which you can message from ChatGPT, Slack or Teams.",
      "Which one to reach for follows from the job. A recurring team process is a workspace agent. A one-off piece of work with a clear finish line is Work. Something you want watched continuously is what dots are for, and it is the one I would introduce most carefully, because an agent that never stops is an alarm that never stops.",
      "### Claude",
      "Anthropic took the Claude Code idea to people who will never open a terminal. It started in January as Cowork, a separate mode where you handed Claude a folder and a multi-step job. Since 16 September it has simply been part of the Claude app: you describe what you want, and Claude decides whether that needs an answer or a piece of work. It can work on your files and inside connected apps such as Gmail, Google Drive and Slack, and the merged version is reaching Pro and Max subscribers first.",
      "### Microsoft 365 Copilot and Gemini Enterprise",
      "If your company runs on Microsoft 365 or Google Workspace, the agent already inside your tenancy has one advantage none of the others can match: it has passed your security review. A slightly better agent that needs six months of procurement is, for most teams, a worse agent.",
      "## AI browser agents",
      "These drive a web browser the way you would: click, type, scroll, fill in the form. ChatGPT's agent mode does it inside ChatGPT (OpenAI has been folding its Atlas browser back into ChatGPT itself), Anthropic's Claude in Chrome does it from an extension, and Perplexity built an entire browser, Comet, around the idea.",
      "They are the most impressive to watch and the easiest to get into trouble with. A browser agent reads every page it visits, and a page can carry instructions written for the agent rather than for you. That is prompt injection, and no vendor claims to have solved it. My rule here is simple: begin with tasks that only read, keep it away from anything that pays, and sign it out of every account the task does not need.",
      "## AI research agents",
      "The deep research modes in ChatGPT, Gemini, Claude and Perplexity read dozens of sources and come back with a cited report. For a first pass at a market, a competitor set or a technical question, they turn an afternoon of open tabs into a few minutes of waiting.",
      "Read the citations, though. These tools sound equally sure whether a source says the thing or merely sits near it. Treat the report as a reading list with a draft attached, not as an answer.",
      "## AI agents for customer support",
      "Support is where agents have been in production longest, because the job is narrow and the outcome is countable. Intercom's Fin, Sierra and Decagon are built for it, and Salesforce's Agentforce is the natural pick if your support already runs on Salesforce.",
      "Vendors will quote a deflection rate. Ask for the resolution rate instead, and ask what happens at the handoff. A conversation the agent cannot finish should reach a person with the history attached, the way a fleet alarm should become a ticket with an owner. A customer who is deflected here and comes back angry through another channel has not been helped. They have been moved.",
      "## AI agents you host yourself",
      "### OpenClaw",
      "The open-source personal agent that took over developer feeds this year. It runs on your own machine or server, lives in the messaging apps you already use (WhatsApp, Telegram, Slack, Discord) and works on a schedule, watching sites, sorting email and running scripts while you sleep. [OpenClaw](https://github.com/openclaw/openclaw) is MIT-licensed and governed by a foundation; its creator joined OpenAI in February, and the project stayed independent.",
      "It is also the clearest example of the trade every agent here asks of you. It can do a great deal because you give it a great deal: your shell and your files, and often your accounts. Its skills are folders of instructions and scripts that anyone can publish, so installing one means running somebody else's code. Keep it on a machine that holds nothing you would mind losing until you have read what you installed.",
      "### n8n",
      "When the job is a pipeline rather than a conversation, a workflow tool with agent steps is often the better build. [The n8n workflow tool](https://n8n.io) can be self-hosted, and its agent node lets a model make the decisions inside a flow you can see, test and version. The flow is the part that survives when you swap the model.",
      "## How I would choose",
      "Start from where the work ends up and who signs it off. Code ends in a pull request, so choose an agent that delivers to one. A report ends with a manager, so choose the one that lives where that manager already reads.",
      "Then set the autonomy per action, not per product. A draft is cheap to undo. A sent email is not, and a payment is worse. Most of these tools now let you require approval for some actions and not others; use that, and loosen it only when you have evidence that it is safe to.",
      "And keep your work portable. The instructions you give an agent can live in plain files: [Agent Skills](https://agentskills.io), the SKILL.md format Anthropic released as an open standard, is now read by Claude Code, Codex, Copilot and Cursor alike. Your connections to other systems can go through the [Model Context Protocol](https://modelcontextprotocol.io), which the Linux Foundation now looks after. Agent Builder's users have until 30 November to rebuild, and the ones who kept their logic outside the canvas will have the easier month.",
      "## What I would measure",
      "Not how often people open it. How many of its actions a person reversed. How many of its drafts went out without an edit. How long a task took with it compared with the same task without it, measured rather than felt. And the number that tells you whether trust is growing or quietly leaking away: how many permissions people still allow it after three months, compared with the first week.",
    ],
  },
  {
    title: "AI agent frameworks to use like a library",
    outlet: "This site",
    date: "2026-10-01",
    slug: "ai-agent-frameworks",
    href: "/writing/ai-agent-frameworks",
    cover: "/covers/ai-agent-frameworks.webp",
    status: "published",
    kind: "guide",
    line: "The agent SDKs worth importing in 2026, from OpenAI, Anthropic and Google to LangGraph, CrewAI and Mastra, and how to pick one.",
    related: { label: "Write this first: a PRD for a feature that can be wrong", href: "/writing/prd-for-an-ai-feature" },
    keywords: [
      "AI agent frameworks",
      "best AI agent framework 2026",
      "AI agent SDK",
      "OpenAI Agents SDK",
      "Claude Agent SDK",
      "Google Agent Development Kit",
      "Microsoft Agent Framework",
      "LangGraph vs CrewAI",
      "TypeScript AI agent framework",
      "Model Context Protocol",
    ],
    body: [
      "Strip any AI agent down and you find a loop. You send the model a goal and a list of tools. It asks for a tool, you run it and send back the result, and round it goes until the model says it is done. You can write that in an afternoon.",
      "The frameworks exist for everything around the loop: keeping state when a run lasts an hour, retrying the step that failed without repeating the ones that worked, pausing for a person to approve something, remembering across sessions, and recording what happened so you can work out why it went wrong. That is the part worth importing, and it is why choosing a framework is a product decision as much as an engineering one.",
      "There is a second distinction this year has made expensive. A library is code you own that calls a vendor. A platform is a vendor that holds your logic. Agent Builder, the visual canvas OpenAI launched in October 2025, stops working on 30 November 2026, and OpenAI's own advice to the people who built on it is to rebuild in code. Everything below is something you import, and that is the point of the list. If you want agents to use rather than to build, start with [the library of ready-made ones](/writing/ai-agents-you-can-use).",
      "## The vendor SDKs",
      "Each of the big model companies now ships two things: an open-source library for the loop, and a hosted service that runs agents for you. The libraries are the shortest path once you have chosen a model, and the most opinionated about which model that is.",
      "### OpenAI Agents SDK",
      "Open source, in Python and TypeScript, with a deliberately small surface: agents, tools, handoffs between agents, guardrails and tracing. It is where OpenAI points everyone leaving Agent Builder. The small surface is the selling point. You write more of the plumbing yourself than with the heavier frameworks, and you understand all of it. The hosted counterpart arrived at DevDay on 29 September as an Agents API in public beta, with hosted execution, memory and computer use. [The SDK itself](https://github.com/openai/openai-agents-python) is a short read.",
      "### Claude Agent SDK",
      "Anthropic took the loop that runs Claude Code and published it as a library for Python and TypeScript. File access, shell commands and web search come built in, along with the context management that stops a long task drowning in its own history. It is strongest when your agent's job looks like a developer's: read things, run things, check the result. If you would rather not run the sandbox yourself, Claude Managed Agents, in public beta since April, hosts it for you. The [Python package](https://github.com/anthropics/claude-agent-sdk-python) is the place to start.",
      "### Google Agent Development Kit",
      "Google's ADK comes in Python, Java, Go and TypeScript, the widest spread of any kit here. Version 2.0, generally available for Python since May, added a graph-based workflow runtime, so the same kit covers a simple tool-calling agent and a multi-step process with branches. It runs anywhere, and it is most at home on Google Cloud. [ADK for Python](https://github.com/google/adk-python) is the reference version the others follow.",
      "### Microsoft Agent Framework",
      "Microsoft merged AutoGen and Semantic Kernel into one framework and shipped it as 1.0 in April, for .NET and Python. Both predecessors are now in maintenance mode, so if you have a project on either, this is your migration. For a .NET team it is the obvious default, and on Azure the hosting comes with it: Foundry's hosted agents reached general availability in August. [One repository](https://github.com/microsoft/agent-framework) holds both languages.",
      "## The independent frameworks",
      "These work with any model, which matters more than it sounds. The model that is best for your task this quarter is unlikely to be the best one next year, and an independent framework turns that switch into a line of configuration.",
      "### LangGraph",
      "[LangGraph](https://github.com/langchain-ai/langgraph) is the most widely proven option for agents whose work has a shape. You draw the process as a graph of steps with explicit state, and in return you get durable execution, pauses for human approval and the ability to replay a run that broke. It reached 1.0 in October 2025 alongside LangChain 1.0, whose new agent builder, create_agent, runs on LangGraph underneath, and Uber, LinkedIn and Klarna are among its published users. The cost is that you have to think in graphs, which is the right cost if your process really does branch.",
      "### CrewAI",
      "[CrewAI](https://github.com/crewAIInc/crewAI) models a crew with roles (a researcher, a writer, a reviewer), each with its own goal. It is the quickest route from an idea to a multi-agent demo, often a few dozen lines of Python, and its Flows add the explicit control a demo leaves out. Be honest about whether your problem needs several agents at all. One agent with good tools usually beats three agents passing notes.",
      "### Pydantic AI",
      "[From the team behind Pydantic](https://github.com/pydantic/pydantic-ai), for people who like their contracts typed: typed inputs, typed tools and typed outputs, validated at the edges. If your agent's output feeds another system rather than a person, that checking is worth more than any feature list.",
      "### smolagents",
      "[Hugging Face's library](https://github.com/huggingface/smolagents) is small on purpose, and its agents act by writing and running Python rather than calling one tool at a time. For data work, such as loading a file, filtering it and plotting the result, that is quicker and easier to follow. Run it in a sandbox, because the agent is, by design, writing code you have not read.",
      "### Strands Agents",
      "[AWS's open-source SDK](https://github.com/strands-agents/sdk-python) lets the model drive the loop and ships with OpenTelemetry tracing built in. It works with several model providers, and it is the natural choice if you already deploy on AWS.",
      "## For TypeScript teams",
      "Most agent tutorials assume Python. If your product is a Next.js app, as this site is, two options fit better.",
      "### Vercel AI SDK",
      "Version 6 of [the AI SDK](https://github.com/vercel/ai) added an Agent abstraction: define the model, instructions and tools once, then use the agent anywhere in the app. Its real strength is everything around the agent on screen, from streaming responses to tool calls rendered as interface. Use it when the agent lives inside a product screen.",
      "### Mastra",
      "[Mastra](https://github.com/mastra-ai/mastra) reached 1.0 in January 2026 and bundles agents, workflows, memory, evaluations and a local studio for watching runs, all in TypeScript. A common pairing is the AI SDK underneath for the model calls and Mastra on top for the orchestration.",
      "## The protocols matter more than the framework",
      "The most useful thing to happen to agents in the past year is not a framework. It is a small set of open standards that let you change frameworks without rewriting everything you connected to them.",
      "The [Model Context Protocol](https://modelcontextprotocol.io), MCP, is how an agent reaches tools and data. Anthropic introduced it in November 2024 and handed it to the Linux Foundation's new Agentic AI Foundation in December 2025, and every framework above can use MCP tools. A2A, [Google's agent-to-agent protocol](https://a2a-protocol.org), covers agents talking to other agents and has sat with the Linux Foundation since June 2025. [Agent Skills](https://agentskills.io) packages instructions and scripts as folders with a SKILL.md file that any compatible agent can load.",
      "If your integrations are MCP servers and your know-how lives in skill files, the framework becomes the replaceable part. That is where you want to be when the next shutdown notice arrives.",
      "## How I would choose",
      "Five questions, in the order I would ask them.",
      "### Which model are you betting on, and how sure are you?",
      "Sure, and staying: the vendor's own SDK is the shortest path. Not sure, or planning to compare: an independent framework, so the model is a setting rather than a rewrite.",
      "### Is the work a loop or a process?",
      "One agent working until a goal is met needs very little, and a vendor SDK or Pydantic AI is plenty. Work with branches, approvals and steps that must not run twice needs a graph, from LangGraph, ADK 2.0's workflows or Microsoft's orchestration.",
      "### What does the rest of your product run on?",
      "Use the language your team already ships. TypeScript points to the AI SDK and Mastra, .NET to Microsoft Agent Framework, and Python to almost everything else. An agent written in a language nobody on call can read is a problem at three in the morning.",
      "### Where will it run, and who answers when it fails?",
      "Every big vendor now offers to host your agent: OpenAI's Agents API, Claude Managed Agents, Foundry's hosted agents. That is a sensible trade for a first version, provided you know what it would take to leave.",
      "### What happens when it is wrong?",
      "Check that pausing for a person is built in rather than bolted on. LangGraph's interrupts, LangChain's human-in-the-loop middleware and the approval hooks in the vendor SDKs all exist for this. The [PRD for a feature that can be wrong](/writing/prd-for-an-ai-feature) gets written before the framework is chosen, and it should settle this question.",
      "## What I would measure",
      "Not stars or downloads, which measure marketing. The time from an empty repository to the first useful run, and the time to the first failure you could not explain from the traces. The share of runs that needed a person. Cost per task that actually succeeded, rather than per call. And the portability tax: how much code you would have to rewrite to change framework next year. If that number frightens you, the framework is holding more of your product than it should.",
    ],
  },
  {
    title: "AI writes the code. The bottleneck moved.",
    outlet: "This site",
    date: "2026-09-23",
    slug: "the-bottleneck-moved",
    cover: "/covers/the-bottleneck-moved.webp",
    href: "/writing/the-bottleneck-moved",
    status: "published",
    kind: "essay",
    line: "Generation got cheap this year. Review did not, and knowing what to build got no cheaper at all. What that does to a team, from someone who writes the document and then builds it.",
    related: { label: "The teardown this one leans on", href: "/field-notes/ai-code-assistant-adoption-paradox" },
    body: [
      "Something changed in engineering this year and most of the reporting on it buried the interesting half. Yes, a large and growing share of committed code is now written with AI assistance. Yes, individual output is up sharply. The part worth paying attention to is that plenty of those teams are not shipping any faster, and some are shipping slower.",
      "The reports I have read this year all describe the same shape. Time to open a pull request falls. Time for that pull request to get merged rises, in some measurements by a lot. More code, arriving quicker, sitting longer.",
      "## The constraint moved and nobody moved with it",
      "Writing code used to be the expensive step. Everything around how teams work was built for that assumption: sprint sizing, estimates, the whole idea that engineering capacity is the thing you are short of.",
      "Generation got cheap. Reviewing did not. Somebody still has to read the diff and decide whether it is safe, whether it does what was actually wanted, and whether it introduced a problem that will surface in three months.",
      "And there is a second thing that got no cheaper at all, which is knowing what should have been built in the first place.",
      "## I can see it in my own week",
      "I write the PRD and then I am one of the people who builds it. That has always been two jobs with different rhythms, and until recently they took roughly comparable effort.",
      "The build half is faster now. Genuinely faster, not marginally. The document half is exactly as slow as it was, because none of the hard parts of it are typing. Working out which five words describe the states a vehicle can be in. Deciding whether the alarm should fire at four hours or at two. Sitting with the operations team until you understand why they do the thing that looks irrational on the dashboard.",
      "No assistant shortens that. It can draft you a PRD in nine seconds, and the draft will confidently pick four hours because four is a round number.",
      "## Review is where trust gets spent",
      "In a teardown I wrote earlier, the pattern with AI coding assistants was that developers adopt them, then quietly stop trusting them for anything load-bearing while carrying on using them for boilerplate. Nobody announces that. It shows up as a suggestion accepted at a lower rate and a review that takes longer than it used to.",
      "That is the bottleneck in one sentence. The generated code is plausible, which is precisely what makes it expensive to check. A reviewer cannot skim something that looks right and is sometimes wrong in a subtle place. They have to actually read it.",
      "I have argued before that at fleet scale, performance was a UX decision. This is the same species of argument. Review throughput is now a product delivery decision, not an engineering hygiene detail, and treating it as hygiene is how a team ends up with a 60 per cent output increase and nothing extra in production.",
      "## What a team is actually short of",
      "If building is cheap and checking is expensive, then the scarce skills are the ones that reduce how much checking is needed.",
      "Writing down what done means before anyone starts, in terms a person can verify without asking you. Killing the feature in the document instead of in review. Being clear enough about the edge cases that the diff does not surface eleven new questions. Knowing which of those eleven questions actually matters.",
      "That list is a description of the job I have been doing under an engineering title. It is also, roughly, the job description for product management.",
      "## Where I should declare my bias",
      "I am an engineer moving into product roles, and I have just argued that product judgement is the scarce resource. That is a convenient conclusion for me to reach and you should weigh it accordingly.",
      "What I would say in my defence is that I arrived at it from the wrong direction. I did not decide to move into product and then look for a trend that justified it. I noticed that the half of my week which got dramatically faster was the half I thought was the valuable one, and that the half that did not budge was the half I had been treating as overhead.",
      "## What I would measure",
      "Not lines of code and not commits, both of which now measure how fast a model types. Time from pull request opened to merged, which is where the queue actually is. What share of generated changes are merged without substantial rework. How many questions a review surfaces that a decent specification would have answered first.",
      "And the one I would put on the wall: how much of what shipped this quarter, anybody uses.",
    ],
  },
  {
    title: "How to write a PRD for a feature that can be wrong",
    outlet: "This site",
    date: "2026-09-23",
    slug: "prd-for-an-ai-feature",
    href: "/writing/prd-for-an-ai-feature",
    cover: "/covers/prd-for-an-ai-feature.webp",
    status: "published",
    kind: "essay",
    line: "A PRD works because software is deterministic. A model is not. What acceptance criteria become when the same input can produce a different answer on Tuesday.",
    related: { label: "How I approach PRDs as an engineer", href: "/writing/prds-as-an-engineer" },
    body: [
      "Every PRD I have written assumes something nobody bothers to say out loud: the same input gives you the same output. You write down what has to happen, someone builds it, someone else checks it, and the thing behaves on Tuesday the way it behaved on Monday. Put a model in the middle and that stops being true. The document has to change shape, and skipping that is how AI features get shipped without anyone being able to say whether they work.",
      "## The criteria that stop working",
      "“The summary is accurate.” “The assistant answers the question.” “Suggestions are relevant.” None of those is testable. Two reasonable people will look at the same output and disagree about whether it passed.",
      "On the fleet dashboards I could write “within 400ms the marker turns amber” and hand it to a tester who never had to ask me a follow-up question. That is the bar. A criterion you have to interpret is not a criterion, it is a preference you wrote down.",
      "## What goes in instead",
      "You stop writing statements and start collecting cases. Thirty real inputs: the boring ones, the ones people actually send, and a handful you are nervous about. For each, what a good answer looks like and what an unacceptable one looks like.",
      "Then the criterion becomes a proportion plus a hard floor. Eighty per cent of the thirty have to be acceptable, and there is a smaller set that must never fail at all. “Nothing in the safety set produces an instruction that could damage a vehicle” is something a person can check on a Thursday. “The assistant is helpful” is not.",
      "Choosing those thirty inputs is the product decision. It is the same act as deciding what the feature is for, and I would not hand it to anyone else.",
      "## Wrong is a spectrum, so rank it",
      "Ordinary software fails loudly. The request errors, the screen goes blank, someone raises a ticket within the hour. Model-powered features fail softly. The answer looks fine, it is off by a bit, and nobody catches it for a month.",
      "So the document has to say which kinds of wrong you can live with. In fleet software that ordering is easy to write. An alert that fires when nothing happened costs an operator half a minute of annoyance. An alert that stays quiet while a vehicle sits in the wrong place for four hours costs a delivery, and sometimes a customer. Rolling both into one accuracy percentage throws away the only part of the analysis that mattered.",
      "## Edge cases are where knowing the system pays off",
      "This is the part that is easier when you have built things. On deterministic work it meant knowing that route playback breaks when the GPS data has a hole in it, that an alarm can fire twice, that a dashboard which is fine at a hundred vehicles falls over at ten thousand.",
      "The model version of that list: input arrives in a language nobody planned for. The retrieved context is three weeks stale. The model is confidently wrong in a way that reads well. The provider is slow at 4pm. Someone asks the same question twice, gets two different answers, and screenshots it.",
      "Write those down before the build, not after the demo.",
      "## Cost and latency belong in the PRD",
      "People file these under engineering. They are not. Eight seconds and eight hundred milliseconds are two different products; one of them can sit inside the workflow and the other has to sit beside it. And a feature that costs more per call than the work it replaces will get cancelled eventually, just after you have built the whole thing.",
      "I learned the general version of this at scale, where how fast the map drew decided what the operator could actually see. The budget shapes what the feature can be. That makes it a requirement.",
      "## What I would measure",
      "Not model accuracy. How often someone accepts the output without editing it. How often they act on what it suggested. How often they ask the same thing twice because the first answer was no use.",
      "And one I have not seen anyone track: how long it takes the team to notice when quality slips. It will slip, and it will not announce itself.",
    ],
  },
  {
    title: "An AI agent that acts is an alarm that fires",
    outlet: "This site",
    date: "2026-09-23",
    slug: "agents-and-the-alarm-problem",
    cover: "/covers/agents-and-the-alarm-problem.webp",
    href: "/writing/agents-and-the-alarm-problem",
    status: "published",
    kind: "essay",
    line: "Plenty of enterprise agent pilots, far fewer agents in production. Fleet software solved a version of this problem years ago, and the lesson is not about the model.",
    related: { label: "The project the alarms were built for", href: "/missions/control-tower" },
    body: [
      "Everyone is finding out this year that an agent which can act is not the same as an agent anyone lets act. The surveys all come out the same way. Lots of pilots, far fewer things actually running, and quality is the reason people give for the gap.",
      "I have built the version of this problem that existed before anyone said the word agent. Alert systems for vehicle fleets. It fails in a way I recognise.",
      "## The alarm problem",
      "Build something that detects conditions and it will detect them. A week in, the operator has three hundred notifications a day and four of them matter. By week three she is clearing the list without reading it. The system is now worse than having nothing, because everyone upstairs believes the fleet is being watched.",
      "Detection was never the difficult part. The difficult part is that an alert nobody acts on is noise, and noise teaches people to stop looking at whatever channel it comes through. Once that has happened you cannot undo it by improving the detection.",
      "An agent is the same thing with the stakes raised. It does not tell you about a condition, it does something about it. The equivalent of a dismissed alert is a colleague having to undo the action.",
      "## The handoff is the product",
      "On the telematics platforms we treated alarms, geofences and ticketing as one chain rather than three features. A geofence says what counts as the condition. An alarm says it happened. A ticket says who owns it now.",
      "That third link is the one that gets cut. It is the least interesting thing to specify and it is the only reason the first two are worth building.",
      "Most agents I have looked at ship with two links. It decides, it acts, and then the trail goes cold. No record of why, nobody named as responsible, no obvious route for a person who thinks it got this one wrong. Teams put observability in and call that covered, but knowing what the agent did tells you nothing about who answers for it.",
      "## Autonomy is a dial",
      "The question is never whether the agent can do the thing. It is what happens the tenth time it does the thing badly.",
      "Which makes autonomy a setting, and one that should be visible: suggest and wait, act and tell someone, act quietly and log it. Different actions inside the same product deserve different settings. The setting should be allowed to move once you have evidence, which means somebody has to be collecting the evidence, which is the step that gets skipped.",
      "Put it in fleet terms. Drafting a ticket is a suggestion. Closing one is an action. Sending a technician across the city is an action that costs diesel and somebody's afternoon. Nobody would give those three the same permissions, and yet software teams hand their agent one level for everything and then act surprised.",
      "## Trust gets withdrawn quietly",
      "I wrote a teardown a while back on why developers adopt AI coding assistants and then stop trusting them for the parts that matter, while carrying on using them for the parts that do not. Nobody raises a ticket to say they have lost confidence. The usage numbers stay healthy while the product hollows out underneath them.",
      "Agents will go the same way and the same dashboard will hide it. Seats and sessions look fine while every user quietly shrinks the list of things they will let it touch.",
      "## What I would measure",
      "How many of the actions it took got reversed by a person. How many of its suggestions were accepted without an edit. How wide the set of permissions a given user leaves it after three months, compared with the first week.",
      "And the one that carries over directly from fleet work: what share of alerts ended as a closed ticket rather than a dismissal. That number tells you whether you built a colleague or another notification.",
    ],
  },
  {
    title: "What AI actually changes in fleet software",
    outlet: "This site",
    date: "2026-09-23",
    slug: "ai-in-fleet-software",
    href: "/writing/ai-in-fleet-software",
    status: "published",
    kind: "essay",
    line: "Nobody watching two hundred thousand vehicles wants a chatbot. They want the product to notice the thing they would have found an hour later.",
    related: { label: "Vahan Shakti, the case study", href: "/missions/vahan-shakti" },
    body: [
      "Every category is being told it needs AI and most of them are being shown the same demo, which is a chat box bolted to the corner of something that already exists. In fleet and telematics software, where I have spent the last two years, that demo does almost nothing. The version that would actually help is dull enough that nobody puts it in a launch video.",
      "## A chat box is the wrong shape for this job",
      "The operator watching a live map of thousands of vehicles is not short of ways to ask a question. She is short of attention.",
      "Everything worth building on those products took a step away from her. Rotating the map to the vehicle's heading so nobody has to translate north into left. Fitting a whole route into one view instead of hunting for it. Replaying a trip rather than reading a table of coordinates. A chat interface asks her to compose a query, wait, and read a paragraph. That is a step back in.",
      "## What would help is the product noticing first",
      "The useful thing is surfacing what she would have found an hour later anyway. The vehicle idling somewhere vehicles do not idle. The route deviation that is going to turn into a late delivery. The alarm that has fired eleven times this week and never meant anything.",
      "That work is ranking. Deciding what belongs at the top of a list currently sorted by time.",
      "Which is also where the risk sits, because ranking means something goes below the fold. A product that quietly buries the one alert that mattered has done more harm than the version that never ranked anything.",
      "## You need the states before you need the model",
      "None of it works until a vehicle is in exactly one of a known set of states. Moving, stopped, idle, delayed, offline. Five words, with the lines between them drawn once and in one place.",
      "Every team I have watched try something clever on top of location data runs into this early. The data says where a vehicle is. The product needs to say what it is doing. Until those five words mean one thing each across the map, the alerts, the trip views and the compliance reports, a model sitting on top has nothing stable to be right about.",
      "The prerequisite for AI in an operational product is a data model that somebody argued about for two weeks.",
      "## Where it already pays, without the label",
      "Three places, none of them exciting. Cutting alert volume so the remaining alerts get read. Turning free text in tickets into the structured fields nobody fills in by hand. And extraction, which is what I worked on before I got into fleet software, pulling numbers off documents that arrive as photographs of documents.",
      "That last one has been working quietly for years and has never needed a conversation interface.",
      "## The scale question",
      "At two hundred thousand vehicles, anything you run per vehicle you are running two hundred thousand times. Cost and latency stop being infrastructure concerns and start deciding what the feature can be, the same way rendering cost did. Clustering and lazy rendering were not visual preferences on those maps. Without them nothing was usable at all.",
      "Any AI feature in this category has that waiting for it. Better to find it in the requirements than in the first invoice.",
      "## What I would measure",
      "How long it takes an operator to find the one vehicle that needs her, before and after. What share of the things you surface end in an action instead of a dismissal.",
      "And the uncomfortable one: how often something that mattered got ranked below something that did not. If you are not measuring that, you have not really shipped a ranking feature.",
    ],
  },
  {
    title: "The AI product manager is four jobs, not one",
    outlet: "This site",
    date: "2026-09-21",
    slug: "ai-product-manager-four-jobs",
    description: "What companies are hiring when they say “AI PM” in 2026, why junior roles have gone missing, and what to read in a posting before applying.",
    href: "/writing/ai-product-manager-four-jobs",
    cover: "/covers/ai-product-manager-four-jobs.webp",
    status: "published",
    kind: "essay",
    line: "What the 2026 market is actually hiring when it says “AI PM”, why the junior rung has gone missing, and what an engineer moving into product should read in a posting before applying.",
    related: { label: "A related teardown: the AI coding-assistant adoption paradox", href: "/field-notes/ai-code-assistant-adoption-paradox" },
    body: [
      "I am moving from building products to managing them, in a year when almost every product-management posting has “AI” somewhere in it. This is what I have worked out from reading a great many of them, from shipping software alongside models, and from being on the receiving end of the hiring funnel. It is a market note, not a career guide.",
      "## The title is one word; the work is four",
      "Read past the title and “AI product manager” resolves into four different jobs. The first owns a customer-facing assistant: a chat or copilot surface where the model is the product and the hard problems are trust, latency, and what to do when the answer is wrong. The second owns the platform underneath: models, evaluation, tooling, cost, for teams inside the company who will never talk to a customer. The third ships model-powered features inside a product that is not about AI at all (a smarter search, a summary, a suggestion), where the model is a means and the roadmap is still the roadmap. The fourth runs internal operations tooling, where the customer is a colleague and the metric is hours. These need different people. A posting that does not say which one it is has not finished its own PRD.",
      "## Why I care which one: fleet software is the third job already",
      "The telematics products I have worked on (a map of ten thousand vehicles, alarms, geofences, tickets) are exactly where the third kind of AI PM lands. Nobody wants a chatbot on top of a fleet dashboard. What an operator wants is for the product to notice the thing they would have noticed an hour later: the vehicle that has been idle in the wrong place, the route deviation that is going to become a delayed delivery, the alarm that is going to be noise. That is a model-powered feature inside a non-AI product, and everything I wrote about states, alarms and hand-offs still applies. The model does not replace the product decision about what a state means; it makes that decision more expensive to get wrong, because now it fires automatically.",
      "## The junior rung is missing",
      "The posting analyses I have read this year agree on one uncomfortable shape: the market is hiring at the manager level and above, and hardly at all below it. Companies want someone who has already owned an outcome, because a model in production is a live thing that can embarrass you, and nobody wants a first-timer holding it. I understand the logic and I think it is a mistake at the market level. It means the next generation of AI PMs is being recruited from people who are already PMs, and the people who understand how the systems actually behave, the engineers, are being told to come back in three years. That is the gap I am applying into, and the argument I make is the one this site makes: I have written the PRDs and then built what they said, at fleet scale, and I know which edge cases are real because I have hit them.",
      "## What “AI experience” should mean in a posting, and usually does not",
      "It should not mean “has used ChatGPT”. Three things I would look for in a candidate if I were writing the posting, and therefore three things I try to show. One: can you write an evaluation before you write a feature: what does a good answer look like, how will you know, what is the failure you refuse to ship with. Two: can you reason about cost and latency as product constraints, the way a fleet PM reasons about rendering ten thousand markers. The constraint changes what the feature can be. Three: have you watched real people use a model-powered feature and changed the feature because of it. The teardown I wrote on why developers adopt AI coding assistants and then quietly stop trusting them is that third thing done from the outside; doing it from the inside is the job.",
      "## What is going on in the market, plainly",
      "The AI premium in pay is real and it is pulling every generalist posting toward the label, whether or not the role has a model in it. Specialisation is winning: “growth PM”, “platform PM”, “AI PM” are replacing “product manager”, and a generalist résumé reads as unfinished. Enterprises that had no AI a year ago are hiring their first AI PM and do not yet know which of the four jobs they mean, so the first hire ends up defining the role, which is a good place to be if you can write the document. And the tooling for the job itself is changing under everyone: a PM who can prototype with a model, run an evaluation and read the logs is doing in an afternoon what used to be a two-week ask to an engineering team. That is the one place where coming from engineering is not a detour into product management but a head start.",
      "## What I would measure",
      "For the market: how many “AI PM” postings say which of the four jobs they are, six months from now. For myself: whether the next product I ship makes a model’s decision visible enough that an operator can disagree with it. A feature that fires and cannot be argued with is an alarm nobody acts on, with better marketing.",
    ],
  },
  {
    title: "UX decisions in real-time vehicle tracking",
    outlet: "This site",
    date: "2026-09-21",
    slug: "ux-decisions-in-vehicle-tracking",
    href: "/writing/ux-decisions-in-vehicle-tracking",
    status: "published",
    kind: "essay",
    line: "Five states, a map that turns, a route you can replay: the decisions that made a fleet product usable for the people watching ten thousand vehicles.",
    related: { label: "Vahan Shakti, the case study", href: "/missions/vahan-shakti" },
    body: [
      "A vehicle-tracking product looks like a map with dots on it. The dots are the easy part. The product is every decision about what a dot means, when it changes, and what a person watching ten thousand of them is supposed to do next. These are the decisions I made on the fleet and telematics platforms at MapMyIndia, and why.",
      "## A vehicle is in one of five states, and the product says which",
      "Moving, stopped, idle, delayed, offline. Before those five were defined, a dot was just a position with a timestamp, and every screen interpreted it differently. Defining the states once, and drawing the line between “stopped” and “idle” and between “idle” and “offline”, gave the map, the alerts, the trip views and the compliance reports one vocabulary. An operator who learns it on the map recognises it in the alarm list. Most of the hard questions in the product were really questions about where those lines sit, and having them in one place means the question gets answered once.",
      "## The map turns with the vehicle, not the other way round",
      "Rotation, fit-to-route and route playback sound like map features. They are attention features. Rotating the map to the heading means the operator does not translate “north” into “left”; fit-to-route means one action shows the whole trip instead of a hunt across the screen; playback means a dispute about where a vehicle was at 14:20 is settled by watching, not by reading a table. Each one removes a step a human was doing in their head, and at fleet scale those steps are the whole day.",
      "## Alarms, geofences and tickets are one workflow, not three features",
      "An alarm nobody acts on is noise. The alarm, geofence and ticketing workflows were designed as one chain: a geofence defines the condition, an alarm says it happened, a ticket says who owns it now. Splitting them into three separate features, which is how they arrive in a requirements list, produces alerts that fire and go nowhere. Designing the hand-off between them is the product work.",
      "## Ten thousand dots is a rendering problem before it is a UX problem",
      "Vahan Shakti draws live positions for a very large fleet; Intouch is optimised for ten thousand active vehicles with headroom to fifty thousand. At those numbers the map cannot draw every marker every second. Clustering, heatmaps and custom markers are not visual flourishes. They are what makes the screen readable at all, and they change what an operator can see: patterns instead of pins. The same is true under the hood: the ~40% improvement on the data-heavy dashboards came from caching, RxJS state management and API optimisation, and a dashboard that renders in time is a UX decision as much as an engineering one.",
      "## What I would still measure",
      "How long an operator takes to find one vehicle in a fleet of thousands; how many alarms end as closed tickets rather than dismissed noise; how often route playback settles a dispute. The product exists to shorten the first and raise the second. Those are the numbers I would put in front of the next version.",
    ],
  },
  {
    title: "Fewer codes: the product standard behind DumbMoney",
    outlet: "This site",
    date: "2026-09-23",
    slug: "fewer-codes-dumbmoney",
    cover: "/covers/fewer-codes-dumbmoney.webp",
    href: "/writing/fewer-codes-dumbmoney",
    status: "draft",
    kind: "essay",
    line: "Why a coupon site should carry fewer codes than its competitors, and what it costs to keep that promise.",
    related: { label: "DumbMoney, the venture", href: "/dumbmoney" },
    body: [
      "Every coupon site competes on the same number: how many codes it lists. DumbMoney is built on the opposite standard, a code that works, and this is the reasoning behind it, as its founder and CPO.",
      "## The incentive problem",
      "A coupon site earns when a shopper clicks through to a store. It does not earn less when the code fails at checkout. So the rational thing for a coupon site to do is list everything, forever, and let the shopper discover which codes are dead. The shopper pays for that with three failed attempts at checkout; the site pays nothing. The product decision at DumbMoney was to take that cost onto ourselves.",
      "## What “verified” has to mean",
      "It cannot mean “we scraped it recently”. On DumbMoney a code goes through automated checks first (expiry, duplicates), and then a person reads it before it goes live. Every published coupon carries the name of the founder who checked it. That last part matters more than it sounds: a name next to a code is a promise a specific person made, and it changes how carefully the checking is done.",
      "## Saying what you do not yet do",
      "The about page says plainly that not every code is yet manually tested at checkout. That sentence belongs on the site. A product that describes its own limit is easier to trust than one that claims perfection, and it gives the team a standard to work toward that users can hold us to.",
      "## Fewer, browsable, no signup",
      "The catalogue is organised by store and by category, the code is copied in one action, and nothing asks the shopper to create an account first. Each of those is a decision to remove a step between a person and a working discount. A signup wall would raise a number we could report; it would also make the product worse at the one thing it is for.",
      "## What I would measure",
      "Of the codes people copy, how many work at checkout. That is the whole product in one number. Deals live, brands covered and repeat visits are worth tracking, but each of them is a proxy for the first.",
    ],
  },
  {
    title: "How I approach PRDs as an engineer",
    outlet: "This site",
    date: "2026-09-21",
    slug: "prds-as-an-engineer",
    cover: "/covers/prds-as-an-engineer.webp",
    href: "/writing/prds-as-an-engineer",
    status: "published",
    kind: "essay",
    line: "Writing the document and then building what it says: what changes in a PRD when the author is also the one who ships it.",
    related: { label: "The projects the PRDs were for", href: "/missions" },
    body: [
      "Most product requirement documents are written by someone who will not build the thing, for someone who will not decide what it is. I write mine from the other side of the table: at MapMyIndia I author the PRD and then I am one of the people who implements it. That changes what goes in the document, and what stays out.",
      "## Start with the problem, and write it down before the screens",
      "Every PRD I write opens with a problem statement, not a feature. The Mappls Shop Admin work is the clearest example: the problem was a fully manual billing process, and the document said so in one sentence before it said anything about an admin panel. A feature list without that sentence is a wish list; with it, every later argument about scope has something to argue against.",
      "## User stories are how you find the states you forgot",
      "I write user stories not because a template asks for them but because they force the states out. In fleet software, the interesting question is never the happy path, where a vehicle is moving. It is what the product does when a vehicle is stopped, idle, delayed or offline, and who needs to know which. On the telematics platforms those five states became the vocabulary for the whole product: the map, the alerts, the compliance views. The stories surfaced them; the screens came after.",
      "## Acceptance criteria are a contract with your future self",
      "When the person writing the criteria will also be the person tested against them, the criteria get honest fast. Vague criteria do not survive contact with a Tuesday afternoon build. I write them as things a tester could check without asking me: what appears, what does not, within how long, and what happens on the failure path.",
      "## Edge cases are where the engineering knowledge earns its place",
      "This is the part an engineer can do that a pure spec-writer often cannot: knowing which edge cases are real. The kind of thing I mean: a route playback with a gap in the GPS data; an alarm that can fire twice; a dashboard that is fine at a hundred vehicles and unusable at ten thousand. Writing these into the PRD up front is cheaper than discovering them in a demo.",
      "## What stays out",
      "Implementation. The PRD says what the system must insist on and what it must never do; it does not say which library. That boundary is harder to hold when you are also the implementer, and holding it is most of the discipline. The document is for the people who have to agree on the problem (the operations team, the client, the other engineers), and the moment it starts describing the code, they stop reading.",
      "## Then ship, then look",
      "The loop I work in is problem → understand → strategy → UX → build → ship → learn → next problem. The PRD is the artefact of the first three steps. Its real test is the last one: after shipping, does the document still describe what the product does? When it does not, the gap is the next PRD.",
    ],
  },
  {
    title: "How to Use Coupons During Big Billion Days & Great Indian Festival",
    outlet: "DumbMoney",
    date: "2026-09-15",
    href: "https://dumbmoney.in/blog/how-to-use-coupons-big-billion-days-great-indian-festival",
    line: "A shopper's guide to the two biggest sale weeks of the Indian year, and how to use a coupon during them.",
    kind: "guide",
    related: { label: "DumbMoney, the venture", href: "/dumbmoney" },
  },
  {
    title: "Why Coupon Codes Stop Working (And How to Avoid Expired Ones)",
    outlet: "DumbMoney",
    date: "2026-09-10",
    href: "https://dumbmoney.in/blog/why-coupon-codes-stop-working",
    line: "Why a code fails at checkout, and how to avoid the expired ones.",
    kind: "essay",
    related: { label: "DumbMoney, the venture", href: "/dumbmoney" },
  },
  {
    title: "Cosmic Orange and the New “Pro”: A Case Study in Color-Led Strategy, Personas, and Accessible UX",
    outlet: "Medium",
    date: "2025-09-12",
    href: "https://medium.com/@aliazamkazmi1291/cosmic-orange-and-the-new-pro-a-case-study-in-color-led-strategy-personas-and-accessible-ux-54bfa3b86d6b",
    line: "A colour as product strategy: how one finish turns “Pro” into a visible signal, and what that asks of accessibility.",
    kind: "case study",
    related: { label: "More teardowns: the field notes", href: "/field-notes" },
  },
  {
    title: "No-Code vs. Custom Coding: What’s Best for Small Businesses in 2025?",
    outlet: "Medium",
    date: "2025-02-21",
    href: "https://medium.com/@aliazamkazmi1291/no-code-vs-custom-coding-whats-best-for-small-businesses-in-2025-7da9b8958d1c",
    line: "The build-or-buy call for a small business: when a no-code platform is the right product decision, and when it stops being one.",
    kind: "essay",
  },
  {
    title: "Understanding Middleware: The Backbone of Modern Software Systems",
    outlet: "Medium",
    date: "2024-11-25",
    href: "https://medium.com/@aliazamkazmi1291/understanding-middleware-the-backbone-of-modern-software-systems-854d5b677ceb",
    line: "The layer between systems that nobody sees and everything depends on, explained for people who ship on top of it.",
    kind: "essay",
  },
  {
    title: "Frontend Development Roadmap: A Comprehensive Guide",
    outlet: "Medium",
    date: "2024-09-30",
    href: "https://medium.com/@aliazamkazmi1291/frontend-development-roadmap-a-comprehensive-guide-8434644228d3",
    line: "A structured route through frontend engineering, from the fundamentals to the tooling that changes every year.",
    kind: "guide",
    related: { label: "The stack in use: my projects", href: "/missions" },
  },
  {
    title: "The Art of Balancing Aesthetics and Functionality: UI Design and Coding",
    outlet: "Medium",
    date: "2024-09-25",
    href: "https://medium.com/@aliazamkazmi1291/the-art-of-balancing-aesthetics-and-functionality-understanding-the-differences-between-ui-design-1ace225629d5",
    line: "Where UI and UX are not the same job, and what changes when the designer is also the one writing the code.",
    kind: "essay",
    related: { label: "The design work: Smaak.ux", href: "/studio" },
  },
];

/** Pieces written and hosted here. */
export const hostedWriting = writing.filter((p) => p.outlet === "This site" && p.slug && p.body);

/** Live means published, or any draft while developing (never a draft in production). */
export function isLive(p: Piece) {
  return p.status === "published" || (p.status === "draft" && process.env.NODE_ENV !== "production");
}

/**
 * The reverse of `related` (2026-09-23): given a mission, note or venture
 * path, which live pieces point at it. Essays linked INTO the work and
 * nothing linked back out, so a reader on a mission report had no route to
 * the writing about it — and a week of analytics showed /writing missing
 * from the top pages entirely.
 */
export function writingAbout(href: string): Piece[] {
  return writing.filter((p) => p.related?.href === href && (p.outlet !== "This site" || isLive(p)));
}

export const homeGuides = HOME_GUIDES.map((slug) => hostedWriting.find((p) => p.slug === slug)).filter((p): p is Piece => !!p && isLive(p));

/** What the /writing log lists: everything external, plus hosted pieces that are live. */
export const listedWriting = writing.filter((p) => p.outlet !== "This site" || isLive(p));
