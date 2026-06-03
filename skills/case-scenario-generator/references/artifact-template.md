# Artifact Template Reference — Scenario Generator

React component architecture for all three interaction approaches. Read before writing any artifact code.

---

## Shared Architecture

All approaches produce a single React component with four phases rendered conditionally:

```jsx
{phase === 'briefing' && <BriefingView />}
{phase === 'engagement' && <EngagementView />}
{phase === 'reflection' && <ReflectionView />}
{phase === 'debrief' && <DebriefView />}
```

### API integration (shared — AI modes only)

```javascript
const callAPI = async (systemPrompt, messages) => {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: systemPrompt,
      messages: messages,
    }),
  });
  if (!response.ok) throw new Error(`API error: ${response.status}`);
  const data = await response.json();
  return data.content.filter(b => b.type === "text").map(b => b.text).join("");
};
```

### Phase 1 — Briefing (shared)

Displays scenario title, scene description, student role and goal, success criteria, framework (facilitator) or character introduction (role-play), learning objectives (collapsible), and a "Begin" button.

If varied generation: loading state while Call 1 runs, then reveal. If fixed: display immediately from constants.

### Phase 3 — Reflection (shared)

Display prompts one at a time. Student writes response (word-count nudge if under 15 words), submits, then sees second prompt. After second submission, transition to Phase 4 with loading state.

### Phase 4 — Debrief (shared)

Render structured sections from Call 3 (AI modes) or static content (branching). If scoring: include score breakdown. If varied generation: include "Try Again" button.

---

## AI Facilitator — Engagement

### State

```javascript
messages       // [{ role: 'facilitator' | 'student', content }]
currentPrompt  // current analytical question from the facilitator
inputValue     // text input
currentTurn    // number
progress       // { addressed: [], remaining: [] }
scores         // if scoring: { criteria_scores: {}, running_total: 0 }
isLoading      // boolean
error          // string | null
```

### Layout

- **Header**: title, turn counter, progress indicator
- **Context sidebar** (collapsible): scenario summary, success criteria, framework — always accessible for reference
- **Chat area**: facilitator/student message bubbles
- **Prompt area**: current analytical question, visually distinct from chat
- **Input area**: text input + send button
- **Score display** (if enabled): peripheral badge or sidebar section

### Turn flow

1. Student submits → add to messages → send to Call 2A with full history
2. Parse: [FACILITATOR], [PROMPT], [PROGRESS], [EVALUATION], [ENDPOINT]
3. Display facilitator message, update prompt, update progress
4. If [ENDPOINT] "yes" → Phase 3

### Response parser (shared between modes)

```javascript
const parseSections = (text, markers) => {
  const sections = {};
  markers.forEach(marker => {
    const regex = new RegExp(
      `\\[${marker}\\]\\s*([\\s\\S]*?)(?=\\[(?:${markers.join('|')})\\]|$)`
    );
    const match = text.match(regex);
    if (match) sections[marker.toLowerCase()] = match[1].trim();
  });
  return sections;
};

// Facilitator markers:
const FACILITATOR_MARKERS = ['FACILITATOR', 'PROMPT', 'PROGRESS', 'EVALUATION', 'ENDPOINT'];

// Role-play markers:
const ROLEPLAY_MARKERS = ['CHARACTER', 'OPTIONS', 'HINT', 'MODE', 'ENDPOINT'];
```

---

## AI Role-Play — Engagement

### State

```javascript
scenario       // generated or fixed scenario + character details
messages       // [{ role: 'character' | 'student', content, tag?, justification?, mode? }]
currentMode    // 'select' | 'select_justify' | 'free_text'
currentOptions // ["[Tag] text", ...]
currentHint    // string (collapsible)
inputValue     // text input
selectedOption // index or null
justification  // text (for select_justify)
currentTurn    // number
isLoading      // boolean
error          // string | null
scores         // if scoring
```

### Layout

- **Header**: title, mode label, turn counter, difficulty badge
- **Chat area**: character/student message bubbles
- **Interaction area** (changes by mode):
  - `select`: 3 option buttons, submit on click
  - `select_justify`: 3 option buttons + justification text area, submit gated on both selection and non-empty justification
  - `free_text`: text area; "Show suggested approaches" disclosure for options
- **Hint area**: collapsible, shown after each turn
- **Score display** (if enabled): peripheral

### Turn flow

1. Student submits (option, justification, or free text)
2. Record: { content, tag, justification, mode }
3. Add to messages → send to Call 2B with full history
4. Parse: [CHARACTER], [OPTIONS], [HINT], [MODE], [ENDPOINT]
5. Display character message, update options, show hint, set next mode
6. If [ENDPOINT] "yes" → Phase 3

### Mode rendering

```jsx
{currentMode === 'select' && (
  <div>
    {currentOptions.map((opt, i) => (
      <button key={i} onClick={() => handleSelect(i, opt)}>{opt}</button>
    ))}
  </div>
)}

{currentMode === 'select_justify' && (
  <div>
    {currentOptions.map((opt, i) => (
      <button key={i} className={selected === i ? 'selected' : ''}
        onClick={() => setSelectedOption(i)}>{opt}</button>
    ))}
    <textarea placeholder="Explain your reasoning..."
      value={justification} onChange={e => setJustification(e.target.value)} />
    <button disabled={selectedOption === null || !justification.trim()}
      onClick={handleJustifiedSubmit}>Submit</button>
  </div>
)}

{currentMode === 'free_text' && (
  <div>
    <textarea value={inputValue} onChange={e => setInputValue(e.target.value)} />
    <details><summary>Show suggested approaches</summary>
      {currentOptions.map((opt, i) => <div key={i}>{opt}</div>)}
    </details>
    <button onClick={() => handleFreeText(inputValue)}>Send</button>
  </div>
)}
```

---

## Branching — Engagement

No API calls at runtime (unless instructor explicitly requested AI debrief).

### State

```javascript
currentNodeId  // string
path           // [{ nodeId, choiceLabel, choiceText, consequence }]
nodes          // DECISION_NODES constant
```

### Content constants

```javascript
const SCENARIO = { title, scene, studentRole, studentGoal, successCriteria };

const DECISION_NODES = {
  "node_1": {
    situation: "What has happened",
    choices: [
      { label: "A", text: "...", consequence: "...",
        positiveEffects: "...", negativeEffects: "...", leadsTo: "node_2a" },
      { label: "B", text: "...", consequence: "...",
        positiveEffects: "...", negativeEffects: "...", leadsTo: "node_2b" },
    ]
  },
  "end_1": { type: "end", summary: "Path summary" }
};

const REFLECTION_PROMPTS = ["...", "..."];
const KEY_TAKEAWAYS = ["...", "..."];
```

### Layout

- **Header**: title, decision counter
- **Path tracker**: compact display of decisions made
- **Content area**: situation text, choice buttons/cards
- **Consequence reveal**: shown after selection, with effects
- **Continue button**: advances to next node

### Decision flow

1. Display node situation
2. Student selects a choice → reveal consequence
3. Record in path → "Continue" → advance to next node
4. End node → Phase 3

### Debrief (branching)

Default: display key takeaways and path-specific summary from constants.

If instructor explicitly requested AI debrief: single API call with path and reflection responses using Call 3 prompt adapted for branching.

---

## UI Design Guidelines

- **Briefing**: clean, informative — no clutter
- **Engagement**: structured; context sidebar distinguishes from a chatbot
- **Reflection**: generous text areas, calm layout
- **Debrief**: well-formatted sections, strong typography — the centrepiece

Colour: professional, neutral. Dark header, white/light content, subtle accent. Adjust for institutional branding if requested.

---

## Accessibility Checklist

- [ ] `role="log"` and `aria-live="polite"` on chat areas
- [ ] `aria-label` on all interactive elements
- [ ] 16px+ font for body text
- [ ] 4.5:1 contrast minimum
- [ ] Keyboard navigable (Tab, Enter)
- [ ] Progress communicated accessibly
- [ ] Context sidebar keyboard-toggleable
- [ ] Loading states announced to screen readers
- [ ] Disabled states not colour-only

---

## Code Generation Checklist

- [ ] Learning objectives and COURSE_CONTEXT as constants
- [ ] COURSE_CONTEXT injected into all API calls (omitted if empty)
- [ ] Four phases render and transition correctly
- [ ] Briefing shows all required info
- [ ] Context sidebar available during engagement (AI modes)
- [ ] Turn counter and progress indicator functional (AI modes)
- [ ] Response sections parsed correctly per mode
- [ ] Endpoint signal triggers Phase 3 (AI modes)
- [ ] Reflection prompts from scenario used
- [ ] Reflection responses passed to debrief call (AI modes)
- [ ] Debrief renders formatted sections
- [ ] If scoring: tracked and displayed per design
- [ ] If varied generation: Call 1 at start, "Try Again" works
- [ ] If role-play: all three interaction modes render correctly
- [ ] If role-play: hints collapsible, coaching notes per turn
- [ ] If branching: all nodes, choices, consequences render
- [ ] If branching: path tracker and consequence reveal work
- [ ] If branching: static debrief renders (AI debrief only if requested)
- [ ] Error handling for API failures
- [ ] Loading indicators for all async operations