# FAVR portal — preservation inventory

This inventory was taken before the December 2026 visual redesign. Every item below must still exist and work after the redesign. `tests/` in the build workspace checks each one automatically. Status after redesign: **all preserved** (see "Redesign mapping").

## 1. Sections (7, navigable, hash-routed)
| # | id | Name |
|---|----|------|
| 01 | `#vision` | Vision |
| 02 | `#framework` | Framework |
| 03 | `#instruction` | Instructional Implementation |
| 04 | `#product` | Technology |
| 05 | `#research` | Research & Validation |
| 06 | `#demos` | Demonstration Library |
| 07 | `#meeting` | Technical Discussion |
| 08 | `#literature` | Literature & Research Intelligence (added December 2026) |

## 2. Documentation
- `docs/index.html`: documentation library
- `docs/executive-summary.html`: 01 Executive Summary
- `docs/foundational-framework.html`: 02 Foundational Framework Documentation (13 sections + differentiator)
- `docs/technical-specification.html`: 03 Technical Product Specification (20 sections + current basis table)
- `docs/research-protocol.html`: 04 Research & Validation Protocol (28 sections)
- `docs/research-initiative.html`: 05 Research Initiative Overview (6 sections)
- `docs/models.html`: gallery of the 10 original model figures
- `docs/files/FAVR-founder-documentation.pdf`: source PDF
- In-portal Layer-3 text: operational definitions, 10 design principles, supporting frameworks, curriculum map, VOICE, production & evidence architecture, acceptance criteria, technical requirements & risks, development phases, hypotheses & measures, validation/analysis/ethics, open technical questions

## 3. Interactive components
| Component | Element ids | Functions / handlers |
|---|---|---|
| Section navigation | `#nav`, `nav-<id>` buttons | `go(id)`, nav `onclick` |
| Previous / next + position | `#prev`, `#next`, `#position` | `onclick`, ←/→ `keydown` |
| Hash deep links | `location.hash` | `hashchange`, `load` → `toTop()` |
| FAVR component explorer | `#pillars` (tablist) | `buildExplorer()`, `show(i)`, arrow-key `onkeydown` |
| Context switcher (Student / Employee / Trainee) | `#ctxbtns`, `#ctxview` | `buildContexts()` |
| 10 design principles | `#principles` | render |
| Instructional environments | `#modes` | render |
| 14-lesson sample curriculum with demo links | `#curriculum` | `openDemoById(id)` |
| VOICE layers | `#voice` | render |
| Eight modules (+ spec links) | `#modules` | `cards()` |
| Safeguard simulator (FC/SC/AA/IT) | `#modebuttons`, `#modelabel`, `#response`, `#permissions` | `mode(i)` |
| Development phases | `#phases` | render |
| Hypotheses H1–H8 | `#hypotheses` | render |
| Assisted–independent score explorer | `#scores`, `#s0–#s3`, `#o0–#o3`, `#b0–#b3`, `#gap0–1`, `#interpret`, `#reset` | `update()`, `oninput`, reset `onclick` |
| 12-month research timeline | `#timeline` | render |
| Demo library | `#demo-list`, `#demo-view`, `DEMOS` array | `openDemo(d)`, desktop/mobile toggle, close |
| Local HTML preview (sandboxed) | `#localfile`, `#localpreview` | `onchange`, `URL.createObjectURL` |
| Meeting notes | `#questions` (`#q0–#q9`), `#saveNotes`, `#copyNotes`, `#copyStatus` | download `.txt`, `notesText()`, clipboard, `beforeunload` guard |
| Open technical questions | `#openq` | render |
| Model lightbox | `[data-model]` buttons | `assets/lightbox.js` dialog |

## 3b. Literature & Research Intelligence (section 08)
| Component | Element ids | Functions |
|---|---|---|
| Overview metrics + reading progress | `#litTotal`, `#litP1`, `#litDone`, `#litStageBar` | `overview()` |
| Library search, 7 filters, sort | `#litSearch`, `#fComp`, `#fCat`, `#fClass`, `#fType`, `#fYear`, `#fPri`, `#fStatus`, `#fSort`, `#litList` | `filtered()`, `renderLibrary()` |
| Publication detail (12 parts, editable) | `#litDialog`, `#ldBody`; deep link `#favr-###` | `openLit(id)` |
| Priority reading list | `#litReading` | `renderReading()` |
| Interdisciplinary research map | `#litMap` | `renderMap()` |
| Alignment matrix (FAVR / modules / hypotheses) | `#litMatrix`, `#mxMode` | `renderMatrix()` |
| Comparators, prior art, disagreements | `#litComparators`, `#litPrior`, `#litCandidates`, `#litDisagree` | `renderComparators()` |
| Skill-formation study charts (FAVR-010) | `#skQuiz`, `#skTime`, `#skPatterns`, `#skMetric` | `barsV()`, `drawPatterns()` |
| Traceability dashboard + revision log | `#trDim`, `#trGrid`, `#trDetail`, `#trRevisions` | `renderTrace()` |
| Gaps, questions, citation checks | `#litQuestions`, `#litGaps`, `#litVerify` | `renderGaps()` |
| Add publication | `#litAdd`, `#addForm` | next permanent ID |
| Export / import / copy / reset | `#litExportJson`, `#litExportCsv`, `#litCopyJson`, `#litImport`, `#litReset` | localStorage key `favr-literature-v1` |

Data: `literature/register.js` (seed, generated), `literature/FAVR_Literature_Register.json|.csv|.xlsx` (originals).

## 4. Embedded HTML experiences (byte-identical to founder originals)
- `demos/genai101-session4-how-an-llm-works.html`
- `demos/paace-l2s2-website-discernment.html`
- `demos/lesson3-intentional-ai.html`
- `demos/my-story-my-decisions.html`

Embed: isolated iframe, `sandbox="allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox"` (no same-origin). Local preview: `sandbox="allow-scripts"`.

## 5. Supporting materials
`demos/materials/`: GenAI 101 slides (PDF), PAACE lesson plan (PDF + .docx), PAACE student work exemplar, My Story reading & notes, My Story student work exemplar. `assets/models/`: 10 original model PNGs.

## Redesign mapping
Every function above keeps its element ids. The redesign adds: hero + F/A/V/R entry cards; presentation mode (progress bar, floating controls, `P` / `Esc`); three-layer sections; interconnected framework map with five facets per component; environment cards; instructor/learner dashboard; module system map with spec detail; extended simulator (rationale + human contributions); AIPG bar chart; constructs/measures tabs; assessment schedule; interactive roadmap; validation metrics; demo full-screen launch and external registry (`demos/library.js`); notes autosave within the tab, Markdown export and clear.
