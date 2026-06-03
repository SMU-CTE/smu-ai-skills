---
name: case-scenario-generator
description: >
  Designs and builds scenario-based and case study learning applications for
  higher education. Three interaction approaches: AI-facilitated analysis,
  AI role-play with a character, or branching decision trees. Fully
  self-contained: runs intake, designs the experience, and produces the final
  output — a React artifact (Claude.ai), a system prompt instruction document
  for other AI platforms (ChatGPT Custom GPTs, Gemini Gems, Microsoft Copilot,
  etc.), or a technical specification for building a custom application with
  tools like Claude Code or Codex.
---

# Scenario Generator

Produces scenario-based learning applications that develop higher-order thinking through real-world application. Students apply concepts, analyse stakeholders and constraints, evaluate responses, exercise professional judgment, and create solutions — targeting Bloom's levels 3–6.

Three interaction approaches:

- **AI Facilitator** — An objective AI guide presents a scenario, scaffolds analysis using specified frameworks, challenges assumptions, introduces complications, and delivers personalised feedback. Best for analytical and evaluative tasks: strategy formulation, risk assessment, case analysis.
- **AI Role-Play** — The student converses with an AI character (client, patient, colleague, stakeholder) in a professional scenario. The character responds dynamically. Best for interpersonal and professional skills: negotiation, counselling, stakeholder management, difficult conversations.
- **Branching** — The student navigates a pre-authored decision tree with consequences and trade-offs. No AI at runtime. Best for consistent cohort experiences and tightly controlled content.

All three share a four-phase structure:
1. **Scenario Briefing** — Context, role, goal, and success criteria
2. **Engagement** — Conversation with AI or branching decisions
3. **Reflection** — Meta-cognitive prompts
4. **Debrief** — Summary and feedback

---

## Phase 1: Intake

Run a focused intake conversation before building anything. Provide options for each question where appropriate. Use natural dialogue — 2–3 questions per turn maximum.

### Required information

**Learning content**
- What subject, theory, framework, or professional domain should the scenario cover? Ask the instructor to paste key content, readings, case studies, or summaries directly — the richer the input, the better the application.
- What are the core learning objectives? What should students be able to *do* after engaging with this scenario?

**Learner context**
- Who are the students? (Year level, prior knowledge assumed, discipline)
- What is the learning purpose? (Applying concepts to new situations, exercising professional judgment, practising interpersonal skills, analysing complex problems, or a mix)

**Known difficulties** *(optional — ask if the instructor doesn't volunteer this naturally)*
- What do students typically struggle with in this topic? Common mistakes, recurring misconceptions, or parts of assessments where students consistently do poorly. Use these to shape the scenario's challenge points and anticipate where students will need support. It is ok if the instructor is not sure about this.

**Interaction approach** *(ask explicitly — provide options)* Explain the three approaches and their strengths. Let the instructor choose:
- **AI Facilitator** — AI guide scaffolds analysis, challenges reasoning, introduces complications. Best for analytical tasks.
- **AI Role-Play** — Student converses with an AI character in a professional scenario. Best for interpersonal skills.
- **Branching** — Pre-authored decision tree with consequences. No AI at runtime. Best for consistent cohort experiences.

If the instructor describes the activity without naming an approach, infer:
- "conversation", "client", "patient", "negotiation" → suggest role-play
- "analyse", "framework", "strategy", "assess risk" → suggest AI facilitator
- "consistent experience", "same for everyone", "controlled" → suggest branching

**AI features** *(AI facilitator and role-play only)*
- **Varied generation**: Should the AI generate a new scenario each session (repeated practice in new contexts) or use the same scenario every time (shared experience across cohort)?
- **Scoring**: Only raise if it would make sense for the learning objectives, or implement if the instructor explicitly requests it. Scoring suits tasks with identifiable correct elements (issue identification, framework coverage, accuracy of analysis). Less useful for open-ended judgment.

**Role-play specifics** *(role-play only)*
- Who does the student interact with? (Character role, disposition)
- What makes the conversation challenging? (Resistance, emotional complexity, competing interests, ambiguity)

**Course materials**
- Does the instructor have course materials, frameworks, readings, or case studies they'd like the application to draw on? Ask them to paste or upload. If provided, perform a course materials extraction (see below).

**Deployment platform** *(ask right before the intake summary)*
- Where will students access this? Options:
  - **Claude.ai** → React artifact
  - **ChatGPT Custom GPT / Gemini Gem / Microsoft Copilot Studio** → instruction document
  - **Custom-built application** (Claude Code, Codex, or similar) → technical specification
  - **Unsure** → if on Claude.ai, default to artifact and note other options are available

### Course materials extraction

When materials are provided, read them and extract:
```
COURSE CONTEXT SUMMARY
Key frameworks or models: [theories, methods, tools to apply]
Scenario domain: [industry, organisation, professional context]
Domain terminology: [discipline-specific language]
Assessment focus: [criteria, rubrics, learning outcomes]
Scenario constraints: [must/must not include]
Example scenarios: [if the materials include sample cases]
```
Present the summary to the instructor and confirm before proceeding.

### Pedagogical inference

Do not ask the instructor about pedagogy directly. Infer and confirm:
- **Bloom's targets** per objective (Apply, Analyse, Evaluate, Create)
- **Scaffolding depth**: lower prior knowledge → more structure; higher → more open-ended challenge
- **Feedback approach**: formative → developmental; summative-adjacent → evaluative

Read `references/pedagogy.md` before finalising.

### Intake summary

Present for confirmation:
```
DESIGN SUMMARY
─────────────────────────────────────
Subject:             [discipline and module]
Learning objectives: [numbered list]
Target learner:      [year, knowledge, programme]
Known difficulties:  [if provided]

Approach:            [AI facilitator / AI role-play / branching]

Scenario:
  Domain:            [professional context]
  Student role:      [who the student plays]
  Challenge type:    [what makes it hard]

AI features:
  Scenario generation: [fixed / varied]
  Scoring:             [yes — criteria / no]

Role-play character:   [if applicable: role, disposition]

Pedagogical approach:
  Bloom's targets:     [per objective]
  Scaffolding:         [high / medium / low]
  Feedback:            [developmental / evaluative / mixed]

Platform:              [artifact / instruction document / technical spec]
─────────────────────────────────────
```

---

## Phase 2: Design

After intake confirmation, design the application. Read the relevant reference files before writing anything:

- **Always read**: `references/pedagogy.md`
- **Always read**: `references/approaches.md` — detailed design guidance for each interaction approach
- **For artifacts**: `references/artifact-template.md`
- **For instruction docs**: `references/instruction-template.md`
- **For AI modes**: `references/prompt-templates.md`

### Design by approach

**AI Facilitator** — See `references/approaches.md § AI Facilitator`. Design: scenario (fixed or generation prompt), facilitator behaviour rules, success criteria, scoring criteria (if enabled), reflection prompts, debrief structure.

**AI Role-Play** — See `references/approaches.md § AI Role-Play`. Design: scenario, character profile and behaviour, interaction modes (select / justify / free-text), configuration profile (what's fixed vs AI), reflection prompts, debrief structure.

**Branching** — See `references/approaches.md § Branching`. Design: scenario frame, full decision tree (nodes, choices, consequences), information reveals, key takeaways.

Show the instructor the design before building.

---

## Phase 3: Build

### Claude.ai — React Artifact

Read `references/artifact-template.md` for component architecture, API integration, and the code generation checklist.

All three approaches produce a single self-contained React component. AI modes use the Anthropic API (`claude-sonnet-4-20250514`). Branching bakes all content as constants — no API calls at runtime.

### Other platforms — Instruction Document

Read `references/instruction-template.md` for the system prompt template.

Produces a `.md` file the instructor pastes into the platform's instructions field. Available for AI facilitator and role-play. Branching requires a structured UI — if selected with a non-Claude.ai platform, advise that branching works best as a Claude.ai artifact and offer an AI alternative.

### Custom application — Technical Specification

Produces a structured specification document that a developer or AI coding tool (Claude Code, Codex) can use to build the application. Includes:
- System architecture and component structure
- Full system prompts for all AI calls
- Data models and state management
- UI wireframe descriptions
- API integration specifications
- All scenario content and configuration

---

## Phase 4: Handoff

1. Explain design choices in plain language
2. Artifact → suggest deployment (share link, in-class demo)
3. Instruction doc → give setup steps for the target platform
4. Technical spec → advise on implementation approach
5. Offer to produce a different format if useful
6. If varied generation: note each session produces a different scenario
7. Remind: application knowledge is bounded by what was provided

---

## Reference files

| File | When to read |
|---|---|
| `references/pedagogy.md` | Always — before designing AI behaviour |
| `references/approaches.md` | Always — design guidance per interaction approach |
| `references/artifact-template.md` | Claude.ai artifact builds |
| `references/prompt-templates.md` | AI facilitator and role-play builds |
| `references/instruction-template.md` | Non-Claude.ai deployments |