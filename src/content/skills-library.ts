/*
 * The SkillStack library, generated from aliazam1291/skillstack (main, 2026-12-21)
 * by reading each SKILL.md frontmatter, its first heading, its first paragraph
 * and its section headings. Regenerate rather than edit by hand:
 *   python3 tools/gen-skills-library.py ../skillstack > src/content/skills-library.ts
 */
export type LibrarySkill = { slug: string; title: string; description: string; lead: string; pack: string; category: string; path: string; sections: string[]; files: string[] };
export type SkillPack = { name: string; category: string; description: string };

export const skillstackRepo = "https://github.com/aliazam1291/skillstack";
export const skillPacks: SkillPack[] = [
  {
    "name": "design-kit",
    "category": "design",
    "description": "UI/UX design: UI/UX rules, landing pages, animated components (Aceternity, Magic UI, shadcn), tokens, accessibility, motion and design QA (10 skills)"
  },
  {
    "name": "marketing-kit",
    "category": "marketing",
    "description": "Marketing: Positioning, conversion copy, technical and content SEO, CRO, email, social, launches and tracking plans (9 skills)"
  },
  {
    "name": "seo-kit",
    "category": "seo",
    "description": "SEO: SEO audits, programmatic SEO, AI search visibility, local SEO and GitHub repo discoverability (5 skills)"
  },
  {
    "name": "growth-kit",
    "category": "growth",
    "description": "Lead generation: ICP, compliant list building, cold email, LinkedIn prospecting, lead scoring, lead magnets and lead capture for Next.js, Flutter and backends (8 skills)"
  },
  {
    "name": "frontend-kit",
    "category": "frontend",
    "description": "Frontend: Next.js App Router, performance, React patterns and state, Tailwind + shadcn, auth, testing and modern Angular (8 skills)"
  },
  {
    "name": "mobile-kit",
    "category": "mobile",
    "description": "Mobile: Flutter architecture, UI polish and testing, store releases, React Native with Expo, mobile UX and Ionic + Capacitor (7 skills)"
  },
  {
    "name": "backend-kit",
    "category": "backend",
    "description": "Backend: REST API design, Node services, Postgres, API security, background jobs, observability, payment webhooks, Docker + CI and code review (9 skills)"
  },
  {
    "name": "product-kit",
    "category": "product",
    "description": "Product: PRDs, user stories, RICE, sprint planning, release notes, A/B test readouts, stakeholder updates, postmortems and meeting actions (9 skills)"
  },
  {
    "name": "blender-kit",
    "category": "blender",
    "description": "Blender 3D: Blender Python that works on 4.2+ and 5.x: modeling, materials, lighting and rendering, import/export, animation and add-ons (7 skills)"
  }
];

export const librarySkills: LibrarySkill[] = [
  {
    "slug": "api-security",
    "title": "API security",
    "description": "Reviews and hardens HTTP APIs against the OWASP API Security Top 10 (2023) with concrete, testable checks: object-level authorization (BOLA/IDOR), authentication and tokens, mass assignment and excessive data exposure, resource limits and rate limiting, function-level authorization, SSRF, misconfiguration (CORS, security headers, verbose errors), secrets handling, inventory and dependency scanning. Produces a security review with severity, evidence and fixes. Use when the user asks for a security review of an API or PR, mentions OWASP, IDOR, BOLA, SSRF, CORS, JWT, auth bugs, rate limiting, secrets in code, or asks 'is this endpoint safe'.",
    "lead": "Most API breaches are not clever. They are a missing ownership check, a field the client should not set, or an endpoint nobody remembered existed. Review for those first.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/api-security",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "OWASP API Security Top 10 (2023): checks",
      "Concrete patterns",
      "Output format",
      "Anti-patterns",
      "Quality checklist"
    ],
    "files": [
      "references/owasp-api-2023-checks.md"
    ]
  },
  {
    "slug": "background-jobs",
    "title": "Background jobs",
    "description": "Designs reliable background processing with queues, workers and schedulers (BullMQ, Celery, Amazon SQS, cron): idempotent handlers, retries with exponential backoff and jitter, dead-letter queues, the transactional outbox pattern, scheduled and recurring jobs, concurrency and rate limits, graceful worker shutdown, and queue observability. Use when the user moves work out of a request, adds a queue or worker, asks about retries, duplicate processing, DLQs, cron jobs, 'jobs run twice', 'emails sent twice', 'jobs stuck', or mentions BullMQ, Celery, SQS, Sidekiq-style workers or the outbox pattern.",
    "lead": "Every queue in production delivers at least once. Jobs will run twice, run out of order, run after the data changed, and run while a deploy is killing the worker. Design for that, and the queue stops being scary.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/background-jobs",
    "sections": [
      "When to use",
      "When not to use",
      "Choosing a tool",
      "Workflow",
      "Rules",
      "Observability",
      "Output format",
      "Anti-patterns"
    ],
    "files": []
  },
  {
    "slug": "code-review",
    "title": "Code review",
    "description": "Runs a structured code review of a pull request or diff in a fixed order (correctness, security, data and migrations, performance, tests, readability), labels every comment blocker, major, minor or nit, writes comments that are kind, specific and actionable, flags oversized PRs with a split plan, and returns a consistent review summary. Use when the user asks to review code, a PR, a diff or a branch, asks 'is this ready to merge', wants feedback on their changes, or wants help writing review comments or a team review checklist.",
    "lead": "A review exists to catch problems that are expensive later (wrong behaviour, security holes, data loss, outages) and to spread knowledge. It is not a style contest. Spend attention in proportion to risk, and say clearly which comments must be addressed.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/code-review",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Review order",
      "Severity labels",
      "Comment style",
      "PR size guidance",
      "Output format"
    ],
    "files": [
      "assets/review-checklist.md"
    ]
  },
  {
    "slug": "docker-ci-deploy",
    "title": "Docker, CI and deploy",
    "description": "Ships a backend service from commit to production: a multi-stage, non-root, small production Dockerfile with .dockerignore, docker compose for local development with a database, a GitHub Actions pipeline (lint, typecheck, test against real services, build and push an image with layer caching), environment and secrets handling, and a deploy checklist with health gates and rollback. Use when the user asks to dockerize an app, write or fix a Dockerfile or compose file, set up CI/CD or GitHub Actions, speed up slow builds, shrink an image, handle env vars and secrets in deploys, or plan a release and rollback.",
    "lead": "A good pipeline makes the safe path the fast path: every commit is linted, tested against real dependencies, built once into an immutable image, and promoted through environments by tag. Rolling back is redeploying the previous tag.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/docker-ci-deploy",
    "sections": [
      "When to use",
      "When not to use",
      "Versions (checked December 2026)",
      "Workflow",
      "Production Dockerfile (Node.js + TypeScript)",
      "Local development with compose",
      "CI with GitHub Actions",
      "Environment and secrets"
    ],
    "files": [
      "assets/ci.yml"
    ]
  },
  {
    "slug": "node-api-service",
    "title": "Node.js API service",
    "description": "Structures a production Node.js + TypeScript API service on Fastify, Express 5 or NestJS: folder layout, env config validated with zod, request validation, central error handling with problem-details responses, structured logging, graceful shutdown, liveness and readiness checks, and tests with Vitest plus supertest or inject. Use when the user starts a new Node or TypeScript backend, asks how to structure an Express/Fastify/Nest app, adds config, validation, error middleware, health checks or graceful shutdown, or says their Node API is messy and needs a clean layout.",
    "lead": "A Node service is production-ready when it fails fast on bad config, rejects bad input at the edge, turns every error into one response shape, logs in JSON, and shuts down without dropping requests. Everything below serves those five goals.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/node-api-service",
    "sections": [
      "When to use",
      "When not to use",
      "Versions (checked December 2026)",
      "Workflow",
      "Folder layout",
      "Config with zod",
      "App factory, validation and errors (Fastify)",
      "Graceful shutdown"
    ],
    "files": []
  },
  {
    "slug": "observability-logging",
    "title": "Observability and logging",
    "description": "Sets up backend observability that answers 'what broke, for whom, since when': structured JSON logs with request and trace ids, log level discipline, RED and USE metrics, OpenTelemetry tracing for Node.js and other runtimes, SLOs with burn-rate alerts, dashboards, and strict rules on what never to log (secrets, tokens, PII). Use when the user adds logging or monitoring, asks about correlation IDs, OpenTelemetry, Prometheus metrics, tracing, dashboards, alert fatigue, SLOs or error budgets, or says 'we can't debug production' or 'our logs are useless'.",
    "lead": "Logs tell you what happened to one request. Metrics tell you how often. Traces tell you where the time went. You need all three, joined by the same ids, and alerts that fire on user pain rather than on CPU.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/observability-logging",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Structured logs",
      "What never to log",
      "Metrics",
      "Tracing with OpenTelemetry (Node.js)",
      "SLOs and alerting"
    ],
    "files": []
  },
  {
    "slug": "payment-webhooks",
    "title": "Payment integrations and webhooks",
    "description": "Integrates payment gateways safely on the server, with patterns that apply to Stripe- and Razorpay-style APIs: server-side order creation with amounts from the database, an order/payment state machine, webhook signature verification on the raw body, idempotent and order-independent event handlers, a reconciliation job, refunds, test mode and go-live checks. Use when the user adds payments, checkout, subscriptions or refunds, writes a webhook endpoint, sees 'signature verification failed', double fulfilment or missing payments, or mentions Stripe, Razorpay, PaymentIntents, orders, captures or payment webhooks.",
    "lead": "Three truths drive every rule here: the client lies about amounts, the redirect back from checkout is not proof of payment, and webhooks arrive late, twice, and out of order. Your database plus the gateway's API are the only sources of truth.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/payment-webhooks",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Rules",
      "Output format",
      "Anti-patterns",
      "Go-live checklist",
      "References"
    ],
    "files": [
      "references/signature-verification.md"
    ]
  },
  {
    "slug": "postgres-schema-and-queries",
    "title": "PostgreSQL schema and queries",
    "description": "Designs PostgreSQL schemas and reviews queries and migrations: column types, constraints, foreign keys and indexes; zero-downtime migrations (add nullable, backfill in batches, then constrain; CREATE INDEX CONCURRENTLY; NOT VALID then VALIDATE); EXPLAIN ANALYZE reading; N+1 detection; keyset pagination; transactions and isolation levels; and connection pooling. Use when the user designs tables, writes or reviews a migration, asks why a query is slow, shares an EXPLAIN plan, hits deadlocks or lock timeouts, sizes a connection pool, or mentions Postgres, SQL schema or indexes.",
    "lead": "The database outlives every service that talks to it. Put invariants in constraints, make every migration safe to run while traffic flows, and prove query performance with plans, not intuition.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/postgres-schema-and-queries",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Schema rules",
      "Migration rules (summary)",
      "Query review",
      "Output format",
      "Summary"
    ],
    "files": [
      "references/migration-safety.md"
    ]
  },
  {
    "slug": "rest-api-design",
    "title": "REST API design",
    "description": "Designs and reviews HTTP/JSON REST APIs: resource naming, methods and status codes, RFC 9457 problem-details errors, cursor vs offset pagination, filtering and sorting, versioning, idempotency keys, rate-limit headers and an OpenAPI-first workflow, ending with a review checklist. Use when the user asks to design an API, name endpoints, pick status codes, add pagination or versioning, write or review an OpenAPI spec, standardise error responses, or says 'review my API' or 'is this RESTful'.",
    "lead": "An API is a contract you cannot take back once a client ships against it. Design for the client that integrates in a year, not the one sitting next to you.",
    "pack": "backend-kit",
    "category": "backend",
    "path": "plugins/backend/skills/rest-api-design",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Rules",
      "Output format",
      "Anti-patterns",
      "Review checklist",
      "References"
    ],
    "files": [
      "references/openapi-skeleton.md"
    ]
  },
  {
    "slug": "blender-addon-development",
    "title": "Blender add-on (extension) development",
    "description": "Build Blender add-ons as modern Extensions (Blender 4.2+ and 5.x) with blender_manifest.toml, operators, sidebar panels, properties and preferences, then package and test them. Includes a tested template add-on and the rules extensions.blender.org checks. Use when asked to make a Blender add-on, plugin, tool, custom panel or operator, turn a script into a button, port an old bl_info add-on to the extensions format, or fix add-on registration errors.",
    "lead": "assets/my_addon/ is a working extension: a sidebar tab with two operators (align and rename selected objects) and scene properties. Copy the folder, rename it, and change id, name, tagline, maintainer and the class prefixes.",
    "pack": "blender-kit",
    "category": "blender",
    "path": "plugins/blender/skills/blender-addon-development",
    "sections": [
      "Start from the template",
      "Rules for the manifest",
      "Rules for the code",
      "Porting an old bl_info add-on",
      "Common UI pieces",
      "Files"
    ],
    "files": [
      "assets/my_addon/__init__.py",
      "assets/my_addon/blender_manifest.toml"
    ]
  },
  {
    "slug": "blender-animation",
    "title": "Keyframe animation with Python",
    "description": "Animate objects, cameras and properties in Blender with Python using keyframes, interpolation, easing, looping and turntables, written for the layered (slotted) Actions of Blender 4.4+ and 5.x where action.fcurves no longer works. Includes tested helpers for turntables, camera orbits, bounces, cyclic motion, reading F-curves and checking motion numerically, plus rendering frames or video. Use when asked to animate, keyframe, make a turntable or product spin, orbit a camera, loop an animation, render an animation, or when an animation script fails with \"Action has no attribute fcurves\".",
    "lead": "Blender 4.4 introduced slotted (layered) Actions, and Blender 5.0 removed the old access path. This fails on 5.x:",
    "pack": "blender-kit",
    "category": "blender",
    "path": "plugins/blender/skills/blender-animation",
    "sections": [
      "The change that breaks most animation scripts",
      "Helpers",
      "Rules for motion that looks right",
      "Other animation tasks",
      "Rendering an animation",
      "Files"
    ],
    "files": [
      "scripts/anim_tools.py"
    ]
  },
  {
    "slug": "blender-import-export",
    "title": "Import and export",
    "description": "Import, clean up, optimise and export 3D models with Blender, one file or a whole folder at a time. Handles glTF/GLB, FBX, OBJ, STL, PLY, USD/USDZ, Alembic and .blend with the current operator names, keeps real-world scale and Y-up axes for game engines and the web, triangulates, decimates to a triangle budget, centres and grounds models, and checks every exported file. Use when converting 3D formats, preparing assets for Unity, Unreal, Godot, three.js, AR or 3D printing, batch-processing model folders, or fixing exports that come out the wrong size, rotated 90 degrees, or missing textures.",
    "lead": "bpy.ops.import_scene.obj, bpy.ops.export_scene.obj and bpy.ops.import_mesh.stl no longer exist. Collada (wm.collada_export) was removed in 5.0. Suggest glTF or FBX instead.",
    "pack": "blender-kit",
    "category": "blender",
    "path": "plugins/blender/skills/blender-import-export",
    "sections": [
      "Operator names (Blender 4.2+ and 5.x)",
      "Using the helpers",
      "Before you export, check",
      "Engine notes",
      "Files"
    ],
    "files": [
      "scripts/io_tools.py"
    ]
  },
  {
    "slug": "blender-lighting-rendering",
    "title": "Lighting and rendering",
    "description": "Light, frame and render Blender scenes from Python, including headless command-line renders. Frames the camera on the subject automatically, adds three-point studio lights scaled to the object, sets up HDRI or plain world lighting, picks valid render engine names for each Blender version, turns on GPU rendering when available, and checks the output file exists. Use when asked to render, light a scene, make a product shot, set up a camera, batch-render .blend files, or when renders come out black, blown out or with the object out of frame.",
    "lead": "The render is how you (and the user) see what a script built. Render small previews often: 640x360 at 16 Cycles samples takes a few seconds on a CPU.",
    "pack": "blender-kit",
    "category": "blender",
    "path": "plugins/blender/skills/blender-lighting-rendering",
    "sections": [
      "One command preview",
      "Inside a script",
      "Engine names by version",
      "Lighting that looks right",
      "Camera",
      "Render settings that matter",
      "Batch rendering many files",
      "Files"
    ],
    "files": [
      "scripts/render_preview.py"
    ]
  },
  {
    "slug": "blender-materials",
    "title": "Blender materials with Python",
    "description": "Create and assign Blender materials with Python using the current Principled BSDF (Blender 4.0+ input names), including plain PBR materials, glass, metal, emission, colours from hex codes, and full PBR texture sets loaded from a folder with the right colour spaces and normal map handling. Use when asked to texture, shade, colour or make materials in Blender, load Poly Haven or ambientCG textures, build shader node trees in code, or fix a KeyError on a Principled BSDF input.",
    "lead": "gold  = mat.simple_material(\"Gold\", color=mat.hex_to_linear(\"#FFC356\"), metallic=1.0, roughness=0.25) glass = mat.simple_material(\"Glass\", color=(1, 1, 1), roughness=0.0, transmission=1.0, ior=1.5) neon  = mat.simple_material(\"Neon\", color=(0, 0, 0), emission=(0.1, 0.6, 1.0), emission_strength=8) plastic = mat.simple_material(\"RedPlastic\", color=mat.hex_to_linear(\"#C0392B\"), roughness=0.4, coat=0.3)",
    "pack": "blender-kit",
    "category": "blender",
    "path": "plugins/blender/skills/blender-materials",
    "sections": [
      "The rules that break most material scripts",
      "Quick materials",
      "PBR texture sets",
      "Building node trees by hand",
      "Checking the result",
      "Files"
    ],
    "files": [
      "scripts/materials.py"
    ]
  },
  {
    "slug": "blender-modeling",
    "title": "Blender modelling with Python",
    "description": "Build and edit 3D models in Blender with Python at real-world scale, using bmesh, modifiers, booleans and Geometry Nodes instead of fragile edit-mode operators. Includes tested helpers to make boxes and cylinders by size in metres, apply modifiers and transforms, set origins, join meshes, and scatter objects with Geometry Nodes. Use when asked to model, block out, kitbash, procedurally generate or clean up objects in Blender, or when a bpy modelling script gives wrong sizes, empty booleans or broken geometry.",
    "lead": "Read the blender-python-scripting skill first if you have not: check the version, prefer bpy.data, verify after each step.",
    "pack": "blender-kit",
    "category": "blender",
    "path": "plugins/blender/skills/blender-modeling",
    "sections": [
      "Workflow",
      "Using the helpers",
      "bmesh for direct geometry edits",
      "Modifiers",
      "Geometry Nodes from Python",
      "Common mistakes",
      "Files"
    ],
    "files": [
      "scripts/geonodes_scatter.py",
      "scripts/mesh_tools.py"
    ]
  },
  {
    "slug": "blender-python-scripting",
    "title": "Blender Python scripting",
    "description": "Write and run correct Blender Python (bpy) scripts for Blender 4.x and 5.x. Covers checking the Blender version first, preferring bpy.data over bpy.ops, context overrides, running Blender headless, and verifying that a script really changed the scene. Use whenever a task involves bpy, Blender scripting, the Blender MCP server, automating Blender, or fixing a Blender Python error such as AttributeError, \"context is incorrect\" or \"poll() failed\".",
    "lead": "Most broken Blender scripts written by AI fail for three reasons: the API changed since the model's training data, an operator ran without the context it needs, or an operator silently did nothing. This skill prevents all three.",
    "pack": "blender-kit",
    "category": "blender",
    "path": "plugins/blender/skills/blender-python-scripting",
    "sections": [
      "1. Check the version before writing code",
      "2. Prefer bpy.data over bpy.ops",
      "3. When you must use an operator, give it context",
      "4. Verify every change",
      "5. Running scripts",
      "6. Rules that save time",
      "Files"
    ],
    "files": [
      "references/api-changes.md",
      "references/mcp-setup.md",
      "scripts/scene_report.py"
    ]
  },
  {
    "slug": "accessibility-audit",
    "title": "Accessibility audit (WCAG 2.2 AA)",
    "description": "Run a WCAG 2.2 Level AA accessibility audit on web or mobile UI covering keyboard, focus, semantics, ARIA rules, forms, color and contrast, motion, target size and screen readers, and output an issues table with WCAG success criterion numbers, severity and fixes. Use when the user asks for an accessibility audit, a11y review, WCAG compliance check, screen reader test, VPAT or ACR prep, \"is this accessible\", or shares a URL, component, screenshot or design to check for accessibility.",
    "lead": "Audit against WCAG 2.2 Level A and AA. WCAG 2.2 added nine success criteria (six at A/AA: 2.4.11, 2.5.7, 2.5.8, 3.2.6, 3.3.7, 3.3.8) and removed 4.1.1 Parsing. Automated tools find roughly a third of issues; the rest need the manual passes below.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/accessibility-audit",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs to ask for",
      "Workflow",
      "Checks by area (with WCAG 2.2 criteria)",
      "Severity",
      "Output format",
      "Summary"
    ],
    "files": []
  },
  {
    "slug": "animated-ui-components",
    "title": "Animated UI components",
    "description": "How to choose, install and use modern animated component libraries (Aceternity UI, Magic UI, shadcn/ui, 21st.dev, Motion) for React and Next.js, matched to page sections, with install commands checked against official docs, Tailwind and Motion dependencies, performance budgets, prefers-reduced-motion handling, accessibility and taste rules so a page does not turn into a demo reel. Use when the user asks for animated components, \"make it look like Aceternity / Magic UI\", a shimmer button, marquee, bento grid, spotlight or animated hero, wants to install components with the shadcn CLI, or asks which UI library to use for a landing page.",
    "lead": "Animated component libraries make a page feel premium in an afternoon, and make it feel like a template in the same afternoon if overused. This skill picks the right piece for each section, installs it the current way, and keeps it fast and accessible.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/animated-ui-components",
    "sections": [
      "When to use",
      "When not to use",
      "The libraries (verified December 2026; re-check before installing)",
      "Prerequisites",
      "Workflow",
      "Which kind of component fits which section",
      "Rules",
      "Inspiration sources"
    ],
    "files": []
  },
  {
    "slug": "dashboard-design",
    "title": "Dashboard design",
    "description": "Design data-dense dashboards and admin screens - information hierarchy, layout grids, KPI cards, data tables, filters, chart selection, number and date formatting, and loading, empty and error states. Use when the user asks to design or critique a dashboard, analytics page, admin panel, reporting screen, KPI cards, data table, filter bar, or asks which chart to use or how to format numbers in a UI.",
    "lead": "A dashboard answers a small set of recurring questions at a glance, then lets people drill into the why. Design from the questions, not from the available data.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/dashboard-design",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Layout rules",
      "KPI cards",
      "Chart choice",
      "Tables",
      "Filters"
    ],
    "files": []
  },
  {
    "slug": "design-qa",
    "title": "Design QA",
    "description": "Compare a built UI against its design (Figma, mockup or spec) and report every mismatch in spacing, typography, color, states, responsive behavior, accessibility and copy, with severity levels and a standard bug report format, plus a contrast checker script for WCAG AA/AAA. Use when the user asks for design QA, a pixel-perfect check, \"does the build match Figma\", visual regression review, pre-release UI review, or shares a screenshot next to a design and asks what is different.",
    "lead": "Design QA catches the gap between what was designed and what shipped, before users do. It is a structured diff, not a vibe check: every finding names the element, the expected value, the actual value and a severity.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/design-qa",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs to ask for",
      "Workflow",
      "Checklist",
      "Severity levels",
      "Bug report format",
      "Output format"
    ],
    "files": [
      "scripts/contrast.py"
    ]
  },
  {
    "slug": "design-tokens-theming",
    "title": "Design tokens and theming",
    "description": "Design a token system (primitive, semantic and component tiers) with clear naming, implement it with Tailwind CSS v4 @theme and CSS variables, support light/dark and multi-brand themes, and hand it off through Figma variables and the W3C DTCG token format. Use when the user asks about design tokens, theming, dark mode setup, CSS variables, Tailwind v4 theme config, white-label or multi-brand UI, Figma variables, Style Dictionary, or \"how should I name my colors\".",
    "lead": "Tokens are named design decisions. Primitive tokens say what values exist, semantic tokens say what they are for, component tokens say where they are used. Themes swap the semantic layer; components never change.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/design-tokens-theming",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Tiers",
      "Naming",
      "Tailwind CSS v4 implementation (checked against tailwindcss.com docs, v4.x)",
      "Light and dark",
      "Multi-brand and white-label"
    ],
    "files": []
  },
  {
    "slug": "form-ux",
    "title": "Form UX",
    "description": "Form design rules for web and mobile - layout, labels, input types, required and optional fields, validation timing, error messages, multi-step forms, mobile keyboards, autofill and autocomplete attributes, and accessible markup. Use when the user asks to design, review or fix a form, sign-up or checkout flow, login screen, settings page, onboarding questionnaire, input validation, or says their form has low completion or too many errors.",
    "lead": "Every field is a cost. The best form asks for less, explains what it needs, accepts input in the format people already use, and catches mistakes kindly at the right moment.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/form-ux",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Layout rules",
      "Labels, hints, required fields",
      "Input types and mobile keyboards",
      "Autofill",
      "Validation timing"
    ],
    "files": []
  },
  {
    "slug": "landing-page-design",
    "title": "Landing page design",
    "description": "Section-by-section patterns for modern SaaS and product landing pages (hero, social proof, bento features, how-it-works, pricing, testimonials, FAQ, final CTA, footer), a visual quality bar, and a workflow that benchmarks the design against galleries such as godly.website, awwwards.com, land-book.com and dribbble.com. Use when the user asks to design, plan, wireframe, critique or rebuild a landing page, homepage, marketing site, waitlist page or product launch page, or says their landing page \"looks generic\" or \"doesn't convert\".",
    "lead": "A landing page has one job: move a specific visitor to one action. Every section either builds the case for that action or removes a doubt. Design order is message first, structure second, visuals third.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/landing-page-design",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Section patterns",
      "Quality bar (numeric)",
      "Output format",
      "Anti-patterns",
      "Quality checklist"
    ],
    "files": [
      "assets/wireframe-outline.md"
    ]
  },
  {
    "slug": "motion-design",
    "title": "Motion design",
    "description": "UI motion principles with concrete numbers - durations in ms by interaction type, easing curves and springs, choreography and stagger, micro-interactions, page and route transitions, scroll-linked motion, prefers-reduced-motion handling and performance rules (transform and opacity only). Use when the user asks about animation timing, easing, transitions, micro-interactions, page transitions, motion specs or a motion system, says an animation feels slow, janky or cheap, or asks how to handle reduced motion.",
    "lead": "Motion in UI exists to explain: where something came from, what changed, what to look at, and that the system heard you. If an animation does none of these, cut it. If it does, make it fast.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/motion-design",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Durations",
      "Easing",
      "Choreography",
      "Micro-interactions",
      "Page and route transitions"
    ],
    "files": []
  },
  {
    "slug": "ui-ux-rules",
    "title": "UI/UX rules",
    "description": "The master UI/UX rulebook with numeric, checkable rules for spacing (4/8 pt scale), type scale and line height, visual hierarchy, color and WCAG 2.2 AA contrast, layout grids, component states, dark mode, responsive breakpoints, motion basics and accessibility. Use when the user asks for UI rules, design principles, \"make this look professional\", a design review of a screen, spacing or font-size advice, or shares a mockup, screenshot or component and asks what is wrong with it.",
    "lead": "A senior designer's rulebook. Every rule here is a number or a yes/no check, so a screen either passes or it does not. Use it to design new UI, to critique an existing screen, or to settle arguments about \"feel\".",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/ui-ux-rules",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Rules",
      "Output format",
      "Anti-patterns",
      "Quality checklist",
      "References"
    ],
    "files": [
      "references/color.md",
      "references/layout-spacing.md",
      "references/states.md",
      "references/typography.md"
    ]
  },
  {
    "slug": "ux-writing",
    "title": "UX writing",
    "description": "Write and review product microcopy (buttons, empty states, error messages, confirmations, onboarding, tooltips, toasts, notifications) with clear tone rules, length limits and before/after examples. Use when the user asks for UX copy, microcopy, button labels, error message wording, empty state text, onboarding copy, \"what should this say\", a copy review of a screen, or a voice and tone guide for a product.",
    "lead": "Interface text is part of the interface. Good microcopy is specific, short and tells people what happens next. Write it with the design, not after it.",
    "pack": "design-kit",
    "category": "design",
    "path": "plugins/design/skills/ux-writing",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Tone rules",
      "Length limits",
      "Patterns and examples",
      "Output format",
      "Anti-patterns"
    ],
    "files": []
  },
  {
    "slug": "angular-modern",
    "title": "Modern Angular",
    "description": "Writes, reviews and migrates Angular code in the modern style (baseline Angular 22, notes for 17-21) - standalone components, signals (signal, computed, linkedSignal, effect, input, output, model, signal queries), built-in control flow (@if, @for with track, @switch, @let), deferrable views, inject() and @Service, resource and httpResource, Signal Forms, zoneless and OnPush change detection, SSR with incremental hydration, RxJS interop and migrating from NgModules. Use when the user works in an Angular project, asks to create or refactor a component, service, route, guard or interceptor, mentions NgModule, *ngIf, *ngFor, zone.js, change detection, hydration, @defer, toSignal or takeUntilDestroyed, or asks to upgrade an older Angular app.",
    "lead": "Baseline: Angular 22 (released June 2026; v21 is the LTS line). Check @angular/core in package.json first and adapt. Version gates that matter most:",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/angular-modern",
    "sections": [
      "When to use / not use",
      "Workflow",
      "Components",
      "Change detection: signals, OnPush, zoneless",
      "Dependency injection",
      "Data loading: resource and httpResource",
      "Signal Forms (22)",
      "Deferrable views"
    ],
    "files": []
  },
  {
    "slug": "frontend-testing",
    "title": "Frontend testing",
    "description": "Plans and writes web frontend tests across the pyramid - Vitest with Testing Library for unit and component tests, MSW for API mocks, Playwright for end-to-end flows, visual regression with screenshots, and a CI pipeline - with clear rules on what to test and what to skip. Use when the user asks to add tests to a React, Next.js or other web frontend, set up Vitest, Jest migration, Testing Library, MSW, Playwright or Cypress replacement, fix flaky e2e tests, add screenshot or visual tests, decide test coverage, or wire tests into GitHub Actions.",
    "lead": "Versions checked December 2026: Vitest 5.1 (needs Node 22.12+ and Vite 6.4+), Playwright 1.66, MSW 3.x (needs Node 22+; new import paths), React Testing Library with @testing-library/user-event, Next.js 16.5, React 19.3.",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/frontend-testing",
    "sections": [
      "When to use / when not to",
      "Workflow",
      "The pyramid (target mix by test count)",
      "What to test / what not to test",
      "Vitest + Testing Library setup",
      "Writing component tests",
      "MSW (API mocking)",
      "Playwright e2e"
    ],
    "files": [
      "assets/ci-github-actions.yml"
    ]
  },
  {
    "slug": "nextjs-app-router",
    "title": "Next.js App Router",
    "description": "Builds and reviews Next.js App Router code the way current Next.js (16.x) expects it - file conventions, Server vs Client Component boundaries, data fetching, Cache Components caching (\"use cache\", cacheLife, cacheTag, updateTag), Server Actions, Route Handlers, proxy.ts and environment variables, with notes on what changed from 14 and 15. Use when the user asks to build a page, layout or route in Next.js, mentions app/ directory, page.tsx, layout.tsx, loading.tsx, route groups, parallel or intercepting routes, \"use client\", \"use server\", \"use cache\", revalidateTag, middleware or proxy.ts, or asks why data is stale or a build fails with a blocking-route error.",
    "lead": "Version baseline: Next.js 16.5 (current stable, December 2026), React 19.3. Every rule below names the version it applies to. When the project is older, check next in package.json first and use the matching column in \"Version differences\".",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/nextjs-app-router",
    "sections": [
      "When to use / when not to",
      "Workflow",
      "File conventions (App Router, 13.4+; notes for 16)",
      "Server and Client Components",
      "Data fetching and caching (16.x with Cache Components)",
      "Mutations: Server Actions (14+)",
      "Route Handlers",
      "proxy.ts (16+; middleware.ts in 15 and earlier)"
    ],
    "files": [
      "references/caching.md"
    ]
  },
  {
    "slug": "nextjs-performance",
    "title": "Next.js performance",
    "description": "Diagnoses and fixes Core Web Vitals (LCP, INP, CLS) in Next.js 16 apps with next/image, next/font, next/script strategies, bundle analysis, dynamic imports, Suspense streaming and the Cache Components static shell, then sets numeric budgets and checks them with Lighthouse and real-user monitoring. Use when the user says a Next.js site is slow, asks to improve Lighthouse or PageSpeed scores, mentions LCP, INP, CLS, TTFB, bundle size, hydration cost, render-blocking scripts, image or font optimization, or wants performance budgets in CI.",
    "lead": "Baseline: Next.js 16.5 (Turbopack default), React 19.3. Field thresholds follow web.dev \"good\" values at the 75th percentile of page loads.",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/nextjs-performance",
    "sections": [
      "When to use / when not to",
      "Workflow",
      "Budgets (defaults; adjust per product)",
      "Fix lists by metric",
      "Tool-specific rules",
      "Measuring",
      "Anti-patterns",
      "Quality checklist"
    ],
    "files": [
      "scripts/check_budgets.py"
    ]
  },
  {
    "slug": "react-patterns",
    "title": "React patterns (React 19.x)",
    "description": "Writes and reviews modern React 19 code (current 19.3) - composition, custom hooks, Actions with useActionState, useFormStatus and useOptimistic, use(), ref as a prop, effects discipline (\"you might not need an effect\", useEffectEvent), error boundaries, keys, Activity, ViewTransition and performance with the React Compiler. Use when the user asks to build or refactor a React component or hook, mentions useEffect bugs, stale closures, infinite re-renders, prop drilling, forwardRef, form handling, optimistic UI, Suspense, memo/useMemo/useCallback, React Compiler, or asks for a React code review.",
    "lead": "Baseline: React 19.3 (September 2026) and React Compiler 1.0 (stable since October 2025). Where an API is newer than 19.0, the minor version is given. For older projects, check react in package.json and say which suggestions need an upgrade.",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/react-patterns",
    "sections": [
      "When to use / when not to",
      "Workflow",
      "Rules",
      "Anti-patterns",
      "Quality checklist",
      "Output format"
    ],
    "files": []
  },
  {
    "slug": "react-state-management",
    "title": "React state management",
    "description": "Chooses where each piece of state should live in a React or Next.js app - local component state, URL state, server cache (TanStack Query, framework loaders, Server Components), form state, or global client state (Zustand, Redux Toolkit, React Context) - with a decision table, setup snippets and anti-patterns. Use when the user asks which state management library to use, says \"should I use Redux / Zustand / Context\", has prop drilling, stale or duplicated data, cache invalidation trouble, wants filters or tabs to survive reload or sharing, or is migrating away from a global store.",
    "lead": "Versions checked (December 2026): React 19.3, TanStack Query v5 (@tanstack/react-query 5.x; v6 work is still experimental), Zustand v5, Redux Toolkit v2, Next.js 16.5. Library APIs named here belong to those majors.",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/react-state-management",
    "sections": [
      "When to use / when not to",
      "Workflow",
      "Decision table",
      "URL state",
      "Server cache with TanStack Query (v5)",
      "Global client state with Zustand (v5)",
      "Redux Toolkit (v2)",
      "Anti-patterns"
    ],
    "files": []
  },
  {
    "slug": "tailwind-shadcn-setup",
    "title": "Tailwind CSS v4 + shadcn/ui",
    "description": "Sets up and maintains Tailwind CSS v4 (CSS-first config with @import \"tailwindcss\", @theme, @theme inline, @custom-variant, @utility, @source) and shadcn/ui (CLI init and add, components.json, Base UI or Radix primitives, CSS-variable theming, dark mode, namespaced registries, the cn helper), plus class-ordering conventions and the common pitfalls when migrating from Tailwind v3. Use when the user asks to install or configure Tailwind or shadcn/ui, add a shadcn component, theme or rebrand components, add a custom color or font, set up dark mode, fix classes not applying, migrate tailwind.config.js to v4, or sort Tailwind classes.",
    "lead": "Versions checked December 2026: Tailwind CSS 4.3 (May 2026), shadcn CLI shadcn@latest with Base UI as the default primitive library (July 2026) and the cn package (September 2026), Next.js 16.5, React 19.3.",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/tailwind-shadcn-setup",
    "sections": [
      "When to use / when not to",
      "Workflow",
      "Install Tailwind v4",
      "CSS-first configuration (v4)",
      "shadcn/ui setup",
      "Theming shadcn components",
      "Class conventions",
      "Common pitfalls"
    ],
    "files": [
      "references/v3-to-v4-migration.md"
    ]
  },
  {
    "slug": "web-auth-nextjs",
    "title": "Authentication in Next.js",
    "description": "Designs and reviews authentication and authorization in Next.js App Router apps - choosing a library (Better Auth, Auth.js, Clerk, Supabase Auth or a hand-rolled session) neutrally, session cookies vs JWTs, protecting pages, Server Actions and Route Handlers on the server with a Data Access Layer, optimistic checks in proxy.ts, CSRF, cookie flags, role and ownership checks, and the common security mistakes. Use when the user asks to add login, sign-up, OAuth or SSO to Next.js, protect a route or API, check roles or permissions, store sessions, choose between NextAuth, Better Auth, Clerk or Supabase, fix users seeing other users' data, or review auth code.",
    "lead": "Baseline: Next.js 16.5 (App Router, proxy.ts, async cookies()/headers()), React 19.3. Library facts checked December 2026 against each project's docs; they change often, so re-check install commands before pasting them.",
    "pack": "frontend-kit",
    "category": "frontend",
    "path": "plugins/frontend/skills/web-auth-nextjs",
    "sections": [
      "When to use / when not to",
      "Workflow",
      "Choosing a library (neutral)",
      "Sessions: database vs token",
      "Cookie flags",
      "Data Access Layer (the core pattern)",
      "Where to check",
      "Authorization: roles and ownership"
    ],
    "files": []
  },
  {
    "slug": "cold-email-outreach",
    "title": "Cold email outreach",
    "description": "Plans and writes compliant B2B cold email programmes, covering sending-domain and inbox setup (SPF, DKIM, DMARC, gradual warm-up), safe daily volumes, genuine personalisation, 3-5 step sequence templates, reply handling, unsubscribe and opt-out processing, and benchmark metrics. Use when the user asks to write a cold email or outbound sequence, set up a domain for outreach, fix deliverability or spam-folder problems, improve reply rates, or check whether their cold email is legal under CAN-SPAM, GDPR, PECR, CASL or India's DPDP Act.",
    "lead": "Cold email works when it is relevant, rare and easy to refuse. Treat each message as a one-to-one note to a person whose job you understand, sent from infrastructure that proves you are who you say you are.",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/cold-email-outreach",
    "sections": [
      "When to use",
      "When not to use",
      "Non-negotiables",
      "Workflow",
      "Volume rules",
      "Writing rules",
      "Reply handling playbook",
      "Benchmarks (B2B, practitioner ranges, 2025-2026)"
    ],
    "files": [
      "assets/sequence-templates.md",
      "references/deliverability-setup.md"
    ]
  },
  {
    "slug": "ideal-customer-profile",
    "title": "Ideal customer profile and buyer personas",
    "description": "Builds an ideal customer profile (ICP) and buyer personas from real customer data, covering firmographics or demographics, pains, buying triggers, disqualifiers and a weighted ICP scorecard. Works for B2B accounts and B2C segments. Use when the user asks who to sell to, wants to define or refresh an ICP, write buyer personas, pick a target segment or vertical, says their leads are low quality, or shares a customer list, CRM export or win/loss notes to analyse.",
    "lead": "An ICP describes the account (or, in B2C, the household or user segment) that gets the most value fastest and pays back best. A persona describes the person inside that account who feels the pain, signs, or blocks. Build the ICP from evidence first, then personas, then the scorecard that every other growth skill reuses.",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/ideal-customer-profile",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Rules",
      "Output format",
      "Definition of best customer",
      "Account profile",
      "Top pains (customer words)"
    ],
    "files": [
      "assets/icp-scorecard.md"
    ]
  },
  {
    "slug": "lead-capture-stack",
    "title": "Lead capture stack",
    "description": "Implements lead capture in code across web, mobile and backend, with a shared architecture and data model - forms with validation, honeypot, rate limiting and optional Turnstile or reCAPTCHA, explicit consent capture, UTM and source attribution, an idempotent lead intake API with dedupe by normalised email and phone, consent storage, and reliable webhook delivery to a CRM with retries. Includes stack guides for Next.js (Server Actions and Route Handlers with zod), Flutter, React Native and Node.js. Use when the user asks to build a lead form, contact or demo-request form, newsletter or waitlist sign-up, lead intake endpoint, send form leads to a CRM or webhook, store marketing consent, capture UTM parameters, or stop spam form submissions.",
    "lead": "One intake API, many thin clients. Every form (web, iOS, Android) posts the same payload to the same endpoint, which validates, de-duplicates, records consent and source, and forwards to the CRM through a retrying outbox. Clients stay simple; the rules live in one place.",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/lead-capture-stack",
    "sections": [
      "When to use",
      "When not to use",
      "Architecture",
      "Shared data model",
      "Request contract",
      "Workflow",
      "Rules",
      "Output format"
    ],
    "files": [
      "references/backend.md",
      "references/flutter.md",
      "references/nextjs.md",
      "references/react-native.md"
    ]
  },
  {
    "slug": "lead-list-building",
    "title": "Lead list building",
    "description": "Builds targeted, lawful B2B or B2C prospect lists from legitimate sources (company websites, public directories, job posts, event exhibitor lists, opt-in communities, compliant data vendors), with enrichment fields, dedupe rules, list hygiene and a recorded legal basis under GDPR, UK PECR, CAN-SPAM, CASL and India's DPDP Act 2023. Use when the user asks to build a lead list, prospect list or target account list, find contacts or emails for outreach, enrich or clean a CRM list, evaluate a data vendor, or asks whether a list is legal to email.",
    "lead": "A good list is small, accurate and defensible. 300 verified Tier 1 contacts with a reason to talk beat 30,000 scraped rows that burn your domain and break the law.",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/lead-list-building",
    "sections": [
      "When to use",
      "When not to use",
      "Hard limits (refuse and explain)",
      "Legitimate sources",
      "Workflow",
      "Dedupe rules",
      "List hygiene",
      "Output format"
    ],
    "files": [
      "assets/list-template.csv",
      "references/legal-basis.md"
    ]
  },
  {
    "slug": "lead-magnet-funnel",
    "title": "Lead magnet funnel",
    "description": "Designs lead magnets that convert (calculators, templates, audits, checklists, benchmark reports, webinars, free tools) and the full landing page, thank-you page and nurture email flow around them, with consent capture, double opt-in, conversion benchmarks and a test plan. Use when the user asks for a lead magnet idea, gated content, an opt-in or squeeze page, a webinar funnel, a welcome or nurture sequence for new subscribers, wants more email sign-ups or leads from content, or asks about double opt-in.",
    "lead": "A lead magnet is a fair trade: something specific and useful now, in exchange for an email and permission to follow up. The funnel is landing page, then thank-you page, then nurture, each with one job.",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/lead-magnet-funnel",
    "sections": [
      "When to use",
      "When not to use",
      "Choosing the magnet",
      "Workflow",
      "Funnel metrics",
      "Rules",
      "Output format",
      "Anti-patterns"
    ],
    "files": [
      "assets/funnel-brief.md"
    ]
  },
  {
    "slug": "lead-scoring",
    "title": "Lead scoring (fit + intent, with decay)",
    "description": "Designs and runs a lead scoring model that combines fit (ICP match) and intent (behaviour) with time decay, defines MQL and SQL handoff rules, and scores a CSV of leads with a bundled Python script that outputs fit, intent, total, grade A-D, MQL flag and reasons. Use when the user asks to score or prioritise leads, define MQL or SQL, build a lead grading model, decide which leads sales should call first, tune scoring weights, or shares a leads CSV or CRM export to rank.",
    "lead": "Score two different questions separately, then combine: - Fit: should we want this account and person? (ICP match; changes slowly) - Intent: are they leaning in right now? (behaviour; must decay)",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/lead-scoring",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "MQL, SAL and SQL definitions (default; adapt)",
      "Running the script",
      "Rules",
      "Output format",
      "Anti-patterns"
    ],
    "files": [
      "assets/leads-sample.csv",
      "assets/weights-sample.json",
      "scripts/score_leads.py"
    ]
  },
  {
    "slug": "linkedin-prospecting",
    "title": "LinkedIn prospecting (manual and compliant)",
    "description": "Runs manual, terms-compliant LinkedIn prospecting and social selling, covering profile optimisation for buyers, account research, personalised connection notes, conversation-first messaging, content-led inbound and a daily and weekly routine with metrics. Warns that automation tools, bots and scraping extensions may breach LinkedIn's User Agreement. Use when the user asks how to prospect, find clients or generate leads on LinkedIn, write connection requests or LinkedIn DMs, optimise a LinkedIn profile for sales, plan LinkedIn content for inbound, or asks about LinkedIn automation tools.",
    "lead": "LinkedIn rewards people who show up as themselves, help in public and message like a human. Everything here is done by a person at a keyboard, at human pace.",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/linkedin-prospecting",
    "sections": [
      "When to use",
      "When not to use",
      "Platform rules (check the current text)",
      "Workflow",
      "Daily routine (30-45 minutes, done by a person)",
      "Content plan (inbound)",
      "Messaging rules",
      "Benchmarks (practitioner ranges, manual outreach)"
    ],
    "files": [
      "assets/linkedin-playbook.md"
    ]
  },
  {
    "slug": "sales-call-prep",
    "title": "Sales call prep (discovery)",
    "description": "Prepares discovery and first sales calls end to end - a 15-minute research checklist, call plan and agenda, a question bank built on SPIN and a lightweight MEDDICC qualification, a structured call notes template, and a same-day follow-up email. Use when the user has a discovery call, demo, intro or sales meeting coming up, asks what to ask a prospect, wants to qualify a deal, needs call notes structured, or wants a follow-up or recap email after a call.",
    "lead": "Discovery is for learning whether there is a real problem worth solving now, who decides, and what happens next. Talk 30-40% of the time at most. Leave every call with a dated next step or a clear \"no\".",
    "pack": "growth-kit",
    "category": "growth",
    "path": "plugins/growth/skills/sales-call-prep",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Research checklist (15 minutes)",
      "Agenda template (30 minutes)",
      "Question bank",
      "Rules",
      "Output format"
    ],
    "files": [
      "assets/call-notes-template.md",
      "assets/follow-up-email.md"
    ]
  },
  {
    "slug": "analytics-tracking-plan",
    "title": "Analytics tracking plan",
    "description": "Designs a product and marketing analytics tracking plan: object-action event taxonomy, naming conventions, event and user properties, a tracking plan spreadsheet, UTM conventions with a URL builder script, funnel definitions, attribution basics and QA, tool-neutral across GA4, PostHog, Mixpanel, Amplitude and Segment. Use when the user asks for a tracking plan, event taxonomy or naming, what events to track, analytics setup or audit, UTM parameters or campaign links, funnel or conversion tracking, attribution models, or says their analytics data is messy, duplicated or untrustworthy.",
    "lead": "Track decisions, not clicks. A good plan starts from the questions the business needs answered, names every event the same way, documents it in one spreadsheet, and is tested before launch. Fewer, well-defined events beat hundreds of auto-captured ones nobody trusts.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/analytics-tracking-plan",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Event naming rules (object-action)",
      "Good vs bad taxonomy",
      "Core event set (starting point, adapt)",
      "Properties",
      "UTM conventions"
    ],
    "files": [
      "assets/tracking-plan.csv",
      "scripts/utm_builder.py"
    ]
  },
  {
    "slug": "conversion-copywriting",
    "title": "Conversion copywriting",
    "description": "Writes and rewrites landing page, homepage, ad and CTA copy that converts: voice-of-customer research, headline formulas, PAS/AIDA/BAB structures, specificity, proof, objection handling and CTA rules, with before/after rewrites. Use when the user asks to write or improve copy, a headline, hero section, landing page, sales page, ad copy, Google or Meta ads, CTA button text, product descriptions, or says the copy feels generic, salesy, vague or isn't converting.",
    "lead": "Conversion copy is not clever writing. It is the buyer's own words, in the order their questions come up, with proof at each step and one clear next action. Research beats wordsmithing: most of the work happens before the first headline.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/conversion-copywriting",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Headline rules and formulas",
      "Body copy rules",
      "CTA rules",
      "Ethics (non-negotiable)",
      "Before/after rewrites"
    ],
    "files": [
      "references/swipe-structures.md"
    ]
  },
  {
    "slug": "email-marketing",
    "title": "Email marketing",
    "description": "Plans and writes lifecycle and newsletter email: welcome, onboarding, nurture, trial conversion and re-engagement sequences, subject lines and preheaders, segmentation, metrics, deliverability (SPF, DKIM, DMARC, Gmail/Yahoo/Outlook bulk sender rules, one-click unsubscribe, spam rate under 0.3%), list hygiene and compliance (CAN-SPAM, GDPR, CASL, India DPDP). Use when the user asks for an email sequence, drip or nurture campaign, welcome or onboarding emails, newsletter strategy, subject lines, win-back or re-engagement emails, open or click rates, emails going to spam, DMARC setup, or email compliance.",
    "lead": "Email is the channel you own. It works when every message is expected, relevant and easy to leave. Deliverability is earned by sending wanted mail; no subject line trick beats a clean, engaged list.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/email-marketing",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Sequence rules",
      "Subject line and preheader rules",
      "Body rules",
      "Deliverability requirements (verify current rules before quoting)",
      "Compliance essentials (not legal advice)"
    ],
    "files": [
      "references/sequence-blueprints.md"
    ]
  },
  {
    "slug": "landing-page-cro",
    "title": "Landing page CRO",
    "description": "Runs a conversion rate optimisation (CRO) audit of a landing page, homepage, pricing page, signup or checkout flow: above-the-fold clarity test, message match, friction, trust, page speed, form friction, mobile, accessibility basics, then prioritises fixes with ICE scoring and writes A/B test hypotheses with sample-size sanity checks. Use when the user asks why a page isn't converting, for a CRO audit, landing page review or teardown, conversion rate ideas, A/B test ideas or hypotheses, signup or form optimisation, or shares a page URL or screenshot asking how to improve conversions.",
    "lead": "A page converts when the right visitor understands the offer in seconds, believes it, and can act without friction. Audit in that order: relevance, clarity, trust, friction, then polish. Diagnose with data before redesigning.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/landing-page-cro",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Audit checklist",
      "Prioritising with ICE",
      "A/B test hypothesis format",
      "Ethics",
      "Output format"
    ],
    "files": [
      "assets/cro-audit-template.md"
    ]
  },
  {
    "slug": "positioning-messaging",
    "title": "Positioning and messaging",
    "description": "Defines product positioning (market category, competitive alternatives, unique attributes, value, best-fit customers) and turns it into a messaging hierarchy, value propositions and proof points the whole team can reuse. Use when the user asks for positioning, a positioning statement, messaging, a messaging framework or house, value props, a one-liner or tagline, differentiation, ICP or best-fit customer, 'how do we describe our product', or says the homepage, deck and sales pitch all say different things.",
    "lead": "Positioning is the context you set so the right buyer instantly understands what the product is, why it beats what they do today, and whether it is for them. Messaging is how that context is said, in order, across every surface. Positioning comes first; never write messaging on top of fuzzy positioning.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/positioning-messaging",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Rules",
      "Messaging hierarchy",
      "Value proposition formulas (pick one, then rewrite in plain words)",
      "Good vs bad",
      "Output format"
    ],
    "files": [
      "assets/positioning-canvas.md"
    ]
  },
  {
    "slug": "product-launch",
    "title": "Product launch",
    "description": "Plans and runs a product or feature launch end to end: launch tiering, goals, pre-launch audience building, asset list, launch-day checklist including Product Hunt and Hacker News Show HN rules and etiquette, press and community outreach, post-launch follow-up and a retrospective, with a week-by-week timeline template. Use when the user is launching a product, feature, app or major update, asks for a launch plan, go-to-market checklist, launch timeline, Product Hunt or Show HN launch, launch announcement, waitlist strategy, or wants a post-launch review.",
    "lead": "A launch is a coordinated spike of attention you convert into lasting users, not a single day. Most of the result is decided before launch day (audience, positioning, assets, product readiness) and after it (follow-up, iteration, reuse of the momentum).",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/product-launch",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Pre-launch (T-8 to T-1 weeks)",
      "Asset list",
      "Product Hunt rules and practice (verify in the Launch Guide before launch)",
      "Hacker News Show HN rules and etiquette (verify at news.ycombinator.com/showhn.html)",
      "Launch-day checklist"
    ],
    "files": [
      "assets/launch-timeline.csv"
    ]
  },
  {
    "slug": "seo-content-strategy",
    "title": "SEO content strategy",
    "description": "Plans and writes search content that ranks and gets cited: keyword research by search intent, topic clusters and pillar pages, prioritisation, content briefs, on-page SEO rules, E-E-A-T signals, internal linking, refreshing or pruning decaying pages, and writing for AI search answers (AI Overviews and chat assistants). Use when the user asks for keyword research, a content plan or calendar for SEO, topic clusters, a content brief, blog strategy, on-page optimisation, 'why isn't my article ranking', content refresh or pruning, E-E-A-T, or how to show up in AI answers.",
    "lead": "Rank by being the most useful answer for a specific intent, from someone with real experience, on a site that covers the topic thoroughly. Volume is a vanity metric; intent fit and business value decide what gets written.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/seo-content-strategy",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "On-page rules",
      "E-E-A-T (Experience, Expertise, Authoritativeness, Trust)",
      "Writing for AI search answers",
      "Refresh, merge, prune",
      "Metrics"
    ],
    "files": [
      "assets/content-brief-template.md"
    ]
  },
  {
    "slug": "seo-technical",
    "title": "Technical SEO",
    "description": "Audits and fixes technical SEO: crawlability, robots.txt, indexation, canonical tags, redirects, hreflang, XML sitemaps, schema.org JSON-LD structured data, Core Web Vitals (LCP, INP, CLS), JavaScript rendering, and implementing metadata, sitemap.ts and robots.ts in the Next.js App Router. Use when the user asks for a technical SEO audit, says pages are not indexed or not ranking, mentions Search Console errors, canonical or duplicate content issues, hreflang, sitemaps, robots.txt, structured data, rich results, Core Web Vitals, page speed for SEO, or Next.js SEO and metadata.",
    "lead": "Technical SEO makes sure search engines can crawl, render, understand and index the right URLs, once each, fast. Fix in this order: crawl, index, canonicalise, render, speed, enhance. Structured data and speed tweaks are worthless on pages that are not indexed.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/seo-technical",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "1. Crawlability",
      "2. Indexation",
      "3. Canonicalisation",
      "4. JavaScript rendering",
      "5. International (hreflang)"
    ],
    "files": [
      "references/nextjs-app-router-seo.md"
    ]
  },
  {
    "slug": "social-media-content",
    "title": "Social media content",
    "description": "Plans and writes organic social content for LinkedIn, X, Instagram and YouTube Shorts: hooks, platform-native formats, post anatomy, posting cadence, content pillars, repurposing one idea into many posts, engagement routine, metrics, and a fill-in content calendar. Use when the user asks for social media posts, a LinkedIn post, an X thread, Instagram carousel or Reels script, YouTube Shorts script, hooks, a content calendar or social strategy, posting frequency, repurposing a blog or video into posts, or how to grow followers or engagement.",
    "lead": "Organic social rewards posts that stop the scroll in the first line or first second, deliver one useful idea, and earn saves, shares and replies. Build a small set of content pillars, post consistently, and repurpose every good idea across platforms in each platform's native format.",
    "pack": "marketing-kit",
    "category": "marketing",
    "path": "plugins/marketing/skills/social-media-content",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Hook rules",
      "Post anatomy (text)",
      "Platform playbook",
      "Repurposing: one idea, 10+ posts",
      "Content mix"
    ],
    "files": [
      "assets/content-calendar.csv"
    ]
  },
  {
    "slug": "flutter-architecture",
    "title": "Flutter architecture",
    "description": "Structures production Flutter apps - feature-first folders, presentation/domain/data layers, Riverpod vs Bloc choice, go_router navigation, dependency injection, repositories, sealed-class error handling, and flavors/env config. Use when the user asks how to structure or scale a Flutter app, pick a state management library, set up go_router, add flavors (dev/staging/prod), organise repositories, or review a messy Flutter codebase.",
    "lead": "A senior-engineer default for Flutter apps that must survive a team of 3-15 people and two years of features. Versions checked December 2026: Flutter 3.50 / Dart 3.14, flutter_riverpod 3.5, riverpod_annotation 4.0 / riverpod_generator 4.0, flutter_bloc 9.1, go_router 18.2, freezed 4.0, material_ui 1.14.",
    "pack": "mobile-kit",
    "category": "mobile",
    "path": "plugins/mobile/skills/flutter-architecture",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Folder layout (feature-first)",
      "Layers",
      "Choosing state management",
      "Error handling with sealed classes",
      "Repositories"
    ],
    "files": [
      "references/bloc.md",
      "references/riverpod.md"
    ]
  },
  {
    "slug": "flutter-testing",
    "title": "Flutter testing",
    "description": "Writes and organises Flutter tests - unit, widget, golden and integration tests, mocking with mocktail, testing Riverpod providers and Blocs, coverage targets, and a GitHub Actions CI workflow. Use when the user asks to add tests to a Flutter app, mock a repository, test a Notifier or Bloc, set up golden/screenshot tests, run integration tests on a device or emulator, raise coverage, or configure Flutter CI.",
    "lead": "A pragmatic test strategy for production Flutter apps. Checked December 2026: Flutter 3.50 / Dart 3.14, mocktail 1.0.5, bloc_test 10.0.2 (bloc 9), flutter_riverpod 3.5, integration_test (ships with the SDK).",
    "pack": "mobile-kit",
    "category": "mobile",
    "path": "plugins/mobile/skills/flutter-testing",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Test layout",
      "Target mix and coverage",
      "Mocking with mocktail",
      "Testing Riverpod (3.x)",
      "Testing Bloc (9.x)"
    ],
    "files": [
      "assets/flutter-ci.yml"
    ]
  },
  {
    "slug": "flutter-ui-polish",
    "title": "Flutter UI polish",
    "description": "Makes Flutter UIs feel premium - Material 3 theming with ColorScheme.fromSeed and TextTheme, adaptive and responsive layouts, Cupertino touches on iOS, implicit/explicit/Hero animations, haptics, skeleton loaders, accessibility (Semantics, text scaling) and rendering performance. Use when the user says a Flutter app looks cheap, flat or janky, asks for theming, dark mode, tablet layouts, animations, loading skeletons, accessibility fixes, or wants to profile slow frames.",
    "lead": "Turns \"it works\" Flutter screens into ones that feel considered. Checked December 2026 against Flutter 3.50 / Dart 3.14 and material_ui 1.14 / cupertino_ui 1.1. As of 3.50 the in-framework package:flutter/material.dart and cupertino.dart are deprecated; widget and theme APIs are the same in the standalone packages.",
    "pack": "mobile-kit",
    "category": "mobile",
    "path": "plugins/mobile/skills/flutter-ui-polish",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Theming (Material 3)",
      "Adaptive and responsive layout",
      "Cupertino where it matters",
      "Motion",
      "Haptics"
    ],
    "files": [
      "references/theme-recipes.md"
    ]
  },
  {
    "slug": "ionic-capacitor",
    "title": "Ionic + Capacitor",
    "description": "Builds Ionic + Capacitor apps with Angular (or React) - project setup, Ionic 9 standalone imports, native Capacitor plugins, platform styling (ios/md modes, theming, safe areas), performance (lazy routes, virtual scroll, change detection), live reload on devices, Android/iOS builds, and migrating from Cordova. Use when the user starts or upgrades an Ionic app, adds a Capacitor plugin, asks why the app feels slow or non-native, needs live reload on a phone, builds an AAB or IPA from an Ionic project, or moves off Cordova.",
    "lead": "Web-stack mobile apps that still feel native. Checked December 2026 on npm and the official docs:",
    "pack": "mobile-kit",
    "category": "mobile",
    "path": "plugins/mobile/skills/ionic-capacitor",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Project setup (Angular, standalone)",
      "React variant (brief)",
      "Native plugins",
      "Platform styling",
      "Performance"
    ],
    "files": [
      "references/cordova-migration.md"
    ]
  },
  {
    "slug": "mobile-app-release",
    "title": "Mobile app release",
    "description": "Ships Flutter and React Native apps to Google Play and the App Store - signing, flavors and schemes, versioning, release build commands, store listing, App Privacy labels and Play Data safety form, staged rollouts, crash reporting and a release checklist. Use when the user asks how to publish, sign, build an AAB or IPA, bump versions, fill in privacy forms, prepare store screenshots, roll out gradually, set up Crashlytics or Sentry, or fix a rejected submission.",
    "lead": "A repeatable path from \"main is green\" to \"100% rollout\" for Flutter and React Native apps. Store rules checked December 2026; re-check the dated facts below before each major release because both stores change them yearly.",
    "pack": "mobile-kit",
    "category": "mobile",
    "path": "plugins/mobile/skills/mobile-app-release",
    "sections": [
      "Current store requirements (December 2026)",
      "When to use",
      "When not to use",
      "Workflow",
      "Signing",
      "Versioning",
      "Build commands",
      "Store listing checklist (short form)"
    ],
    "files": [
      "assets/release-checklist.md",
      "references/privacy-forms.md"
    ]
  },
  {
    "slug": "mobile-ux-rules",
    "title": "Mobile UX rules",
    "description": "Applies hard mobile UX rules to app designs and code - touch target sizes, thumb zones, tab vs drawer navigation, gestures, iOS HIG vs Material conventions, forms and keyboards, offline and loading states, permission prompt timing, push notification etiquette and onboarding. Use when the user asks for a mobile UX review, shares app screens or a Figma flow, designs navigation, onboarding or sign-up, decides when to ask for permissions or send push notifications, or asks why an app feels hard to use on a phone.",
    "lead": "Checkable rules for phone and tablet apps, framework-agnostic (Flutter, React Native, Ionic, native). Based on Apple's Human Interface Guidelines and Material Design 3 as published in late 2026.",
    "pack": "mobile-kit",
    "category": "mobile",
    "path": "plugins/mobile/skills/mobile-ux-rules",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "1. Touch targets",
      "2. Thumb zones and reach",
      "3. Navigation patterns",
      "4. Gestures",
      "5. Platform conventions"
    ],
    "files": [
      "references/platform-conventions.md"
    ]
  },
  {
    "slug": "react-native-expo",
    "title": "React Native with Expo",
    "description": "Builds React Native apps with Expo - expo-router file-based navigation, EAS Build, Submit and Update, development builds, config plugins, custom native modules, list and animation performance (FlashList, Reanimated), and when to prebuild or leave the managed workflow. Use when the user starts or upgrades an Expo app, asks about expo-router layouts, tabs or auth guards, EAS profiles or OTA updates, adding native code or a config plugin, slow lists or janky animations, or whether to eject.",
    "lead": "Opinionated defaults for shipping React Native apps on Expo. Checked December 2026: Expo SDK 58 (released Oct 15, 2026; expo 58.1, expo-router 58.1) on React Native 0.88; Node 22.13+, 24.3+ or 26+ (odd Node majors unsupported). The New Architecture is the only architecture since SDK 55; the newArchEnabled flag is gone. EAS CLI 28.x, @shopify/flash-list 2.3, react-native-reanimated 4.x with react-native-worklets.",
    "pack": "mobile-kit",
    "category": "mobile",
    "path": "plugins/mobile/skills/react-native-expo",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Project setup",
      "expo-router structure",
      "EAS in one table",
      "Native code: decision ladder",
      "Performance"
    ],
    "files": [
      "references/eas-and-native.md"
    ]
  },
  {
    "slug": "ab-test-readout",
    "title": "A/B test design and readout",
    "description": "Designs and reads out A/B tests and product experiments: hypothesis, primary and guardrail metrics, sample size and duration, peeking rules, sample ratio mismatch (SRM) check, decision rules and a one-page readout, with a stdlib Python script for two-proportion z-tests, confidence intervals, relative lift, p-values, SRM chi-square and sample-size calculation. Use when the user asks to plan, size or analyse an A/B test, split test or experiment, asks 'is this result significant', 'how long should the test run', mentions conversion lift, p-value, statistical power or SRM, or shares experiment numbers.",
    "lead": "Decide what result would change your mind *before* you see the data. Most bad experiment decisions come from changing the rules after peeking, not from wrong maths.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/ab-test-readout",
    "sections": [
      "When to use",
      "When not to use",
      "Design workflow (before launch)",
      "Readout workflow (after the planned end date)",
      "The maths (what the script does)",
      "Rules",
      "Worked example",
      "Anti-patterns"
    ],
    "files": [
      "assets/readout-template.md",
      "scripts/ab_test.py"
    ]
  },
  {
    "slug": "incident-postmortem",
    "title": "Blameless incident postmortem",
    "description": "Writes blameless incident postmortems (post-incident reviews): severity classification, minute-by-minute timeline, customer and business impact, root cause via 5 whys plus contributing factors, detection and response analysis, what went well and badly, and action items with owners, due dates and priority, using a bundled template. Use when the user asks for a postmortem, post-incident review, RCA or root cause analysis, incident report, retro on an outage, or shares incident notes, alerts, chat logs or a timeline to write up.",
    "lead": "The goal is to make the system safer, not to find who to blame. Assume everyone acted reasonably with the information and tools they had; then ask why the system let a reasonable action cause harm.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/incident-postmortem",
    "sections": [
      "When to use",
      "When not to use",
      "Severity levels (adapt thresholds to your product, write them down)",
      "Inputs (ask for what is missing)",
      "Workflow",
      "Blameless language rules",
      "5 whys rules",
      "Action item rules"
    ],
    "files": [
      "assets/postmortem-template.md"
    ]
  },
  {
    "slug": "meeting-to-actions",
    "title": "Meeting to actions",
    "description": "Turns meeting notes, recordings' transcripts or chat threads into a clean record: decisions (with who decided), action items with owner and due date, open questions, parked topics and a ready-to-send follow-up message, with strict rules never to invent owners or dates (marked TBD instead). Use when the user asks to summarise a meeting, extract action items or next steps, write meeting minutes or a recap, draft a follow-up email or Slack message after a call, or pastes a transcript or rough notes.",
    "lead": "A meeting without a written record of decisions and owners tends to be repeated. The output must be accurate first, short second. Accuracy means: only what was actually said, clearly separated from inference.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/meeting-to-actions",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs",
      "Workflow",
      "Ambiguity rules (hard)",
      "Action item quality",
      "Output format",
      "TL;DR"
    ],
    "files": [
      "assets/follow-up-templates.md"
    ]
  },
  {
    "slug": "prd-writer",
    "title": "PRD writer",
    "description": "Writes a product requirements document (PRD) that engineering, design and QA can build and test from: problem, evidence, goals and non-goals, users, user stories, prioritised functional requirements, acceptance criteria, success metrics with targets, edge cases, rollout, risks and open questions. Use when the user asks for a PRD, product spec, feature spec, requirements doc or one-pager, says 'write up this feature', or shares rough notes, a ticket or a brief that needs turning into buildable requirements.",
    "lead": "A PRD is a contract about *what* and *why*, not *how*. Engineering should be able to estimate it, design should be able to explore it, and QA should be able to write tests from it without a meeting.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/prd-writer",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Rules",
      "Output format",
      "Worked example (abbreviated)",
      "Anti-patterns",
      "Quality checklist"
    ],
    "files": [
      "assets/prd-template.md"
    ]
  },
  {
    "slug": "release-notes",
    "title": "Release notes and changelogs",
    "description": "Turns commits, pull requests and tickets into user-facing release notes and an internal changelog: Keep a Changelog sections, Conventional Commits mapping, semantic version bump rules, audience-specific tone (customers, admins, developers, internal teams), plus a script that groups git log output into Markdown. Use when the user asks for release notes, a changelog, 'what's new', a version bump, a summary of what shipped, or shares a commit log, PR list or ticket export to turn into notes.",
    "lead": "Commits are written for reviewers. Release notes are written for the people whose day changes. The same change usually needs two or three versions of the same sentence.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/release-notes",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs (ask if missing)",
      "Workflow",
      "Conventional Commits to Keep a Changelog",
      "Semver bump rules (Semantic Versioning 2.0.0)",
      "Tone by audience",
      "Rules"
    ],
    "files": [
      "assets/release-notes-template.md",
      "scripts/collect_changes.py"
    ]
  },
  {
    "slug": "rice-prioritization",
    "title": "RICE and friends: backlog prioritisation",
    "description": "Prioritises a backlog or roadmap with RICE, ICE, MoSCoW or Kano, picks the right framework for the decision, scores items with a bundled script that ranks a CSV and outputs a table, CSV or Markdown, and explains the ranking with its caveats. Use when the user asks to prioritise, rank or score a backlog, features or roadmap items, mentions RICE, ICE, MoSCoW, Kano, 'what should we build next', or shares a list of ideas with reach, impact or effort estimates.",
    "lead": "A scoring framework does not make the decision. It makes the assumptions behind a decision visible so people can argue about inputs instead of opinions. Always show the inputs next to the score.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/rice-prioritization",
    "sections": [
      "When to use",
      "When not to use",
      "Pick the framework",
      "RICE definitions (be strict)",
      "Workflow",
      "Rules",
      "Worked example",
      "Output format"
    ],
    "files": [
      "assets/backlog-sample.csv",
      "scripts/rice.py"
    ]
  },
  {
    "slug": "sprint-planning",
    "title": "Sprint planning",
    "description": "Plans a Scrum or Kanban-style sprint: one outcome-based sprint goal, capacity math (people x days x focus factor minus leave and ceremonies), a velocity-based commitment range from a bundled script, commitment and carry-over rules, risks and a plan the team signs up to. Use when the user asks to plan a sprint, work out team capacity or velocity, decide how many story points to commit, write a sprint goal, handle carry-over, or prepare a sprint planning meeting.",
    "lead": "The output of planning is a goal the team believes in and a forecast it can hit about 80% of the time. Not a wish list.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/sprint-planning",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs to collect (ask for what is missing)",
      "Workflow",
      "Capacity math",
      "Rules",
      "Worked example",
      "Output format"
    ],
    "files": [
      "assets/sprint-plan-template.md",
      "assets/team-sample.csv",
      "scripts/capacity.py"
    ]
  },
  {
    "slug": "stakeholder-update",
    "title": "Stakeholder updates",
    "description": "Writes weekly and monthly status updates tailored to the audience (executives, the delivery team, clients): TL;DR first, objective RAG status rules, progress against milestones, decisions needed with deadlines, risks and asks, using bundled templates. Use when the user asks for a status update, weekly or monthly report, progress report, exec summary, client update, project health or RAG status, or shares notes, tickets or metrics to summarise for leadership or a client.",
    "lead": "An update exists to get a decision, prevent a surprise, or confirm that nothing needs attention. If a reader finishes it and does not know which of those three it was, rewrite it.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/stakeholder-update",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs (ask for what is missing)",
      "Workflow",
      "RAG rules (objective)",
      "Tailor by audience",
      "Writing rules",
      "Worked example (exec, weekly)"
    ],
    "files": [
      "assets/client-update.md",
      "assets/exec-update.md",
      "assets/monthly-update.md",
      "assets/team-update.md"
    ]
  },
  {
    "slug": "user-stories",
    "title": "User stories",
    "description": "Splits epics and features into small INVEST user stories with Gherkin (Given/When/Then) acceptance criteria, a definition of ready and done, story-point guidance, and a Jira-importable CSV. Use when the user asks to write user stories, break down or split an epic, create tickets or a backlog, write acceptance criteria, make stories 'sprint-ready', or import stories into Jira from a spreadsheet.",
    "lead": "Good stories are thin vertical slices: each one delivers something a user (or operator) can observe, can be built and tested inside one sprint, and can ship on its own.",
    "pack": "product-kit",
    "category": "product",
    "path": "plugins/product/skills/user-stories",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "INVEST, made checkable",
      "Splitting patterns (try in this order)",
      "Story format",
      "Gherkin rules",
      "Definition of Ready (story may enter a sprint)"
    ],
    "files": [
      "assets/jira-import-sample.csv",
      "references/jira-csv.md"
    ]
  },
  {
    "slug": "ai-search-visibility",
    "title": "AI search visibility",
    "description": "Improves how often a brand or site is cited in AI-generated answers (Google AI Overviews and AI Mode, ChatGPT search, Perplexity, Claude): separating what vendors document from industry speculation, entity clarity, structured and quotable facts, original data, AI crawler access by user agent (OAI-SearchBot, GPTBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, Claude-User, PerplexityBot, Perplexity-User, Google-Extended), robots.txt policy choices, the Search Console generative AI control and snippet directives, the real status of llms.txt, and measuring AI referrals and citations. Use when the user asks about GEO, AEO, LLM SEO, AI search optimisation, getting cited by ChatGPT, Perplexity, Claude or AI Overviews, blocking or allowing AI crawlers, robots.txt for AI bots, llms.txt, or tracking traffic from AI assistants.",
    "lead": "AI answer engines retrieve pages, then quote or summarise the ones that are reachable, clear and trustworthy. Most of what moves citations is ordinary SEO done well plus three extras: let the right retrieval bots in, make the facts about you unambiguous and quotable, and publish information that exists nowhere else. Anyone selling a secret ranking trick for AI answers is selling speculation.",
    "pack": "seo-kit",
    "category": "seo",
    "path": "plugins/seo/skills/ai-search-visibility",
    "sections": [
      "When to use",
      "When not to use",
      "Known vs speculation",
      "Workflow",
      "Crawler access: who does what",
      "robots.txt policy choices",
      "Entity clarity",
      "Quotable facts"
    ],
    "files": [
      "assets/ai-visibility-tracker.md",
      "references/crawler-access.md"
    ]
  },
  {
    "slug": "github-repo-seo",
    "title": "GitHub repo SEO",
    "description": "Makes an open-source GitHub repository easy to find, understand and star, honestly: keyword-led repo name and description, topics (up to 20), a README that converts (hero line, badges, demo GIF, 30-second quick start, table of contents), the 1280x640 social preview image, releases and changelog, awesome-list submissions, launch posts on Show HN, Reddit, X, LinkedIn and Product Hunt with each community's etiquette, how GitHub trending and star velocity behave, a contributor funnel (good first issues, CONTRIBUTING), and the ethics line on fake stars under GitHub's Acceptable Use Policies. Use when the user asks how to get more GitHub stars, make a repo discoverable, write or improve a README for an open-source project, pick repo topics, launch an open-source project, get on GitHub trending, submit to awesome lists, or grow contributors.",
    "lead": "A repo gets stars when the right people find it and understand in 10 seconds why it is useful. Discovery comes from three places: GitHub search and topics, Google (repo pages rank well for \"{thing} github\" and \"open source {category}\" queries), and people sharing it. Optimise all three, then launch once, properly. Stars are a side effect of usefulness; never manufacture them.",
    "pack": "seo-kit",
    "category": "seo",
    "path": "plugins/seo/skills/github-repo-seo",
    "sections": [
      "When to use",
      "When not to use",
      "Workflow",
      "Name, description, topics",
      "README that converts",
      "Social preview, releases, community files",
      "Launch (repo-specific notes)",
      "GitHub trending and star velocity (observed, not documented)"
    ],
    "files": [
      "assets/launch-checklist.md",
      "references/readme-blueprint.md"
    ]
  },
  {
    "slug": "local-seo",
    "title": "Local SEO",
    "description": "Improves visibility in local search and local pack results for businesses that serve customers in person or in a service area: Google Business Profile setup and optimisation within Google's guidelines, NAP (name, address, phone) consistency, ethical review generation and responses under Google's fake engagement policy, location and service-area landing pages that avoid doorway pages, LocalBusiness JSON-LD, citations and local links, and local tracking. Use when the user mentions local SEO, Google Business Profile, GBP, local pack, 'near me' searches, multi-location or franchise SEO, NAP consistency, citations, getting more Google reviews, responding to reviews, location pages, or service-area businesses.",
    "lead": "Local rankings reward real businesses that are accurately described, well reviewed and talked about locally. Google says local results depend mainly on relevance, distance and prominence, and that there is no way to request or pay for a better local ranking. You cannot change distance, so win on relevance (complete, accurate profile and pages) and prominence (reviews, links, mentions), all inside the rules.",
    "pack": "seo-kit",
    "category": "seo",
    "path": "plugins/seo/skills/local-seo",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs to ask for",
      "Workflow",
      "Google Business Profile rules (from Google's guidelines)",
      "Profile optimisation beyond the rules",
      "Reviews: ethical rules (non-negotiable)",
      "Location and service-area pages"
    ],
    "files": [
      "assets/nap-citation-audit.md",
      "assets/review-request-templates.md",
      "references/gbp-optimisation.md"
    ]
  },
  {
    "slug": "programmatic-seo",
    "title": "Programmatic SEO",
    "description": "Plans and builds search pages at scale from structured data (page template x dataset): deciding whether a query pattern deserves programmatic pages, designing unique value per page, staying clear of thin, duplicate and scaled-content-abuse problems under Google's spam policies, internal linking between generated pages, indexation control and staged rollout, Next.js App Router implementation (generateStaticParams, dynamicParams, generateMetadata, split sitemaps with generateSitemaps) and statistical QA sampling before and after launch. Use when the user mentions programmatic SEO, pSEO, generating thousands of pages, landing pages from a database or spreadsheet, 'X vs Y' or 'X alternatives' pages at scale, integration or template directories, glossary pages, or asks why their generated pages are not indexed.",
    "lead": "Programmatic SEO is a database with a search-shaped front end. It works when each page answers a real query with data the searcher cannot get faster elsewhere. It fails, and can trigger a spam action, when the template is the product and the data is filler. Decide page by page whether it earns its place in the index.",
    "pack": "seo-kit",
    "category": "seo",
    "path": "plugins/seo/skills/programmatic-seo",
    "sections": [
      "When to use",
      "When not to use",
      "Google's line: scaled content abuse",
      "Workflow",
      "Pattern fit: where it works",
      "Unique value rules (per page)",
      "Indexation control",
      "Internal linking"
    ],
    "files": [
      "assets/pseo-qa-sheet.md",
      "references/nextjs-implementation.md"
    ]
  },
  {
    "slug": "seo-audit",
    "title": "SEO audit",
    "description": "Runs a full website SEO audit and turns it into a prioritised report: crawl and indexation, on-page tags, content quality, internal linking, Core Web Vitals, structured data, backlink profile and competitor gaps, scored on a severity x effort matrix with an owner and a verification step per fix. Includes a stdlib Python checker for saved HTML pages (title, meta description, h1, alt text, canonical, robots, Open Graph, JSON-LD, word count) and a report template. Use when the user asks for an SEO audit, site audit, SEO health check, 'why is my traffic dropping', a pre-launch or post-migration SEO review, an SEO report for a client, or wants SEO issues prioritised.",
    "lead": "An audit is only useful if it ends in a short, ordered list of fixes with owners. Collect evidence for every area, score each finding on severity and effort, and lead the report with the 5 to 10 fixes that move the most traffic per hour of work. A 200-row spreadsheet of \"issues\" with no priority is not an audit.",
    "pack": "seo-kit",
    "category": "seo",
    "path": "plugins/seo/skills/seo-audit",
    "sections": [
      "When to use",
      "When not to use",
      "Inputs to ask for",
      "Workflow",
      "Audit areas: what to check and the pass mark",
      "Severity x effort matrix",
      "Output format",
      "Good vs bad findings"
    ],
    "files": [
      "assets/audit-report-template.md",
      "assets/sample-page.html",
      "references/audit-checklist.md",
      "scripts/onpage_check.py"
    ]
  }
];

