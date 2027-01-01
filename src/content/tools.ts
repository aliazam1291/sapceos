/*
 * Free tools (2026-12-30). Ali: "Implement it for my portfolio website too",
 * about the Uptrail Labs playbook: search reach from many small, useful
 * pages, one job per URL, rather than from backlinks.
 *
 * Every tool runs in the browser, needs no sign-up and sends nothing
 * anywhere. Each page follows one shape: a keyword title, a one-line H1,
 * the tool, a worked example, four questions, links to its siblings and one
 * soft call to action. The Claude tools sit next to SkillStack, Ali's open
 * library of Claude skills; the product tools are the ones a PM reaches for
 * in a planning week.
 *
 * Facts in the answers are about the file formats and formulas themselves,
 * never about results Ali has had with them.
 */
export type ToolGroup = "product" | "design" | "claude";

export type ToolFaq = { q: string; a: string[] };

export type Tool = {
  slug: string;
  group: ToolGroup;
  /** Card and breadcrumb name. */
  name: string;
  /** <title>, the search phrase first. */
  title: string;
  /** One line. */
  h1: string;
  /** Meta description and the line on the hub card. */
  description: string;
  /** What the tool is for, two or three sentences. */
  intro: string;
  example: { title: string; input: string[]; output: string };
  faqs: ToolFaq[];
  keywords: string[];
};

export const toolGroupLabel: Record<ToolGroup, string> = {
  claude: "Claude and Claude Code",
  product: "Product management",
  design: "Design",
};

export const tools: Tool[] = [
  {
    slug: "claude-md-generator",
    group: "claude",
    name: "CLAUDE.md generator",
    title: "CLAUDE.md Generator — Free Project Memory File for Claude Code",
    h1: "Write a CLAUDE.md for your project in two minutes.",
    description:
      "Free CLAUDE.md generator for Claude Code: fill in your stack, commands and rules, and copy a clean project memory file. Runs in your browser.",
    intro:
      "Claude Code reads a file called CLAUDE.md at the root of your project at the start of every session. A short, specific one saves you repeating the same instructions. Fill in the fields and copy the file into your repository.",
    example: {
      title: "A Next.js app with one hard rule",
      input: [
        "Project: Acme dashboard",
        "Stack: Next.js 16, TypeScript, Tailwind CSS",
        "Commands: npm run dev, npm run build, npm test",
        "Rule: never edit files under src/generated",
      ],
      output: `# Acme dashboard

## Stack
- Next.js 16, TypeScript, Tailwind CSS

## Commands
- Dev server: \`npm run dev\`
- Build: \`npm run build\`
- Tests: \`npm test\`

## Rules
- Never edit files under src/generated`,
    },
    faqs: [
      {
        q: "Where does CLAUDE.md go?",
        a: [
          "At the root of the repository, next to package.json or its equivalent. Claude Code also reads a personal file at ~/.claude/CLAUDE.md for rules you want in every project, and CLAUDE.md files in subfolders when it works in them.",
        ],
      },
      {
        q: "How long should a CLAUDE.md be?",
        a: [
          "Short enough to read in a minute. It is loaded into every session, so every line costs context. Keep commands, conventions and the few rules that are easy to break, and move long reference material into separate files the CLAUDE.md points to.",
        ],
      },
      {
        q: "What is the difference between CLAUDE.md and a skill?",
        a: [
          "CLAUDE.md is always loaded for the project. A skill is a folder with a SKILL.md that Claude loads only when a task matches its description, so it suits longer, task-specific instructions such as how to write a PRD or run an SEO audit.",
        ],
      },
      {
        q: "Is anything I type sent anywhere?",
        a: ["No. The file is built in your browser, and nothing you type leaves the page."],
      },
    ],
    keywords: ["CLAUDE.md generator", "CLAUDE.md template", "Claude Code memory file", "Claude Code project instructions"],
  },
  {
    slug: "claude-skill-generator",
    group: "claude",
    name: "Claude skill generator",
    title: "Claude Skill Generator — Free SKILL.md Template Builder",
    h1: "Turn a repeatable task into a Claude skill.",
    description:
      "Free Claude skill generator: write the name, description and steps, check them against the Agent Skills rules, and copy a SKILL.md you can install.",
    intro:
      "A Claude skill is a folder with a SKILL.md file: frontmatter that tells Claude when to use it, then the instructions. The description decides whether the skill is ever picked, so this tool checks it as you type.",
    example: {
      title: "A skill for release notes",
      input: [
        "Name: release-notes",
        "When to use: the user asks for release notes or a changelog from merged pull requests",
        "Steps: group changes by user impact; write one plain line each; flag breaking changes first",
      ],
      output: `---
name: release-notes
description: "Writes release notes from merged pull requests. Use when the user asks for release notes or a changelog from merged pull requests."
---

# Release notes

## Steps
1. Group changes by user impact.
2. Write one plain line each.
3. Flag breaking changes first.`,
    },
    faqs: [
      {
        q: "What makes a good skill description?",
        a: [
          "It says what the skill does and when to use it, in the words a person would type. Claude decides whether to load a skill from its description alone, so name the requests and terms that should trigger it.",
        ],
      },
      {
        q: "What are the rules for a skill name?",
        a: [
          "Lowercase letters, numbers and hyphens, up to 64 characters, and it should match the folder name. The description can be up to 1,024 characters. This tool flags either when it breaks the rule.",
        ],
      },
      {
        q: "Where do I put the SKILL.md?",
        a: [
          "In a folder named after the skill, inside ~/.claude/skills/ for every project or .claude/skills/ for one project. On claude.ai, zip the folder and upload it as a skill; code execution has to be turned on in your settings.",
        ],
      },
      {
        q: "Are there ready-made skills I can start from?",
        a: [
          "Yes. SkillStack, my open-source library, has 72 skills for design, marketing, SEO, frontend, mobile, backend, product and Blender. The skills library page lists every one.",
        ],
      },
    ],
    keywords: ["Claude skill generator", "SKILL.md template", "Claude Agent Skills", "how to make a Claude skill"],
  },
  {
    slug: "claude-mcp-config-generator",
    group: "claude",
    name: "MCP config generator",
    title: "Claude MCP Config Generator — Free .mcp.json Builder",
    h1: "Build a valid .mcp.json without hand-editing JSON.",
    description:
      "Free MCP config generator for Claude Code: add local or remote MCP servers, their arguments and environment variable names, and copy a valid .mcp.json.",
    intro:
      "Claude Code connects to tools through MCP servers. A project's servers live in a .mcp.json file at its root, so everyone on the team gets the same ones. Add a server per row; the JSON updates as you type.",
    example: {
      title: "One local server and one remote server",
      input: [
        "Local: filesystem, command npx, arguments -y @modelcontextprotocol/server-filesystem ./docs",
        "Remote: docs-search, HTTP, https://example.com/mcp",
      ],
      output: `{
  "mcpServers": {
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "./docs"]
    },
    "docs-search": {
      "type": "http",
      "url": "https://example.com/mcp"
    }
  }
}`,
    },
    faqs: [
      {
        q: "Where does .mcp.json go?",
        a: [
          "At the root of the project. Claude Code reads it there and asks before it uses a project server for the first time. You can also add servers with the claude mcp add command instead of editing the file.",
        ],
      },
      {
        q: "Should API keys go in .mcp.json?",
        a: [
          "No. The file is usually committed, so write the variable name and keep the value in your environment. Claude Code expands ${VAR} in the file, and this tool writes every environment value in that form.",
        ],
      },
      {
        q: "What is the difference between a local and a remote server?",
        a: [
          "A local (stdio) server is a program Claude Code starts on your machine, with a command and arguments. A remote server is a URL Claude Code connects to over HTTP.",
        ],
      },
      {
        q: "Is anything I type sent anywhere?",
        a: ["No. The JSON is built in your browser, and nothing you type leaves the page."],
      },
    ],
    keywords: ["MCP config generator", ".mcp.json example", "Claude Code MCP servers", "MCP server JSON config"],
  },
  {
    slug: "rice-score-calculator",
    group: "product",
    name: "RICE score calculator",
    title: "RICE Score Calculator — Free Feature Prioritization Tool",
    h1: "Rank your backlog with RICE, and see why each item lands where it does.",
    description:
      "Free RICE score calculator: enter reach, impact, confidence and effort for each feature and get a ranked list with the score shown next to its inputs.",
    intro:
      "RICE scores an idea as reach × impact × confidence ÷ effort. The score does not make the decision; it puts the assumptions behind it on the table, so a team argues about inputs rather than opinions.",
    example: {
      title: "Three backlog items",
      input: [
        "Saved searches: reach 2,000 a quarter, impact 2, confidence 80%, effort 3 person-months",
        "Dark mode: reach 5,000, impact 0.5, confidence 100%, effort 1",
        "Bulk export: reach 400, impact 3, confidence 50%, effort 2",
      ],
      output: `1. Dark mode        2,500
2. Saved searches   1,067
3. Bulk export        300`,
    },
    faqs: [
      {
        q: "How is a RICE score calculated?",
        a: ["Reach × Impact × Confidence ÷ Effort. Confidence is a percentage, so 80% counts as 0.8."],
      },
      {
        q: "What scale should impact use?",
        a: [
          "The usual scale is 3 for massive, 2 for high, 1 for medium, 0.5 for low and 0.25 for minimal. What matters is that the whole team uses the same scale.",
        ],
      },
      {
        q: "What unit is reach in?",
        a: [
          "People or events in a fixed period, such as users per quarter. Use one period for every item, or the scores cannot be compared.",
        ],
      },
      {
        q: "When should I not use RICE?",
        a: [
          "When the work is a must-have, such as a legal or security fix, or when items are too different to share a reach unit. Score those separately, or use MoSCoW to sort the must-haves first.",
        ],
      },
    ],
    keywords: ["RICE score calculator", "RICE prioritization", "feature prioritization framework", "backlog prioritization tool"],
  },
  {
    slug: "user-story-generator",
    group: "product",
    name: "User story generator",
    title: "User Story Generator — Free, with Acceptance Criteria",
    h1: "Write a user story with acceptance criteria a tester can check.",
    description:
      "Free user story generator: fill in the user, the goal and the reason, add Given/When/Then criteria, and copy a story ready for Jira or Linear.",
    intro:
      "A user story says who wants something, what they want and why, in one line. The acceptance criteria say how you will know it is done. This tool keeps both in the standard shape and copies them as plain text.",
    example: {
      title: "A story for saved searches",
      input: [
        "User: returning buyer",
        "Goal: save a search with its filters",
        "Reason: I can check new listings without setting the filters again",
        "Criterion: Given I am signed in, when I tap Save search, then it appears under Saved",
      ],
      output: `As a returning buyer, I want to save a search with its filters, so that I can check new listings without setting the filters again.

Acceptance criteria
1. Given I am signed in, when I tap Save search, then it appears under Saved.`,
    },
    faqs: [
      {
        q: "What is the user story format?",
        a: ["As a [type of user], I want [goal], so that [reason]. The reason is the part most often left out, and the one that tells the team what to optimise for."],
      },
      {
        q: "What is Given/When/Then?",
        a: [
          "A way to write acceptance criteria as testable steps: the starting state, the action, and the expected result. Each criterion should pass or fail with no argument.",
        ],
      },
      {
        q: "How many acceptance criteria should a story have?",
        a: [
          "Enough to cover the main path and the edge cases that matter, often three to six. If a story needs many more, it is usually two stories.",
        ],
      },
      {
        q: "Can I paste the result into Jira?",
        a: ["Yes. It copies as plain text with numbered criteria, which pastes cleanly into Jira, Linear or a document."],
      },
    ],
    keywords: ["user story generator", "user story template", "acceptance criteria examples", "Given When Then"],
  },
  {
    slug: "sprint-capacity-calculator",
    group: "product",
    name: "Sprint capacity calculator",
    title: "Sprint Capacity Calculator — Free Team Capacity Planner for Scrum",
    h1: "Work out what your team can take on this sprint.",
    description:
      "Free sprint capacity calculator: enter the sprint length, each person's days off and a focus factor, and get the team's available hours and a points estimate.",
    intro:
      "Capacity is the time a team actually has for sprint work once leave, holidays and meetings are taken out. Plan against capacity, not headcount, and the sprint stops slipping by the same amount every time.",
    example: {
      title: "A two-week sprint for four people",
      input: [
        "Sprint: 10 working days, 8 hours a day, focus factor 70%",
        "Days off: one person 2 days, one person 1 day",
        "Last sprint: 34 points from 196 focused hours",
      ],
      output: `Available days   37 of 40
Focused hours    207
Points estimate  36`,
    },
    faqs: [
      {
        q: "What is a focus factor?",
        a: [
          "The share of a working day spent on sprint work, after meetings, reviews and interruptions. Many teams land between 60% and 80%; measure yours from past sprints rather than guessing.",
        ],
      },
      {
        q: "How do I turn hours into story points?",
        a: [
          "Divide last sprint's completed points by the focused hours the team had, then multiply by this sprint's focused hours. The tool does this when you enter both numbers.",
        ],
      },
      {
        q: "Should holidays count as days off?",
        a: ["Yes. Count public holidays for everyone they apply to, along with planned leave."],
      },
      {
        q: "Is capacity the same as velocity?",
        a: [
          "No. Velocity is what the team finished in past sprints. Capacity is the time it has this sprint. Use velocity to calibrate, and capacity to adjust for this sprint's leave.",
        ],
      },
    ],
    keywords: ["sprint capacity calculator", "scrum capacity planning", "team capacity planner", "focus factor"],
  },
  {
    slug: "impact-effort-matrix",
    group: "product",
    name: "Impact effort matrix",
    title: "Impact Effort Matrix — Free Drag-and-Drop Priority Tool",
    h1: "Turn a messy list into an order you can defend.",
    description:
      "Free impact effort matrix: paste a messy list, drag each idea onto the board, and get a ranked list of what to do first, plan, fill in or drop.",
    intro:
      "Paste every idea you have, then drag each one to where it belongs: how much it would change, against how much work it is. The list beside the board keeps itself in order, and you can copy it out.",
    example: {
      title: "Five ideas from one meeting",
      input: [
        "Fix the sign-up error: high impact, little effort",
        "One-tap checkout: high impact, more effort",
        "Weekly email: some impact, little effort",
        "New logo: little impact, more effort",
      ],
      output: `1. Fix the sign-up error   Do first
2. One-tap checkout        Plan it
3. Weekly email            Fill-in
4. New logo                Drop it`,
    },
    faqs: [
      { q: "What is an impact effort matrix?", a: ["A two-by-two board. Ideas go higher the more they would change and further right the more work they take, which splits them into four groups: do first, plan, fill in and drop."] },
      { q: "How is the order worked out?", a: ["The four groups come first, in that order. Inside a group, ideas with the biggest gap between impact and effort go to the top."] },
      { q: "When should I use RICE instead?", a: ["When you have real numbers for how many people each idea reaches. This board is faster and better for a first pass with a team; RICE is better for a close call."] },
      { q: "Is my list saved or sent anywhere?", a: ["No. It stays in your browser and is gone when you close the page, so copy the result first."] },
    ],
    keywords: ["impact effort matrix", "priority matrix tool", "prioritization matrix template", "2x2 matrix generator"],
  },
  {
    slug: "prd-generator",
    group: "product",
    name: "PRD generator",
    title: "PRD Generator — Free Product Requirements Template",
    h1: "Write a one-page PRD that people will finish reading.",
    description:
      "Free PRD generator: answer nine short questions and copy a one-page product requirements document in Markdown, with edge cases and open questions.",
    intro:
      "A good requirements document is short and says what is not being built. Answer the questions on the left and copy the page on the right into your own tool.",
    example: {
      title: "Saved searches, on one page",
      input: [
        "Problem: people rebuild the same filters every morning",
        "Measure: share of daily users who open a saved search in a week",
        "Must have: save, open in one tap, rename and delete",
        "Not this time: sharing and email alerts",
      ],
      output: `## Success
- Measure: share of daily users who open a saved search
- Today: not measured yet

## Out of scope
- Sharing a search with a teammate
- Email alerts`,
    },
    faqs: [
      { q: "What should a PRD include?", a: ["The problem, who has it, how you will know it worked, what must be built, what could go wrong, what is out of scope, and what is still undecided."] },
      { q: "How long should a PRD be?", a: ["One page for most features. If it runs longer, the scope is probably two features."] },
      { q: "Does this use AI to write the document?", a: ["No. It arranges your answers into a clear structure. The thinking stays yours, and nothing you type leaves the page."] },
      { q: "Should I write the PRD before the prototype?", a: ["Often a quick prototype first makes the document shorter, because the questions it answers no longer need describing."] },
    ],
    keywords: ["PRD generator", "PRD template", "product requirements document template", "one page PRD"],
  },
  {
    slug: "color-contrast-checker",
    group: "design",
    name: "Colour contrast checker",
    title: "Color Contrast Checker — Free WCAG AA and AAA Test",
    h1: "Check if people can read your colours, and fix them if not.",
    description:
      "Free color contrast checker: enter two hex colours to see the WCAG ratio, what passes AA and AAA, and the closest text shade that does pass.",
    intro:
      "Enter a text colour and a background. You get the contrast ratio, which accessibility levels it meets, and, when it fails, the closest shade that passes.",
    example: {
      title: "Mid grey on white",
      input: ["Text: #8a8a8a", "Background: #ffffff"],
      output: `3.45:1
Body text (AA): fail, needs 4.5:1
Large text (AA): pass, needs 3:1`,
    },
    faqs: [
      { q: "What contrast ratio do I need?", a: ["For WCAG AA, 4.5:1 for body text and 3:1 for large text, icons and the borders of controls. AAA asks for 7:1 for body text."] },
      { q: "What counts as large text?", a: ["About 24 pixels and up, or about 19 pixels and up when it is bold."] },
      { q: "How is the ratio calculated?", a: ["From the relative luminance of each colour, using the WCAG 2 formula. It runs from 1:1, the same colour, to 21:1, black on white."] },
      { q: "Why is 4.49 a fail?", a: ["The standard does not allow rounding up, so this tool rounds down."] },
    ],
    keywords: ["color contrast checker", "WCAG contrast checker", "accessible colours", "contrast ratio calculator"],
  },
  {
    slug: "meeting-cost-calculator",
    group: "product",
    name: "Meeting cost calculator",
    title: "Meeting Cost Calculator — Free, with a Live Meter",
    h1: "See what that meeting really costs.",
    description:
      "Free meeting cost calculator: enter people, pay and minutes to see the cost of one meeting and a year of them, or run a live meter while it happens.",
    intro:
      "Enter how many people are in the room, what they earn on average and how long it takes. Start the live meter if you want to watch it add up.",
    example: {
      title: "A weekly hour for eight people",
      input: ["8 people at $80,000 a year on average", "60 minutes, 50 times a year"],
      output: `One meeting:     $320
A year of them:  $16,000
Time:            400 working hours`,
    },
    faqs: [
      { q: "How is the cost of a meeting calculated?", a: ["People × average yearly pay ÷ 2,000 working hours × the length in hours. It counts pay only."] },
      { q: "Why 2,000 hours?", a: ["It is 50 weeks of 40 hours, a common round number for a full-time year."] },
      { q: "Does an expensive meeting mean a bad one?", a: ["No. A meeting that settles a decision can be worth far more than it costs. The number is for the recurring ones nobody remembers starting."] },
      { q: "Is the pay I enter stored?", a: ["No. The sum is done in your browser and nothing is sent or saved."] },
    ],
    keywords: ["meeting cost calculator", "cost of meetings", "meeting timer cost", "meeting cost clock"],
  },
];

export const skillsLibrary = {
  slug: "claude-skills-library",
  name: "Claude skills library",
  description:
    "72 free, open-source Claude skills for design, marketing, SEO, lead generation, frontend, mobile, backend, product and Blender, from the SkillStack library.",
};

export function getTool(slug: string) {
  return tools.find((t) => t.slug === slug);
}
