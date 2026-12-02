/* FAVR portal — interactions (December 2026 redesign).
   Preserves every function in INVENTORY.md: seven hash-routed sections, prev/next, keyboard navigation,
   FAVR explorer, context switcher, environments, curriculum, VOICE, modules, safeguard simulator,
   development phases, hypotheses, score explorer, research timeline, demo library, local preview and
   session-local meeting notes. Adds presentation mode and the dashboard interactions. No dependencies. */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var DATA = window.FAVR_DATA || {};
var DEMOS = window.FAVR_DEMOS || [];
var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= Navigation ================= */
var sections = [['vision', 'Vision'], ['framework', 'Framework'], ['instruction', 'Instruction'], ['product', 'Technology'], ['research', 'Research'], ['demos', 'Demos'], ['meeting', 'Discussion'], ['literature', 'Literature']];
var longNames = ['Vision', 'Framework', 'Instructional Implementation', 'Technology', 'Research & Validation', 'Demonstration Library', 'Technical Discussion', 'Literature & Research Intelligence'];
var current = 0;
function toTop() { try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); } catch (e) { window.scrollTo(0, 0); } }
function go(id, keepScroll) {
  var n = sections.findIndex(function (x) { return x[0] === id; });
  if (n < 0) n = 0;
  current = n;
  sections.forEach(function (s, i) {
    $(s[0]).hidden = i !== n;
    $('nav-' + s[0]).setAttribute('aria-current', i === n ? 'true' : 'false');
  });
  $('position').textContent = (n + 1) + ' / ' + sections.length + ' · ' + longNames[n];
  $('prev').disabled = n === 0;
  $('next').disabled = n === sections.length - 1;
  $('next').textContent = n < sections.length - 1 ? sections[n + 1][1] + ' →' : 'End of briefing';
  $('prev').textContent = n > 0 ? '← ' + sections[n - 1][1] : '← Previous';
  $('progressBar').style.width = ((n + 1) / sections.length * 100) + '%';
  updatePresentBar();
  try { history.replaceState(null, '', '#' + sections[n][0]); } catch (e) {}
  var navEl = $('nav'), navBtn = $('nav-' + sections[n][0]);
  if (navBtn && navEl.scrollWidth > navEl.clientWidth) {
    var l = navBtn.offsetLeft - navEl.offsetLeft;
    if (l < navEl.scrollLeft || l + navBtn.offsetWidth > navEl.scrollLeft + navEl.clientWidth) navEl.scrollLeft = l - 16;
  }
  if (!keepScroll) toTop();
}
window.go = go;
sections.forEach(function (s, i) {
  var b = document.createElement('button');
  b.id = 'nav-' + s[0];
  b.innerHTML = '<span class="num">0' + (i + 1) + '</span>' + s[1];
  b.title = longNames[i];
  b.onclick = function () { go(s[0]); };
  $('nav').append(b);
});
function step(d) { var n = current + d; if (n >= 0 && n < sections.length) go(sections[n][0]); }
$('prev').onclick = function () { step(-1); };
$('next').onclick = function () { step(1); };
document.addEventListener('keydown', function (e) {
  var t = e.target, tag = (t && t.tagName) || '';
  if (/INPUT|TEXTAREA|SELECT/.test(tag) || (t && t.isContentEditable) || e.altKey || e.ctrlKey || e.metaKey) return;
  if (t && t.getAttribute && /^(tab|radio)$/.test(t.getAttribute('role') || '')) return;
  if (document.querySelector('dialog[open]')) return;
  if (e.key === 'ArrowRight') step(1);
  else if (e.key === 'ArrowLeft') step(-1);
  else if (e.key === 'p' || e.key === 'P') setPresenting(!document.body.classList.contains('presenting'));
  else if (e.key === 'Escape' && document.body.classList.contains('presenting')) setPresenting(false);
});
window.addEventListener('hashchange', function () {
  var h = location.hash.slice(1);
  if (/^favr-\d+$/i.test(h)) { if (window.openLit) { go('literature', true); window.openLit(h.toUpperCase()); } return; }
  if (h && h !== sections[current][0] && sections.some(function (s) { return s[0] === h; })) go(h);
});

/* ---------- Presentation mode ---------- */
sections.forEach(function (s, i) {
  var d = document.createElement('button');
  d.setAttribute('aria-label', 'Go to ' + longNames[i]);
  d.onclick = function () { go(s[0]); };
  $('pbDots').append(d);
});
function updatePresentBar() {
  [].forEach.call($('pbDots').children, function (d, i) { d.setAttribute('aria-current', i === current ? 'true' : 'false'); });
  $('pbPos').textContent = (current + 1) + ' / ' + sections.length + ' · ' + sections[current][1];
  $('pbPrev').disabled = current === 0;
  $('pbNext').disabled = current === sections.length - 1;
}
function setPresenting(on) {
  document.body.classList.toggle('presenting', on);
  $('presentBar').hidden = !on;
  $('presentBtn').setAttribute('aria-pressed', on ? 'true' : 'false');
  $('presentBtn').textContent = on ? 'Presenting' : 'Present';
  updatePresentBar();
}
window.setPresenting = setPresenting;
$('presentBtn').onclick = function () { setPresenting(!document.body.classList.contains('presenting')); };
$('pbPrev').onclick = function () { step(-1); };
$('pbNext').onclick = function () { step(1); };
$('pbExit').onclick = function () { setPresenting(false); };
[].forEach.call(document.querySelectorAll('[data-present]'), function (b) { b.onclick = function () { setPresenting(true); go('vision'); }; });

function cards(id, data) {
  $(id).innerHTML = data.map(function (d) { return '<article class="card"><h3>' + d[0] + '</h3><p>' + d[1] + '</p></article>'; }).join('');
}

/* ================= 02 Framework ================= */
var FACETS = [['def', 'Definition'], ['gq', 'Governing question'], ['inst', 'Instructional implications'], ['evid', 'Evidence requirements'], ['tech', 'Technical implications']];
var pillars = [
  { k: 'F', name: 'Foundation', color: '#3185FF', tag: 'Develop human capability.',
    def: ['Acquisition and demonstration of objective-aligned knowledge, reasoning, and skills.', '<b>Purpose:</b> Establish and develop the human capability required by the objective.', 'Foundation identifies the knowledge, reasoning, and skills an individual must acquire or possess to meaningfully engage with a task.'],
    gq: 'What must the human know, understand, or be able to do?',
    inst: { t: 'Foundation requires', l: ['A clearly defined objective.', 'Identification of prerequisite knowledge and skills.', "Recognition of the learner's starting point.", 'Objective-aligned instruction and acquisition.', 'Evidence of independent understanding at appropriate stages.'], n: 'Foundation does not require that all initial acquisition occur without artificial intelligence. AI-supported acquisition must establish a pathway toward independent understanding and performance.' },
    evid: { t: 'Evidence of implementation', l: ['Objective-aligned knowledge and reasoning.', 'Independent performance.'], m: 'Independent Knowledge Acquisition', ml: ['Baseline and post-instruction assessments.', 'Independent explanations.', 'Concept identification.', 'Application of disciplinary knowledge.', 'Misconception analysis.'] },
    tech: [['Module 1 — Objective and Capability Engine', 'Translate instructional intent into structured system requirements.', 'module-1-objective-and-capability-engine'], ['Module 2 — Instructional Design Engine', 'Generate or configure instructional experiences aligned with the approved objective profile.', 'module-2-instructional-design-engine']] },
  { k: 'A', name: 'Augmentation', color: '#8057F5', tag: 'Extend human capability.',
    def: ['Intentional utilization of AI to support human capability without displacing the cognitive processes necessary to achieve the objective.', '<b>Purpose:</b> Establish an intentional and objective-aligned role for artificial intelligence.', '<b>Cognitive augmentation:</b> The intentional use of artificial intelligence to extend, support, or develop human capability without undermining the cognitive processes required by the objective.'],
    gq: 'Does AI support the development or application of human capability, or does it replace the capability the task is intended to develop?',
    inst: { t: 'Augmentation requires', l: ['A defined purpose for AI utilization.', 'Identification of the cognitive processes being delegated.', 'Preservation of objective-essential thinking.', 'Contextually appropriate boundaries.', 'The ability to justify AI utilization or non-utilization.'], n: 'The appropriateness of AI assistance is determined by its relationship to the objective, not simply by its efficiency or ability to improve the final product.' },
    evid: { t: 'Evidence of implementation', l: ['Intentional decisions regarding AI utilization.'], m: 'Cognitive Agency (selected measures)', ml: ['AI-use decision quality.', 'Planning, monitoring, and evaluation.', 'Recognition of knowledge gaps.'] },
    tech: [['Module 3 — Cognitive Safeguard Engine', 'Configure the conditions under which AI may participate in instructional activities.', 'module-3-cognitive-safeguard-engine'], ['Module 4 — AI Interaction Orchestration', 'Manage AI interactions according to approved instructional conditions. Prompt instructions alone should not be treated as a sufficient enforcement mechanism.', 'module-4-ai-interaction-orchestration']] },
  { k: 'V', name: 'Verification', color: '#A477FA', tag: 'Exercise human judgment.',
    def: ["Evaluation of source credibility, AI's interpretation of context, and the alignment of generated outputs with the intended objective.", '<b>Purpose:</b> Establish the integrity of AI-assisted information, reasoning, and outputs.', '<b>Source verification:</b> Are the underlying sources credible, relevant, accurate, and appropriate for the task?', '<b>Context verification:</b> Has AI interpreted and applied the provided information, constraints, and disciplinary context appropriately?', '<b>Output verification:</b> Is the resulting response accurate, logically defensible, and aligned with the intended objective?'],
    gq: 'Can the individual establish why the AI-assisted output should be accepted, modified, rejected, or escalated?',
    inst: { t: 'Instructional conditions', l: ['Verification must also preserve instructional fidelity. A factually accurate output may still be inappropriate if it bypasses the thinking an individual is expected to perform.', "An individual's ability to verify information cannot be assumed when the necessary domain knowledge has not yet been acquired.", 'Verification may therefore require instructional scaffolding, authoritative references, or qualified human guidance.'] },
    evid: { t: 'Evidence of implementation', l: ['Evaluation of AI-generated information.'], m: 'Verification Competence', ml: ['Source credibility evaluation.', 'Identification of unsupported claims.', 'Detection of contextual misinterpretations.', 'Recognition of objective misalignment.', 'Quality of verification rationale.'] },
    tech: [['Module 5 — Verification Engine', 'Support the evaluation of AI-assisted information and outputs. Automated verification should function as a support mechanism rather than a guarantee of factual accuracy.', 'module-5-verification-engine']] },
  { k: 'R', name: 'Responsibility', color: '#D16CF0', tag: 'Preserve human ownership.',
    def: ['Accountable authorship, retained understanding, independent demonstration, and transferability of knowledge and skills.', '<b>Purpose:</b> Establish accountable human participation and evidence of retained capability.', 'Responsibility requires individuals to recognize, explain, and take ownership of their contributions, decisions, and reliance on artificial intelligence.'],
    gq: "What remains within the individual's capability after AI assistance is removed?",
    inst: { t: 'Responsibility requires evidence of', l: ['Transparent human and AI contributions.', 'Accountable authorship.', 'Defensible reasoning and decisions.', 'Independent explanation.', 'Retention of objective-aligned knowledge and skills.', 'Transfer to unfamiliar or modified contexts.'], n: 'Responsibility also extends to the instructor, designer, or institution responsible for establishing appropriate conditions for AI utilization.' },
    evid: { t: 'Evidence of implementation', l: ['Human contribution and accountable authorship.', 'Retention and transfer.'], m: 'Accountable Authorship', ml: ['VOICE audits.', 'Revision explanations.', 'Independent defense.', 'Alignment between claimed contributions and available evidence.', 'Independent reproduction or application of relevant reasoning.'] },
    tech: [['Module 6 — Cognitive Evidence and Authorship Engine', 'Make meaningful human participation observable. The system must not infer authorship solely from writing style, AI-detection scores, or the amount of text generated.', 'module-6-cognitive-evidence-and-authorship-engine'], ['Module 8 — Assessment and Transfer Engine', 'Evaluate human capability beyond AI-assisted task completion.', 'module-8-assessment-and-transfer-engine']] }
];
var pillarIdx = 0, facetIdx = 0;
(function buildMap() {
  // Nodes sit around the defined objective; every component links to the objective and to every other component.
  var P = [[210, 70], [350, 210], [210, 350], [70, 210]];
  var links = '', k = 0;
  for (var i = 0; i < 4; i++) for (var j = i + 1; j < 4; j++) links += '<line class="link" data-a="' + i + '" data-b="' + j + '" x1="' + P[i][0] + '" y1="' + P[i][1] + '" x2="' + P[j][0] + '" y2="' + P[j][1] + '"/>';
  for (i = 0; i < 4; i++) links += '<line class="link spoke" data-a="' + i + '" data-b="c" x1="210" y1="210" x2="' + P[i][0] + '" y2="' + P[i][1] + '" stroke-dasharray="3 5"/>';
  var nodes = pillars.map(function (p, i) {
    return '<g class="node" id="tab-' + p.k + '" role="tab" tabindex="' + (i === 0 ? 0 : -1) + '" aria-selected="' + (i === 0) + '" aria-controls="pillars" aria-label="' + p.name + '" data-i="' + i + '">' +
      '<circle class="ring" cx="' + P[i][0] + '" cy="' + P[i][1] + '" r="48" stroke="' + p.color + '"/>' +
      '<text x="' + P[i][0] + '" y="' + (P[i][1] + 2) + '" text-anchor="middle" font-size="30" font-weight="600" fill="' + p.color + '" font-family="Space Grotesk,Inter,sans-serif">' + p.k + '</text>' +
      '<text x="' + P[i][0] + '" y="' + (P[i][1] + 24) + '" text-anchor="middle" font-size="11" fill="#D9D6E6" font-family="Inter,sans-serif">' + p.name + '</text></g>';
  }).join('');
  $('fwmap').innerHTML = '<svg viewBox="0 0 420 420" role="tablist" aria-label="FAVR components" aria-orientation="horizontal"><defs><linearGradient id="linkG" x1="0" x2="1"><stop offset="0" stop-color="#3185FF"/><stop offset="1" stop-color="#D16CF0"/></linearGradient>' +
    '<radialGradient id="cG"><stop offset="0" stop-color="#8057F5" stop-opacity=".45"/><stop offset="1" stop-color="#8057F5" stop-opacity="0"/></radialGradient></defs>' + links +
    '<circle cx="210" cy="210" r="78" fill="url(#cG)"/><circle cx="210" cy="210" r="46" fill="#11111B" stroke="#463F5E"/>' +
    '<text x="210" y="206" text-anchor="middle" font-size="10" letter-spacing="1.5" fill="#A9A5BC" font-family="IBM Plex Mono,monospace">DEFINED</text><text x="210" y="221" text-anchor="middle" font-size="10" letter-spacing="1.5" fill="#A9A5BC" font-family="IBM Plex Mono,monospace">OBJECTIVE</text>' + nodes + '</svg>';
  var tabEls = [].slice.call(document.querySelectorAll('#fwmap .node'));
  tabEls.forEach(function (t, i) {
    t.addEventListener('click', function () { selectPillar(i); });
    t.addEventListener('keydown', function (e) {
      var d = (e.key === 'ArrowDown' || e.key === 'ArrowRight') ? 1 : (e.key === 'ArrowUp' || e.key === 'ArrowLeft') ? -1 : 0;
      if (d) { e.preventDefault(); var n = (i + d + 4) % 4; selectPillar(n); tabEls[n].focus(); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); selectPillar(i); }
    });
  });
})();
function list(a) { return '<ul>' + a.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>'; }
function facetHTML(p, f) {
  if (f === 'def') return p.def.map(function (x) { return '<p>' + x + '</p>'; }).join('');
  if (f === 'gq') return '<p class="gq" style="color:' + p.color + '"><span style="color:var(--ink)">' + esc(p.gq) + '</span></p>';
  if (f === 'inst') return '<p class="kicker">' + p.inst.t + '</p>' + list(p.inst.l.map(esc)) + (p.inst.n ? '<p class="small muted" style="margin-top:12px">' + esc(p.inst.n) + '</p>' : '');
  if (f === 'evid') return '<p class="kicker">' + p.evid.t + '</p>' + list(p.evid.l.map(esc)) + '<p class="kicker" style="margin-top:16px">Proposed research measures · ' + esc(p.evid.m) + '</p>' + list(p.evid.ml.map(esc));
  return p.tech.map(function (m) { return '<p><b>' + esc(m[0]) + '.</b> ' + esc(m[1]) + ' <a href="docs/technical-specification.html#' + m[2] + '">Specification →</a></p>'; }).join('') + '<p class="small"><span class="tag proposed">Proposed technology</span></p>';
}
function selectPillar(i, f) {
  pillarIdx = i; if (typeof f === 'number') facetIdx = f;
  var p = pillars[i];
  [].forEach.call(document.querySelectorAll('#fwmap .node'), function (t, j) { t.classList.toggle('sel', i === j); t.setAttribute('aria-selected', i === j); t.setAttribute('tabindex', i === j ? 0 : -1); });
  [].forEach.call(document.querySelectorAll('#fwmap .link'), function (l) { l.classList.toggle('hot', l.dataset.a == i || l.dataset.b == i); });
  $('pillars').setAttribute('aria-labelledby', 'tab-' + p.k);
  $('pillars').innerHTML = '<div class="ph"><span class="L" style="background:' + p.color + '">' + p.k + '</span><div><h3>' + p.name + '</h3><span class="muted small">' + p.tag + '</span></div></div>' +
    '<div class="seg facets" role="tablist" aria-label="' + p.name + ' facets">' + FACETS.map(function (f, j) { return '<button role="tab" aria-selected="' + (j === facetIdx) + '" data-f="' + j + '">' + f[1] + '</button>'; }).join('') + '</div>' +
    '<div class="facet-body" role="tabpanel">' + facetHTML(p, FACETS[facetIdx][0]) + '</div>' +
    '<p class="src">Source: Foundational Framework §3–9 · Executive Summary · Research Protocol §8 · Technical Specification §6 · <a href="docs/foundational-framework.html#' + p.k.toLowerCase() + '-' + p.name.toLowerCase() + '">Read ' + p.name + ' in full →</a></p>';
  [].forEach.call($('pillars').querySelectorAll('[data-f]'), function (b) { b.onclick = function () { selectPillar(pillarIdx, +b.dataset.f); }; });
}
window.selectPillar = selectPillar;
selectPillar(0, 0);
$('pillars').setAttribute('role', 'tabpanel');
[].forEach.call(document.querySelectorAll('.fc[data-pillar]'), function (c) {
  c.onclick = function () { go('framework'); selectPillar(+c.dataset.pillar, 0); setTimeout(function () { var m = $('fwmap'); if (m) m.scrollIntoView({ block: 'center' }); var n = document.querySelector('#fwmap .node.sel'); if (n) n.focus({ preventScroll: true }); }, 40); };
});

var contexts = {
  'Student': ['Construct an argument', 'Disciplinary knowledge', 'Challenge reasoning', 'Evaluate evidence', 'Independently defend argument'],
  'Employee': ['Analyze a business problem', 'Business knowledge', 'Explore alternatives', 'Validate assumptions', 'Justify recommendation'],
  'Professional trainee': ['Interpret a professional scenario', 'Professional knowledge', 'Simulate scenarios', 'Check against authoritative guidance', 'Independently demonstrate competence']
};
(function buildContexts() {
  var rows = [['Objective', 'obj', 'Sets the conditions'], ['Foundation', 'h', 'Human'], ['Augmentation', 'ai', 'AI role'], ['Verification', 'h', 'Human'], ['Responsibility', 'h', 'Human']];
  Object.keys(contexts).forEach(function (k, i) {
    var b = document.createElement('button'); b.textContent = k; b.setAttribute('aria-pressed', i === 0);
    b.onclick = function () {
      [].forEach.call($('ctxbtns').children, function (c) { c.setAttribute('aria-pressed', c === b); });
      $('ctxview').innerHTML = rows.map(function (r, j) { return '<div><span class="who ' + r[1] + '">' + r[2] + '</span><dl style="margin:0"><dt>' + r[0] + '</dt><dd>' + contexts[k][j] + '</dd></dl></div>'; }).join('');
    };
    $('ctxbtns').append(b);
    if (i === 0) b.onclick();
  });
})();

var principles = [
  ['Objective precedes tool selection.', 'AI utilization must be determined in relation to the intended human capability.'],
  ['Human capacity is the primary instructional outcome.', 'Product quality cannot substitute for evidence of learning.'],
  ['AI may support acquisition.', 'Foundational development does not require a universal prohibition on AI.'],
  ['Safeguards are context-dependent.', 'Appropriate boundaries vary according to discipline, task, objective, learner readiness, and accessibility needs.'],
  ['Verification requires competence.', 'Individuals cannot be presumed capable of evaluating information they do not yet understand.'],
  ['Human cognitive participation must be observable.', 'Evidence must extend beyond self-reported AI utilization or completed outputs.'],
  ['Independent performance must be demonstrable.', 'Where independence is required by the objective, the individual must have an opportunity to demonstrate it.'],
  ['Retention and transfer matter.', 'Immediate task completion is not sufficient evidence of sustained capability.'],
  ['Accessibility must be preserved.', 'Cognitive safeguards must distinguish legitimate accommodations from the replacement of objective-essential thinking.'],
  ['AI non-utilization remains a valid decision.', 'Individuals should not be required to use AI when its contribution is unnecessary or inappropriate.']
];
$('principles').innerHTML = principles.map(function (p) { return '<li><b>' + p[0] + '</b> ' + p[1] + '</li>'; }).join('');
if (DATA.definitions) $('definitions').innerHTML = '<p class="kicker" style="margin-top:18px">Operational definitions · full text</p><dl>' + DATA.definitions.map(function (d) { return '<dt>' + d.title + '</dt><dd>' + d.html + '</dd>'; }).join('') + '</dl>';

/* ================= 03 Instruction ================= */
var modes = [
  ['FC', 'Foundation Closed', 'Independent capability', 'Complete your independent response before receiving assistance.', [0, 0, 0, 0, 0], 'AI assistance within the FAVR environment is restricted during designated independent activities.'],
  ['SC', 'Scaffolded Collaboration', 'Develop capability', 'What position are you considering? Identify one piece of evidence. I can help evaluate the connection.', [1, 1, 1, 0, 0], 'AI provides guided explanations, feedback, questions, examples, and other approved instructional supports.'],
  ['AA', 'Augmented Application', 'Extend capability', 'Share your initial argument. I can identify counterarguments and provide organizational feedback.', [1, 1, 1, 1, 0], 'AI contributes to task completion within objective-specific boundaries established by the instructor.'],
  ['IT', 'Independent Transfer', 'Demonstrate retained capability', 'Generative assistance is unavailable for this independent transfer task.', [0, 0, 0, 0, 0], 'The learner completes a designated assessment or unfamiliar application task independently of generative assistance within the FAVR environment.']
];
var PERMS = ['Conceptual explanations', 'Guiding questions', 'Feedback on reasoning', 'Counterargument exploration', 'Complete argument generation'];
// Illustrative configuration per environment, drawn from the Technical Product Specification (Modules 3–6, §16).
var envDetail = [
  { safe: ['Independent response completed before any assistance.', 'AI assistance restricted within the FAVR environment during designated independent activities.', 'Before-AI work preserved so it cannot be changed later.'], evid: ['Baseline knowledge checks.', 'Independent responses.'] },
  { safe: ['The learner attempts first; bounded AI support follows.', 'Requests for a completed answer are redirected to a guiding question, conceptual explanation, or approved worked example.', 'Active conditions are visible to the learner.'], evid: ['Learner-generated reasoning.', 'AI-use decisions.', 'Relevant AI contributions.'] },
  { safe: ['AI contributes only within objective-specific boundaries established by the instructor.', 'The learner decides to accept, adapt, reject, or escalate each output.', 'Authorship is never inferred from writing style or AI-detection scores.'], evid: ['Verification decisions.', 'Revision rationales.', 'Authorship audits (VOICE).'] },
  { safe: ['Generative assistance unavailable within the FAVR environment.', 'Independent assessment conditions may require additional instructor supervision or assessment design.', 'External AI use cannot be prevented by the interface alone.'], evid: ['Independent explanations.', 'Delayed retrieval results.', 'Transfer performance.'] }
];
$('modes').innerHTML = modes.map(function (m, i) {
  return '<button role="tab" id="env-' + m[0] + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" aria-controls="envview" data-e="' + i + '"><span class="code">' + m[0] + '</span><b>' + m[1] + '</b><span>' + m[2] + '</span></button>';
}).join('');
function showEnv(i) {
  var m = modes[i], d = envDetail[i];
  [].forEach.call($('modes').children, function (b, j) { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
  $('envview').setAttribute('aria-labelledby', 'env-' + m[0]);
  $('envview').innerHTML = '<div><h4>Purpose</h4><p><b>' + m[2] + '.</b> ' + m[5] + '</p></div>' +
    '<div><h4>Assistance conditions</h4><ul>' + PERMS.map(function (p, j) { return '<li>' + p + ': <b style="color:' + (m[4][j] ? 'var(--ok)' : 'var(--no)') + '">' + (m[4][j] ? 'Allowed' : 'Restricted') + '</b></li>'; }).join('') + '</ul></div>' +
    '<div><h4>Safeguards</h4><ul>' + d.safe.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
    '<div><h4>Evidence requirements</h4><ul>' + d.evid.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>' +
    '<p class="full"><span class="tag illustrative">Illustrative configuration</span> &nbsp;Drawn from the Technical Product Specification (Modules 3–6). Permissions are determined by instructional purpose rather than universal restrictions.</p>';
}
[].forEach.call($('modes').children, function (b, i) {
  b.onclick = function () { showEnv(i); };
  b.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); var n = (i + d + 4) % 4; showEnv(n); $('modes').children[n].focus(); } };
});
showEnv(0);

var roles = {
  Instructor: { lead: 'Define objective, prerequisites, essential thinking, assistance boundaries, accommodations and evidence. Review and approve materials.', wf: DATA.instructorWorkflow },
  Learner: { lead: 'Acquire knowledge, decide whether to use AI, verify contributions, demonstrate understanding and transfer.', wf: DATA.learnerWorkflow }
};
Object.keys(roles).forEach(function (k, i) {
  var b = document.createElement('button'); b.setAttribute('role', 'tab'); b.id = 'role-' + k; b.textContent = k; b.setAttribute('aria-selected', i === 0);
  b.onclick = function () {
    [].forEach.call($('rolebtns').children, function (c) { c.setAttribute('aria-selected', c === b); });
    $('roleview').setAttribute('aria-labelledby', b.id);
    $('roleview').innerHTML = '<p class="kicker">' + k + '-level</p><p style="font:500 19px/1.45 var(--display);color:var(--ink)">' + roles[k].lead + '</p>' + (roles[k].wf || '');
  };
  $('rolebtns').append(b);
  if (i === 0) b.onclick();
});
if (DATA.instructorWorkflow) $('workflowsFull').innerHTML = '<h4>Instructor workflow</h4>' + DATA.instructorWorkflow + '<h4>Learner workflow</h4>' + DATA.learnerWorkflow;

var CURR = ['Generative AI 101', 'RAVEN', 'PAACE', 'Intentional AI Use', 'Prompting with a Purpose', 'My Story, My Decisions', 'Who Is Doing the Thinking?', 'FAVR', 'VOICE', 'Verify Before You Rely', 'Use AI to Strengthen Learning', 'Own It, Explain It, Remember It', 'New Task, New Decisions', 'Cognitive Agency Capstone'];
var demoFor = {};
DEMOS.forEach(function (d) { if (d.curriculum) demoFor[d.curriculum] = d.id; });
$('curriculum').innerHTML = CURR.map(function (x) {
  return '<li class="' + (demoFor[x] ? 'has-demo' : '') + '">' + x + (demoFor[x] ? '<br><a href="#demos" onclick="openDemoById(\'' + demoFor[x] + '\');return false">Demo ↗</a>' : '') + '</li>';
}).join('');
$('curriculumList').innerHTML = CURR.map(function (x) { return '<li>' + x + '</li>'; }).join('');

var voice = [
  ['V', 'Viewpoint', 'student-owned central belief or argument', 100, 'Student-owned'],
  ['O', 'Observations', 'student-owned experiences and gathered examples', 100, 'Student-owned'],
  ['I', 'Interpretation', 'primarily student-directed; AI may clarify logic', 80, 'Primarily student'],
  ['C', 'Construction', 'collaborative organization and sequencing', 55, 'Collaborative'],
  ['E', 'Expression', 'collaborative wording with student voice controlling', 55, 'Student voice controls']
];
$('voice').innerHTML = voice.map(function (v) {
  return '<div><span class="vl">' + v[0] + '</span><b>' + v[1] + '</b><span class="small">' + v[2] + '</span>' +
    '<span class="who"><span class="own" title="Illustrative ownership weighting, not a measure"><i style="width:' + v[3] + '%"></i></span><small>' + v[4] + '</small></span></div>';
}).join('');

/* ================= 04 Technology ================= */
var modShort = [
  ['01', 'Objective & capability', 'Structure objectives, prerequisites, essential thinking and evidence.'],
  ['02', 'Instructional design', 'Existing curriculum or concept-to-curriculum; instructor approval.'],
  ['03', 'Safeguard engine', 'Activity-level permissions and accommodation exceptions.'],
  ['04', 'AI orchestration', 'Context, permitted assistance, response validation and failure handling.'],
  ['05', 'Verification', 'Source, context and output evaluation.'],
  ['06', 'Evidence & authorship', 'Selected contributions, VOICE, independent evidence.'],
  ['07', 'Accessibility', 'Configurable multilingual and individualized pathways.'],
  ['08', 'Assessment & transfer', 'Separate assisted, independent, retention and transfer outcomes.']
];
function modBtn(i) { var m = modShort[i]; return '<button class="mod" data-m="' + i + '" aria-pressed="false" aria-controls="moddetail"><small>Module ' + m[0] + '</small><b>' + m[1] + '</b><span>' + m[2] + '</span></button>'; }
$('modules').innerHTML =
  '<div class="tier"><div class="ext">Instructor interface · curriculum · objectives · learner needs</div></div>' +
  '<div class="tier">' + modBtn(0) + '</div>' +
  '<div class="tier t2">' + modBtn(1) + modBtn(2) + '</div>' +
  '<div class="tier"><div class="ext" style="border-style:dashed">Instructor review &amp; approval</div></div>' +
  '<div class="tier"><div class="env"><p>Learner environment · configurable FC · SC · AA · IT</p><div class="tier t4" style="margin:0">' + modBtn(3) + modBtn(4) + modBtn(6) + modBtn(5) + '</div></div></div>' +
  '<div class="tier">' + modBtn(7) + '</div>' +
  '<div class="tier"><div class="ext">Instructor evidence dashboard · review · evaluate · refine</div></div>';
function showModule(i) {
  var m = (DATA.modules || [])[i];
  [].forEach.call(document.querySelectorAll('#modules .mod'), function (b) { b.setAttribute('aria-pressed', +b.dataset.m === i); });
  if (!m) return;
  $('moddetail').innerHTML = '<p class="kicker">Module ' + modShort[i][0] + ' · quoted from the specification</p><h3>' + m.title.replace(/^Module \d+ — /, '') + '</h3>' + m.html +
    '<p class="small" style="margin-top:16px"><a href="docs/technical-specification.html#' + m.id + '">Specification →</a> &nbsp;<span class="tag proposed">Proposed technology</span></p>';
}
[].forEach.call(document.querySelectorAll('#modules .mod'), function (b) { b.onclick = function () { showModule(+b.dataset.m); }; });
showModule(0);

var modeExtra = [
  ['The objective requires evidence of independent reasoning.', 'The learner constructs the position, selects the evidence and writes the complete independent response.'],
  ['AI supports the development of argumentation without constructing the argument.', 'The learner states the position, identifies the evidence and decides how they connect; AI may only question and give feedback.'],
  ['The learner has already constructed an argument; AI may extend it within objective-specific boundaries set by the instructor.', 'The learner supplies the initial argument and accepts, adapts or rejects each suggested counterargument with a reason.'],
  ['The task assesses retained, transferable capability, so generative assistance is unavailable within the FAVR environment.', 'The learner completes the unfamiliar task and defends the argument without generative assistance.']
];
function mode(i) {
  [].forEach.call($('modebuttons').children, function (b, j) { b.classList.toggle('active', i === j); b.setAttribute('aria-pressed', i === j); });
  $('modelabel').textContent = modes[i][1] + ' · ' + modes[i][2];
  $('response').textContent = modes[i][3];
  $('rationale').textContent = modeExtra[i][0];
  $('humanpart').textContent = modeExtra[i][1];
  var ok = 0;
  $('permissions').innerHTML = PERMS.map(function (p, j) {
    var a = modes[i][4][j]; ok += a;
    return '<div class="perm"><span>' + p + '</span><b class="' + (a ? 'ok' : 'no') + '">' + (a ? 'Allowed' : 'Restricted') + '</b></div>';
  }).join('');
  $('permfill').style.width = (ok / PERMS.length * 100) + '%';
  $('permcount').textContent = ok + ' of ' + PERMS.length + ' assistance categories allowed in this illustration.';
}
modes.forEach(function (m, i) {
  var b = document.createElement('button'); b.textContent = m[0]; b.title = m[1]; b.onclick = function () { mode(i); }; $('modebuttons').append(b);
});
mode(1);

if (DATA.acceptance) $('acceptance').innerHTML = DATA.acceptance;
if (DATA.risks) $('risks').innerHTML = DATA.risks;
var phases = DATA.phases || [];
$('phasetrack').innerHTML = phases.map(function (p, i) {
  var parts = p.title.split(' — ');
  return '<button role="tab" id="ph-' + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" aria-controls="phasedetail" data-p="' + i + '"><span class="dot">' + i + '</span>' + esc(parts[1] || p.title) + '</button>';
}).join('');
function showPhase(i) {
  [].forEach.call($('phasetrack').children, function (b, j) { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
  $('phasedetail').setAttribute('aria-labelledby', 'ph-' + i);
  $('phasedetail').innerHTML = '<p class="kicker">' + esc(phases[i].title.split(' — ')[0]) + ' · proposed</p><h3>' + esc(phases[i].title.split(' — ')[1] || '') + '</h3>' + phases[i].html;
}
[].forEach.call($('phasetrack').children, function (b, i) {
  b.onclick = function () { showPhase(i); };
  b.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); var n = (i + d + phases.length) % phases.length; showPhase(n); $('phasetrack').children[n].focus(); } };
});
if (phases.length) showPhase(0);
$('phases').innerHTML = [
  ['Phase 0 — Technical Discovery', 'Review existing materials and prototypes; evaluate feasibility of the safeguard architecture; identify system boundaries, technology requirements, responsibilities, and privacy and deployment constraints.'],
  ['Phase 1 — Proof of Concept', 'Implement a structured objective; establish configurable instructional conditions; demonstrate differentiated AI responses; test representative safeguard failures.'],
  ['Phase 2 — Minimum Viable Product', 'Instructor and learner interfaces; core workflow; selected cognitive evidence; independent assessment; initial accessibility functionality.'],
  ['Phase 3 — Controlled Pilot', 'Deploy within an appropriately authorized setting; evaluate usability and fidelity; collect authorized evidence; identify failures; revise.'],
  ['Phase 4 — Research and Validation', 'Evaluate independent acquisition, retention and transfer, verification competence; compare assisted and independent performance; investigate accessibility.'],
  ['Phase 5 — Expansion', 'Extend instructional development capabilities; additional disciplines and environments; evaluate institutional integrations; scalable deployment.']
].map(function (p) { return '<li><b>' + p[0] + '.</b> <span class="muted">' + p[1] + '</span></li>'; }).join('');
var OPENQ = ['How should instructional objectives be represented programmatically?', 'Which safeguard conditions can be enforced deterministically?', 'Which conditions require probabilistic model evaluation?', 'How should the system validate AI-generated responses?', 'How should approved source materials be retrieved and referenced?', 'How can instructional traceability be maintained across generated materials?', 'How should accommodations be represented without unnecessary sensitive data?', 'What evidence should be stored, summarized, or discarded?', 'How should independent assessments be isolated from AI assistance?', 'What infrastructure is necessary for a controlled classroom pilot?', 'What are the expected development and operating costs?', 'Which technical capabilities should be built internally versus integrated through existing services?'];
$('openqTech').innerHTML = $('openq').innerHTML = OPENQ.map(function (q) { return '<li>' + q + '</li>'; }).join('');

/* ================= 05 Research ================= */
var conds = DATA.conditions || [];
function showCond(i) {
  [].forEach.call(document.querySelectorAll('#condgrid .cond'), function (b) { b.setAttribute('aria-pressed', +b.dataset.cond === i); });
  if (conds[i]) $('condview').innerHTML = '<p class="kicker">Research Protocol §9 · Phase IV</p><h3>' + conds[i].title + '</h3>' + conds[i].html;
}
[].forEach.call(document.querySelectorAll('#condgrid .cond'), function (b) { b.onclick = function () { showCond(+b.dataset.cond); }; });
showCond(2);

$('hypotheses').innerHTML = [
  ['H1', 'Independent Competence', 'Stronger independent objective-aligned performance than comparable learners receiving unrestricted AI assistance.'],
  ['H2', 'Retention', 'Stronger delayed retention of objective-aligned knowledge and skills than comparable learners receiving unrestricted AI assistance.'],
  ['H3', 'Transferability', 'Stronger independent application of knowledge and skills to unfamiliar tasks.'],
  ['H4', 'Verification Competence', 'Improved ability to identify inaccurate information, inappropriate source utilization, contextual misinterpretations, and output misalignment.'],
  ['H5', 'Appropriate Reliance', 'Improved ability to accept appropriate AI contributions and reject or escalate inappropriate contributions.'],
  ['H6', 'Accountable Authorship', 'Greater ability to identify, explain, and defend intellectual contributions to AI-assisted work.'],
  ['H7', 'Accessibility', 'Appropriately configured AI-supported accommodations may improve access without reducing independent performance on the intended objective.'],
  ['H8', 'Human Oversight', 'Independent domain competence will be positively associated with the ability to evaluate and appropriately respond to AI-generated information and decisions.']
].map(function (h) { return '<div><b>' + h[0] + ' · hypothesis</b><h5>' + h[1] + '</h5><p>' + h[2] + '</p></div>'; }).join('');

var defaults = [95, 45, 88, 85];
$('scores').innerHTML = [0, 1].map(function (i) {
  return '<div class="card"><h3>Student ' + (i ? 'B' : 'A') + ' <span class="tag illustrative">Hypothetical</span></h3>' + [0, 1].map(function (j) {
    var n = i * 2 + j;
    return '<label for="s' + n + '"><span>' + (j ? 'Independent score' : 'Assisted score') + '</span><output id="o' + n + '" for="s' + n + '"></output></label>' +
      '<input type="range" id="s' + n + '" min="0" max="100" value="' + defaults[n] + '"><div class="sbar ' + (j ? 'ind' : '') + '"><i id="b' + n + '"></i></div>';
  }).join('') + '<p class="gapv" id="gap' + i + '"></p></div>';
}).join('');
function drawChart(v) {
  var W = 520, H = 300, L = 44, B = 250, T = 26, h = B - T, g = '';
  [0, 25, 50, 75, 100].forEach(function (t) { var y = B - t / 100 * h; g += '<line x1="' + L + '" x2="' + (W - 10) + '" y1="' + y + '" y2="' + y + '" stroke="#343046" stroke-dasharray="' + (t ? '3 5' : '0') + '"/><text x="' + (L - 10) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#A9A5BC" font-family="IBM Plex Mono,monospace">' + t + '</text>'; });
  ['A', 'B'].forEach(function (s, i) {
    var cx = L + 40 + i * 230, bw = 64, a = v[i * 2], ind = v[i * 2 + 1], ya = B - a / 100 * h, yi = B - ind / 100 * h;
    g += '<rect x="' + cx + '" y="' + ya + '" width="' + bw + '" height="' + (B - ya) + '" rx="6" fill="url(#gA)"/>';
    g += '<rect x="' + (cx + bw + 12) + '" y="' + yi + '" width="' + bw + '" height="' + (B - yi) + '" rx="6" fill="url(#gI)"/>';
    g += '<text x="' + (cx + bw / 2) + '" y="' + (ya - 8) + '" text-anchor="middle" font-size="13" fill="#F5F5FA" font-family="IBM Plex Mono,monospace">' + a + '%</text>';
    g += '<text x="' + (cx + bw * 1.5 + 12) + '" y="' + (yi - 8) + '" text-anchor="middle" font-size="13" fill="#F5F5FA" font-family="IBM Plex Mono,monospace">' + ind + '%</text>';
    g += '<text x="' + (cx + bw + 6) + '" y="' + (B + 22) + '" text-anchor="middle" font-size="13" fill="#D9D6E6" font-family="Inter,sans-serif">Student ' + s + '</text>';
    var gap = a - ind;
    g += '<text x="' + (cx + bw + 6) + '" y="' + (B + 40) + '" text-anchor="middle" font-size="11" fill="#A477FA" font-family="IBM Plex Mono,monospace">gap ' + (gap > 0 ? '+' : '') + gap + '</text>';
  });
  $('aipgchart').innerHTML = '<defs><linearGradient id="gA" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5B9DFF"/><stop offset="1" stop-color="#3185FF" stop-opacity=".55"/></linearGradient><linearGradient id="gI" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#C9A6FF"/><stop offset="1" stop-color="#8057F5" stop-opacity=".6"/></linearGradient></defs>' + g;
  $('aipgchart').setAttribute('aria-label', 'Hypothetical scores. Student A assisted ' + v[0] + ', independent ' + v[1] + '. Student B assisted ' + v[2] + ', independent ' + v[3] + '.');
}
function update() {
  var v = defaults.map(function (_, i) { return +$('s' + i).value; });
  v.forEach(function (x, i) { $('o' + i).textContent = x + '%'; $('b' + i).style.width = x + '%'; });
  [0, 1].forEach(function (i) { var g = v[i * 2] - v[i * 2 + 1]; $('gap' + i).textContent = 'Assisted–independent gap: ' + (g > 0 ? '+' : '') + g + ' percentage points'; });
  $('interpret').textContent = v[1] === v[3] ? 'Equal independent scores in this illustration.' :
    'Student ' + (v[1] > v[3] ? 'A' : 'B') + ' demonstrates ' + Math.abs(v[1] - v[3]) + ' points higher independent performance' +
    ((v[0] > v[2]) !== (v[1] > v[3]) && v[0] !== v[2] ? ', even though Student ' + (v[0] > v[2] ? 'A' : 'B') + ' produced the stronger assisted result.' : '.');
  drawChart(v);
}
defaults.forEach(function (_, i) { $('s' + i).oninput = update; });
$('reset').onclick = function () { defaults.forEach(function (v, i) { $('s' + i).value = v; }); update(); };
update();

function vtabs(listId, viewId, items, render, prefix) {
  $(listId).innerHTML = items.map(function (it, i) { return '<button role="tab" id="' + prefix + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" aria-controls="' + viewId + '">' + render.label(it, i) + '</button>'; }).join('');
  var btns = [].slice.call($(listId).children);
  function show(i) {
    btns.forEach(function (b, j) { b.setAttribute('aria-selected', i === j); b.tabIndex = i === j ? 0 : -1; });
    $(viewId).setAttribute('aria-labelledby', prefix + i);
    $(viewId).innerHTML = render.body(items[i], i);
  }
  btns.forEach(function (b, i) {
    b.onclick = function () { show(i); };
    b.onkeydown = function (e) { var d = /ArrowRight|ArrowDown/.test(e.key) ? 1 : /ArrowLeft|ArrowUp/.test(e.key) ? -1 : 0; if (d) { e.preventDefault(); var n = (i + d + btns.length) % btns.length; show(n); btns[n].focus(); } };
  });
  if (items.length) show(0);
}
vtabs('constructTabs', 'constructView', DATA.constructs || [], {
  label: function (c) { return esc(c.title); },
  body: function (c) { return '<p class="kicker">Construct · Research Protocol §8</p><h3>' + c.title + '</h3>' + c.html + '<p class="small muted">Measures are proposed and require validation. Cognitive agency should initially be evaluated through a profile of distinct measures rather than a single unvalidated composite score.</p>'; }
}, 'con-');
vtabs('schedule', 'scheduleView', DATA.schedule || [], {
  label: function (s) { var p = s.title.split(' — '); return '<b>' + esc(p[0]) + '</b><span>' + esc(p[1] || '') + '</span>'; },
  body: function (s) { return '<p class="kicker">Assessment schedule · Research Protocol §11</p><h3>' + s.title + '</h3>' + s.html + '<p class="small muted">Assessment timing, content, scoring, and permitted assistance must be established before implementation.</p>'; }
}, 'sch-');

var ROAD = [['Literature review', 1, 3, 1], ['Instrument design', 2, 4, 2], ['Ethics & approvals', 2, 5, 1], ['Technical validation', 3, 6, 2], ['Feasibility pilot', 6, 8, 3], ['Retention & transfer', 7, 9, 3], ['Analysis', 9, 11, 4], ['Report', 11, 12, 5]];
$('timeline').innerHTML = '<span class="h">Research workstream</span>' + Array.from({ length: 12 }, function (_, i) { return '<span class="h" data-m="' + (i + 1) + '">' + (i + 1) + '</span>'; }).join('') +
  ROAD.map(function (r, k) {
    return '<span data-row="' + k + '">' + esc(r[0]) + '</span>' + Array.from({ length: 12 }, function (_, i) {
      var on = i + 1 >= r[1] && i + 1 <= r[2];
      return '<i data-m="' + (i + 1) + '" class="' + (on ? 'on k' + r[3] : '') + '"' + (on ? ' title="' + esc(r[0]) + ': months ' + r[1] + '–' + r[2] + '"' : '') + '></i>';
    }).join('');
  }).join('');
function setMonth(m) {
  $('monthOut').textContent = m;
  [].forEach.call($('timeline').querySelectorAll('[data-m]'), function (c) { c.classList.toggle(c.tagName === 'I' ? 'cur' : 'now', +c.dataset.m === m); });
  var act = ROAD.filter(function (r) { return m >= r[1] && m <= r[2]; });
  ROAD.forEach(function (r, k) { var el = $('timeline').querySelector('[data-row="' + k + '"]'); el.classList.toggle('act', m >= r[1] && m <= r[2]); });
  $('monthActive').textContent = 'Month ' + m + ' (illustrative): ' + (act.length ? act.map(function (r) { return r[0]; }).join(', ') : 'no workstream scheduled') + '.';
}
$('monthSlider').oninput = function () { setMonth(+this.value); };
setMonth(1);

$('valmetrics').innerHTML = (DATA.metrics || []).map(function (m) {
  return '<div><h5>' + m.title + '</h5>' + m.html.replace('<p>', '<p>') + '<span class="thr">Threshold · set during technical discovery</span></div>';
}).join('');
if (DATA.ethics) $('ethicsFull').innerHTML = DATA.ethics;
if (DATA.limitations) $('limitsFull').innerHTML = DATA.limitations;

/* ================= 06 Demonstration library ================= */
var FAVR_NAME = { F: 'Foundation', A: 'Augmentation', V: 'Verification', R: 'Responsibility' };
var demoById = {};
$('demoCount').textContent = DEMOS.filter(function (d) { return d.path; }).length;
DEMOS.forEach(function (d) {
  demoById[d.id] = d;
  if (!d.path) return;
  var c = document.createElement('article');
  c.className = 'demo';
  c.innerHTML = '<div class="top"><p class="kicker">' + esc(d.kicker || '') + '</p><h3>' + esc(d.title) + '</h3>' +
    '<p class="obj">' + esc(d.objective || '') + '</p><p class="small muted">' + esc(d.purpose || '') + '</p>' +
    '<dl><dt>FAVR</dt><dd>' + (d.favr || []).map(function (k) { return '<span class="pill ' + k + '" title="' + FAVR_NAME[k] + '">' + k + ' · ' + FAVR_NAME[k] + '</span>'; }).join('') + '</dd>' +
    '<dt>Environment</dt><dd>' + esc(d.env || '') + '</dd><dt>Length</dt><dd>' + esc(d.time || '') + '</dd>' +
    '<dt>Safeguards</dt><dd>' + esc(d.safeguards || '') + '</dd><dt>Languages</dt><dd>' + esc(d.languages || 'English') + '</dd></dl></div>' +
    ((d.materials || []).length ? '<p class="mats">Supporting materials: ' + d.materials.map(function (m) { return '<a href="' + esc(m[1]) + '" download>' + esc(m[0]) + '</a>'; }).join('') + '</p>' : '');
  var acts = document.createElement('div'); acts.className = 'acts';
  var b = document.createElement('button'); b.className = 'btn small'; b.textContent = 'Open demo'; b.setAttribute('aria-label', 'Preview ' + d.title + ' on this page');
  b.onclick = function () { openDemo(d); };
  var fs = document.createElement('button'); fs.className = 'btn ghost small'; fs.textContent = 'Full screen'; fs.setAttribute('aria-label', 'Launch ' + d.title + ' full screen');
  fs.onclick = function () { openDemo(d, true); };
  var a = document.createElement('a'); a.className = 'btn ghost small'; a.href = d.path; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open full experience ↗';
  acts.append(b, fs, a); c.append(acts);
  $('demo-list').append(c);
});
function openDemo(d, full) {
  var v = document.createElement('div'); v.className = 'viewer';
  v.innerHTML = '<div class="vbar"><b>' + esc(d.title) + '</b><div class="seg" role="group" aria-label="Preview width"><button aria-pressed="true" data-w="desk">Desktop</button><button aria-pressed="false" data-w="mob">Mobile</button></div>' +
    '<button class="btn ghost small" data-fs>Full screen</button><a class="btn ghost small" href="' + esc(d.path) + '" target="_blank" rel="noopener">Open full experience ↗</a><button class="btn ghost small" data-close>Close</button></div><div class="stage"></div>' +
    '<p class="vnote">Embedded preview: the lesson runs unchanged in an isolated, sandboxed frame; autosave is off here. Open the full experience to save, resume and copy.</p>';
  // Sandbox reviewed per demo: scripts, forms, print dialogs, downloads (Download my work) and popups (external
  // source links in PAACE). Same-origin is withheld, so the lessons' storage calls fail safely inside try/catch.
  var f = document.createElement('iframe');
  f.title = d.title + ' — interactive preview';
  f.setAttribute('sandbox', 'allow-scripts allow-forms allow-modals allow-downloads allow-popups allow-popups-to-escape-sandbox');
  f.setAttribute('allow', 'fullscreen');
  f.src = d.path;
  v.querySelector('.stage').append(f);
  [].forEach.call(v.querySelectorAll('[data-w]'), function (btn) {
    btn.onclick = function () {
      v.classList.toggle('mobile', btn.dataset.w === 'mob');
      [].forEach.call(v.querySelectorAll('[data-w]'), function (x) { x.setAttribute('aria-pressed', x === btn); });
    };
  });
  function goFull() {
    try { if (v.requestFullscreen) { var p = v.requestFullscreen(); if (p && p.catch) p.catch(function () { window.open(d.path, '_blank', 'noopener'); }); return; } } catch (e) {}
    window.open(d.path, '_blank', 'noopener');
  }
  v.querySelector('[data-fs]').onclick = goFull;
  v.querySelector('[data-close]').onclick = function () { if (document.fullscreenElement) document.exitFullscreen(); $('demo-view').replaceChildren(); };
  $('demo-view').replaceChildren(v);
  if (full) goFull(); else v.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}
window.openDemoById = function (id) { go('demos'); if (demoById[id]) setTimeout(function () { openDemo(demoById[id]); }, 30); };

var localURL;
$('localfile').onchange = function (e) {
  if (!e.target.files[0]) return;
  if (localURL) URL.revokeObjectURL(localURL);
  localURL = URL.createObjectURL(e.target.files[0]);
  var f = document.createElement('iframe'); f.title = 'Local instructional preview'; f.sandbox = 'allow-scripts'; f.src = localURL;
  $('localpreview').replaceChildren(f);
};

/* ================= 07 Discussion workspace ================= */
var qs = ['How would objectives become enforceable assistance conditions?', 'Which safeguards are deterministic versus probabilistic?', 'How would response validation and failure handling work?', 'How would versioned traceability be maintained?', 'How would accommodations be represented without unnecessary sensitive data?', 'What would you build first?', 'What should we build versus integrate?', 'What risks and costs are missing?', 'What would you need from me?', 'What working relationship and next steps make sense?'];
$('questions').innerHTML = qs.map(function (q, i) {
  return '<label for="q' + i + '"><span class="n">' + String(i + 1).padStart(2, '0') + '</span>' + q + '</label><textarea id="q' + i + '" placeholder="Meeting notes"></textarea>';
}).join('');
var NOTES_KEY = 'favr-meeting-notes-v1';
try { var saved = JSON.parse(sessionStorage.getItem(NOTES_KEY) || 'null'); if (saved) saved.forEach(function (t, i) { if ($('q' + i)) $('q' + i).value = t; }); } catch (e) {}
function notesProgress() {
  var n = qs.filter(function (_, i) { return $('q' + i).value.trim(); }).length;
  $('notesProgress').textContent = n + ' of ' + qs.length + ' questions have notes · kept in this tab only';
}
qs.forEach(function (_, i) {
  $('q' + i).addEventListener('input', function () {
    notesProgress();
    try { sessionStorage.setItem(NOTES_KEY, JSON.stringify(qs.map(function (_, k) { return $('q' + k).value; }))); } catch (e) {}
  });
});
notesProgress();
function notesText() { return 'FAVR technical discovery · meeting notes · ' + new Date().toLocaleDateString() + '\n\n' + qs.map(function (q, i) { return (i + 1) + '. ' + q + '\n' + $('q' + i).value; }).join('\n\n') + '\n'; }
function notesMd() { return '# FAVR technical discovery · meeting notes\n\n_' + new Date().toLocaleDateString() + '_\n\n' + qs.map(function (q, i) { return '## ' + (i + 1) + '. ' + q + '\n\n' + ($('q' + i).value.trim() || '_No notes._'); }).join('\n\n') + '\n'; }
function download(text, name, type) {
  var a = document.createElement('a');
  var u = URL.createObjectURL(new Blob([text], { type: type }));
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
}
$('saveNotes').onclick = function () { download(notesText(), 'favr-meeting-notes.txt', 'text/plain'); };
$('saveNotesMd').onclick = function () { download(notesMd(), 'favr-meeting-notes.md', 'text/markdown'); };
$('copyNotes').onclick = function () {
  var done = function (ok) { $('copyStatus').textContent = ok ? 'Copied to clipboard.' : 'Copy was blocked; select the text and copy it manually.'; };
  try { navigator.clipboard.writeText(notesText()).then(function () { done(true); }, function () { done(false); }); } catch (e) { done(false); }
};
var clearArmed = false;
$('clearNotes').onclick = function () {
  if (!clearArmed) { clearArmed = true; this.textContent = 'Confirm clear'; var b = this; setTimeout(function () { clearArmed = false; b.textContent = 'Clear'; }, 4000); return; }
  qs.forEach(function (_, i) { $('q' + i).value = ''; });
  try { sessionStorage.removeItem(NOTES_KEY); } catch (e) {}
  clearArmed = false; this.textContent = 'Clear'; $('copyStatus').textContent = 'Notes cleared.'; notesProgress();
};
window.addEventListener('beforeunload', function (e) {
  if (qs.some(function (_, i) { return $('q' + i).value.trim(); })) { e.preventDefault(); e.returnValue = ''; }
});
(function milestones() {
  var ms = [];
  (DATA.phases || []).slice(0, 2).forEach(function (p) {
    var tmp = document.createElement('div'); tmp.innerHTML = p.html;
    [].forEach.call(tmp.querySelectorAll('li'), function (li) { ms.push([p.title.split(' — ')[0], li.textContent]); });
  });
  $('milestones').innerHTML = ms.map(function (m) { return '<li><b>' + esc(m[0]) + '</b>' + esc(m[1]) + '</li>'; }).join('');
})();

var startHash = location.hash.slice(1);
if (/^favr-\d+$/i.test(startHash)) { window.__litDeep = startHash.toUpperCase(); go('literature'); } else go(startHash || 'vision');
window.addEventListener('load', function () { if (window.__litDeep || sections.some(function (x) { return '#' + x[0] === location.hash; })) { toTop(); setTimeout(toTop, 0); } });
})();
