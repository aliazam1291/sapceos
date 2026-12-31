// Every value here is transcribed from PROFILE.md. Nothing is inferred.

export const profile = {
  name: "Ali Azam Kazmi",
  // One positioning line everywhere (2026-10-28 review: "too many identities").
  // Not a job title. The job title is currentRole: Associate Project Owner
  // (promoted Jul 2026, exactly as Ali wrote it; PROFILE.md "Current title").
  // 2026-11-17, Ali: "make the portfolio someone who's a PM and knows design
  // and tech and UX and can ship products". A description of the work (he
  // owns three products, designs and builds them), not a job title.
  title: "Product owner who designs, builds and ships",
  currentRole: "Associate Project Owner",
  currentOrg: "MapMyIndia [Gtropy]",
  location: "New Delhi, India",
  email: "aliazamkazmi1291@gmail.com",
  calendly: "https://calendly.com/aliazamkazmi",
  languages: ["English", "Hindi"],
  oneLine: "Give me a problem. I'll figure out what to do next.",
};

/** What the site is for (PROFILE.md "The job search", 2026-10-24). Shown on the channel and the nav signal. */
/** The products he owns as Associate Project Owner (PROFILE.md "Current title", 2026-11-17). */
export const ownedProducts = ["Mappls Shop", "Mappls Intouch", "Indane Yatra Mitra"];

// 2026-12-14: Ali is applying for APM and PM roles (Naukri, LinkedIn, Indeed).
export const lookingFor = "Associate Product Manager and Product Manager roles";

/** Where (PROFILE.md "The job search": "anywhere"). */
export const openTo = "Based in New Delhi, open to roles anywhere";

/**
 * How he builds (PROFILE.md "The job search", Ali's words: a vibe coder;
 * Claude, Gemini and ChatGPT for research and generative AI). No metric is
 * claimed; the one exhibit is this site, whose history is co-authored by
 * Claude.
 */
export const aiTools = ["Claude", "Gemini", "ChatGPT"];

/**
 * Received transmissions — references from people Ali worked with. Empty
 * until real ones exist; the section renders nothing while empty. A quote
 * needs a name and a role. Never paraphrase or invent one.
 */
export const references: { quote: string; name: string; role: string; org?: string }[] = [];

/** The one measured number the first screen leads with (PROFILE.md, Vahan Shakti). */
export const proof = { value: "200,000+", label: "users on a platform I built the map for" };

/**
 * How Ali works — the mindset, as four principles. Editorial framing of the
 * core story in PROFILE.md; every `evidence` line is a fact from that file.
 */
export const principles = [
  {
    title: "Decide what matters first.",
    body: "Most delays are not build problems. They are a decision nobody has made yet.",
    evidence: "Defined vehicle status logic, alarm, geofence and ticketing workflows before they were built.",
  },
  {
    title: "Write it down before building it.",
    body: "A PRD is not paperwork. It is the argument, made early enough to be wrong cheaply.",
    evidence: "Authored full PRDs: problem statements, user stories, acceptance criteria, edge cases.",
  },
  {
    title: "Learn whatever the problem needs.",
    body: "Frontend one week, a pitch deck the next. The tool is chosen by the problem, not the résumé.",
    evidence: "Angular, React, Ionic, D3, geospatial pipelines, and a design studio on the side.",
  },
  {
    title: "Ship, then look at what happened.",
    body: "A shipped thing teaches more than a perfect plan. The loop ends in learn, then starts again.",
    evidence: "5+ live production projects; ~40% dashboard speed-up found after shipping, not before.",
  },
];

/**
 * The operating loop, one beat per step. `line` is editorial; `evidence` is a
 * fact from PROFILE.md that shows the step actually happening.
 */
export const operatingLoop = [
  {
    step: "Problem",
    line: "Find the decision nobody has made yet.",
    evidence: "Mappls Shop Admin: billing was manual, and the real work was finding every place a human was quietly deciding.",
  },
  {
    step: "Understand",
    line: "Who feels it, what the system must insist on.",
    evidence: "Technician App: installation, replacement and rectification are three different jobs wearing the same uniform.",
  },
  {
    step: "Strategy",
    line: "Decide what matters first.",
    evidence: "Vehicle status logic (moving, stopped, idle, delayed, offline) defined before anything was built.",
  },
  {
    step: "UX",
    line: "Design for the hand, the signal and the daylight.",
    evidence: "Map UX: rotation, fit-to-route, route playback. Alarm, geofence and ticketing workflows.",
  },
  {
    step: "Technology",
    line: "The tool the problem needs, not the one on the résumé.",
    evidence: "React, Angular, Ionic, RxJS, D3, Mappls SDK, and a 30,000-route geospatial pipeline into S3.",
  },
  {
    step: "Build",
    line: "Own the frontend end to end.",
    evidence: "Frontend owned on nine of ten missions; UI/UX on six; the PRD on the active ones.",
  },
  {
    step: "Ship",
    line: "Live, in production, with real users on it.",
    evidence: "5+ live projects. Vahan Shakti, Intouch and Indane Yatra Mitra on the Play Store.",
  },
  {
    step: "Learn",
    line: "Look at what happened. Then start again.",
    evidence: "~40% dashboard speed-up, found after shipping, from caching, RxJS and API work.",
  },
];

/** Smaak.ux clients, with the logos carried over from the previous site. */
export const studioClients = [
  { name: "Atmos", work: "Brand identity", logo: "/logos/atmos.png" },
  { name: "Mintair", work: "Investor pitch deck", logo: "/logos/mintair.svg", onDark: true },
  { name: "Ravenouxs", work: "Responsive website", logo: "/logos/ravenouxs.webp" },
  { name: "Lean Multiverse", work: "Brand identity + web UI · 600K+ followers", logo: "/logos/leanmultiverse.svg", onDark: true },
  { name: "Ekal", work: "Brand identity, pitch decks", logo: "/logos/ekal.png" },
  { name: "Urban Livin", work: "Product catalogues", logo: "/logos/urbanlivin.png" },
  { name: "Sorted Blinds", work: "Website · Australia", logo: "/logos/sortedblinds.png" },
  { name: "Posh Dikur", work: "Marketing creatives", logo: "/logos/poshdikur.png" },
];

/** What is on the desk right now — from the ACTIVE list in PROFILE.md. */
export const currently = "Building the Technician App end to end; running Mappls Shop, the billing system that replaced a manual process.";

export const links = [
  { label: "GitHub", href: "https://github.com/aliazam1291" },
  { label: "LinkedIn", href: "https://linkedin.com/in/ali-azam-kazmi" },
  { label: "Behance", href: "https://www.behance.net/aliak8" },
  { label: "Figma", href: "https://www.figma.com/@aliak" },
  // This site's design, published to Figma Community 2026-11-18. A work, not
  // a profile: `work` keeps it out of the Person's `sameAs` (seo.ts).
  { label: "Figma Community", href: "https://www.figma.com/community/file/1704871615577781966", work: true },
  { label: "Medium", href: "https://medium.com/@aliazamkazmi1291" },
  { label: "HackerRank", href: "https://www.hackerrank.com/profile/aliazamkazmi1291" },
  { label: "Coursera", href: "https://www.coursera.org/user/765f7d46ad857abfa027105fd0f33e4e" },
  { label: "Credly", href: "https://www.credly.com/users/ali-azam-kazmi/badges" },
  { label: "Holopin", href: "https://www.holopin.io/@aliazam1291" },
];

export const experience = [
  // The job first, then the venture (2026-12-22): a recruiter reads the
  // first entry as the current employer.
  {
    org: "MapMyIndia [Gtropy]",
    role: "Associate Project Owner, since Jul 2026",
    // Company tenure. The title date stays in the role line so the Sep 2024
    // start never reads as the Associate Project Owner start (2026-12-14);
    // the products moved to the paragraph below, which already names them.
    period: "Sep 2024 — present",
    place: "New Delhi",
    href: "/missions",
    /** The home page's short version of the points below. */
    brief:
      "Started as a developer, took on product work from March 2025 and was promoted in July 2026. Owns Mappls Shop (4× collections, 80% less manual ops work), Mappls Intouch and Indane Yatra Mitra, both live on Google Play.",
    points: [
      "Joined in Sep 2024 as Associate Software Developer (Product & Platform) and took on product work from Mar 2025: PRDs, user flows, customer requirements, backlog and release planning, alongside the frontend. Promoted in Jul 2026 to Associate Project Owner. Owns three products as their associate product manager: Mappls Shop (subscription billing: 4× collections and 80% less manual ops work against the manual process), Mappls Intouch and Indane Yatra Mitra (both live on Google Play).",
      "Built and scaled enterprise fleet and telematics platforms: Vahan Shakti (government, 200,000+ users), OEM platforms (20,000+ users), fleet operators (10,000+ vehicles).",
      "Wrote the Driver Safety PRD for Intouch and created its DMS, ADAS and driver sections for the clients VinFast and SM Green: driver scorecard, per-driver reports, video and map evidence, customer-weighted scoring.",
      "Built a device health dashboard for Toyota Logistics that classifies every vehicle by time since its last GPRS data, so silent trackers are found before they are missed.",
      "Wrote the Admin Platform PRD that grows the Mappls Shop billing admin into one portal for Billing, Gadgets Catalog and Operations, with role-based access and an audit log.",
      "5+ live production projects; owned operational and analytics dashboards covering vehicle health, trips, delays, alerts and compliance.",
      "~40% performance improvement on data-heavy dashboards through caching, RxJS state management and API optimisation.",
      "Defined vehicle status logic (moving, stopped, idle, delayed, offline), plus map UX for rotation, fit-to-route and route playback, and the alarm, geofence and ticketing workflows.",
      "Authored full PRDs: problem statements, user stories, acceptance criteria, edge cases.",
    ],
  },
  {
    org: "DumbMoney",
    role: "Founder & CPO",
    // The founding date is not confirmed (PROFILE.md "Venture"); "present"
    // is. Fill the start in when Ali gives it.
    period: "Now",
    place: "dumbmoney.in",
    href: "/dumbmoney",
    points: [
      "A coupon and deals platform for Indian online shoppers, run with co-founder Akshat Somani.",
      "Own the product: what DumbMoney is for, what ships, and the verification standard: automated expiry and duplicate checks, then a person, before a code goes live.",
    ],
  },
  {
    org: "Smaak.ux",
    role: "Founder & Product Designer · freelance",
    period: "2023 — present",
    place: "Remote",
    href: "/studio",
    points: [
      "Product and design studio. 10+ clients across SaaS, creator brands, e-commerce, home décor and services.",
      "Clients: Atmos (brand identity), Mintair (investor pitch deck), Ravenouxs (responsive website), Lean Multiverse (brand identity and web UI for a creator-led brand with 600K+ followers), Ekal (brand identity, pitch decks), Urban Livin (product catalogues), Sorted Blinds (website, Australia), Posh Dikur (marketing creatives).",
    ],
  },
  {
    org: "Wise Work",
    role: "Full Stack Intern",
    period: "Feb — Dec 2023",
    place: "Remote",
    points: ["React.js, scalable UI components, REST API integration."],
  },
  {
    org: "Datamatics",
    role: "R&D Project Intern",
    period: "Jun — Aug 2023",
    place: "Mumbai",
    points: [
      "AI-driven OCR: +30% data extraction accuracy.",
      "UX research and usability testing: +15% task completion.",
    ],
  },
  {
    org: "Green Monk Energy",
    role: "Student Brand Ambassador, Chennai Lead",
    period: "Sep 2022 — Apr 2023",
    place: "Chennai",
    points: [],
  },
  {
    org: "Tech Analogy",
    role: "Graphic Designer Intern",
    period: "Jan — Feb 2023",
    place: "Remote",
    points: [],
  },
];

export const education = {
  degree: "B.Tech, Computer Science Engineering",
  school: "SRM Institute of Science and Technology, Chennai",
  /** How PROFILE.md's leadership lines name it; for one-line places. */
  short: "SRMIST",
  degreeShort: "B.Tech CSE",
  detail: "CGPA 8.76 / 10.0",
  period: "Aug 2020 — Jun 2024",
};

export const leadership = [
  {
    role: "Technical Convener, Directorate of Student Affairs",
    org: "SRMIST",
    period: "Sep 2022 — May 2024",
    detail:
      "Directed Milan, a national cultural festival with 20,000+ attendees. Managed a 50+ member cross-functional team.",
  },
  {
    role: "Vice President",
    org: "Alexa Developers SRM",
    period: "Nov 2020 — May 2024",
    detail:
      "10+ technical events and hackathons. The flagship UI/UX workshop drew 300+ participants.",
  },
];

export const achievements = [
  "Won the GitHub SRM Ideathon for an innovative product concept.",
  "Led a UI/UX workshop for 300+ participants.",
  "Recognised for leading a 50-person core team on a national event with 20,000+ registrations.",
];

export const certifications = [
  { name: "AWS Academy Machine Learning Foundations", issuer: "AWS", date: "Jun 2023", image: "/certificates/aws-ml.png" },
  { name: "AWS Academy Cloud Foundations", issuer: "AWS", date: "May 2023", image: "/certificates/aws-cloud.png" },
  { name: "Conduct UX Research and Test Early Concepts", issuer: "Google", date: "Mar 2023", image: "/certificates/ux-research.png" },
  { name: "Build Wireframes and Low-Fidelity Prototypes", issuer: "Google", date: "Feb 2023", image: "/certificates/low-fidelity-prototypes.png" },
  { name: "Start the UX Design Process: Empathize, Define, and Ideate", issuer: "Google", date: "Feb 2023", image: "/certificates/ux-process.png" },
  { name: "Foundations of User Experience (UX) Design", issuer: "Google", date: "Jan 2023", image: "/certificates/ux-foundations.png" },
  { name: "Blockchain Basics", issuer: "University at Buffalo", date: "Nov 2022", image: "/certificates/blockchain-basics.png" },
  { name: "Technical Product Management", issuer: "Aha!", date: "—" },
];

export const skills = [
  {
    group: "Technical",
    items: [
      "JavaScript", "TypeScript", "HTML", "CSS", "React", "React Native", "Next.js", "Angular", "Ionic", "Flutter",
      "Node.js", "Nest.js", "Spring Boot", "Java", "Python", "C++", "RxJS", "D3.js",
      "Three.js", "Mappls SDK", "OpenCV", "TensorFlow", "MongoDB", "MySQL", "SQL",
      "REST APIs", "Git", "Postman", "Vite", "AWS S3", "AI-assisted development",
    ],
  },
  {
    group: "Design",
    items: [
      "Figma", "Spline", "Adobe Suite", "Wireframing", "Prototyping", "UX research",
      "User flow design", "Interaction design", "Usability testing",
    ],
  },
  {
    group: "Product",
    items: [
      "PRD writing", "User story mapping", "Roadmapping", "Prioritisation", "Sprint planning",
      "Requirements gathering", "Agile / Scrum", "Stakeholder management", "SEO & growth",
    ],
  },
];
