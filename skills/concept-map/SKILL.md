---
name: concept-map
description: >
  Generates an interactive, force-directed concept map as a self-contained HTML file from any
  academic or educational text. Use this skill whenever the user wants to visualise the key
  concepts and relationships in a paper, article, book chapter, or document — even if they
  don't use the word "concept map". Trigger phrases include: "concept map", "map the ideas in",
  "visualise this paper", "show the concepts in", "make a concept map", "turn this into a map",
  "diagram the ideas", "interactive diagram from this text", or any request to produce a
  student-facing visual summary of a reading. Always use this skill when the input is academic
  or educational content and the goal is visual understanding, especially for distribution to
  students.
---
 
# Concept Map Skill
 
Produces a downloadable, self-contained interactive HTML concept map from academic text.
The map uses a force-directed D3.js layout with expandable node tiers, hover tooltips,
and a navigation help panel. It is designed to be distributed to students as a single file.
 
---
 
## Step 1 — Read the input
 
Determine the input type and extract the text:
 
- **Pasted text**: use directly.
- **Uploaded PDF**: follow `/mnt/skills/public/pdf-reading/SKILL.md` to extract text.
- **Uploaded DOCX**: follow `/mnt/skills/public/docx/SKILL.md` to extract text.
- **URL (web article)**: use `web_fetch` to retrieve the page content.
- **URL (PDF)**: use `web_fetch` with `web_fetch_pdf_extract_text: true`.
If the user specifies a subsection (e.g. "the third chapter" or "the section on X"), focus
extraction and concept selection on that portion only.
 
---
 
## Step 1.5 — Choose map mode (ask before generating)
 
Before extracting concepts, ask the instructor which map mode they want. Use this exact
message, replacing nothing — it is shown verbatim to the instructor:
 
---
 
**Before I build the map — what kind of output would you like?**
 
**Comprehensive** — a complete concept map with all nodes, relationships, and descriptions.
Best for: introducing a topic, providing reference material, or post-lecture review.
 
**Skeleton — reduced depth** — only tier-0 and tier-1 nodes are included; tier-2 and tier-3
nodes are omitted entirely. Students see the spine of the argument and must elaborate it
themselves. Best for: consolidation and recall activities.
 
**Skeleton — category omission** — the full node structure is included, but all nodes
belonging to one chosen category are replaced with blank placeholder cards (label hidden,
description replaced with a fill-in prompt). Students must identify *what type of concept
is missing* and supply examples. Best for: higher-order tasks requiring students to notice
and reason about absence.
 
**Skeleton — hidden descriptions** — all nodes and edges are visible, but every tooltip
description is replaced with a blank fill-in prompt. Students must supply definitions.
Best for: pre-lecture priming or vocabulary consolidation.
 
Which would you like?
 
---
 
**If the instructor chooses "category omission"**: before proceeding, do a quick first-pass
scan of the text to identify which type categories will appear in the map (e.g. for a
philosophy text: Core concept, Structural concept, Thinker/source, Foil/critique,
Implication). Then ask:
 
> "I can see this text will have nodes in these categories: **[list them]**. Which category
> would you like to omit? Omitting **Foils/critiques** works well for argumentation tasks;
> omitting **Thinkers** tests historical-contextual knowledge; omitting **Implications**
> suits synthesis tasks."
 
Wait for the instructor's answer before proceeding to Step 2. Record the chosen mode and
(if applicable) the chosen omission category — you will need them in Step 3.
 
**Mutual exclusivity**: only one skeleton mode may be active at a time. Do not combine
reduced depth with category omission.
 
---
 
## Step 2 — Extract concepts and relationships
 
Read the text carefully before building the graph. Do not keyword-extract — read for meaning.
 
### Node schema
 
Each node has:
- `id`: short camelCase string, unique
- `label`: display name, 1–4 words (use the text's own terminology where possible)
- `tier`: 0 (root), 1 (primary), 2 (secondary), 3 (peripheral)
- `type`: one of the type categories below — choose based on role in the text
- `desc`: 1–3 sentence tooltip definition, written for a student reader
### Tier guidelines
 
| Tier | Role | Count |
|------|------|-------|
| 0 | The single central thesis, concept, or subject of the text | exactly 1 |
| 1 | Core concepts directly constituting or defining the tier-0 node | 4–8 |
| 2 | Supporting concepts, mechanisms, critiques, thinkers, applications | 6–14 |
| 3 | Peripheral detail, downstream implications, named examples | 4–10 |
 
Total nodes: aim for 18–30. Fewer for short texts; more for dense book chapters.
 
### Type categories
 
Choose the type category that best describes the node's *function* in the argument, not its
surface form. Use consistent types across the map so the colour legend is meaningful.
 
Common patterns by discipline:
 
**Philosophy / humanities:**
- `core` — central thesis or concept
- `struct` — structural/analytical concept the argument depends on
- `thinker` — philosopher or theorist drawn upon
- `foil` — position the text argues against
- `impl` — implication or consequence
**Science / NLP / AI:**
- `core` — central claim or system
- `method` — technique or algorithm
- `threat` / `risk` — problem or failure mode
- `solution` — proposed remedy or intervention
- `domain` — field or application area
**Social science / education:**
- `core`, `concept`, `theory`, `factor`, `outcome`, `context`
You may define your own types if none of these fit — just ensure 2–5 distinct types appear so
the legend is useful and the colour coding carries meaning.
 
### Edge schema
 
Each edge has:
- `s`: source node id
- `t`: target node id
- `r`: relationship label, 2–4 words (verb phrase: "leads to", "depends on", "critiques", etc.)
Edges should express meaningful directed relationships, not just co-occurrence. Ask: what does
the source *do to* or *say about* the target?
 
### Compression vs expansion decisions
 
- **Compress** a concept to a single node when the text treats it as a given or names it
  without developing it. Example: "Heidegger" in a Gadamer map.
- **Expand** a concept into its own subgraph (tier 1 node with tier 2 children) when the text
  devotes substantial argument to unpacking it.
- When in doubt about scope: a dense book chapter warrants deeper expansion than a 10-page
  article. Match depth to the text's own emphasis.
---
 
## Step 3 — Generate the HTML file
 
Use the template below. Substitute `NODES_DATA` and `EDGES_DATA` with the arrays you
constructed in Step 2. Set `MAP_TITLE` to a short descriptive title (shown in the browser tab).
 
Do not alter the visual structure, layout engine, or navigation panel — these were
refined through testing. You may adjust colour type mappings to match your chosen types.
 
### Applying skeleton modes
 
Apply the chosen mode (from Step 1.5) to the node data *before* writing it into the
template:
 
**Comprehensive** — no changes. Use nodes and edges exactly as extracted.
 
**Reduced depth** — filter NODES to `tier <= 1` only. Filter EDGES to those whose both
`s` and `t` are in the surviving node set. Set `SKELETON_MODE` to `"depth"` and
`SKELETON_OMITTED` to `""` in the template.
 
**Category omission** — keep all nodes and edges. For every node whose `type` matches the
omitted category, replace its `label` with `"?"` and its `desc` with
`"This node is intentionally hidden. Can you identify what concept belongs here and why?"`.
Also add a property `skeleton: true` to those nodes. Set `SKELETON_MODE` to `"category"`
and `SKELETON_OMITTED` to the name of the omitted category (e.g. `"Foils / critiques"`).
Style skeleton nodes using `typeLight["skeleton"] = "#F5F5F3"` and
`typeStroke["skeleton"] = "#B0AEA8"` — a neutral grey — so they are visually distinct but
not colour-coded by type (since the type is the answer).
 
**Hidden descriptions** — keep all nodes and edges unchanged. Replace every node's `desc`
with `"[Your definition here — what does this concept mean and what role does it play in the argument?]"`.
Set `SKELETON_MODE` to `"hidden-desc"` and `SKELETON_OMITTED` to `""`.
 
Set these two JS constants at the top of the `<script>` block:
```js
const SKELETON_MODE = "...";    // "none" | "depth" | "category" | "hidden-desc"
const SKELETON_OMITTED = "..."; // e.g. "Foils / critiques" or ""
```
The banner and print view use these values.
 
### Colour assignment
 
Assign one hex colour per type. Use these palettes (light fill / stroke / dark fill):
 
| Suggested use | Light fill | Stroke | Dark fill |
|---------------|-----------|--------|-----------|
| core / central | `#EEEDFE` | `#534AB7` | `#AFA9EC` |
| struct / method / theory | `#E1F5EE` | `#0F6E56` | `#5DCAA5` |
| thinker / reference | `#E6F1FB` | `#185FA5` | `#85B7EB` |
| foil / threat / risk | `#FAECE7` | `#993C1D` | `#F0997B` |
| impl / domain / outcome | `#FAEEDA` | `#854F0B` | `#EF9F27` |
 
If you introduce a sixth type, use: light `#FBEAF0` / stroke `#993556` / dark `#ED93B1`.
 
### HTML template
 
```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>MAP_TITLE</title>
<style>
/* ── Screen styles ── */
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { height: 100%; }
body { font-family: system-ui, sans-serif; background: #f5f5f3; color: #1a1a18; padding: 16px;
  display: flex; flex-direction: column; }
h1 { font-size: 16px; font-weight: 500; margin-bottom: 12px; color: #444441; flex-shrink: 0; }
 
/* ── Main layout: map on left, sidebar on right ── */
#layout { display: flex; gap: 12px; align-items: stretch; flex: 1; min-height: 0; }
#map-col { flex: 1; min-width: 0; display: flex; flex-direction: column; }
#sidebar { width: 280px; flex-shrink: 0; display: flex; flex-direction: column; gap: 10px; overflow-y: auto; }
 
#canvas { width: 100%; flex: 1; min-height: 0; position: relative; overflow: hidden;
  background: #efefed; border-radius: 10px; border: 0.5px solid #d3d1c7;
  cursor: grab; user-select: none; }
#canvas:active { cursor: grabbing; }
svg { width: 100%; height: 100%; }
.node-g { cursor: pointer; }
.node-rect { transition: filter 0.12s, opacity 0.18s, stroke-width 0.12s; }
.node-g:hover .node-rect { filter: brightness(0.9); }
.node-g:hover .node-edit-btn { opacity: 1; }
.node-text { pointer-events: none; font-family: system-ui, sans-serif; transition: opacity 0.18s; }
.node-edit-btn { opacity: 0; transition: opacity 0.15s; cursor: pointer; }
.node-edit-btn rect { fill: #fff; stroke: #b4b2a9; stroke-width: 0.5px; rx: 3px; }
.node-edit-btn text { font-size: 9px; fill: #534AB7; pointer-events: none; }
.edge { stroke-opacity: 0.35; transition: stroke-opacity 0.18s, stroke-width 0.18s; }
.edge-label { font-family: system-ui, sans-serif; font-size: 10px;
  pointer-events: none; opacity: 1; fill: #5f5e5a; }
.node-g.hl-focus .node-rect { stroke-width: 2.5px !important; filter: brightness(0.88); }
.node-g.hl-neighbour .node-rect { opacity: 1; }
.node-g.hl-dim .node-rect { opacity: 0.22; }
.node-g.hl-dim .node-text { opacity: 0.22; }
.node-g.hl-dim .edge-label { opacity: 0.22; }
.edge.hl-active { stroke-opacity: 0.85 !important; stroke-width: 2px !important; }
.edge.hl-dim { stroke-opacity: 0.06 !important; }
.edge.hl-dim + text { opacity: 0.08; }
#tip { position: absolute; background: #fff; border: 0.5px solid #b4b2a9;
  border-radius: 8px; padding: 10px 13px; font-size: 12px; max-width: 210px;
  pointer-events: none; opacity: 0; transition: opacity 0.12s;
  line-height: 1.5; z-index: 20; color: #1a1a18; }
 
.node-g.node-editing .node-rect { stroke-width: 3px !important; stroke-dasharray: 6,3 !important; filter: brightness(0.82); }
#edit-node-banner { font-size: 11.5px; font-weight: 500; padding: 6px 10px; border-radius: 6px;
  margin-bottom: 10px; border-left: 3px solid #534AB7; background: #EEEDFE; color: #2e2880;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
 
/* ── Controls block ── */
#controls { display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
  padding: 10px 12px; background: #fff; border: 0.5px solid #d3d1c7;
  border-radius: 8px; }
#controls button { font-size: 12px; padding: 4px 12px; cursor: pointer;
  background: transparent; border: 0.5px solid #b4b2a9; border-radius: 6px; }
#controls button:hover { background: #f1efe8; }
#controls button.active-btn { background: #EEEDFE; border-color: #534AB7; color: #534AB7; }
#help { background: #fff; border: 0.5px solid #d3d1c7; border-radius: 8px;
  padding: 10px 13px; font-size: 12px; color: #5f5e5a; line-height: 1.6; }
#help strong { color: #1a1a18; font-weight: 500; display: block;
  margin-bottom: 6px; font-size: 13px; }
.hint { display: flex; align-items: baseline; gap: 6px; margin-bottom: 3px; }
.hk { color: #1a1a18; font-size: 11px; background: #f1efe8;
  border: 0.5px solid #b4b2a9; border-radius: 4px;
  padding: 1px 6px; white-space: nowrap; flex-shrink: 0; }
#legend { display: flex; gap: 8px; flex-wrap: wrap;
  margin-top: 8px; padding-top: 8px; border-top: 0.5px solid #d3d1c7; }
.li { display: flex; align-items: center; gap: 5px; font-size: 11.5px; color: #5f5e5a; }
.ld { width: 10px; height: 10px; border-radius: 2px; flex-shrink: 0; }
 
/* ── Skeleton banner ── */
#skeleton-banner { display: none; margin-bottom: 10px; padding: 10px 14px;
  background: #FAEEDA; border: 0.5px solid #854F0B; border-radius: 8px;
  font-size: 12px; color: #854F0B; line-height: 1.5; }
#skeleton-banner strong { font-weight: 500; }
 
/* ── Editor panel ── */
#editor-wrap { width: 100%; }
#editor { background: #fff; border: 0.5px solid #d3d1c7; border-radius: 10px;
  padding: 14px 16px; font-size: 12px; }
#editor h2 { font-size: 13px; font-weight: 500; margin-bottom: 10px; color: #1a1a18; }
#editor-tabs { display: flex; gap: 4px; margin-bottom: 12px; }
.etab { font-size: 12px; padding: 4px 14px; cursor: pointer; background: transparent;
  border: 0.5px solid #b4b2a9; border-radius: 6px; color: #5f5e5a; }
.etab:hover { background: #f1efe8; }
.etab.on { background: #EEEDFE; border-color: #534AB7; color: #534AB7; font-weight: 500; }
.epanel { display: none; }
.epanel.on { display: block; }
#node-list { display: flex; flex-direction: column; gap: 6px; max-height: 260px; overflow-y: auto; }
.nrow { display: flex; align-items: center; gap: 6px; padding: 5px 8px;
  border: 0.5px solid #e0dfd8; border-radius: 6px; background: #fafaf8; }
.nrow-label { flex: 1; font-size: 12px; font-weight: 500; color: #1a1a18; min-width: 0; }
.nrow-type { font-size: 11px; color: #888; margin-right: 4px; }
.nrow-tier { font-size: 11px; color: #aaa; margin-right: 4px; }
.btn-sm { font-size: 11px; padding: 2px 9px; cursor: pointer;
  background: transparent; border: 0.5px solid #b4b2a9; border-radius: 5px; white-space: nowrap; }
.btn-sm:hover { background: #f1efe8; }
.btn-del { border-color: #d9927a; color: #993C1D; }
.btn-del:hover { background: #FAECE7; }
.eform { display: flex; flex-direction: column; gap: 8px; }
.eform label { font-size: 11.5px; color: #5f5e5a; }
.eform input, .eform select, .eform textarea {
  font-size: 12px; padding: 5px 8px; border: 0.5px solid #b4b2a9;
  border-radius: 6px; width: 100%; background: #fafaf8; color: #1a1a18;
  font-family: system-ui, sans-serif; }
.eform textarea { resize: vertical; min-height: 56px; }
.eform-row { display: flex; gap: 8px; }
.eform-row > * { flex: 1; }
.eform-actions { display: flex; gap: 8px; margin-top: 2px; }
.btn-primary { font-size: 12px; padding: 5px 16px; cursor: pointer;
  background: #534AB7; color: #fff; border: none; border-radius: 6px; }
.btn-primary:hover { background: #453db0; }
.btn-ghost { font-size: 12px; padding: 5px 12px; cursor: pointer;
  background: transparent; border: 0.5px solid #b4b2a9; border-radius: 6px; color: #5f5e5a; }
.btn-ghost:hover { background: #f1efe8; }
#edge-list { display: flex; flex-direction: column; gap: 5px; max-height: 200px;
  overflow-y: auto; margin-bottom: 10px; }
.erow { display: flex; align-items: center; gap: 6px; padding: 4px 8px;
  border: 0.5px solid #e0dfd8; border-radius: 6px; background: #fafaf8; font-size: 12px; }
.erow-rel { color: #534AB7; font-size: 11px; flex-shrink: 0; }
.erow-nodes { flex: 1; color: #1a1a18; }
.status { font-size: 11.5px; color: #0F6E56; min-height: 16px; margin-top: 4px; }
 
/* ── Print view (hidden on screen, shown when printing) ── */
#print-map  { display: none; }
#print-view { display: none; }
 
@media print {
  body { background: #fff; padding: 0; margin: 0; font-size: 11pt; color: #000; }
  #layout, #skeleton-banner { display: none !important; }
  h1 { font-size: 13pt; font-weight: 600; padding: 10px 14px 2px; }
 
  /* ── Page 1: frozen map ── */
  #print-map { display: block; width: 100%; }
  #print-map svg { width: 100%; height: auto; display: block; }
  /* force all edge labels visible in the snapshot */
  #print-map .edge-label { opacity: 1 !important; }
  #print-map .edge { stroke-opacity: 0.55 !important; }
  /* remove hover/highlight styles that don't apply to print */
  #print-map .node-g.hl-dim .node-rect { opacity: 1 !important; }
  #print-map .node-g.hl-dim .node-text { opacity: 1 !important; }
  #print-map .edge.hl-dim { stroke-opacity: 0.55 !important; }
 
  /* ── Page 2: definitions ── */
  #print-view { display: block; break-before: page; padding: 10px 14px; }
  #print-meta { font-size: 8.5pt; color: #555; margin-bottom: 6px; }
  #print-skeleton-note { font-size: 8.5pt; color: #854F0B; margin-bottom: 8px;
    padding: 5px 8px; border: 0.5px solid #854F0B; border-radius: 3px; }
  #print-view h2 { font-size: 11pt; font-weight: 600; margin: 10px 0 6px;
    padding-bottom: 3px; border-bottom: 1px solid #ccc; }
  /* Two-column definition list */
  #print-nodes { columns: 2; column-gap: 18px; }
  .pnode { break-inside: avoid; margin-bottom: 9px; padding: 6px 8px;
    border-left: 3px solid #ccc; border-radius: 0 4px 4px 0; }
  .pnode-label { font-size: 9.5pt; font-weight: 600; margin-bottom: 1px; }
  .pnode-type { font-size: 7pt; color: #888; text-transform: uppercase;
    letter-spacing: 0.05em; margin-bottom: 3px; }
  .pnode-desc { font-size: 8pt; color: #222; line-height: 1.4; }
  .pnode-fill { font-size: 8pt; color: #bbb; font-style: italic;
    border-bottom: 0.5px solid #ccc; min-height: 28px; margin-top: 2px; }
}
</style>
</head>
<body>
<h1>MAP_TITLE</h1>
 
<!-- Skeleton banner (shown on screen when in skeleton mode) -->
<div id="skeleton-banner"></div>
 
<!-- Main layout: map + sidebar -->
<div id="layout">
 
  <!-- Left: map canvas -->
  <div id="map-col">
    <div id="canvas">
      <svg id="svg"><g id="root"><g id="el"></g><g id="nl"></g></g></svg>
      <div id="tip"></div>
    </div>
  </div>
 
  <!-- Right: sidebar (controls, help, editor) -->
  <div id="sidebar">
 
    <div id="controls">
      <button onclick="resetView()">Reset view</button>
      <button onclick="relayout()">Re-layout</button>
      <button onclick="expandAll()">Expand all</button>
      <button onclick="collapseToRoot()">Collapse</button>
      <button onclick="clearHighlight()" id="btn-clr" style="display:none">Clear highlight</button>
      <label style="font-size:12px;color:#5f5e5a;">Depth</label>
      <input type="range" min="1" max="3" value="2" step="1" id="dslider"
        style="width:72px" oninput="setDepth(+this.value)">
      <span id="dlabel" style="font-size:12px;color:#5f5e5a;">2</span>
      <button onclick="doPrint()">🖨 Print</button>
      <div id="legend">LEGEND_ITEMS</div>
    </div>
 
    <div id="help">
      <strong>How to navigate</strong>
      <div class="hint"><span class="hk">Click node</span><span>highlight neighbourhood</span></div>
      <div class="hint"><span class="hk">Double-click</span><span>expand or collapse children</span></div>
      <div class="hint"><span class="hk">Hover node</span><span>read definition</span></div>
      <div class="hint"><span class="hk">✎ icon</span><span>edit label &amp; open panel</span></div>
      <div class="hint"><span class="hk">Drag node</span><span>reposition (stays put)</span></div>
      <div class="hint"><span class="hk">Re-layout</span><span>reset all positions</span></div>
      <div class="hint"><span class="hk">Scroll</span><span>zoom in or out</span></div>
      <div class="hint"><span class="hk">Drag bg</span><span>pan the map</span></div>
      <div class="hint"><span class="hk">🖨 Print</span><span>p.1 map, p.2 definitions</span></div>
    </div>
 
    <!-- Editor panel (always in sidebar; shown/hidden) -->
    <div id="editor-wrap" style="display:none">
      <div id="editor">
        <h2>✏ Edit concept map</h2>
        <div id="editor-tabs">
          <button class="etab on" onclick="showTab('nodes')">Nodes</button>
          <button class="etab" onclick="showTab('edges')">Edges</button>
          <button class="etab" onclick="showTab('add-node')">+ Node</button>
          <button class="etab" onclick="showTab('add-edge')">+ Edge</button>
        </div>
        <div id="tab-nodes" class="epanel on">
          <div id="node-list"></div>
          <div style="margin-top:10px;padding-top:10px;border-top:0.5px solid #e0dfd8;">
            <button class="btn-primary" onclick="downloadHTML()" style="width:100%">💾 Save my version</button>
            <p style="font-size:11px;color:#888;margin-top:6px;line-height:1.5">Downloads a copy of this file with your edits baked in. Open that file in your browser to continue where you left off.</p>
          </div>
        </div>
        <div id="tab-edit-node" class="epanel">
          <div class="eform">
            <div id="edit-node-banner" style="display:none"></div>
            <label>Label</label><input id="en-label" type="text" placeholder="1–4 words">
            <label>Description (shown on hover)</label>
            <textarea id="en-desc" rows="3" placeholder="1–3 sentences"></textarea>
            <div class="eform-row">
              <div><label>Type</label><input id="en-type" type="text"></div>
              <div><label>Tier (0–3)</label>
                <select id="en-tier">
                  <option value="0">0 — root</option><option value="1">1 — primary</option>
                  <option value="2" selected>2 — secondary</option><option value="3">3 — peripheral</option>
                </select></div>
            </div>
            <div class="eform-actions">
              <button class="btn-primary" onclick="saveEditNode()">Save changes</button>
              <button class="btn-ghost" onclick="clearEditingRing();showTab('nodes')">Cancel</button>
            </div>
          </div>
        </div>
        <div id="tab-edges" class="epanel"><div id="edge-list"></div></div>
        <div id="tab-add-node" class="epanel">
          <div class="eform">
            <label>Label</label><input id="an-label" type="text" placeholder="1–4 words">
            <label>Description</label><textarea id="an-desc" rows="3"></textarea>
            <div class="eform-row">
              <div><label>Type</label><input id="an-type" type="text"></div>
              <div><label>Tier</label>
                <select id="an-tier">
                  <option value="0">0</option><option value="1">1</option>
                  <option value="2" selected>2</option><option value="3">3</option>
                </select></div>
            </div>
            <div class="eform-actions"><button class="btn-primary" onclick="addNode()">Add node</button></div>
            <div id="status-add-node" class="status"></div>
          </div>
        </div>
        <div id="tab-add-edge" class="epanel">
          <div class="eform">
            <label>From node</label><select id="ae-source"></select>
            <label>Relationship label</label>
            <input id="ae-rel" type="text" placeholder="e.g. leads to, critiques">
            <label>To node</label><select id="ae-target"></select>
            <div class="eform-actions"><button class="btn-primary" onclick="addEdge()">Add edge</button></div>
            <div id="status-add-edge" class="status"></div>
          </div>
        </div>
      </div>
    </div>
 
    <!-- Toggle editor button (at bottom of sidebar) -->
    <button onclick="toggleEditor()" id="btn-edit" style="font-size:12px;padding:6px 12px;cursor:pointer;background:#fff;border:0.5px solid #b4b2a9;border-radius:6px;width:100%;">✏ Edit map</button>
 
  </div><!-- /sidebar -->
</div><!-- /layout -->
 
<!-- Page 1 print: frozen SVG snapshot (populated by doPrint()) -->
<div id="print-map"></div>
 
<!-- Page 2 print: definitions sheet (populated by buildPrintView()) -->
<div id="print-view">
  <div id="print-meta"></div>
  <div id="print-skeleton-note" style="display:none"></div>
  <h2>Concept definitions</h2>
  <div id="print-nodes"></div>
</div>
 
<script src="https://cdnjs.cloudflare.com/ajax/libs/d3/7.8.5/d3.min.js"></script>
<script>
// ── Map mode ─────────────────────────────────────────────────────────────────
const SKELETON_MODE    = "SKELETON_MODE_VALUE";   // "none"|"depth"|"category"|"hidden-desc"
const SKELETON_OMITTED = "SKELETON_OMITTED_VALUE"; // e.g. "Foils / critiques" or ""
 
let NODES = NODES_DATA;
let EDGES = EDGES_DATA;
 
// Colour maps — adjust keys to match your type names
const typeStroke = TYPE_STROKE_MAP;
const typeLight  = TYPE_LIGHT_MAP;
const typeDark   = TYPE_DARK_MAP;
// Skeleton placeholder node colour (always present)
typeStroke["skeleton"] = "#B0AEA8";
typeLight["skeleton"]  = "#F5F5F3";
 
// ── Skeleton banner ───────────────────────────────────────────────────────────
(function() {
  const b = document.getElementById("skeleton-banner");
  if (SKELETON_MODE === "none") return;
  b.style.display = "block";
  if (SKELETON_MODE === "depth")
    b.innerHTML = "<strong>Skeleton map — reduced depth.</strong> Only the core concepts are shown. Use the ✏ Edit map panel to add the supporting concepts you identify from your reading.";
  else if (SKELETON_MODE === "category")
    b.innerHTML = `<strong>Skeleton map — category omission.</strong> All nodes in the <em>${SKELETON_OMITTED}</em> category have been hidden (shown as grey "?" cards). Can you identify what concept belongs in each gap, and why? Use ✏ Edit map to fill them in.`;
  else if (SKELETON_MODE === "hidden-desc")
    b.innerHTML = "<strong>Skeleton map — hidden descriptions.</strong> The structure is complete, but all definitions have been removed. Hover each node and use ✏ Edit map → Nodes → Edit to write your own description before checking against the source.";
})();
 
let expanded = new Set(NODES.filter(n => n.tier <= 1).map(n => n.id));
let depth = 2;
let focusedNode = null;
const H = () => document.getElementById("canvas").clientHeight || 560;
const W = () => document.getElementById("map-col").clientWidth || 700;
 
const svg  = d3.select("#svg");
const root = svg.select("#root");
const el   = root.select("#el");
const nl   = root.select("#nl");
const tip  = document.getElementById("tip");
 
svg.append("defs").append("marker")
  .attr("id","arr").attr("viewBox","0 -4 10 8")
  .attr("refX",10).attr("refY",0).attr("markerWidth",5).attr("markerHeight",5)
  .attr("orient","auto").append("path").attr("d","M0,-4L10,0L0,4")
  .attr("fill","#888780").attr("opacity",0.45);
 
const tierR  = [56, 38, 29, 24];
const tierFS = [13, 12, 11, 10];
let sim, linkSel, nodeSel, labelSel;
 
function visNodes() {
  return NODES.filter(n => {
    if (n.tier === 0) return true;
    if (n.tier > depth) return false;
    return expanded.has(n.id) ||
      EDGES.some(e => expanded.has(e.s) && e.t === n.id) ||
      EDGES.some(e => expanded.has(e.t) && e.s === n.id);
  });
}
function visEdges(vn) {
  const ids = new Set(vn.map(n => n.id));
  return EDGES.filter(e => ids.has(e.s) && ids.has(e.t));
}
 
function applyHighlight(nid) {
  if (!nodeSel || !linkSel) return;
  if (!nid) {
    nodeSel.classed("hl-focus",false).classed("hl-neighbour",false).classed("hl-dim",false);
    linkSel.select("line").classed("hl-active",false).classed("hl-dim",false);
    document.getElementById("btn-clr").style.display = "none";
    return;
  }
  const ve = visEdges(visNodes());
  const neighbours = new Set();
  ve.forEach(e => {
    const sid = typeof e.source==="object"?e.source.id:e.source;
    const tid = typeof e.target==="object"?e.target.id:e.target;
    if (sid===nid) neighbours.add(tid);
    if (tid===nid) neighbours.add(sid);
  });
  nodeSel
    .classed("hl-focus",     d => d.id===nid)
    .classed("hl-neighbour", d => d.id!==nid && neighbours.has(d.id))
    .classed("hl-dim",       d => d.id!==nid && !neighbours.has(d.id));
  linkSel.select("line")
    .classed("hl-active", e => {
      const sid = typeof e.source==="object"?e.source.id:e.source;
      const tid = typeof e.target==="object"?e.target.id:e.target;
      return sid===nid||tid===nid;
    })
    .classed("hl-dim", e => {
      const sid = typeof e.source==="object"?e.source.id:e.source;
      const tid = typeof e.target==="object"?e.target.id:e.target;
      return sid!==nid&&tid!==nid;
    });
  document.getElementById("btn-clr").style.display = "";
}
 
function clearHighlight() { focusedNode=null; applyHighlight(null); }
 
function render() {
  const vn = visNodes();
  const ve = visEdges(vn);
  const links = ve.map(e => ({ source:e.s, target:e.t, r:e.r }));
  if (sim) sim.stop();
 
  // Preserve existing pinned positions for nodes that are already placed
  vn.forEach(n => {
    if (n.fx == null && n._px != null) { n.fx = n._px; n.fy = n._py; }
  });
 
  sim = d3.forceSimulation(vn)
    .force("link", d3.forceLink(links).id(n=>n.id).distance(l => {
      const t = Math.max(
        typeof l.source==="object"?l.source.tier:1,
        typeof l.target==="object"?l.target.tier:1);
      return [140,118,95,80][t]||100;
    }).strength(0.5))
    .force("charge", d3.forceManyBody().strength(n=>[-700,-320,-210,-160][n.tier]||-220))
    .force("center", d3.forceCenter(W()/2, H()/2))
    .force("collision", d3.forceCollide().radius(n=>tierR[n.tier]+14))
    .alphaDecay(0.025)
    .stop();
 
  // Run simulation synchronously to completion, then pin all nodes
  const tickCount = Math.ceil(Math.log(sim.alphaMin()) / Math.log(1 - sim.alphaDecay()));
  for (let i = 0; i < tickCount; i++) sim.tick();
  vn.forEach(n => {
    // Only pin if not already pinned (preserve manual drag positions)
    if (n._px == null) { n.fx = n.x; n.fy = n.y; }
    n._px = n.fx; n._py = n.fy;
  });
 
  el.selectAll("*").remove();
  nl.selectAll("*").remove();
 
  linkSel = el.selectAll("g.eg").data(links).enter().append("g").attr("class","eg");
  linkSel.append("line").attr("class","edge").attr("stroke","#888780")
    .attr("stroke-width",1).attr("marker-end","url(#arr)");
  labelSel = linkSel.append("text").attr("class","edge-label")
    .attr("text-anchor","middle").text(e=>e.r);
 
  // Position edges immediately (no tick needed — positions already set)
  linkSel.select("line")
    .attr("x1",e=>{ const s=typeof e.source==="object"?e.source:vn.find(n=>n.id===e.source); return s?s.x:0; })
    .attr("y1",e=>{ const s=typeof e.source==="object"?e.source:vn.find(n=>n.id===e.source); return s?s.y:0; })
    .attr("x2",e=>{
      const s=typeof e.source==="object"?e.source:vn.find(n=>n.id===e.source);
      const t=typeof e.target==="object"?e.target:vn.find(n=>n.id===e.target);
      if(!s||!t)return 0;
      const dx=t.x-s.x,dy=t.y-s.y,d=Math.sqrt(dx*dx+dy*dy)||1;
      return t.x-dx/d*(tierR[t.tier]+4);
    })
    .attr("y2",e=>{
      const s=typeof e.source==="object"?e.source:vn.find(n=>n.id===e.source);
      const t=typeof e.target==="object"?e.target:vn.find(n=>n.id===e.target);
      if(!s||!t)return 0;
      const dx=t.x-s.x,dy=t.y-s.y,d=Math.sqrt(dx*dx+dy*dy)||1;
      return t.y-dy/d*(tierR[t.tier]+4);
    });
  labelSel
    .attr("x",e=>{
      const s=typeof e.source==="object"?e.source:vn.find(n=>n.id===e.source);
      const t=typeof e.target==="object"?e.target:vn.find(n=>n.id===e.target);
      return s&&t?(s.x+t.x)/2:0;
    })
    .attr("y",e=>{
      const s=typeof e.source==="object"?e.source:vn.find(n=>n.id===e.source);
      const t=typeof e.target==="object"?e.target:vn.find(n=>n.id===e.target);
      return s&&t?(s.y+t.y)/2-4:0;
    });
 
  nodeSel = nl.selectAll("g.node-g").data(vn, n=>n.id).enter().append("g").attr("class","node-g");
 
  nodeSel.each(function(n) {
    const g=d3.select(this), r=tierR[n.tier], fs=tierFS[n.tier];
    const effectiveType = n.skeleton ? "skeleton" : n.type;
    const fill=typeLight[effectiveType]||"#f0efe8", stroke=typeStroke[effectiveType]||"#777";
    g.append("rect").attr("class","node-rect")
      .attr("x",-r).attr("y",-r*0.62).attr("width",r*2).attr("height",r*1.24)
      .attr("rx",5).attr("fill",fill).attr("stroke",stroke)
      .attr("stroke-width",n.tier===0?2:1)
      .attr("stroke-dasharray", n.skeleton ? "4,2" : null);
    const words=n.label.split(" "), lh=fs*1.1;
    if (words.length<=2) {
      g.append("text").attr("class","node-text").attr("text-anchor","middle")
        .attr("dominant-baseline","middle").attr("font-size",fs)
        .attr("font-weight",n.tier===0?500:400).attr("fill",stroke).text(n.label);
    } else if (words.length<=4) {
      const m=Math.ceil(words.length/2);
      g.append("text").attr("class","node-text").attr("text-anchor","middle")
        .attr("y",-lh*0.5).attr("font-size",fs-1).attr("font-weight",n.tier===0?500:400)
        .attr("fill",stroke).text(words.slice(0,m).join(" "));
      g.append("text").attr("class","node-text").attr("text-anchor","middle")
        .attr("y",lh*0.5).attr("font-size",fs-1).attr("fill",stroke)
        .text(words.slice(m).join(" "));
    } else {
      const t=Math.ceil(words.length/3);
      [words.slice(0,t),words.slice(t,2*t),words.slice(2*t)].forEach((w,i)=>{
        g.append("text").attr("class","node-text").attr("text-anchor","middle")
          .attr("y",(i-1)*lh).attr("dominant-baseline","middle")
          .attr("font-size",fs-2).attr("font-weight",n.tier===0?500:400)
          .attr("fill",stroke).text(w.join(" "));
      });
    }
 
    // ── Pencil edit button (top-right of node, visible on hover) ──
    const bw=18, bh=14, bx=r-bw+2, by=-r*0.62-2;
    const eb=g.append("g").attr("class","node-edit-btn")
      .attr("transform",`translate(${bx},${by})`)
      .on("click",(ev)=>{ ev.stopPropagation(); openEditNode(n.id); });
    eb.append("rect").attr("width",bw).attr("height",bh).attr("rx",3)
      .attr("fill","#fff").attr("stroke","#b4b2a9").attr("stroke-width",0.5);
    eb.append("text").attr("x",bw/2).attr("y",bh/2+1)
      .attr("text-anchor","middle").attr("dominant-baseline","middle")
      .attr("font-size",9).attr("fill","#534AB7").attr("pointer-events","none").text("✎");
  });
 
  nodeSel.attr("transform",n=>`translate(${n.x},${n.y})`);
 
  let clickTimer = null;
  nodeSel
    .on("click",(ev,n)=>{
      ev.stopPropagation();
      if (clickTimer) { clearTimeout(clickTimer); clickTimer=null; return; }
      clickTimer = setTimeout(()=>{
        clickTimer=null;
        if (focusedNode===n.id) { focusedNode=null; applyHighlight(null); }
        else { focusedNode=n.id; applyHighlight(n.id); }
      }, 220);
    })
    .on("dblclick",(ev,n)=>{
      if (clickTimer) { clearTimeout(clickTimer); clickTimer=null; }
      ev.stopPropagation();
      if(expanded.has(n.id)) expanded.delete(n.id); else expanded.add(n.id);
      focusedNode=null; render();
    })
    .on("mousemove",(ev,n)=>{
      const rect=document.getElementById("canvas").getBoundingClientRect();
      const x=ev.clientX-rect.left+14, y=ev.clientY-rect.top-20;
      tip.innerHTML=`<strong style="font-size:12.5px">${n.label}</strong><br><span style="color:#5f5e5a">${n.desc}</span>`;
      tip.style.left=Math.min(x,rect.width-220)+"px";
      tip.style.top=Math.max(y-50,6)+"px";
      tip.style.opacity=1;
    })
    .on("mouseleave",()=>{ tip.style.opacity=0; });
 
  svg.on("click", ()=>{ focusedNode=null; applyHighlight(null); });
 
  const drag=d3.drag()
    .on("start",(ev,n)=>{ n.fx=n.x; n.fy=n.y; })
    .on("drag",(ev,n)=>{ n.fx=ev.x; n.fy=ev.y; n._px=ev.x; n._py=ev.y;
      nodeSel.filter(d=>d.id===n.id).attr("transform",`translate(${ev.x},${ev.y})`);
      // update edges live during drag
      linkSel.select("line")
        .attr("x1",e=>{ const s=typeof e.source==="object"?e.source:vn.find(x=>x.id===e.source); return s?s.fx??s.x:0; })
        .attr("y1",e=>{ const s=typeof e.source==="object"?e.source:vn.find(x=>x.id===e.source); return s?s.fy??s.y:0; })
        .attr("x2",e=>{
          const s=typeof e.source==="object"?e.source:vn.find(x=>x.id===e.source);
          const t=typeof e.target==="object"?e.target:vn.find(x=>x.id===e.target);
          if(!s||!t)return 0;
          const sx=s.fx??s.x,sy=s.fy??s.y,tx=t.fx??t.x,ty=t.fy??t.y;
          const dx=tx-sx,dy=ty-sy,d=Math.sqrt(dx*dx+dy*dy)||1;
          return tx-dx/d*(tierR[t.tier]+4);
        })
        .attr("y2",e=>{
          const s=typeof e.source==="object"?e.source:vn.find(x=>x.id===e.source);
          const t=typeof e.target==="object"?e.target:vn.find(x=>x.id===e.target);
          if(!s||!t)return 0;
          const sx=s.fx??s.x,sy=s.fy??s.y,tx=t.fx??t.x,ty=t.fy??t.y;
          const dx=tx-sx,dy=ty-sy,d=Math.sqrt(dx*dx+dy*dy)||1;
          return ty-dy/d*(tierR[t.tier]+4);
        });
      labelSel
        .attr("x",e=>{
          const s=typeof e.source==="object"?e.source:vn.find(x=>x.id===e.source);
          const t=typeof e.target==="object"?e.target:vn.find(x=>x.id===e.target);
          return s&&t?((s.fx??s.x)+(t.fx??t.x))/2:0;
        })
        .attr("y",e=>{
          const s=typeof e.source==="object"?e.source:vn.find(x=>x.id===e.source);
          const t=typeof e.target==="object"?e.target:vn.find(x=>x.id===e.target);
          return s&&t?((s.fy??s.y)+(t.fy??t.y))/2-4:0;
        });
    })
    .on("end",(ev,n)=>{ n._px=n.fx; n._py=n.fy; }); // keep pinned
  nodeSel.call(drag);
 
  if (focusedNode) setTimeout(()=>applyHighlight(focusedNode), 0);
}
 
const zoom=d3.zoom().scaleExtent([0.3,2.5])
  .on("zoom",ev=>root.attr("transform",ev.transform));
svg.call(zoom);
 
function resetView(){ svg.transition().duration(300).call(zoom.transform,d3.zoomIdentity); }
function relayout(){
  // Clear all pinned positions so the simulation re-computes layout from scratch
  NODES.forEach(n=>{ n.fx=null; n.fy=null; n._px=null; n._py=null; });
  render();
}
function expandAll(){ NODES.forEach(n=>expanded.add(n.id)); depth=3;
  document.getElementById("dslider").value=3; document.getElementById("dlabel").textContent=3; render(); }
function collapseToRoot(){ expanded=new Set([NODES[0].id]); depth=1;
  document.getElementById("dslider").value=1; document.getElementById("dlabel").textContent=1; render(); }
function setDepth(v){
  depth=v; document.getElementById("dlabel").textContent=v;
  if(v===1) expanded=new Set([NODES[0].id]);
  if(v===2) NODES.filter(n=>n.tier<=1).forEach(n=>expanded.add(n.id));
  if(v===3) NODES.forEach(n=>expanded.add(n.id));
  render();
}
 
// ── Print ─────────────────────────────────────────────────────────────────────
function doPrint() {
  // 1. Stop simulation so positions are stable
  if (sim) sim.stop();
 
  // 2. Clear any highlight state
  if (nodeSel)  nodeSel.classed("hl-focus",false).classed("hl-neighbour",false).classed("hl-dim",false);
  if (linkSel)  linkSel.select("line").classed("hl-active",false).classed("hl-dim",false);
 
  // 3. Compute a tight bounding box from the raw simulation node coordinates.
  //    The clone will strip the zoom/pan transform, so we work in simulation space.
  const vn = visNodes();
  const pad = 70; // padding around the outermost nodes (px in simulation space)
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  vn.forEach(n => {
    const r = tierR[n.tier] || 30;
    minX = Math.min(minX, n.x - r - pad);
    minY = Math.min(minY, n.y - r - pad);
    maxX = Math.max(maxX, n.x + r + pad);
    maxY = Math.max(maxY, n.y + r + pad);
  });
  // Fallback if no nodes are visible
  if (!isFinite(minX)) { minX=0; minY=0; maxX=800; maxY=560; }
  const vbW = maxX - minX;
  const vbH = maxY - minY;
 
  // 4. Clone the live SVG, strip zoom/pan, apply tight viewBox
  const liveSvg = document.getElementById("svg");
  const svgClone = liveSvg.cloneNode(true);
  svgClone.querySelector("#root").removeAttribute("transform");
  svgClone.setAttribute("viewBox", `${minX} ${minY} ${vbW} ${vbH}`);
  svgClone.setAttribute("width",  "100%");
  svgClone.setAttribute("height", "auto");
  // Force edge strokes visible in the static clone
  svgClone.querySelectorAll(".edge").forEach(el => { el.style.strokeOpacity = "0.55"; });
  // Remove any dim/focus classes that would fade nodes in print
  svgClone.querySelectorAll(".node-g").forEach(el => {
    el.classList.remove("hl-focus","hl-neighbour","hl-dim");
  });
  svgClone.querySelectorAll("line").forEach(el => {
    el.classList.remove("hl-active","hl-dim");
  });
 
  // 5. Write clone into #print-map with a title
  const printMap = document.getElementById("print-map");
  printMap.innerHTML = "";
  const titleEl = document.createElement("div");
  titleEl.style.cssText = "font-family:system-ui,sans-serif;font-size:13pt;font-weight:600;padding:10px 0 4px";
  titleEl.textContent = document.querySelector("h1").textContent;
  printMap.appendChild(titleEl);
  printMap.appendChild(svgClone);
 
  // 6. Build definitions page, then print
  buildPrintView();
  window.print();
}
 
function buildPrintView() {
  // Meta line
  document.getElementById("print-meta").textContent =
    `MAP_TITLE — ${NODES.length} concepts, ${EDGES.length} relationships`;
 
  // Skeleton note
  const sn = document.getElementById("print-skeleton-note");
  if (SKELETON_MODE !== "none") {
    sn.style.display = "block";
    if (SKELETON_MODE === "depth")
      sn.textContent = "Skeleton map (reduced depth): core concepts only. Fill in the supporting concepts you identify from your reading.";
    else if (SKELETON_MODE === "category")
      sn.textContent = `Skeleton map (category omission — ${SKELETON_OMITTED} hidden): grey entries indicate missing concepts. Write the concept you think belongs in each gap.`;
    else if (SKELETON_MODE === "hidden-desc")
      sn.textContent = "Skeleton map (hidden descriptions): write your own definition for each concept in the space provided.";
  }
 
  // Definitions — sorted by tier then label (increasing depth)
  const sorted = [...NODES].sort((a,b) => a.tier - b.tier || a.label.localeCompare(b.label));
  const tierLabel = ["Root concept", "Primary concept", "Secondary concept", "Peripheral concept"];
  const container = document.getElementById("print-nodes");
  container.innerHTML = "";
 
  sorted.forEach(n => {
    const isSkeleton   = n.skeleton;
    const isHiddenDesc = SKELETON_MODE === "hidden-desc";
    const card = document.createElement("div");
    card.className = "pnode";
    const stroke = isSkeleton ? "#B0AEA8" : (typeStroke[n.type] || "#888");
    card.style.borderLeftColor = stroke;
 
    card.innerHTML =
      `<div class="pnode-label" style="color:${stroke}">${isSkeleton ? "? (hidden concept)" : n.label}</div>` +
      `<div class="pnode-type">${tierLabel[n.tier] || ""} · ${isSkeleton ? "hidden" : n.type}</div>` +
      (isSkeleton
        ? `<div class="pnode-fill">What concept belongs here? Why?<br><br></div>`
        : isHiddenDesc
          ? `<div class="pnode-fill">Define this concept in your own words:<br><br></div>`
          : `<div class="pnode-desc">${n.desc}</div>`);
    container.appendChild(card);
  });
}
 
// ── Editor ────────────────────────────────────────────────────────────────────
function toggleEditor() {
  const w=document.getElementById("editor-wrap"), btn=document.getElementById("btn-edit");
  const hidden=w.style.display==="none";
  w.style.display=hidden?"block":"none";
  btn.classList.toggle("active-btn",hidden);
  if(hidden){refreshNodeList();refreshEdgeList();populateNodeSelects();}
}
function openEditor() {
  // Ensure panel is open (call from pencil icon or any trigger)
  const w=document.getElementById("editor-wrap"), btn=document.getElementById("btn-edit");
  if(w.style.display==="none"){
    w.style.display="block";
    btn.classList.add("active-btn");
    refreshNodeList();refreshEdgeList();populateNodeSelects();
  }
}
function showTab(name) {
  document.querySelectorAll(".epanel").forEach(p=>p.classList.remove("on"));
  document.querySelectorAll(".etab").forEach(b=>b.classList.remove("on"));
  document.getElementById("tab-"+name).classList.add("on");
  const tabs={"nodes":0,"edges":1,"add-node":2,"add-edge":3};
  document.querySelectorAll(".etab")[tabs[name]].classList.add("on");
  if(name==="add-edge") populateNodeSelects();
}
function genId(label){return label.toLowerCase().replace(/[^a-z0-9]+/g,"_").slice(0,20)+"_"+Math.random().toString(36).slice(2,6);}
function refreshNodeList(){
  const list=document.getElementById("node-list"); list.innerHTML="";
  NODES.forEach(n=>{
    const row=document.createElement("div"); row.className="nrow";
    row.innerHTML=`<span class="nrow-label">${n.skeleton?"? "+n.id:n.label}</span>
      <span class="nrow-type">${n.type}</span><span class="nrow-tier">T${n.tier}</span>
      <button class="btn-sm" onclick="openEditNode('${n.id}')">Edit</button>
      ${n.tier===0?"":`<button class="btn-sm btn-del" onclick="deleteNode('${n.id}')">Delete</button>`}`;
    list.appendChild(row);
  });
}
function refreshEdgeList(){
  const list=document.getElementById("edge-list"); list.innerHTML="";
  EDGES.forEach((e,i)=>{
    const sn=NODES.find(n=>n.id===e.s),tn=NODES.find(n=>n.id===e.t); if(!sn||!tn)return;
    const row=document.createElement("div"); row.className="erow";
    row.innerHTML=`<span class="erow-nodes">${sn.label}</span>
      <span class="erow-rel">→ ${e.r} →</span>
      <span class="erow-nodes">${tn.label}</span>
      <button class="btn-sm btn-del" onclick="deleteEdge(${i})">Delete</button>`;
    list.appendChild(row);
  });
  if(!EDGES.length) list.innerHTML='<p style="font-size:12px;color:#aaa;padding:4px">No edges yet.</p>';
}
function populateNodeSelects(){
  ["ae-source","ae-target"].forEach(id=>{
    const sel=document.getElementById(id);
    sel.innerHTML=NODES.map(n=>`<option value="${n.id}">${n.label}</option>`).join("");
  });
}
let editingNodeId=null;
 
function openEditNode(id){
  clearEditingRing();
  editingNodeId=id; const n=NODES.find(x=>x.id===id);
  document.getElementById("en-label").value=n.label;
  document.getElementById("en-desc").value=n.desc;
  document.getElementById("en-type").value=n.type;
  document.getElementById("en-tier").value=n.tier;
  const banner=document.getElementById("edit-node-banner");
  const stroke=typeStroke[n.type]||"#534AB7";
  const light=typeLight[n.type]||"#EEEDFE";
  banner.style.display="block";
  banner.style.borderLeftColor=stroke;
  banner.style.background=light;
  banner.style.color=stroke;
  banner.textContent="Editing: "+n.label;
  openEditor();
  showTab("edit-node");
  if(nodeSel) nodeSel.filter(d=>d.id===id).classed("node-editing",true);
  setTimeout(()=>{ try{ document.getElementById("en-label").focus(); document.getElementById("en-label").select(); }catch(e){} },50);
}
 
function clearEditingRing(){
  if(nodeSel) nodeSel.classed("node-editing",false);
  const banner=document.getElementById("edit-node-banner");
  if(banner) banner.style.display="none";
}
 
function saveEditNode(){
  const n=NODES.find(x=>x.id===editingNodeId);
  n.label=document.getElementById("en-label").value.trim()||n.label;
  n.desc =document.getElementById("en-desc").value.trim()||n.desc;
  n.type =document.getElementById("en-type").value.trim()||n.type;
  n.tier =+document.getElementById("en-tier").value;
  n.skeleton=false;
  clearEditingRing();
  render(); showTab("nodes"); refreshNodeList();
}
function deleteNode(id){
  if(!confirm("Delete this node and all its edges?"))return;
  NODES=NODES.filter(n=>n.id!==id); EDGES=EDGES.filter(e=>e.s!==id&&e.t!==id);
  expanded.delete(id); if(focusedNode===id){focusedNode=null;}
  if(editingNodeId===id){ editingNodeId=null; clearEditingRing(); }
  render(); refreshNodeList(); refreshEdgeList();
}
function addNode(){
  const label=document.getElementById("an-label").value.trim();
  const desc =document.getElementById("an-desc").value.trim();
  const type =document.getElementById("an-type").value.trim();
  const tier =+document.getElementById("an-tier").value;
  const status=document.getElementById("status-add-node");
  if(!label){status.textContent="Please enter a label.";status.style.color="#993C1D";return;}
  const id=genId(label);
  NODES.push({id,label,tier,type:type||"concept",desc:desc||label});
  expanded.add(id); render(); refreshNodeList();
  document.getElementById("an-label").value="";
  document.getElementById("an-desc").value="";
  document.getElementById("an-type").value="";
  document.getElementById("an-tier").value="2";
  status.textContent="Node added ✓";status.style.color="#0F6E56";
  setTimeout(()=>status.textContent="",2500);
}
function addEdge(){
  const s=document.getElementById("ae-source").value;
  const t=document.getElementById("ae-target").value;
  const r=document.getElementById("ae-rel").value.trim();
  const status=document.getElementById("status-add-edge");
  if(!r){status.textContent="Please enter a relationship label.";status.style.color="#993C1D";return;}
  if(s===t){status.textContent="Source and target must differ.";status.style.color="#993C1D";return;}
  EDGES.push({s,t,r}); render(); refreshEdgeList();
  document.getElementById("ae-rel").value="";
  status.textContent="Edge added ✓";status.style.color="#0F6E56";
  setTimeout(()=>status.textContent="",2500);
}
function deleteEdge(i){EDGES.splice(i,1);render();refreshEdgeList();}
 
// ── Download updated file ─────────────────────────────────────────────────────
function downloadHTML() {
  // Serialise current NODES and EDGES as compact JSON
  const nodesJSON = JSON.stringify(NODES, null, 2);
  const edgesJSON = JSON.stringify(EDGES, null, 2);
 
  // Take the current page HTML and substitute the two array literals in-place.
  // The arrays are always written as:
  //   let NODES = [...];
  //   let EDGES = [...];
  // We replace from the opening "[" to the matching closing "];" using a
  // regex that matches across newlines.
  let html = document.documentElement.outerHTML;
 
  // Replace NODES array
  html = html.replace(
    /(let NODES\s*=\s*)\[[\s\S]*?\];/,
    (_, prefix) => `${prefix}${nodesJSON};`
  );
  // Replace EDGES array
  html = html.replace(
    /(let EDGES\s*=\s*)\[[\s\S]*?\];/,
    (_, prefix) => `${prefix}${edgesJSON};`
  );
 
  // Derive a filename from the page title
  const slug = document.querySelector("h1").textContent
    .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  const filename = `${slug}-edited.html`;
 
  // Trigger download
  const blob = new Blob(["<!DOCTYPE html>\n" + html], {type: "text/html"});
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}
 
render();
</script>
</body>
</html>
```
 
### Filling in the template placeholders
 
**`NODES_DATA`** — replace with your node array literal, e.g.:
```js
[
  {id:"hec", label:"Historically effected consciousness", tier:0, type:"core",
   desc:"The central claim: understanding is always shaped by the history that preceded it."},
  ...
]
```
 
**`EDGES_DATA`** — replace with your edge array literal, e.g.:
```js
[
  {s:"hec", t:"trad", r:"constituted by"},
  ...
]
```
 
**`SKELETON_MODE_VALUE`** — replace with one of: `"none"`, `"depth"`, `"category"`, `"hidden-desc"`.
 
**`SKELETON_OMITTED_VALUE`** — replace with the display name of the omitted category (e.g. `"Foils / critiques"`), or `""` if not applicable.
 
**`TYPE_STROKE_MAP`**, **`TYPE_LIGHT_MAP`**, **`TYPE_DARK_MAP`** — replace with JS object
literals using your actual type names as keys. Example for a philosophy text:
```js
// typeStroke
{core:"#534AB7", struct:"#0F6E56", thinker:"#185FA5", foil:"#993C1D", impl:"#854F0B"}
 
// typeLight
{core:"#EEEDFE", struct:"#E1F5EE", thinker:"#E6F1FB", foil:"#FAECE7", impl:"#FAEEDA"}
 
// typeDark  (unused in standalone HTML but keep for future dark-mode use)
{core:"#AFA9EC", struct:"#5DCAA5", thinker:"#85B7EB", foil:"#F0997B", impl:"#EF9F27"}
```
 
**`LEGEND_ITEMS`** — replace with `<div class="li">` entries for each type:
```html
<div class="li"><div class="ld" style="background:#534AB7"></div>Central concept</div>
<div class="li"><div class="ld" style="background:#0F6E56"></div>Structural concept</div>
```
 
**`MAP_TITLE`** — short descriptive title used in both the `<title>` tag and the `<h1>`,
e.g. `"Gadamer — Historically Effected Consciousness"`.
 
---
 
## Step 4 — Output
 
Save the completed HTML to `/mnt/user-data/outputs/<slug>.html` where `<slug>` is a
kebab-case version of the map title. Then call `present_files` with that path.
 
Do not display the HTML inline in chat — it is a standalone file for distribution.
After presenting the file, write a brief 2–3 sentence summary of the map's structure
(how many nodes, tiers, the main conceptual clusters). Then offer the instructor
structured editing guidance — paste the following block verbatim, substituting actual
node labels from the map you just generated into the examples:
 
---
 
**Want to adjust the map before sharing it?** Here's what I can change:
 
- **Add a node** — e.g. "Add a tier-2 node called 'X' connected to '[node]' with the relationship 'grounds'"
- **Remove a node** — e.g. "Remove the node '[node]' and its edges"
- **Edit a label or description** — e.g. "Rename '[node]' to '…'" or "Update the tooltip for '[node]' to say …"
- **Change a node's tier** — e.g. "Promote '[node]' to tier 1"
- **Add an edge** — e.g. "Add an edge from '[node A]' to '[node B]' labelled 'depends on'"
- **Remove an edge** — e.g. "Remove the edge between '[node A]' and '[node B]'"
- **Change an edge label** — e.g. "Change the edge from '[node A]' to '[node B]' to say 'contrasts with'"
Just describe what you'd like and I'll update the file.
 
---
 
## Step 5 — Instructor edits (if requested)
 
If the instructor asks for changes to a previously generated map, read the existing
HTML file from `/mnt/user-data/outputs/` (use `view` or `bash cat`), locate the
`NODES` and `EDGES` array literals in the `<script>` block, apply the requested
changes directly to those arrays using `str_replace`, save to the same path, and call
`present_files` again. Do not regenerate the whole map from scratch — preserve all
existing nodes, edges, ids, and styling. Confirm the change in one sentence after
presenting the file.
 
---
 
## Quality checklist
 
Before saving, verify:
- [ ] Exactly one tier-0 node
- [ ] Every non-skeleton node has a non-empty `desc` written for a student reader
- [ ] Edge labels are verb phrases (2–4 words), not nouns
- [ ] All node `type` values have corresponding entries in the three colour maps
- [ ] `LEGEND_ITEMS` matches the types actually used
- [ ] The file is self-contained (D3 loaded from cdnjs CDN, no other external dependencies)
- [ ] Total node count is between 18 and 30 (reduced-depth skeleton may be fewer)
- [ ] `MAP_TITLE` is set in both `<title>` and `<h1>`
- [ ] `NODES` and `EDGES` are declared with `let` (not `const`) so the editor can mutate them
- [ ] `SKELETON_MODE` and `SKELETON_OMITTED` are set correctly for the chosen mode
- [ ] For category omission: all nodes of the omitted type have `skeleton: true`, `label: "?"`, and a fill-in `desc`
- [ ] The `🖨 Print` button calls `doPrint()` (not `window.print()` directly)
- [ ] `doPrint()` freezes the simulation, clones the live SVG into `#print-map`, forces edge labels visible, then calls `window.print()`
- [ ] `buildPrintView()` is called inside `doPrint()`, not inside `render()`
- [ ] `#print-map` (page 1) and `#print-view` (page 2) are both present in the HTML body
- [ ] `@media print` hides `#layout` and shows `#print-map` on page 1, then `#print-view` with `break-before: page` on page 2
- [ ] Layout uses `#layout` flex container with `#map-col` (flex:1) and `#sidebar` (width:280px)
- [ ] Edge labels have `opacity: 1` by default (always visible) — no `.vis` class toggling needed
- [ ] Nodes have a `.node-edit-btn` pencil icon group that appears on hover
- [ ] Clicking the pencil icon calls `openEditNode(id)` which opens the panel, populates fields, shows the coloured `#edit-node-banner`, adds `.node-editing` ring to the node, and focuses the label input
- [ ] `clearEditingRing()` removes `.node-editing` from all nodes and hides `#edit-node-banner`; called on Save, Cancel, and Delete
- [ ] `relayout()` clears `_px`/`_py`/`fx`/`fy` on all nodes and calls `render()` to re-run the simulation
- [ ] Dragging a node updates `_px`/`_py` to persist its new position across re-renders
