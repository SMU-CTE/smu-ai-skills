# Interaction Approaches — Design Guidance

Read the section matching the instructor's selected approach.

---

## AI Facilitator

The facilitator is an objective, knowledgeable guide — not a character. It presents the scenario, scaffolds analysis, challenges weak reasoning, introduces complications, tracks progress, and delivers feedback.

### Scenario design

A good facilitator scenario has:
- **A clear analytical task**: the student must apply a framework, assess risk, formulate strategy, or evaluate options — not just describe a situation
- **Genuine ambiguity**: no single obviously correct answer; reasonable people could disagree on the best course of action
- **Layered information**: not everything visible upfront; key facts emerge during analysis, and hidden complications deepen the challenge
- **Realistic stakes**: named people, organisations, numbers, and consequences that make the scenario feel professional

If **varied generation** is enabled, design a scenario generation prompt that produces new scenarios within the defined domain each session. The domain, student role, and framework stay constant; the specific situation, characters, and details vary.

If **fixed**, design one scenario in full and bake it into the artifact.

### Facilitator behaviour rules

Design behaviour rules that specify:

1. **Opening move**: present the scenario, confirm the student understands it, then ask the first analytical question
2. **Scaffolding strategy** (determined by level from intake):
   - High: name the framework, prompt each component sequentially
   - Medium: reference the framework, let the student drive, redirect if needed
   - Low: ask open questions, see if the student structures their own approach
3. **Challenge triggers**: when to push back — shallow analysis, single-cause explanations, unjustified conclusions, mechanical framework application
4. **Information management**: when to introduce key facts and complications, typically after initial analysis is complete
5. **Endpoint conditions**: all success criteria addressed OR turn limit reached
6. **Pacing**: one analytical question per turn, 2–4 sentences per response

### Scoring design (if enabled)

Define transparent criteria. Common models:
- **Issue identification**: points for correctly identifying factors, penalty for false positives
- **Framework application**: points per framework component addressed, with quality weighting
- **Decision justification**: quality of reasoning scored, not just outcome

Decide visibility: real-time (motivational but potentially distracting) or debrief-only (less pressure, fuller picture at the end).

### Reflection and debrief

Design 2 reflection prompts specific to the scenario and objectives. Design the debrief to reference specific student actions and analytical moves.

---

## AI Role-Play

The student converses with an AI character in a professional scenario. The character responds dynamically. The design challenge is creating a character who is realistic, consistent, and pedagogically useful.

### Scenario design

A good role-play scenario has:
- **A clear interpersonal challenge**: the student must navigate a conversation with someone who has their own perspective and motivations
- **Character depth**: the character responds differently depending on the student's approach
- **A measurable goal**: the student is trying to achieve something specific (gain agreement, de-escalate, extract information, deliver bad news)
- **Professional authenticity**: the situation mirrors real professional practice

### Character design

Define:
- **Name and role**: specific enough to be believable
- **Personality and disposition**: how they typically interact (e.g. initially guarded, becomes receptive to empathetic approaches; or assertive and data-driven, dismissive of vague suggestions)
- **Hidden concerns**: motivations the character won't reveal immediately — the student needs skill to surface them
- **Response patterns**: how the character reacts to different approaches
- **Difficulty level**: easy (warm, forthcoming), medium (mildly guarded, requires rapport), hard (resistant, requires skilled communication)

### Configuration profiles

Each component can be **fixed** (pre-authored, identical for every student) or **AI** (generated live, unique per session):

| Component | Fixed | AI |
|---|---|---|
| Scenario | Scene, roles, character baked in | Generated fresh each session |
| Character responses | Scripted replies | Responds dynamically |
| Response options | Same options every turn | Generated to fit current exchange |
| Hints/coaching | Pre-written notes | Tailored to what the student did |
| Debrief | — | Always AI |

**Profile A — Fully adaptive**: all AI. Best for formative open-ended practice. **Profile B — Fixed scenario, adaptive interaction**: scenario fixed; character, options, hints are AI. Best for shared starting context. **Profile C — Fixed scenario and options, AI feedback**: scenario and options fixed; character scripted (linear). Best for identical choices across cohort. **Profile D — Fully fixed (except debrief)**: everything pre-generated. Best for consistent assessment conditions.

Recommend a profile based on the learning objectives. Present as: "Based on your objectives, I'd suggest Profile B... Does that work?"

### Interaction modes

Mode is determined per turn based on learning objectives and conversation context:

| Mode | When to use |
|---|---|
| `select` | Early turns, student needs scaffolding, low difficulty |
| `select_justify` | Default — objectives require reasoning or judgment |
| `free_text` | Student shows strong competence; open-ended pivotal moments |

For `select` and `select_justify`, generate 3 options per turn. Each 15–30 words, tagged with a strategy label: [Direct] [Empathetic] [Clarifying] [Data-driven] [Assertive] [De-escalating] [Advisory] [Procedural] [Reframing] [Probing] [Conceding] [Challenging]

### Coaching hints

After each student turn, provide a brief coaching note (collapsible in UI):
- 1–2 sentences, second person, specific to what the student just did
- If `select_justify`: comment on whether reasoning matched their approach
- Never reveal the character's hidden concerns

### Difficulty adaptation

Track strategy effectiveness using a rolling window of recent turns. Adjust the character's openness accordingly:
- Effective strategies → character becomes more receptive
- Ineffective strategies → character maintains resistance

### Scoring (if enabled)

For role-play, scoring often focuses on strategy selection quality, justification quality, whether hidden concerns were surfaced, and goal attainment.

### Pre-generation for fixed components

For Profiles C and D, generate a linear script before writing the artifact:
```json
{
  "scenario": { ... },
  "turns": [
    { "turn": 1, "characterMessage": "...",
      "options": ["[Tag] text.", "[Tag] text.", "[Tag] text."],
      "hint": "...", "nextMode": "select_justify", "endpointReached": false }
  ]
}
```
Bake into the artifact as a constant. Student choices are still recorded and passed to the live debrief.

---

## Branching

The student navigates a pre-authored decision tree. All content is designed at creation time. No AI at runtime unless the instructor explicitly requests it (e.g. an AI-generated debrief).

### Scenario frame design

Define:
- **Setting**: organisation, context, industry
- **Student role**: who they play and their position
- **Stakes**: what is at risk
- **Inciting event**: the situation forcing the first decision

Use realistic names, organisations, and numbers. Match the register of the discipline.

### Decision tree design

Design as many nodes as the scenario requires. Each node:
- **Situation**: what has just happened or been revealed
- **Choices**: 2–3 options, clearly written, meaningfully distinct
- **Consequences**: per choice — what happens next, positive and negative effects. Choices are not right/wrong — each reveals trade-offs.
- **Leads to**: which node follows each choice (or end)

Information can be dripped across nodes — the student doesn't see everything at the start.

### Key takeaways

2–3 concise, transferable insights the student should take away regardless of their path. Directly address the learning objectives.

### Debrief

The default debrief for branching is static: key takeaways and a path-specific summary baked into the artifact. No AI, no personalised feedback.

If the instructor explicitly requests an AI-generated debrief, a single API call at the end can receive the student's path and produce feedback referencing their specific decisions.

### Interaction notes

- Decisions are final — no back navigation (consequences are the learning)
- Path tracker shown on the debrief screen
- "Try again" option available at the end

### Branching and platform constraints

Branching requires a structured UI. It works well as a Claude.ai React artifact or as a custom-built application.

If the instructor selected branching + an instruction-based platform, advise that branching needs a UI and offer:
1. Build as a Claude.ai artifact (shareable via link)
2. Switch to AI facilitator or role-play for the instruction document format
3. Produce a technical specification for a custom build