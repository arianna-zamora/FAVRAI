/* FAVR AI — Research Intelligence Repository
   Static prototype. The founder's register (data/FAVR_Literature_Register.json) is the read-only seed.
   Review work (notes, evidence, statuses, traceability, added literature) is an overlay saved in this
   browser's localStorage only. It is not shared or synchronized; use Export / Import to move it. */
(function () {
'use strict';
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var SEED = window.FAVR_LIT_SEED || { sources: [] };
var KEY = 'favr-literature-review-v1';
var COLS = ['ID', 'Priority', 'Title', 'Author / organization', 'Year', 'Source type', 'Discipline', 'FAVR tags', 'Primary source URL', 'Additional links', 'Key finding / purpose', 'FAVR comparison / next action', 'Source-check status', 'Reading status', 'Evidence / page notes', 'Decision / integration'];
var STATUSES = ['Queued', 'Abstract read', 'Full text read', 'Extracted', 'Integrated', 'Excluded'];
var PEER = ['Pending verification', 'Peer-reviewed (verified)', 'Not peer-reviewed', 'Not applicable'];
var CLASSES = {
  research: { label: 'Published research', note: 'Peer review to verify', cls: 'c-research' },
  preprint: { label: 'Preprint / research report', note: 'Not peer-reviewed as listed', cls: 'c-preprint' },
  concept: { label: 'Conceptual & framework scholarship', note: 'Argument or framework, not empirical evidence', cls: 'c-concept' },
  policy: { label: 'Regulatory, policy & standards', note: 'Governance document', cls: 'c-policy' },
  product: { label: 'Product & technical documentation', note: 'Commercial or software documentation', cls: 'c-product' }
};
// Transparent rule: evidence class is derived from the register's "Source type" (and arXiv URLs). It can be corrected per record.
function deriveClass(s) {
  var t = (s['Source type'] || '').toLowerCase(), u = (s['Primary source URL'] || '').toLowerCase(), a = (s['Author / organization'] || '');
  if (/preprint/.test(t) || /arxiv\.org/.test(u)) return 'preprint';
  if (/product documentation|technical documentation|software|security guidance|resource site/.test(t)) return 'product';
  if (/legislation|governance framework|governance guidance|policy/.test(t) || (/competency framework/.test(t) && /UNESCO|OECD|Council of Europe|European Union/.test(a))) return 'policy';
  if (/experiment|randomized|survey|mixed-methods|clinical|field research|empirical|meta-analysis|research \/ measurement|^review$|technical research/.test(t)) return 'research';
  return 'concept';
}
var DOMAINS = {
  'Education & learning design': ['Education', 'Learning design', 'Instructional design', 'Tutoring', 'EdTech', 'Epistemic agency'],
  'Assessment & measurement': ['Assessment', 'Verification'],
  'Cognitive science': ['Cognitive psychology', 'Cognitive science'],
  'Human–AI interaction & HCI': ['Human–AI interaction', 'Human–computer interaction', 'Human factors'],
  'AI governance, ethics & policy': ['AI governance', 'AI ethics', 'AI literacy', 'Education policy'],
  'AI engineering & safety': ['Technical AI safety', 'Information retrieval', 'AI alignment', 'Responsible AI engineering', 'AI engineering', 'AI cybersecurity', 'Technical'],
  'Workforce & economics': ['Workforce'],
  'Medicine & professional expertise': ['Medicine'],
  'Accessibility': ['Accessibility']
};
function domainOf(s) {
  var d = (s['Discipline'] || '').split(' / ')[0].trim();
  for (var k in DOMAINS) if (DOMAINS[k].indexOf(d) > -1) return k;
  return 'Other';
}
var DOMAIN_NAMES = Object.keys(DOMAINS).concat(['Other']);
var COMP = { F: ['Foundation', '#3185FF'], A: ['Augmentation', '#8057F5'], V: ['Verification', '#A477FA'], R: ['Responsibility', '#D16CF0'] };

var TRACE = {
  principles: { label: 'FAVR principles', items: ['Objective precedes tool selection', 'Human capacity is the primary instructional outcome', 'AI may support acquisition', 'Safeguards are context-dependent', 'Verification requires competence', 'Human cognitive participation must be observable', 'Independent performance must be demonstrable', 'Retention and transfer matter', 'Accessibility must be preserved', 'AI non-utilization remains a valid decision'] },
  safeguards: { label: 'Instructional safeguards', items: ['FC · Foundation Closed', 'SC · Scaffolded Collaboration', 'AA · Augmented Application', 'IT · Independent Transfer', 'Independent attempt before AI', 'Locked before-AI work', 'Redirection of answer requests', 'Accept / adapt / reject / escalate verification', 'VOICE authorship audit', 'Delayed retrieval', 'Independent transfer task', 'Accommodation kept separate from assistance'] },
  modules: { label: 'Technical modules', items: ['M1 · Objective and Capability Engine', 'M2 · Instructional Design Engine', 'M3 · Cognitive Safeguard Engine', 'M4 · AI Interaction Orchestration', 'M5 · Verification Engine', 'M6 · Cognitive Evidence and Authorship Engine', 'M7 · Accessibility and Differentiation Engine', 'M8 · Assessment and Transfer Engine'] },
  hypotheses: { label: 'Research hypotheses', items: ['H1 · Independent Competence', 'H2 · Retention', 'H3 · Transferability', 'H4 · Verification Competence', 'H5 · Appropriate Reliance', 'H6 · Accountable Authorship', 'H7 · Accessibility', 'H8 · Human Oversight'] },
  instruments: { label: 'Measurement instruments', items: ['Independent Knowledge Acquisition measures', 'Independent Reasoning and Skill Performance measures', 'Retention measures', 'Transferability measures', 'Verification Competence measures', 'Appropriate AI Reliance measures', 'Accountable Authorship measures (VOICE audits)', 'Cognitive Agency profile', 'Assisted–Independent Performance Gap (AIPG)', 'Verification assessment design (§14)', 'Authorship assessment design (§15)', 'Technical validation metrics (§19)'] }
};
var SECTIONS = [
  ['purpose', 'Research purpose'], ['findings', 'Key findings'], ['methods', 'Methodology and limitations'],
  ['alignment', 'Alignment with FAVR'], ['differentiation', 'Conceptual disagreement or differentiation'],
  ['implInstruction', 'Implications for instructional design'], ['implTechnical', 'Implications for technical development'],
  ['implResearch', 'Implications for research validation'], ['evidenceNotes', 'Evidence extraction and page references'], ['decisions', 'Resulting FAVR design decisions']
];

/* ---------------- Storage overlay ---------------- */
var storageOK = true;
var state = { v: 1, records: {}, added: [], updated: null };
try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); if (o && o.v === 1) state = o; } localStorage.setItem(KEY + '-probe', '1'); localStorage.removeItem(KEY + '-probe'); }
catch (e) { storageOK = false; }
var saveTimer;
function save(now) {
  state.updated = new Date().toISOString();
  clearTimeout(saveTimer);
  var go = function () {
    try { localStorage.setItem(KEY, JSON.stringify(state)); setSaved('Saved in this browser · ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })); }
    catch (e) { storageOK = false; setSaved('Browser storage unavailable: changes last until this page closes. Export to keep them.'); }
  };
  if (now) go(); else saveTimer = setTimeout(go, 300);
}
function setSaved(t) { [].forEach.call(document.querySelectorAll('[data-saved]'), function (el) { el.textContent = t; }); }
function rev(id) {
  if (!state.records[id]) state.records[id] = { fields: {}, evidence: [], links: {}, revisions: [] };
  var r = state.records[id]; r.fields = r.fields || {}; r.evidence = r.evidence || []; r.links = r.links || {}; r.revisions = r.revisions || [];
  return r;
}
function sources() { return SEED.sources.concat(state.added || []); }
function byId(id) { return sources().filter(function (s) { return s.ID === id; })[0]; }
function statusOf(s) { var r = state.records[s.ID]; return (r && r.status) || s['Reading status'] || 'Queued'; }
function classOf(s) { var r = state.records[s.ID]; return (r && r.cls) || deriveClass(s); }
function peerOf(s) { var r = state.records[s.ID]; if (r && r.peer) return r.peer; var c = classOf(s); return c === 'policy' || c === 'product' ? 'Not applicable' : c === 'preprint' ? 'Not peer-reviewed' : 'Pending verification'; }
function tags(s) { return (s['FAVR tags'] || '').split(/\s+/).filter(function (t) { return COMP[t]; }); }
function reviewedCount(s) {
  var r = state.records[s.ID] || {}, f = r.fields || {}, n = 0;
  SECTIONS.forEach(function (sec) { if ((f[sec[0]] || '').trim()) n++; });
  if (!(f.evidenceNotes || '').trim() && (r.evidence || []).length) n++;
  var links = 0; Object.keys(r.links || {}).forEach(function (k) { links += (r.links[k] || []).length; });
  return { n: Math.min(n, SECTIONS.length), links: links, revisions: (r.revisions || []).length };
}
function nextId() {
  var max = 0; sources().forEach(function (s) { var m = /FAVR-(\d+)/.exec(s.ID); if (m) max = Math.max(max, +m[1]); });
  return 'FAVR-' + String(max + 1).padStart(3, '0');
}

/* ---------------- Filters & library ---------------- */
var F = { q: '', scope: 'all', comps: [], year: '', priority: '', cls: '', type: '', status: '', domain: '', sort: 'id' };
function hay(s, scope) {
  var r = state.records[s.ID] || {};
  if (scope === 'title') return s.Title;
  if (scope === 'author') return s['Author / organization'];
  if (scope === 'discipline') return s.Discipline + ' ' + domainOf(s);
  var parts = COLS.map(function (c) { return s[c]; });
  var f = r.fields || {}; Object.keys(f).forEach(function (k) { parts.push(f[k]); });
  (r.evidence || []).forEach(function (e) { parts.push(e.excerpt, e.loc); });
  (r.revisions || []).forEach(function (e) { parts.push(e.text); });
  return parts.join(' ');
}
function matches(s) {
  if (F.q) { var words = F.q.toLowerCase().split(/\s+/).filter(Boolean), h = (hay(s, F.scope) || '').toLowerCase(); if (!words.every(function (w) { return h.indexOf(w) > -1; })) return false; }
  if (F.comps.length) { var t = tags(s); if (!F.comps.every(function (c) { return t.indexOf(c) > -1; })) return false; }
  if (F.year && s.Year !== F.year) return false;
  if (F.priority && String(s.Priority) !== F.priority) return false;
  if (F.cls && classOf(s) !== F.cls) return false;
  if (F.type && s['Source type'] !== F.type) return false;
  if (F.status && statusOf(s) !== F.status) return false;
  if (F.domain && domainOf(s) !== F.domain) return false;
  return true;
}
function sorted(list) {
  var k = F.sort;
  return list.slice().sort(function (a, b) {
    if (k === 'priority') return (a.Priority - b.Priority) || a.ID.localeCompare(b.ID);
    if (k === 'year') return (String(b.Year).replace('—', '0')).localeCompare(String(a.Year).replace('—', '0')) || a.ID.localeCompare(b.ID);
    if (k === 'title') return a.Title.localeCompare(b.Title);
    if (k === 'updated') { var ua = (state.records[a.ID] || {}).updated || '', ub = (state.records[b.ID] || {}).updated || ''; return ub.localeCompare(ua) || a.ID.localeCompare(b.ID); }
    return a.ID.localeCompare(b.ID);
  });
}
function statusChip(st) { return '<span class="st st-' + st.toLowerCase().replace(/\s+/g, '-') + '">' + esc(st) + '</span>'; }
function classChip(c) { return '<span class="cls ' + CLASSES[c].cls + '" title="' + esc(CLASSES[c].note) + '">' + esc(CLASSES[c].label) + '</span>'; }
function compPills(s) { return ['F', 'A', 'V', 'R'].map(function (c) { var on = tags(s).indexOf(c) > -1; return '<span class="cp' + (on ? ' on' : '') + '" style="--c:' + COMP[c][1] + '" title="' + COMP[c][0] + (on ? ': tagged' : ': not tagged') + '">' + c + '</span>'; }).join(''); }
function renderList() {
  var list = sorted(sources().filter(matches));
  $('resultCount').textContent = list.length + ' of ' + sources().length + ' publications';
  $('libList').innerHTML = list.length ? list.map(function (s) {
    var rc = reviewedCount(s);
    return '<article class="pub" data-id="' + esc(s.ID) + '"><button class="pub-main" data-open="' + esc(s.ID) + '" aria-label="Open ' + esc(s.ID) + ': ' + esc(s.Title) + '">' +
      '<span class="pid">' + esc(s.ID) + '</span><span class="pt">' + esc(s.Title) + '</span><span class="pa">' + esc(s['Author / organization']) + ' · ' + esc(s.Year) + ' · ' + esc(s['Source type']) + '</span></button>' +
      '<div class="pub-meta">' + classChip(classOf(s)) + '<span class="pr" title="Editorial priority">P' + esc(s.Priority) + '</span>' + compPills(s) + statusChip(statusOf(s)) +
      '<span class="rv" title="Detail sections with founder review">' + rc.n + '/10 reviewed' + (rc.links ? ' · ' + rc.links + ' links' : '') + '</span>' +
      (s['Primary source URL'] ? '<a class="src" href="' + esc(s['Primary source URL']) + '" target="_blank" rel="noopener" aria-label="Original publication for ' + esc(s.ID) + '">Source ↗</a>' : '') + '</div></article>';
  }).join('') : '<p class="empty">No publications match these filters. <button class="linkbtn" id="clearFilters2">Clear filters</button></p>';
  var c2 = $('clearFilters2'); if (c2) c2.onclick = clearFilters;
  [].forEach.call($('libList').querySelectorAll('[data-open]'), function (b) { b.onclick = function () { openDetail(b.dataset.open); }; });
  renderActiveFilters();
}
function renderActiveFilters() {
  var a = [];
  if (F.q) a.push(['q', '“' + F.q + '”']);
  F.comps.forEach(function (c) { a.push(['comp:' + c, COMP[c][0]]); });
  if (F.domain) a.push(['domain', F.domain]);
  ['year', 'priority', 'cls', 'type', 'status'].forEach(function (k) { if (F[k]) a.push([k, k === 'cls' ? CLASSES[F[k]].label : k === 'priority' ? 'Priority ' + F[k] : F[k]]); });
  $('activeFilters').innerHTML = a.map(function (x) { return '<button class="af" data-k="' + esc(x[0]) + '">' + esc(x[1]) + ' ✕</button>'; }).join('') + (a.length ? '<button class="linkbtn" id="clearAll">Clear all</button>' : '');
  [].forEach.call($('activeFilters').querySelectorAll('.af'), function (b) {
    b.onclick = function () { var k = b.dataset.k; if (k.indexOf('comp:') === 0) F.comps = F.comps.filter(function (c) { return c !== k.slice(5); }); else F[k] = ''; syncControls(); renderList(); };
  });
  if ($('clearAll')) $('clearAll').onclick = clearFilters;
}
function clearFilters() { F = { q: '', scope: F.scope, comps: [], year: '', priority: '', cls: '', type: '', status: '', domain: '', sort: F.sort }; syncControls(); renderList(); }
function syncControls() {
  $('q').value = F.q; $('scope').value = F.scope; $('fYear').value = F.year; $('fPriority').value = F.priority; $('fClass').value = F.cls; $('fType').value = F.type; $('fStatus').value = F.status; $('fDomain').value = F.domain; $('fSort').value = F.sort;
  [].forEach.call(document.querySelectorAll('#fComps button'), function (b) { b.setAttribute('aria-pressed', F.comps.indexOf(b.dataset.c) > -1); });
}
function buildFilters() {
  var all = sources();
  var opt = function (vals, first) { return '<option value="">' + first + '</option>' + vals.map(function (v) { return '<option value="' + esc(v[0]) + '">' + esc(v[1]) + '</option>'; }).join(''); };
  var years = Array.from(new Set(all.map(function (s) { return s.Year; }))).sort().reverse();
  $('fYear').innerHTML = opt(years.map(function (y) { return [y, y === '—' ? 'Undated (—)' : y]; }), 'Any year');
  $('fPriority').innerHTML = opt([['1', '1 · Closest comparator / core evidence'], ['2', '2 · Supporting research'], ['3', '3 · Wider context']], 'Any priority');
  $('fClass').innerHTML = opt(Object.keys(CLASSES).map(function (k) { return [k, CLASSES[k].label]; }), 'Any evidence class');
  $('fType').innerHTML = opt(Array.from(new Set(all.map(function (s) { return s['Source type']; }))).sort().map(function (t) { return [t, t]; }), 'Any source type');
  $('fStatus').innerHTML = opt(STATUSES.map(function (s) { return [s, s]; }), 'Any reading status');
  $('fDomain').innerHTML = opt(DOMAIN_NAMES.filter(function (d) { return all.some(function (s) { return domainOf(s) === d; }); }).map(function (d) { return [d, d]; }), 'Any research domain');
  syncControls();
}

/* ---------------- Detail view ---------------- */
var currentId = null;
function linkList(s) {
  var out = [];
  if (s['Primary source URL']) out.push(['Primary source', s['Primary source URL']]);
  (s['Additional links'] || '').split(/\s*;\s*/).filter(Boolean).forEach(function (u, i) { out.push(['Additional link ' + (i + 1), u]); });
  return out;
}
function pending(note) { return '<span class="pending">Pending review</span>' + (note ? ' <span class="small muted">' + esc(note) + '</span>' : ''); }
function openDetail(id, noHash) {
  var s = byId(id); if (!s) return;
  currentId = id;
  var r = rev(id), f = r.fields, c = classOf(s);
  var reg = function (label, val) { return val ? '<div class="regbox"><span class="kicker">From the register · ' + label + '</span><p>' + esc(val) + '</p></div>' : ''; };
  var area = function (key, ph) { return '<textarea data-field="' + key + '" rows="3" placeholder="' + esc(ph || 'Add founder review notes…') + '">' + esc(f[key] || '') + '</textarea>'; };
  var secHead = function (n, title, key) { var has = key && (f[key] || '').trim(); return '<h3><span class="secn">' + String(n).padStart(2, '0') + '</span>' + title + (key ? (has ? ' <span class="done">Reviewed</span>' : ' <span class="pending">Pending review</span>') : '') + '</h3>'; };
  var html = '';
  html += '<div class="d-top"><button class="btn ghost small" id="backBtn">← Library</button><div class="d-nav"><button class="btn ghost small" id="prevPub" aria-label="Previous publication">‹</button><button class="btn ghost small" id="nextPub" aria-label="Next publication">›</button></div><span class="small muted" data-saved></span></div>';
  html += '<div class="eyebrow"><span class="mono">' + esc(s.ID) + '</span> ' + classChip(c) + ' <span class="pr">Priority ' + esc(s.Priority) + '</span>' + (s._added ? ' <span class="tag proposed">Added in this browser</span>' : '') + '</div>';
  html += '<h2 class="d-title">' + esc(s.Title) + '</h2><p class="lead" style="margin-top:-4px">' + esc(s['Author / organization']) + ' · ' + esc(s.Year) + '</p>';
  html += '<div class="d-controls glass"><label>Reading status<select id="dStatus">' + STATUSES.map(function (x) { return '<option' + (statusOf(s) === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>' +
    '<label>Peer-review status<select id="dPeer">' + PEER.map(function (x) { return '<option' + (peerOf(s) === x ? ' selected' : '') + '>' + x + '</option>'; }).join('') + '</select></label>' +
    '<label>Evidence class<select id="dClass">' + Object.keys(CLASSES).map(function (k) { return '<option value="' + k + '"' + (c === k ? ' selected' : '') + '>' + CLASSES[k].label + '</option>'; }).join('') + '</select></label>' +
    '<div class="pipeline" aria-label="Reading pipeline">' + STATUSES.slice(0, 5).map(function (x, i) { var cur = STATUSES.indexOf(statusOf(s)); return '<span class="' + (statusOf(s) === 'Excluded' ? 'x' : i <= cur ? 'on' : '') + '">' + x + '</span>'; }).join('') + '</div></div>';
  html += '<p class="notice plain small">Inclusion in this repository does not mean a publication validates FAVR. Register summaries are preliminary paraphrases and FAVR comparisons are proposed interpretations, not verified novelty.</p>';

  // 1 Bibliographic
  html += '<section class="d-sec">' + secHead(1, 'Bibliographic information') + '<dl class="bib">' +
    [['Reference ID', s.ID + ' (permanent)'], ['Title', s.Title], ['Author / organization', s['Author / organization']], ['Year', s.Year], ['Source type', s['Source type']], ['Evidence class', CLASSES[c].label + ' — ' + CLASSES[c].note], ['Peer-review status', peerOf(s)], ['Discipline', s.Discipline], ['Research domain', domainOf(s)], ['FAVR tags', tags(s).map(function (t) { return COMP[t][0]; }).join(', ') || '—'], ['Priority', s.Priority], ['Source-check status', s['Source-check status'] || '—']]
      .map(function (p) { return '<dt>' + p[0] + '</dt><dd>' + esc(p[1]) + '</dd>'; }).join('') + '</dl>' +
    '<p class="small muted">FAVR tags are qualitative relevance labels, not empirical alignment scores. Evidence class is derived from the source type and can be corrected above.</p></section>';
  // 2 Links
  html += '<section class="d-sec">' + secHead(2, 'Original publication links') + (linkList(s).length ? '<ul class="links">' + linkList(s).map(function (l) { return '<li><span class="kicker">' + l[0] + '</span><a href="' + esc(l[1]) + '" target="_blank" rel="noopener">' + esc(l[1]) + ' ↗</a></li>'; }).join('') + '</ul>' : pending('No link recorded.')) + '</section>';
  // 3–4 purpose + findings
  html += '<section class="d-sec">' + secHead(3, 'Research purpose', 'purpose') + reg('Key finding / purpose (preliminary paraphrase; purpose and finding are combined in the register)', s['Key finding / purpose']) + area('purpose', 'What question or aim does the publication address?') + '</section>';
  html += '<section class="d-sec">' + secHead(4, 'Key findings', 'findings') + area('findings', 'Findings, in your words, after reading. Note whether empirical or argued.') + '</section>';
  html += '<section class="d-sec">' + secHead(5, 'Methodology and limitations', 'methods') + area('methods', 'Design, sample, measures, context; limitations stated by the authors or observed.') + '</section>';
  html += '<section class="d-sec">' + secHead(6, 'Alignment with FAVR', 'alignment') + reg('FAVR comparison / next action (proposed interpretation)', s['FAVR comparison / next action']) + area('alignment', 'Where does this support, sharpen or overlap with FAVR?') + '</section>';
  html += '<section class="d-sec">' + secHead(7, 'Conceptual disagreement or differentiation', 'differentiation') + area('differentiation', 'Where does it challenge FAVR, or how does FAVR differ?') + '</section>';
  html += '<section class="d-sec">' + secHead(8, 'Implications for instructional design', 'implInstruction') + area('implInstruction') + '</section>';
  html += '<section class="d-sec">' + secHead(9, 'Implications for technical development', 'implTechnical') + area('implTechnical') + '</section>';
  html += '<section class="d-sec">' + secHead(10, 'Implications for research validation', 'implResearch') + area('implResearch') + '</section>';
  // 11 Evidence
  html += '<section class="d-sec">' + secHead(11, 'Evidence extraction and page references', 'evidenceNotes') + reg('Evidence / page notes', s['Evidence / page notes']) +
    '<div id="evList" class="evlist"></div><div class="ev-add"><textarea id="evExcerpt" rows="2" placeholder="Excerpt or paraphrase (keep direct quotations short)"></textarea><input id="evLoc" placeholder="Page / section, e.g. p. 12, §4.2"><select id="evType"><option>Direct quotation</option><option>Paraphrase</option><option>Method detail</option><option>Limitation</option><option>Own observation</option></select><button class="btn small" id="evAddBtn">Add evidence</button></div>' +
    area('evidenceNotes', 'Additional evidence notes…') + '</section>';
  // 12 Decisions
  html += '<section class="d-sec">' + secHead(12, 'Resulting FAVR design decisions', 'decisions') + reg('Decision / integration', s['Decision / integration']) + area('decisions', 'The FAVR principle, requirement, safeguard or measure you choose to revise or retain, and why.') + '</section>';
  // Traceability
  html += '<section class="d-sec trace-sec"><h3><span class="secn">↔</span>Research traceability</h3><p class="small muted">Record which parts of FAVR this publication informs. Links are your editorial decisions; none are pre-filled.</p>' +
    Object.keys(TRACE).map(function (k) {
      var sel = r.links[k] || [];
      return '<fieldset class="tr-group"><legend>' + TRACE[k].label + ' <span class="small muted">' + sel.length + ' linked</span></legend><div class="tr-items">' + TRACE[k].items.map(function (it) {
        var on = sel.indexOf(it) > -1; return '<button type="button" class="tr-item" data-g="' + k + '" data-it="' + esc(it) + '" aria-pressed="' + on + '">' + esc(it) + '</button>';
      }).join('') + '</div></fieldset>';
    }).join('') +
    '<fieldset class="tr-group"><legend>Framework revisions <span class="small muted">' + r.revisions.length + ' recorded</span></legend><div id="revList" class="evlist"></div>' +
    '<div class="ev-add"><textarea id="revText" rows="2" placeholder="Describe the proposed or adopted revision to FAVR"></textarea><select id="revComp"><option value="">Component (optional)</option><option>Foundation</option><option>Augmentation</option><option>Verification</option><option>Responsibility</option><option>Whole framework</option></select><select id="revState"><option>Proposed</option><option>Adopted</option><option>Rejected</option></select><button class="btn small" id="revAddBtn">Record revision</button></div></fieldset></section>';
  $('detail').innerHTML = html;
  $('libView').hidden = true; $('detail').hidden = false;
  window.scrollTo(0, 0);
  if (!noHash) try { history.replaceState(null, '', '#' + id); } catch (e) {}
  bindDetail(s);
  setSaved(storageOK ? (state.updated ? 'Saved in this browser' : 'Not yet edited in this browser') : 'Browser storage unavailable: export to keep changes');
  $('detail').focus();
}
function touch(id) { rev(id).updated = new Date().toISOString(); save(); }
function bindDetail(s) {
  var id = s.ID, r = rev(id);
  $('backBtn').onclick = closeDetail;
  var list = sorted(sources().filter(matches)), i = list.findIndex(function (x) { return x.ID === id; });
  $('prevPub').disabled = i <= 0; $('nextPub').disabled = i < 0 || i >= list.length - 1;
  $('prevPub').onclick = function () { if (i > 0) openDetail(list[i - 1].ID); };
  $('nextPub').onclick = function () { if (i < list.length - 1) openDetail(list[i + 1].ID); };
  $('dStatus').onchange = function () { r.status = this.value; touch(id); openDetail(id); };
  $('dPeer').onchange = function () { r.peer = this.value; touch(id); };
  $('dClass').onchange = function () { r.cls = this.value; touch(id); openDetail(id); };
  [].forEach.call($('detail').querySelectorAll('textarea[data-field]'), function (t) {
    t.addEventListener('input', function () {
      r.fields[t.dataset.field] = t.value; touch(id);
      var h = t.closest('.d-sec').querySelector('h3 .pending, h3 .done');
      if (h) { var has = t.value.trim(); h.className = has ? 'done' : 'pending'; h.textContent = has ? 'Reviewed' : 'Pending review'; }
    });
  });
  function drawEv() {
    $('evList').innerHTML = r.evidence.length ? r.evidence.map(function (e, k) { return '<div class="ev"><span class="kicker">' + esc(e.type) + (e.loc ? ' · ' + esc(e.loc) : ' · location pending') + '</span><p>' + esc(e.excerpt) + '</p><button class="linkbtn" data-del="' + k + '">Remove</button></div>'; }).join('') : '<p class="small muted">No evidence extracted yet.</p>';
    [].forEach.call($('evList').querySelectorAll('[data-del]'), function (b) { b.onclick = function () { r.evidence.splice(+b.dataset.del, 1); touch(id); drawEv(); }; });
  }
  drawEv();
  $('evAddBtn').onclick = function () {
    var ex = $('evExcerpt').value.trim(); if (!ex) { $('evExcerpt').focus(); return; }
    r.evidence.push({ excerpt: ex, loc: $('evLoc').value.trim(), type: $('evType').value, added: new Date().toISOString() });
    $('evExcerpt').value = ''; $('evLoc').value = ''; touch(id); drawEv();
  };
  [].forEach.call($('detail').querySelectorAll('.tr-item'), function (b) {
    b.onclick = function () {
      var g = b.dataset.g, it = b.dataset.it; r.links[g] = r.links[g] || [];
      var k = r.links[g].indexOf(it); if (k > -1) r.links[g].splice(k, 1); else r.links[g].push(it);
      b.setAttribute('aria-pressed', k < 0); var lg = b.closest('fieldset').querySelector('legend .muted'); lg.textContent = r.links[g].length + ' linked'; touch(id);
    };
  });
  function drawRev() {
    $('revList').innerHTML = r.revisions.length ? r.revisions.map(function (e, k) { return '<div class="ev"><span class="kicker">' + esc(e.state || 'Proposed') + ' · ' + esc((e.date || '').slice(0, 10)) + (e.comp ? ' · ' + esc(e.comp) : '') + '</span><p>' + esc(e.text) + '</p><button class="linkbtn" data-rdel="' + k + '">Remove</button></div>'; }).join('') : '<p class="small muted">No framework revisions recorded.</p>';
    [].forEach.call($('revList').querySelectorAll('[data-rdel]'), function (b) { b.onclick = function () { r.revisions.splice(+b.dataset.rdel, 1); touch(id); drawRev(); }; });
  }
  drawRev();
  $('revAddBtn').onclick = function () {
    var t = $('revText').value.trim(); if (!t) { $('revText').focus(); return; }
    r.revisions.push({ text: t, comp: $('revComp').value, state: $('revState').value, date: new Date().toISOString() });
    $('revText').value = ''; touch(id); drawRev();
  };
}
function closeDetail() {
  currentId = null; $('detail').hidden = true; $('libView').hidden = false;
  try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
  renderAll();
}

/* ---------------- Dashboards ---------------- */
function renderProgress() {
  var all = sources(), counts = {}; STATUSES.forEach(function (s) { counts[s] = 0; });
  all.forEach(function (s) { counts[statusOf(s)] = (counts[statusOf(s)] || 0) + 1; });
  var total = all.length, reviewed = 0, links = 0, ev = 0, revs = 0;
  all.forEach(function (s) { var rc = reviewedCount(s); reviewed += rc.n; links += rc.links; revs += rc.revisions; ev += ((state.records[s.ID] || {}).evidence || []).length; });
  $('kTotal').textContent = total;
  $('kP1').textContent = all.filter(function (s) { return String(s.Priority) === '1'; }).length;
  $('kRead').textContent = all.filter(function (s) { return ['Full text read', 'Extracted', 'Integrated'].indexOf(statusOf(s)) > -1; }).length;
  $('kInt').textContent = counts['Integrated'];
  $('kFields').textContent = reviewed + ' / ' + (total * 10);
  $('kLinks').textContent = links;
  $('statusBar').innerHTML = STATUSES.map(function (s) { var n = counts[s]; return n ? '<button class="sb st-' + s.toLowerCase().replace(/\s+/g, '-') + '" style="flex:' + n + '" data-st="' + esc(s) + '" title="' + esc(s) + ': ' + n + '"><span>' + n + '</span></button>' : ''; }).join('');
  $('statusLegend').innerHTML = STATUSES.map(function (s) { return '<button class="lg" data-st="' + esc(s) + '"><i class="st-' + s.toLowerCase().replace(/\s+/g, '-') + '"></i>' + esc(s) + ' <b>' + counts[s] + '</b></button>'; }).join('');
  [].forEach.call(document.querySelectorAll('[data-st]'), function (b) { b.onclick = function () { F.status = b.dataset.st; syncControls(); renderList(); $('library').scrollIntoView(); }; });
  $('prioBars').innerHTML = ['1', '2', '3'].map(function (p) {
    var ps = all.filter(function (s) { return String(s.Priority) === p; }), done = ps.filter(function (s) { return ['Full text read', 'Extracted', 'Integrated'].indexOf(statusOf(s)) > -1; }).length;
    return '<div class="pb-row"><span>Priority ' + p + '</span><span class="pb"><i style="width:' + (ps.length ? done / ps.length * 100 : 0) + '%"></i></span><span class="mono small">' + done + ' / ' + ps.length + ' read</span></div>';
  }).join('');
}
function renderMatrix() {
  var all = sources(), doms = DOMAIN_NAMES.filter(function (d) { return all.some(function (s) { return domainOf(s) === d; }); });
  var max = 1, cell = {};
  doms.forEach(function (d) { ['F', 'A', 'V', 'R'].forEach(function (c) { var n = all.filter(function (s) { return domainOf(s) === d && tags(s).indexOf(c) > -1; }).length; cell[d + c] = n; max = Math.max(max, n); }); });
  $('matrix').innerHTML = '<table class="mx"><thead><tr><th scope="col">Research domain</th>' + ['F', 'A', 'V', 'R'].map(function (c) { return '<th scope="col" style="color:' + COMP[c][1] + '">' + c + ' <span class="sr-only">' + COMP[c][0] + '</span></th>'; }).join('') + '<th scope="col">Total</th></tr></thead><tbody>' +
    doms.map(function (d) {
      var tot = all.filter(function (s) { return domainOf(s) === d; }).length;
      return '<tr><th scope="row">' + esc(d) + '</th>' + ['F', 'A', 'V', 'R'].map(function (c) {
        var n = cell[d + c], a = n / max;
        return '<td><button class="mxc" data-d="' + esc(d) + '" data-c="' + c + '" style="--a:' + a.toFixed(2) + ';--c:' + COMP[c][1] + '" aria-label="' + esc(d) + ', ' + COMP[c][0] + ': ' + n + ' publications">' + (n || '·') + '</button></td>';
      }).join('') + '<td class="mono">' + tot + '</td></tr>';
    }).join('') + '</tbody></table>';
  [].forEach.call(document.querySelectorAll('.mxc'), function (b) { b.onclick = function () { F.domain = b.dataset.d; F.comps = [b.dataset.c]; syncControls(); renderList(); $('library').scrollIntoView(); }; });
}
function renderMap() {
  var all = sources(), doms = DOMAIN_NAMES.filter(function (d) { return all.some(function (s) { return domainOf(s) === d; }); });
  var W = 760, H = Math.max(380, doms.length * 46 + 40), lx = 210, rx = 610;
  var dy = (H - 40) / doms.length, cy = (H - 40) / 4;
  var dPos = {}, cPos = {};
  doms.forEach(function (d, i) { dPos[d] = 20 + dy * (i + .5); });
  ['F', 'A', 'V', 'R'].forEach(function (c, i) { cPos[c] = 20 + cy * (i + .5); });
  var edges = '';
  doms.forEach(function (d) {
    ['F', 'A', 'V', 'R'].forEach(function (c) {
      var n = all.filter(function (s) { return domainOf(s) === d && tags(s).indexOf(c) > -1; }).length; if (!n) return;
      edges += '<path class="edge" data-d="' + esc(d) + '" data-c="' + c + '" d="M' + (lx + 8) + ' ' + dPos[d] + ' C ' + (lx + 180) + ' ' + dPos[d] + ', ' + (rx - 180) + ' ' + cPos[c] + ', ' + (rx - 30) + ' ' + cPos[c] + '" stroke="' + COMP[c][1] + '" stroke-width="' + (1 + n * 1.3).toFixed(1) + '"><title>' + esc(d) + ' → ' + COMP[c][0] + ': ' + n + '</title></path>';
    });
  });
  var dn = doms.map(function (d) {
    var n = all.filter(function (s) { return domainOf(s) === d; }).length, rr = 5 + Math.sqrt(n) * 3.2;
    return '<g class="mnode" tabindex="0" role="button" data-d="' + esc(d) + '" aria-label="' + esc(d) + ': ' + n + ' publications. Filter library."><circle cx="' + lx + '" cy="' + dPos[d] + '" r="' + rr.toFixed(1) + '" fill="#15131F" stroke="#A9A5BC"/><text x="' + (lx - rr - 10) + '" y="' + (dPos[d] + 4) + '" text-anchor="end" font-size="12.5" fill="#D9D6E6">' + esc(d) + '</text><text x="' + lx + '" y="' + (dPos[d] + 4) + '" text-anchor="middle" font-size="10" fill="#F5F5FA" font-family="IBM Plex Mono,monospace">' + n + '</text></g>';
  }).join('');
  var cn = ['F', 'A', 'V', 'R'].map(function (c) {
    var n = all.filter(function (s) { return tags(s).indexOf(c) > -1; }).length;
    return '<g class="mnode" tabindex="0" role="button" data-c="' + c + '" aria-label="' + COMP[c][0] + ': ' + n + ' publications tagged. Filter library."><circle cx="' + rx + '" cy="' + cPos[c] + '" r="28" fill="#11111B" stroke="' + COMP[c][1] + '" stroke-width="2"/><text x="' + rx + '" y="' + (cPos[c] + 7) + '" text-anchor="middle" font-size="20" font-weight="600" fill="' + COMP[c][1] + '" font-family="Space Grotesk,sans-serif">' + c + '</text><text x="' + (rx + 40) + '" y="' + (cPos[c] - 2) + '" font-size="13" fill="#F5F5FA">' + COMP[c][0] + '</text><text x="' + (rx + 40) + '" y="' + (cPos[c] + 15) + '" font-size="11" fill="#A9A5BC" font-family="IBM Plex Mono,monospace">' + n + ' tagged</text></g>';
  }).join('');
  $('rmap').setAttribute('viewBox', '0 0 ' + W + ' ' + H);
  $('rmap').innerHTML = edges + dn + cn;
  function hl(d, c) { [].forEach.call($('rmap').querySelectorAll('.edge'), function (e) { var on = (!d || e.dataset.d === d) && (!c || e.dataset.c === c); e.classList.toggle('dim', !on); }); }
  [].forEach.call($('rmap').querySelectorAll('.mnode'), function (g) {
    var d = g.dataset.d, c = g.dataset.c;
    g.addEventListener('mouseenter', function () { hl(d, c); }); g.addEventListener('focus', function () { hl(d, c); });
    g.addEventListener('mouseleave', function () { hl(); }); g.addEventListener('blur', function () { hl(); });
    var act = function () { if (d) F.domain = d; if (c) F.comps = [c]; syncControls(); renderList(); $('library').scrollIntoView(); };
    g.addEventListener('click', act); g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
  var cls = {}; all.forEach(function (s) { var c = classOf(s); cls[c] = (cls[c] || 0) + 1; });
  $('classBars').innerHTML = Object.keys(CLASSES).map(function (k) { return '<button class="clsrow" data-cls="' + k + '"><span class="cls ' + CLASSES[k].cls + '">' + CLASSES[k].label + '</span><span class="pb"><i style="width:' + ((cls[k] || 0) / all.length * 100) + '%"></i></span><b class="mono">' + (cls[k] || 0) + '</b></button>'; }).join('');
  [].forEach.call(document.querySelectorAll('.clsrow'), function (b) { b.onclick = function () { F.cls = b.dataset.cls; syncControls(); renderList(); $('library').scrollIntoView(); }; });
}
function renderTrace() {
  var all = sources(), groups = Object.keys(TRACE), html = '', totalLinks = 0;
  groups.forEach(function (g) {
    var rows = TRACE[g].items.map(function (it) {
      var ids = all.filter(function (s) { var r = state.records[s.ID]; return r && r.links && (r.links[g] || []).indexOf(it) > -1; }).map(function (s) { return s.ID; });
      totalLinks += ids.length; return [it, ids];
    });
    var covered = rows.filter(function (r) { return r[1].length; }).length;
    html += '<div class="tr-card glass"><div class="tr-head"><h4>' + TRACE[g].label + '</h4><span class="mono small">' + covered + ' / ' + rows.length + ' informed by literature</span></div><span class="pb"><i style="width:' + (covered / rows.length * 100) + '%"></i></span><ul>' +
      rows.map(function (r) { return '<li class="' + (r[1].length ? 'has' : '') + '"><span>' + esc(r[0]) + '</span><span class="ids">' + (r[1].length ? r[1].map(function (id) { return '<button class="idlink" data-open="' + id + '">' + id + '</button>'; }).join('') : '<em>no links yet</em>') + '</span></li>'; }).join('') + '</ul></div>';
  });
  var revs = []; all.forEach(function (s) { ((state.records[s.ID] || {}).revisions || []).forEach(function (e) { revs.push([s.ID, e]); }); });
  revs.sort(function (a, b) { return (b[1].date || '').localeCompare(a[1].date || ''); });
  html += '<div class="tr-card glass wide"><div class="tr-head"><h4>Framework revisions</h4><span class="mono small">' + revs.length + ' recorded</span></div>' +
    (revs.length ? '<ul>' + revs.map(function (x) { return '<li class="has"><span><b>' + esc(x[1].state || 'Proposed') + '</b> · ' + esc((x[1].date || '').slice(0, 10)) + (x[1].comp ? ' · ' + esc(x[1].comp) : '') + ' — ' + esc(x[1].text) + '</span><span class="ids"><button class="idlink" data-open="' + x[0] + '">' + x[0] + '</button></span></li>'; }).join('') + '</ul>' : '<p class="small muted" style="margin:10px 0 0">No revisions recorded yet. Record them from a publication’s traceability section.</p>') + '</div>';
  $('trace').innerHTML = html;
  $('traceEmpty').hidden = totalLinks > 0 || revs.length > 0;
  [].forEach.call($('trace').querySelectorAll('[data-open]'), function (b) { b.onclick = function () { openDetail(b.dataset.open); }; });
}
function renderAll() { renderProgress(); renderMap(); renderMatrix(); renderTrace(); renderList(); }

/* ---------------- Add literature ---------------- */
function bindAdd() {
  $('addId').textContent = nextId();
  $('addForm').onsubmit = function (e) {
    e.preventDefault();
    var g = function (id) { return $(id).value.trim(); };
    if (!g('aTitle')) { $('aTitle').focus(); return; }
    var id = nextId();
    var t = ['F', 'A', 'V', 'R'].filter(function (c) { return $('aT' + c).checked; }).join(' ');
    var rec = { 'ID': id, 'Priority': +g('aPriority') || 2, 'Title': g('aTitle'), 'Author / organization': g('aAuthor') || 'Pending review', 'Year': g('aYear') || '—', 'Source type': g('aType') || 'Pending review', 'Discipline': g('aDisc') || 'Pending review', 'FAVR tags': t, 'Primary source URL': g('aUrl'), 'Additional links': g('aMore'), 'Key finding / purpose': g('aSummary'), 'FAVR comparison / next action': g('aCompare'), 'Source-check status': 'Added by founder', 'Reading status': 'Queued', 'Evidence / page notes': '', 'Decision / integration': '', '_added': new Date().toISOString() };
    state.added = state.added || []; state.added.push(rec); save(true);
    $('addForm').reset(); $('addMsg').textContent = id + ' added. Reference IDs are permanent and never reused.';
    buildFilters(); renderAll(); $('addId').textContent = nextId();
  };
}

/* ---------------- Export / import ---------------- */
function mergedRecord(s) {
  var r = state.records[s.ID] || {}, f = r.fields || {}, out = {};
  COLS.forEach(function (c) { out[c] = s[c] == null ? '' : s[c]; });
  out['Reading status'] = statusOf(s);
  var evText = (r.evidence || []).map(function (e) { return '[' + e.type + (e.loc ? ', ' + e.loc : '') + '] ' + e.excerpt; });
  if (f.evidenceNotes) evText.push(f.evidenceNotes);
  if (evText.length) out['Evidence / page notes'] = [s['Evidence / page notes']].concat(evText).filter(Boolean).join(' | ');
  if (f.decisions) out['Decision / integration'] = [s['Decision / integration'], f.decisions].filter(Boolean).join(' | ');
  out['FAVR review'] = {
    evidenceClass: CLASSES[classOf(s)].label, peerReviewStatus: peerOf(s), researchDomain: domainOf(s),
    sections: SECTIONS.reduce(function (o, sec) { o[sec[1]] = f[sec[0]] || 'Pending review'; return o; }, {}),
    evidence: r.evidence || [], traceability: r.links || {}, frameworkRevisions: r.revisions || [], lastUpdated: r.updated || null, addedInBrowser: !!s._added
  };
  return out;
}
function download(text, name, type) {
  var a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: type }));
  a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000);
}
function stamp() { return new Date().toISOString().slice(0, 10); }
function exportJSON() {
  var data = { as_of: SEED.as_of, exported: new Date().toISOString(), scope: SEED.scope, note: 'Exported from the FAVR AI research repository. Original register columns are preserved; founder review work is under "FAVR review". Inclusion does not mean a source validates FAVR.', reviewState: state, sources: sources().map(mergedRecord) };
  download(JSON.stringify(data, null, 2), 'FAVR_Literature_Register_' + stamp() + '.json', 'application/json');
}
function csvCell(v) { v = v == null ? '' : String(v); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function exportCSV() {
  var extra = ['Evidence class', 'Peer-review status', 'Research domain'].concat(SECTIONS.map(function (s) { return s[1]; })).concat(Object.keys(TRACE).map(function (k) { return 'Linked ' + TRACE[k].label.toLowerCase(); })).concat(['Framework revisions', 'Last updated']);
  var rows = [COLS.concat(extra)];
  sources().forEach(function (s) {
    var m = mergedRecord(s), rv = m['FAVR review'];
    rows.push(COLS.map(function (c) { return m[c]; }).concat([rv.evidenceClass, rv.peerReviewStatus, rv.researchDomain]).concat(SECTIONS.map(function (sec) { return rv.sections[sec[1]]; }))
      .concat(Object.keys(TRACE).map(function (k) { return (rv.traceability[k] || []).join('; '); }))
      .concat([rv.frameworkRevisions.map(function (e) { return (e.state || 'Proposed') + ' ' + (e.date || '').slice(0, 10) + ': ' + e.text; }).join(' | '), rv.lastUpdated || '']));
  });
  download('﻿' + rows.map(function (r) { return r.map(csvCell).join(','); }).join('\r\n'), 'FAVR_Literature_Register_' + stamp() + '.csv', 'text/csv');
}
function importJSON(file) {
  var rd = new FileReader();
  rd.onload = function () {
    try {
      var d = JSON.parse(rd.result), added = 0, updated = 0;
      if (d.reviewState && d.reviewState.records) {
        Object.keys(d.reviewState.records).forEach(function (id) { state.records[id] = d.reviewState.records[id]; updated++; });
        (d.reviewState.added || []).forEach(function (a) { if (!byId(a.ID)) { state.added.push(a); added++; } });
      } else if (Array.isArray(d.sources)) {
        d.sources.forEach(function (s) {
          if (!s.ID) return;
          if (!byId(s.ID)) { var c = {}; COLS.forEach(function (k) { c[k] = s[k] == null ? '' : s[k]; }); c._added = new Date().toISOString(); state.added.push(c); added++; }
          else if (s['Reading status'] && STATUSES.indexOf(s['Reading status']) > -1 && s['Reading status'] !== statusOf(byId(s.ID))) { rev(s.ID).status = s['Reading status']; updated++; }
        });
      } else throw new Error('Unrecognized file');
      save(true); buildFilters(); renderAll();
      $('ioMsg').textContent = 'Imported: ' + updated + ' records updated, ' + added + ' added. Existing IDs were kept.';
    } catch (e) { $('ioMsg').textContent = 'That file could not be imported. Use a JSON file exported from this repository or the original register.'; }
  };
  rd.readAsText(file);
}
var resetArmed = false;
function bindIO() {
  $('expJson').onclick = exportJSON; $('expCsv').onclick = exportCSV;
  $('impFile').onchange = function () { if (this.files[0]) importJSON(this.files[0]); this.value = ''; };
  $('resetBtn').onclick = function () {
    if (!resetArmed) { resetArmed = true; this.textContent = 'Confirm: erase local review work'; var b = this; setTimeout(function () { resetArmed = false; b.textContent = 'Reset local review work'; }, 5000); return; }
    state = { v: 1, records: {}, added: [], updated: null }; try { localStorage.removeItem(KEY); } catch (e) {}
    resetArmed = false; this.textContent = 'Reset local review work'; $('ioMsg').textContent = 'Local review work erased. The founder register is unchanged.'; buildFilters(); renderAll();
  };
  $('storeState').textContent = storageOK ? 'Browser storage available. Your review work is saved on this device and in this browser only.' : 'Browser storage is unavailable here (private mode or a restricted frame). Changes last until this page closes; export to keep them.';
}

/* ---------------- Init ---------------- */
function bindFilters() {
  var t;
  $('q').oninput = function () { clearTimeout(t); var v = this.value; t = setTimeout(function () { F.q = v.trim(); renderList(); }, 120); };
  $('scope').onchange = function () { F.scope = this.value; renderList(); };
  [['fYear', 'year'], ['fPriority', 'priority'], ['fClass', 'cls'], ['fType', 'type'], ['fStatus', 'status'], ['fDomain', 'domain'], ['fSort', 'sort']].forEach(function (p) { $(p[0]).onchange = function () { F[p[1]] = this.value; renderList(); }; });
  $('fComps').innerHTML = ['F', 'A', 'V', 'R'].map(function (c) { return '<button type="button" data-c="' + c + '" aria-pressed="false" style="--c:' + COMP[c][1] + '"><b>' + c + '</b> ' + COMP[c][0] + '</button>'; }).join('');
  [].forEach.call(document.querySelectorAll('#fComps button'), function (b) { b.onclick = function () { var c = b.dataset.c, i = F.comps.indexOf(c); if (i > -1) F.comps.splice(i, 1); else F.comps.push(c); syncControls(); renderList(); }; });
}
bindFilters(); buildFilters(); bindAdd(); bindIO(); renderAll();
function route() { var h = decodeURIComponent(location.hash.slice(1)); if (/^FAVR-\d+$/.test(h) && byId(h)) openDetail(h, true); else if (!$('detail').hidden) closeDetail(); }
window.addEventListener('hashchange', route);
route();
window.FAVR_LIBRARY = { exportJSON: exportJSON, exportCSV: exportCSV, deriveClass: deriveClass, state: function () { return state; } };
})();
