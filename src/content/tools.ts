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
export type ToolGroup = "claude" | "product";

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
    title: "Claude MCP Config Generator — Free .mcp.json Builder for Claude Code",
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
    title: "User Story Generator — Free User Story and Acceptance Criteria Template",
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
