/* FAVR AI — Literature & Research Intelligence repository.
   Seed: window.FAVR_LITERATURE (literature/register.js). Personal edits, reading progress and added
   publications are kept in this browser's localStorage only and can be exported/imported as JSON or CSV.
   Nothing here validates FAVR; links are relevance only. No dependencies. */
(function () {
'use strict';
var L = window.FAVR_LITERATURE;
if (!L || !document.getElementById('literature')) return;
var $ = function (id) { return document.getElementById(id); };
var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
var STORE_KEY = 'favr-literature-v1';
var STAGES = L.readingStages; // Queued, Full text read, Extracted, Integrated
var STAGE_COLORS = ['#463F5E', '#3185FF', '#8057F5', '#D16CF0'];

/* ---------- FAVR element vocabularies (from the founder documents) ---------- */
var PRINCIPLES = ['Objective precedes tool selection', 'Human capacity is the primary instructional outcome', 'AI may support acquisition', 'Safeguards are context-dependent', 'Verification requires competence', 'Human cognitive participation must be observable', 'Independent performance must be demonstrable', 'Retention and transfer matter', 'Accessibility must be preserved', 'AI non-utilization remains a valid decision'];
var SAFEGUARDS = { indep: 'Independent attempt before AI (FC)', bounded: 'Bounded AI support (SC)', objbounds: 'Objective-specific AI boundaries (AA)', transfer: 'Independent transfer task (IT)', verify: 'Verification checkpoint', voice: 'VOICE authorship audit', delayed: 'Delayed retrieval', access: 'Accommodation preserves the objective' };
var MODULES = ['Objective & capability', 'Instructional design', 'Cognitive safeguard', 'AI orchestration', 'Verification', 'Evidence & authorship', 'Accessibility & differentiation', 'Assessment & transfer'];
var HYPS = { H1: 'Independent Competence', H2: 'Retention', H3: 'Transferability', H4: 'Verification Competence', H5: 'Appropriate Reliance', H6: 'Accountable Authorship', H7: 'Accessibility', H8: 'Human Oversight' };
var MEASURES = ['Independent Knowledge Acquisition', 'Independent Reasoning and Skill Performance', 'Retention', 'Transferability', 'Verification Competence', 'Appropriate AI Reliance', 'Accountable Authorship', 'Cognitive Agency (profile)'];
var DIMS = [['principles', 'Principles'], ['safeguards', 'Safeguards'], ['modules', 'Modules'], ['hypotheses', 'Hypotheses'], ['measures', 'Measures'], ['revisions', 'Framework revisions']];
var COMP_COLORS = { F: '#3185FF', A: '#8057F5', V: '#A477FA', R: '#D16CF0' };
// Review fields added by the repository (empty = pending review)
var EXT = [['purpose', 'Research purpose (reviewed)'], ['findings', 'Key findings (reviewed)'], ['method', 'Methodology'], ['limits', 'Limitations'], ['align', 'Alignment with FAVR (reviewed)'], ['differ', 'Conceptual disagreement or differentiation'], ['impInst', 'Implications for instructional design'], ['impTech', 'Implications for technical development'], ['impVal', 'Implications for research validation'], ['revision', 'Framework revision']];
var REG_KEYS = Object.keys(L.sources[0]);

/* ---------- Persistence ---------- */
var canStore = true, store = { v: 1, edits: {}, added: [] };
try { var raw = localStorage.getItem(STORE_KEY); if (raw) { var o = JSON.parse(raw); if (o && o.v === 1) store = { v: 1, edits: o.edits || {}, added: o.added || [] }; } localStorage.setItem(STORE_KEY + '-probe', '1'); localStorage.removeItem(STORE_KEY + '-probe'); } catch (e) { canStore = false; }
var saveTimer;
function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(function () { try { localStorage.setItem(STORE_KEY, JSON.stringify(store)); flash('Saved in this browser.'); } catch (e) { canStore = false; flash('This browser blocked local storage: changes last only until the page closes. Export to keep them.'); } storeStatus(); }, 200);
}
function flash(t) { var el = $('litSaved'); if (el) { el.textContent = t; } }
function storeStatus() {
  var n = Object.keys(store.edits).length, a = store.added.length;
  $('litStoreStatus').innerHTML = (canStore ? '<b>Local storage available.</b> ' : '<b style="color:var(--warn)">Local storage unavailable in this browser view.</b> Changes last until the page closes; export to keep them. ') + n + ' edited record' + (n === 1 ? '' : 's') + ', ' + a + ' added publication' + (a === 1 ? '' : 's') + '.';
}

/* ---------- Records ---------- */
var seedById = {};
L.sources.forEach(function (s) { seedById[s.ID] = s; });
function baseRecord(s, en) {
  en = en || { categories: [], evidenceClass: '', links: { principles: [], safeguards: [], modules: [], hypotheses: [], measures: [] }, linkStatus: 'proposed' };
  var r = {};
  REG_KEYS.forEach(function (k) { r[k] = s[k] == null ? '' : s[k]; });
  r.categories = en.categories.slice(); r.evidenceClass = en.evidenceClass;
  r.links = JSON.parse(JSON.stringify(en.links)); r.linkStatus = en.linkStatus;
  EXT.forEach(function (f) { r[f[0]] = ''; });
  return r;
}
function getAll() {
  var out = L.sources.map(function (s) {
    var r = baseRecord(s, L.enrich[s.ID]);
    var e = store.edits[s.ID];
    if (e) Object.keys(e).forEach(function (k) { r[k] = JSON.parse(JSON.stringify(e[k])); });
    r._seed = true; return r;
  });
  store.added.forEach(function (a) { var r = JSON.parse(JSON.stringify(a)); r._seed = false; out.push(r); });
  return out;
}
var ALL = getAll(), byId = {};
function reindex() { ALL = getAll(); byId = {}; ALL.forEach(function (r) { byId[r.ID] = r; }); }
reindex();
function setField(id, key, val) {
  if (seedById[id]) { store.edits[id] = store.edits[id] || {}; store.edits[id][key] = val; }
  else { var a = store.added.find(function (x) { return x.ID === id; }); if (a) a[key] = val; }
  persist(); reindex();
}
function nextId() { var m = 0; ALL.forEach(function (r) { var n = parseInt(String(r.ID).replace(/\D/g, ''), 10); if (n > m) m = n; }); return 'FAVR-' + String(m + 1).padStart(3, '0'); }
function tags(r) { return String(r['FAVR tags'] || '').split(/\s+/).filter(function (t) { return /^[FAVR]$/.test(t); }); }
function stageIdx(r) { var i = STAGES.indexOf(r['Reading status']); return i < 0 ? 0 : i; }
function shortAuthors(r) { return r['Author / organization'] || 'Author pending'; }
function urls(r) { var u = []; if (r['Primary source URL']) u.push(['Primary source', r['Primary source URL']]); String(r['Additional links'] || '').split(';').map(function (x) { return x.trim(); }).filter(Boolean).forEach(function (x, i) { u.push(['Additional link ' + (i + 1), x]); }); return u; }
function safeUrl(u) { return /^https?:\/\//i.test(u) ? u : '#'; }
function classLabel(c) { return L.classes[c] || 'Classification pending'; }
function classTag(c) { var m = { E: 'existing', C: 'proposed', P: 'hypothesis', G: 'confirm', T: 'illustrative', D: 'validated' }; return '<span class="tag ' + (m[c] || 'illustrative') + '" title="' + esc(classLabel(c)) + '">' + esc({ E: 'Empirical · peer-reviewed', C: 'Conceptual / review', P: 'Preprint / report', G: 'Policy / guidance', T: 'Technical docs', D: 'Product docs' }[c] || 'Unclassified') + '</span>'; }

/* ---------- Overview ---------- */
function overview() {
  $('litTotal').textContent = ALL.length;
  $('litP1').textContent = ALL.filter(function (r) { return String(r.Priority) === '1'; }).length;
  $('litCats').textContent = L.categories.length;
  var counts = STAGES.map(function (_, i) { return ALL.filter(function (r) { return stageIdx(r) === i; }).length; });
  $('litDone').textContent = ALL.length - counts[0];
  $('litStageBar').innerHTML = counts.map(function (c, i) { return c ? '<i style="flex:' + c + ';background:' + STAGE_COLORS[i] + '" title="' + STAGES[i] + ': ' + c + '"></i>' : ''; }).join('');
  $('litStageLegend').innerHTML = STAGES.map(function (s, i) { return '<span><i style="background:' + STAGE_COLORS[i] + '"></i>' + s + ' <b>' + counts[i] + '</b></span>'; }).join('');
  $('litProgressText').textContent = (ALL.length - counts[0]) + ' of ' + ALL.length + ' beyond Queued';
}

/* ---------- Library ---------- */
function fillSelect(id, values) { var s = $(id); values.forEach(function (v) { var o = document.createElement('option'); o.value = v[0]; o.textContent = v[1]; s.append(o); }); }
fillSelect('fCat', L.categories.map(function (c) { return [c, c]; }));
fillSelect('fClass', Object.keys(L.classes).map(function (k) { return [k, L.classes[k]]; }));
fillSelect('fStatus', STAGES.map(function (s) { return [s, s]; }));
function refreshTypeYear() {
  var types = {}, years = {};
  ALL.forEach(function (r) { if (r['Source type']) types[r['Source type']] = 1; years[r.Year || '—'] = 1; });
  var ft = $('fType'), fy = $('fYear'), vt = ft.value, vy = fy.value;
  ft.length = 1; fy.length = 1;
  fillSelect('fType', Object.keys(types).sort().map(function (t) { return [t, t]; }));
  fillSelect('fYear', Object.keys(years).sort().reverse().map(function (y) { return [y, y === '—' ? 'Undated' : y]; }));
  ft.value = vt; fy.value = vy;
}
function filtered() {
  var q = $('litSearch').value.trim().toLowerCase(), comp = $('fComp').value, cat = $('fCat').value, cls = $('fClass').value, typ = $('fType').value, yr = $('fYear').value, pri = $('fPri').value, st = $('fStatus').value;
  var out = ALL.filter(function (r) {
    if (comp && tags(r).indexOf(comp) < 0) return false;
    if (cat && r.categories.indexOf(cat) < 0) return false;
    if (cls && r.evidenceClass !== cls) return false;
    if (typ && r['Source type'] !== typ) return false;
    if (yr && (r.Year || '—') !== yr) return false;
    if (pri && String(r.Priority) !== pri) return false;
    if (st && (r['Reading status'] || 'Queued') !== st) return false;
    if (q) {
      var hay = [r.ID, r.Title, r['Author / organization'], r.Discipline, r['Source type'], r['Key finding / purpose'], r['FAVR comparison / next action'], r.categories.join(' '), r['Evidence / page notes'], r['Decision / integration']].concat(EXT.map(function (f) { return r[f[0]]; })).join(' ').toLowerCase();
      if (q.split(/\s+/).some(function (w) { return hay.indexOf(w) < 0; })) return false;
    }
    return true;
  });
  var s = $('fSort').value;
  out.sort(function (a, b) {
    if (s === 'pri') return (a.Priority - b.Priority) || a.ID.localeCompare(b.ID);
    if (s === 'year') return String(b.Year).localeCompare(String(a.Year)) || a.ID.localeCompare(b.ID);
    if (s === 'title') return a.Title.localeCompare(b.Title);
    return a.ID.localeCompare(b.ID);
  });
  return out;
}
function pills(r) { return tags(r).map(function (t) { return '<span class="pill ' + t + '">' + t + '</span>'; }).join(''); }
function stageChip(r) { var i = stageIdx(r); return '<span class="stage-chip s' + i + '">' + esc(STAGES[i]) + '</span>'; }
function renderLibrary() {
  var rows = filtered();
  $('litCount').textContent = rows.length + ' of ' + ALL.length + ' publications';
  $('litList').innerHTML = rows.length ? rows.map(function (r) {
    var u = urls(r)[0];
    return '<article class="lit-card"><div class="lc-top"><span class="lc-id">' + esc(r.ID) + '</span><span class="pri p' + esc(r.Priority) + '">P' + esc(r.Priority) + '</span>' + classTag(r.evidenceClass) + stageChip(r) + (r._seed ? '' : '<span class="tag solid">Added</span>') + '</div>' +
      '<h4 class="lc-title"><button class="linklike" data-open-lit="' + esc(r.ID) + '">' + esc(r.Title) + '</button></h4>' +
      '<p class="lc-meta">' + esc(shortAuthors(r)) + ' · ' + esc(r.Year || 'Undated') + ' · ' + esc(r['Source type'] || 'Type pending') + '</p>' +
      '<p class="lc-sum">' + (r['Key finding / purpose'] ? esc(r['Key finding / purpose']) : '<span class="pending">Summary pending review</span>') + '</p>' +
      '<div class="lc-foot"><span class="lc-pills">' + pills(r) + '</span><span class="lc-cats">' + r.categories.map(esc).join(' · ') + '</span>' +
      '<span class="lc-acts">' + (u ? '<a class="btn ghost small" href="' + esc(safeUrl(u[1])) + '" target="_blank" rel="noopener">Source ↗</a>' : '') + '<button class="btn small" data-open-lit="' + esc(r.ID) + '">Details</button></span></div></article>';
  }).join('') : '<p class="muted">No publications match these filters.</p>';
}
['litSearch', 'fComp', 'fCat', 'fClass', 'fType', 'fYear', 'fPri', 'fStatus', 'fSort'].forEach(function (id) { $(id).addEventListener(id === 'litSearch' ? 'input' : 'change', function () { renderLibrary(); renderMatrix(); }); });
$('litClear').onclick = function () { ['litSearch', 'fComp', 'fCat', 'fClass', 'fType', 'fYear', 'fPri', 'fStatus'].forEach(function (id) { $(id).value = ''; }); $('fSort').value = 'id'; renderLibrary(); renderMatrix(); };

/* ---------- Tabs ---------- */
var tabBtns = [].slice.call($('litTabs').querySelectorAll('[role=tab]'));
function showTab(id) {
  tabBtns.forEach(function (b) { var on = b.id === 'lt-' + id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; });
  if (id === 'map') renderMap(); if (id === 'matrix') renderMatrix(); if (id === 'trace') renderTrace(); if (id === 'reading') renderReading();
}
window.showLitTab = showTab;
tabBtns.forEach(function (b, i) {
  b.onclick = function () { showTab(b.id.slice(3)); };
  b.onkeydown = function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { e.preventDefault(); var n = tabBtns[(i + d + tabBtns.length) % tabBtns.length]; n.click(); n.focus(); } };
});

/* ---------- Priority reading list ---------- */
function renderReading() {
  var rows = ALL.slice().sort(function (a, b) { return (a.Priority - b.Priority) || a.ID.localeCompare(b.ID); });
  var groups = [1, 2, 3].map(function (p) { return rows.filter(function (r) { return String(r.Priority) === String(p); }); });
  var names = ['Priority 1 · closest comparators and core evidence', 'Priority 2 · supporting research', 'Priority 3 · wider context'];
  $('litReading').innerHTML = groups.map(function (g, i) {
    if (!g.length) return '';
    var done = g.filter(function (r) { return stageIdx(r) > 0; }).length;
    return '<details' + (i === 0 ? ' open' : '') + ' class="rl-group"><summary>' + names[i] + ' <span class="small muted">· ' + done + ' / ' + g.length + ' started</span></summary><div class="body"><ol class="rl">' + g.map(function (r) {
      return '<li><span class="lc-id">' + esc(r.ID) + '</span><button class="linklike" data-open-lit="' + esc(r.ID) + '">' + esc(r.Title) + '</button><span class="small muted">' + esc(shortAuthors(r)) + ' · ' + esc(r.Year) + '</span>' +
        '<label class="rl-stage"><span class="sr-only">Reading status for ' + esc(r.ID) + '</span><select data-stage="' + esc(r.ID) + '">' + STAGES.map(function (s) { return '<option' + (s === (r['Reading status'] || 'Queued') ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label></li>';
    }).join('') + '</ol></div></details>';
  }).join('');
}
document.addEventListener('change', function (e) {
  var t = e.target;
  if (t.matches && t.matches('select[data-stage]')) { setField(t.dataset.stage, 'Reading status', t.value); overview(); renderLibrary(); }
});

/* ---------- Research map ---------- */
function renderMap() {
  var cats = L.categories, W = 900, H = 560, cx = W / 2, cy = H / 2, R = 220;
  var comps = [['F', -36, -36], ['A', 36, -36], ['V', 36, 36], ['R', -36, 36]];
  var g = '<defs><radialGradient id="mapGlow"><stop offset="0" stop-color="#8057F5" stop-opacity=".35"/><stop offset="1" stop-color="#8057F5" stop-opacity="0"/></radialGradient></defs><circle cx="' + cx + '" cy="' + cy + '" r="150" fill="url(#mapGlow)"/>';
  var nodes = cats.map(function (c, i) {
    var a = -Math.PI / 2 + i * 2 * Math.PI / cats.length, x = cx + R * 1.35 * Math.cos(a), y = cy + R * Math.sin(a);
    var srcs = ALL.filter(function (r) { return r.categories.indexOf(c) >= 0; });
    return { c: c, x: x, y: y, n: srcs.length, srcs: srcs };
  });
  nodes.forEach(function (nd) {
    comps.forEach(function (k) {
      var m = nd.srcs.filter(function (r) { return tags(r).indexOf(k[0]) >= 0; }).length;
      if (m) g += '<line x1="' + nd.x + '" y1="' + nd.y + '" x2="' + (cx + k[1]) + '" y2="' + (cy + k[2]) + '" stroke="' + COMP_COLORS[k[0]] + '" stroke-opacity=".35" stroke-width="' + Math.min(7, 0.6 + m * 0.7) + '"><title>' + esc(nd.c) + ' → ' + k[0] + ': ' + m + ' source(s)</title></line>';
    });
  });
  comps.forEach(function (k) { g += '<circle cx="' + (cx + k[1]) + '" cy="' + (cy + k[2]) + '" r="22" fill="#15131F" stroke="' + COMP_COLORS[k[0]] + '" stroke-width="2"/><text x="' + (cx + k[1]) + '" y="' + (cy + k[2] + 6) + '" text-anchor="middle" font-size="17" font-weight="600" fill="' + COMP_COLORS[k[0]] + '" font-family="Space Grotesk,Inter,sans-serif">' + k[0] + '</text>'; });
  nodes.forEach(function (nd, i) {
    var r = 14 + Math.sqrt(nd.n) * 7;
    g += '<g class="map-node" role="button" tabindex="0" data-cat="' + esc(nd.c) + '" aria-label="' + esc(nd.c) + ': ' + nd.n + ' sources. Open in library."><circle cx="' + nd.x + '" cy="' + nd.y + '" r="' + r + '" fill="#1B1828" stroke="url(#mapStroke)" stroke-width="1.5"/>' +
      '<text x="' + nd.x + '" y="' + (nd.y + 5) + '" text-anchor="middle" font-size="15" font-weight="600" fill="#F5F5FA" font-family="IBM Plex Mono,monospace">' + nd.n + '</text>' +
      '<text x="' + nd.x + '" y="' + (nd.y + r + 16) + '" text-anchor="middle" font-size="12.5" fill="#D9D6E6" font-family="Inter,sans-serif">' + esc(nd.c) + '</text></g>';
  });
  $('litMap').innerHTML = '<defs><linearGradient id="mapStroke" x1="0" x2="1"><stop offset="0" stop-color="#3185FF"/><stop offset="1" stop-color="#D16CF0"/></linearGradient></defs>' + g;
  [].forEach.call($('litMap').querySelectorAll('.map-node'), function (n) {
    var open = function () { $('fCat').value = n.dataset.cat; showTab('library'); renderLibrary(); $('litList').scrollIntoView({ block: 'start' }); };
    n.addEventListener('click', open);
    n.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  });
  $('litMapLegend').innerHTML = 'Line colour: <span style="color:#6FA8FF">F</span> · <span style="color:var(--violet-2)">A</span> · <span style="color:#BFA0FF">V</span> · <span style="color:var(--orchid)">R</span>. Line weight grows with the number of sources. Sources can sit in more than one category, so counts overlap.';
}

/* ---------- Alignment matrix ---------- */
var mxMode = 'favr';
[].forEach.call($('mxMode').children, function (b) { b.onclick = function () { mxMode = b.dataset.mx; [].forEach.call($('mxMode').children, function (x) { x.setAttribute('aria-pressed', x === b); }); renderMatrix(); }; });
function renderMatrix() {
  var rows = filtered(), cols, has;
  if (mxMode === 'favr') { cols = ['F', 'A', 'V', 'R'].map(function (k) { return [k, k, { F: 'Foundation', A: 'Augmentation', V: 'Verification', R: 'Responsibility' }[k]]; }); has = function (r, c) { return tags(r).indexOf(c) >= 0; }; }
  else if (mxMode === 'modules') { cols = MODULES.map(function (m, i) { return [i + 1, 'M' + (i + 1), m]; }); has = function (r, c) { return r.links.modules.indexOf(c) >= 0; }; }
  else { cols = Object.keys(HYPS).map(function (h) { return [h, h, HYPS[h]]; }); has = function (r, c) { return r.links.hypotheses.indexOf(c) >= 0; }; }
  var head = '<thead><tr><th scope="col">Publication</th>' + cols.map(function (c) { return '<th scope="col" title="' + esc(c[2]) + '">' + esc(c[1]) + '</th>'; }).join('') + '</tr></thead>';
  var body = rows.map(function (r) {
    return '<tr><th scope="row"><button class="linklike" data-open-lit="' + esc(r.ID) + '"><span class="lc-id">' + esc(r.ID) + '</span> ' + esc(r.Title.length > 64 ? r.Title.slice(0, 62) + '…' : r.Title) + '</button></th>' +
      cols.map(function (c) { var on = has(r, c[0]); var col = mxMode === 'favr' ? COMP_COLORS[c[0]] : '#A477FA'; return '<td class="' + (on ? 'on' : '') + '" aria-label="' + (on ? 'linked' : 'not linked') + '">' + (on ? '<i style="background:' + col + (mxMode !== 'favr' && r.linkStatus !== 'reviewed' ? ';opacity:.55' : '') + '"></i>' : '') + '</td>'; }).join('') + '</tr>';
  }).join('');
  var tot = '<tfoot><tr><th scope="row">Total (' + rows.length + ' shown)</th>' + cols.map(function (c) { return '<td class="tot">' + rows.filter(function (r) { return has(r, c[0]); }).length + '</td>'; }).join('') + '</tr></tfoot>';
  $('litMatrix').innerHTML = head + '<tbody>' + body + '</tbody>' + tot;
}

/* ---------- Comparators, prior art, disagreements ---------- */
var COMPARATORS = [
  ['FAVR-001', 'Epistemic authorship', 'Agency-preserving learning cycle'],
  ['FAVR-002', 'Human Agency Framework', 'Diagnostic agency framework'],
  ['FAVR-003', 'SAGE-AP', 'Structured assessment policy'],
  ['FAVR-005', 'AI Assessment Scale', 'Permitted-AI assessment scale'],
  ['FAVR-004', 'Instructional Governance by Design', 'Governance encoded in tool design'],
  ['FAVR-023', 'Meaningful human oversight', 'Oversight design patterns'],
  ['FAVR-024', 'Human epistemic agency', 'Symbiotic learning partnership']
];
function renderComparators() {
  $('litComparators').innerHTML = COMPARATORS.map(function (c, i) {
    var r = byId[c[0]]; if (!r) return '';
    return '<article class="comp' + (i < 5 ? ' core' : '') + '"><div class="lc-top"><span class="lc-id">' + esc(r.ID) + '</span>' + classTag(r.evidenceClass) + stageChip(r) + '</div><p class="kicker" style="margin:12px 0 4px">' + esc(c[2]) + '</p><h4>' + esc(c[1]) + '</h4>' +
      '<p class="small muted">' + esc(shortAuthors(r)) + ' · ' + esc(r.Year) + '</p><p class="small"><b>What it addresses.</b> ' + esc(r['Key finding / purpose']) + '</p>' +
      '<p class="small"><b>Register differentiation note.</b> ' + esc(r['FAVR comparison / next action']) + '</p><p class="small"><span class="pill-row">' + pills(r) + '</span></p>' +
      '<p class="unv">Unverified until the founder reads the full text</p><button class="btn ghost small" data-open-lit="' + esc(r.ID) + '">Open record</button></article>';
  }).join('');
  var prior = [['Aligning objectives, teaching activities and assessment', 'FAVR-026'], ['Automation can reduce practice of the skills needed for human intervention', 'FAVR-025'], ['Tools alter cognitive demands; offloading is not inherently harmful', 'FAVR-028'], ['Retrieval practice supports long-term retention', 'FAVR-027'], ['Tracking and tracing conditions for meaningful human control', 'FAVR-022'], ['Prompts for deliberation can reduce overreliance', 'FAVR-032'], ['Appropriate reliance includes correct acceptance and rejection', 'FAVR-033'], ['Scales of permitted AI involvement in assessment', 'FAVR-005'], ['Programmable controls for LLM applications', 'FAVR-040'], ['Guided-questioning tutors with built-in safeguards', 'FAVR-048'], ['Multiple means of engagement, representation, action and expression', 'FAVR-034'], ['Competencies for understanding, using and evaluating AI', 'FAVR-030']];
  $('litPrior').innerHTML = prior.map(function (p) { return '<li>' + esc(p[0]) + ' <button class="ref" data-open-lit="' + p[1] + '">' + p[1] + '</button></li>'; }).join('');
  var cand = [['Translating objective-specific capability requirements into enforceable, activity-level AI policies', ['FAVR-001', 'FAVR-004', 'FAVR-003']], ['Combining acquisition, verification, authorship, retention and transfer in one instructional architecture', ['FAVR-003', 'FAVR-007']], ['Distinguishing the evaluation competence needed for oversight from reproducing every AI task', ['FAVR-023']], ['Learner-facing, instructor-configured policies alongside teacher-facing augmentation', ['FAVR-012', 'FAVR-048', 'FAVR-049']], ['Measuring assisted performance and independent capability separately', ['FAVR-009', 'FAVR-010', 'FAVR-042', 'FAVR-043']], ['Mapping objectives onto existing guardrail infrastructure rather than building enforcement from scratch', ['FAVR-040', 'FAVR-041']]];
  $('litCandidates').innerHTML = cand.map(function (p) { return '<li>' + esc(p[0]) + ' ' + p[1].map(function (id) { return '<button class="ref" data-open-lit="' + id + '">' + id + '</button>'; }).join(' ') + '<span class="unv-inline">to test</span></li>'; }).join('');
  var dis = [['FAVR-010', 'Comprehension-oriented AI use was associated with better scores, challenging rigid independence-before-AI sequencing.'], ['FAVR-011', 'Carefully designed AI tutoring produced stronger immediate learning than active learning, challenging a blanket preference for unaided learning.'], ['FAVR-045', 'Human–AI combinations do not necessarily outperform the best individual performer: augmentation benefit must be tested, not assumed.'], ['FAVR-047', 'Reported no upskilling or deskilling in the studied exposure: counterevidence to universal deskilling claims (compare FAVR-046).'], ['FAVR-029', 'Automation and human control can coexist: agency should not be equated with low automation.'], ['FAVR-028', 'Offloading is not inherently harmful; appropriateness depends on objective and context.'], ['FAVR-002', 'Emphasizes structural and institutional conditions of agency that FAVR’s learner-level focus may under-weight.'], ['FAVR-039', 'Structural, social and environmental risks extend beyond individual cognition.'], ['FAVR-023', 'Oversight may require evaluative competence rather than the ability to reproduce every AI task.'], ['FAVR-013', 'Self-reported shifts in critical thinking do not establish long-term cognitive decline; FAVR should not overclaim harm.']];
  $('litDisagree').innerHTML = dis.map(function (d) { var r = byId[d[0]]; return '<div class="dis"><button class="ref" data-open-lit="' + d[0] + '">' + d[0] + '</button><b>' + esc(r ? shortAuthors(r) + ' · ' + r.Year : '') + '</b><p>' + esc(d[1]) + '</p></div>'; }).join('');
}

/* ---------- Anthropic skill-formation charts (reported values) ---------- */
var SK_PATTERNS = [['Generation-then-comprehension', 2, 24, 86, 'high'], ['Hybrid code-explanation', 3, 24, 68, 'high'], ['Conceptual inquiry', 7, 22, 65, 'high'], ['AI delegation', 4, 19.5, 39, 'low'], ['Progressive AI reliance', 4, 22, 35, 'low'], ['Iterative AI debugging', 4, 31, 24, 'low']];
function barsV(svgId, data, max, unit, label) {
  var W = 460, H = 260, B = 210, T = 24, h = B - T, g = '';
  for (var t = 0; t <= max; t += max / 4) { var y = B - t / max * h; g += '<line x1="56" x2="' + (W - 10) + '" y1="' + y + '" y2="' + y + '" stroke="#343046" stroke-dasharray="' + (t ? '3 5' : '0') + '"/><text x="48" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#A9A5BC" font-family="IBM Plex Mono,monospace">' + Math.round(t) + '</text>'; }
  data.forEach(function (d, i) {
    var x = 110 + i * 170, v = d[1], y = B - v / max * h;
    g += '<rect x="' + x + '" y="' + y + '" width="90" height="' + (B - y) + '" rx="8" fill="' + d[2] + '"/><text x="' + (x + 45) + '" y="' + (y - 8) + '" text-anchor="middle" font-size="15" fill="#F5F5FA" font-family="IBM Plex Mono,monospace">' + d[3] + '</text><text x="' + (x + 45) + '" y="' + (B + 22) + '" text-anchor="middle" font-size="13" fill="#D9D6E6" font-family="Inter,sans-serif">' + d[0] + '</text>';
  });
  $(svgId).innerHTML = g; $(svgId).setAttribute('aria-label', label);
}
barsV('skQuiz', [['AI assistance', 50, '#3185FF', '50%'], ['Hand-coding', 67, '#A477FA', '67%']], 100, '%', 'Reported mean quiz score: AI assistance 50 percent, hand-coding 67 percent.');
barsV('skTime', [['AI assistance', 23, '#3185FF', '≈23'], ['Hand-coding', 25, '#A477FA', '≈25']], 40, 'min', 'Approximate mean completion time: AI assistance about 23 minutes, hand-coding about 25 minutes; not statistically significant.');
var skMetric = 'score';
function drawPatterns() {
  var W = 920, left = 250, right = 60, top = 18, rowH = 46, max = skMetric === 'score' ? 100 : 40, g = '';
  for (var t = 0; t <= max; t += max / 4) { var x = left + t / max * (W - left - right); g += '<line x1="' + x + '" x2="' + x + '" y1="' + top + '" y2="' + (top + rowH * 6) + '" stroke="#343046" stroke-dasharray="' + (t ? '3 5' : '0') + '"/><text x="' + x + '" y="' + (top + rowH * 6 + 18) + '" text-anchor="middle" font-size="11" fill="#A9A5BC" font-family="IBM Plex Mono,monospace">' + Math.round(t) + (skMetric === 'score' ? '%' : ' min') + '</text>'; }
  SK_PATTERNS.forEach(function (p, i) {
    var v = skMetric === 'score' ? p[3] : p[2], y = top + i * rowH + 8, w = v / max * (W - left - right);
    var col = p[4] === 'high' ? 'url(#skHi)' : 'url(#skLo)';
    g += '<text x="' + (left - 14) + '" y="' + (y + 18) + '" text-anchor="end" font-size="13.5" fill="#F5F5FA" font-family="Inter,sans-serif">' + p[0] + '</text><text x="' + (left - 14) + '" y="' + (y + 33) + '" text-anchor="end" font-size="11" fill="#A9A5BC" font-family="IBM Plex Mono,monospace">n = ' + p[1] + '</text>';
    g += '<rect x="' + left + '" y="' + y + '" width="' + w + '" height="26" rx="6" fill="' + col + '"/><text x="' + (left + w + 8) + '" y="' + (y + 18) + '" font-size="13" fill="#F5F5FA" font-family="IBM Plex Mono,monospace">' + (skMetric === 'score' ? p[3] + '%' : p[2] + ' min') + '</text>';
  });
  g += '<text x="' + left + '" y="' + (top + rowH * 6 + 40) + '" font-size="11.5" fill="#A9A5BC" font-family="Inter,sans-serif">Blue: higher-scoring patterns (average 65% or higher) · Violet: lower-scoring patterns (average below 40%)</text>';
  $('skPatterns').innerHTML = '<defs><linearGradient id="skHi" x1="0" x2="1"><stop offset="0" stop-color="#3185FF" stop-opacity=".6"/><stop offset="1" stop-color="#5B9DFF"/></linearGradient><linearGradient id="skLo" x1="0" x2="1"><stop offset="0" stop-color="#8057F5" stop-opacity=".55"/><stop offset="1" stop-color="#D16CF0"/></linearGradient></defs>' + g;
  $('skPatterns').setAttribute('aria-label', 'Reported ' + (skMetric === 'score' ? 'average quiz score' : 'completion time') + ' by interaction pattern: ' + SK_PATTERNS.map(function (p) { return p[0] + ' (n=' + p[1] + ') ' + (skMetric === 'score' ? p[3] + '%' : p[2] + ' minutes'); }).join('; ') + '.');
}
[].forEach.call($('skMetric').children, function (b) { b.onclick = function () { skMetric = b.dataset.k; [].forEach.call($('skMetric').children, function (x) { x.setAttribute('aria-pressed', x === b); }); drawPatterns(); }; });
drawPatterns();

/* ---------- Traceability ---------- */
var trDim = 'principles', trSel = 0;
function dimItems(d) {
  if (d === 'principles') return PRINCIPLES.map(function (p, i) { return [i + 1, (i + 1) + '. ' + p]; });
  if (d === 'safeguards') return Object.keys(SAFEGUARDS).map(function (k) { return [k, SAFEGUARDS[k]]; });
  if (d === 'modules') return MODULES.map(function (m, i) { return [i + 1, 'Module ' + (i + 1) + ' · ' + m]; });
  if (d === 'hypotheses') return Object.keys(HYPS).map(function (h) { return [h, h + ' · ' + HYPS[h]]; });
  if (d === 'measures') return MEASURES.map(function (m, i) { return [i, m]; });
  return [];
}
DIMS.forEach(function (d, i) { var b = document.createElement('button'); b.textContent = d[1]; b.setAttribute('aria-pressed', i === 0); b.onclick = function () { trDim = d[0]; trSel = 0; [].forEach.call($('trDim').children, function (x) { x.setAttribute('aria-pressed', x === b); }); renderTrace(); }; $('trDim').append(b); });
function linkedTo(d, key) { return ALL.filter(function (r) { return (r.links[d] || []).indexOf(key) >= 0; }); }
function renderTrace() {
  if (trDim === 'revisions') {
    $('trGrid').innerHTML = '<p class="muted small">Framework revisions are free text in each record. They are listed in the revision log below.</p>';
    $('trDetail').innerHTML = '<p class="kicker">Framework revisions</p><p class="small muted">Record a revision in a publication’s detail view (section 12). It will appear in the log with a link back to the source that prompted it.</p>';
  } else {
    var items = dimItems(trDim), max = 1;
    items.forEach(function (it) { max = Math.max(max, linkedTo(trDim, it[0]).length); });
    $('trGrid').innerHTML = items.map(function (it, i) {
      var srcs = linkedTo(trDim, it[0]), rev = srcs.filter(function (r) { return r.linkStatus === 'reviewed'; }).length;
      return '<button class="tr-tile" aria-pressed="' + (i === trSel) + '" data-i="' + i + '"><span class="tr-name">' + esc(it[1]) + '</span><span class="tr-bar"><i style="width:' + (srcs.length / max * 100) + '%"></i></span><span class="tr-n">' + srcs.length + ' source' + (srcs.length === 1 ? '' : 's') + (rev ? ' · ' + rev + ' reviewed' : '') + '</span></button>';
    }).join('');
    [].forEach.call($('trGrid').children, function (b) { b.onclick = function () { trSel = +b.dataset.i; renderTrace(); }; });
    var sel = items[trSel], srcs = linkedTo(trDim, sel[0]);
    $('trDetail').innerHTML = '<p class="kicker">' + esc(DIMS.filter(function (d) { return d[0] === trDim; })[0][1]) + '</p><h4>' + esc(sel[1]) + '</h4>' +
      (srcs.length ? '<ul class="tr-src">' + srcs.map(function (r) { return '<li><button class="ref" data-open-lit="' + esc(r.ID) + '">' + esc(r.ID) + '</button> ' + esc(r.Title) + ' <span class="small muted">' + esc(shortAuthors(r)) + ' · ' + esc(r.Year) + '</span> <span class="lk ' + (r.linkStatus === 'reviewed' ? 'rev' : 'prop') + '">' + (r.linkStatus === 'reviewed' ? 'reviewed' : 'proposed') + '</span></li>'; }).join('') + '</ul>' : '<p class="small muted">No linked sources yet.</p>') +
      '<p class="small muted" style="margin-top:12px">A link records relevance to this element. It does not mean the source supports or validates FAVR.</p>';
  }
  var revs = ALL.filter(function (r) { return (r['Decision / integration'] || '').trim() || (r.revision || '').trim(); });
  $('trRevisions').innerHTML = revs.length ? revs.map(function (r) { return '<div class="rev"><button class="ref" data-open-lit="' + esc(r.ID) + '">' + esc(r.ID) + '</button><div><b>' + esc(r.Title) + '</b>' + (r['Decision / integration'] ? '<p class="small"><span class="muted">Decision:</span> ' + esc(r['Decision / integration']) + '</p>' : '') + (r.revision ? '<p class="small"><span class="muted">Framework revision:</span> ' + esc(r.revision) + '</p>' : '') + '</div></div>'; }).join('') : '<p class="small muted">No framework decisions recorded yet.</p>';
}

/* ---------- Gaps & questions ---------- */
function renderGaps() {
  var Q = [['Does FAVR add objective-specific capability requirements and enforceable policies beyond agency-preserving learning cycles and assessment policies?', ['FAVR-001', 'FAVR-003', 'FAVR-004']], ['Should independence-before-AI sequencing be relaxed where comprehension-oriented AI use supports learning?', ['FAVR-010', 'FAVR-011', 'FAVR-009']], ['What evaluation competence does meaningful oversight require, as distinct from reproducing the AI’s work?', ['FAVR-023', 'FAVR-022', 'FAVR-025']], ['Can existing verification and reliance instruments be reused instead of building new ones?', ['FAVR-008', 'FAVR-033', 'FAVR-032']], ['How should structural and institutional conditions of agency be represented?', ['FAVR-002', 'FAVR-039']], ['When does augmentation help, and for which tasks and learners?', ['FAVR-044', 'FAVR-045', 'FAVR-042']], ['Do deskilling effects generalize, fade or reverse over time?', ['FAVR-046', 'FAVR-047', 'FAVR-043', 'FAVR-025']], ['Which safeguards can existing guardrail infrastructure enforce, and which need new engineering?', ['FAVR-040', 'FAVR-041', 'FAVR-004']], ['How should the curriculum map to existing AI competency frameworks without inventing standards?', ['FAVR-017', 'FAVR-018', 'FAVR-020', 'FAVR-030']], ['How does FAVR relate to AI literacy and human-oversight obligations without implying compliance?', ['FAVR-016', 'FAVR-014', 'FAVR-015']]];
  $('litQuestions').innerHTML = Q.map(function (q) { return '<li>' + esc(q[0]) + '<span class="refs">' + q[1].map(function (id) { return '<button class="ref" data-open-lit="' + id + '">' + id + '</button>'; }).join(' ') + '</span></li>'; }).join('');
  var G = [['No source in the register tests FAVR’s instructional environments, safeguards or measures. Existing studies are adjacent evidence.', []], ['Long-term retention and transfer after AI-assisted learning are rarely measured; FAVR-010 measured mastery shortly after the task.', ['FAVR-010', 'FAVR-027']], ['No empirical source yet addresses AI-supported accommodations that preserve the objective (H7); only design guidance is registered.', ['FAVR-034']], ['Authorship measurement comparable to VOICE appears only in conceptual sources.', ['FAVR-001', 'FAVR-024']], ['Technical safeguard reliability (compliance, unauthorized assistance, false restriction) is documented in tooling, not evaluated empirically here.', ['FAVR-040', 'FAVR-041']], ['Confirm study populations during reading: the register records few studies that clearly involve secondary students.', ['FAVR-008']]];
  $('litGaps').innerHTML = G.map(function (g) { return '<li>' + esc(g[0]) + ' ' + g[1].map(function (id) { return '<button class="ref" data-open-lit="' + id + '">' + id + '</button>'; }).join(' ') + '</li>'; }).join('');
  var V = ALL.filter(function (r) { var s = (r['Author / organization'] + ' ' + r.Title + ' ' + r['Source-check status'] + ' ' + r['FAVR comparison / next action']).toLowerCase(); return /verify|failed|blocked|restricted/.test(s); });
  $('litVerify').innerHTML = V.map(function (r) { return '<li><button class="ref" data-open-lit="' + esc(r.ID) + '">' + esc(r.ID) + '</button> ' + esc(r.Title.length > 70 ? r.Title.slice(0, 68) + '…' : r.Title) + ' <span class="small muted">· ' + esc(r['Source-check status']) + '</span></li>'; }).join('');
}

/* ---------- Detail view (12 parts) ---------- */
var dlg = $('litDialog'), openId = null, lastFocus = null;
function ta(id, key, label, val, rows) { return '<label class="ld-field"><span>' + esc(label) + (val ? '' : ' <em class="pending">Pending review</em>') + '</span><textarea data-f="' + key + '" data-id="' + esc(id) + '" rows="' + (rows || 3) + '" placeholder="Pending review">' + esc(val) + '</textarea></label>'; }
function chkGroup(id, dim, items, sel) { return '<fieldset class="ld-chk"><legend>' + esc(DIMS.filter(function (d) { return d[0] === dim; })[0][1]) + '</legend>' + items.map(function (it) { var on = sel.indexOf(it[0]) >= 0; return '<label><input type="checkbox" data-link="' + dim + '" data-key="' + esc(it[0]) + '" data-id="' + esc(id) + '"' + (on ? ' checked' : '') + '> ' + esc(it[1]) + '</label>'; }).join('') + '</fieldset>'; }
function sec(n, title, body) { return '<section class="ld-sec"><h5><span>' + String(n).padStart(2, '0') + '</span>' + title + '</h5>' + body + '</section>'; }
function openLit(id) {
  var r = byId[id]; if (!r) return;
  if (!dlg.open) lastFocus = document.activeElement;
  openId = id;
  var list = filtered(), idx = list.findIndex(function (x) { return x.ID === id; });
  var prev = idx > 0 ? list[idx - 1].ID : null, next = idx >= 0 && idx < list.length - 1 ? list[idx + 1].ID : null;
  var u = urls(r);
  var reg = function (k, label) { return '<div class="ld-reg"><span class="kicker">' + esc(label) + '</span><p>' + (r[k] ? esc(r[k]) : '<em class="pending">Pending review</em>') + '</p></div>'; };
  $('ldBody').innerHTML =
    '<div class="ld-head"><div><div class="lc-top"><span class="lc-id">' + esc(r.ID) + '</span><span class="pri p' + esc(r.Priority) + '">P' + esc(r.Priority) + '</span>' + classTag(r.evidenceClass) + stageChip(r) + '</div><h3 id="ldTitle">' + esc(r.Title) + '</h3><p class="muted small">' + esc(shortAuthors(r)) + ' · ' + esc(r.Year || 'Undated') + '</p></div>' +
    '<div class="ld-nav"><button class="btn ghost small" data-nav="' + (prev || '') + '"' + (prev ? '' : ' disabled') + ' aria-label="Previous publication">←</button><button class="btn ghost small" data-nav="' + (next || '') + '"' + (next ? '' : ' disabled') + ' aria-label="Next publication">→</button><button class="btn ghost small" id="ldClose">Close</button></div></div>' +
    '<p class="notice small" style="margin:0 0 6px">Inclusion in this register does not mean the source validates FAVR. Register text is a preliminary paraphrase; empty fields are pending review.</p><p class="small muted" id="litSaved" aria-live="polite">' + (canStore ? 'Edits save automatically in this browser.' : 'Local storage unavailable: export to keep edits.') + '</p>' +
    sec(1, 'Bibliographic information', '<dl class="ld-dl"><dt>Reference ID</dt><dd>' + esc(r.ID) + ' <span class="small muted">(permanent)</span></dd><dt>Title</dt><dd>' + esc(r.Title) + '</dd><dt>Author / organization</dt><dd>' + esc(r['Author / organization'] || 'Pending review') + '</dd><dt>Year</dt><dd>' + esc(r.Year || 'Undated') + '</dd><dt>Source type</dt><dd>' + esc(r['Source type'] || 'Pending review') + '</dd><dt>Evidence type</dt><dd>' + esc(classLabel(r.evidenceClass)) + ' <span class="small muted">(preliminary classification)</span></dd><dt>Discipline</dt><dd>' + esc(r.Discipline || 'Pending review') + '</dd><dt>Categories</dt><dd>' + r.categories.map(esc).join(' · ') + '</dd><dt>FAVR tags</dt><dd>' + (pills(r) || 'None') + ' <span class="small muted">qualitative relevance, not scores</span></dd><dt>Priority</dt><dd>' + esc(r.Priority) + '</dd><dt>Source-check status</dt><dd>' + esc(r['Source-check status'] || 'Pending') + '</dd>' +
      '<dt>Reading status</dt><dd><select data-stage="' + esc(r.ID) + '" aria-label="Reading status">' + STAGES.map(function (s) { return '<option' + (s === (r['Reading status'] || 'Queued') ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></dd></dl>') +
    sec(2, 'Original publication links', u.length ? '<ul class="ld-links">' + u.map(function (x) { return '<li><a href="' + esc(safeUrl(x[1])) + '" target="_blank" rel="noopener">' + esc(x[0]) + ' ↗</a> <span class="small muted">' + esc(x[1]) + '</span></li>'; }).join('') + '</ul>' : '<p class="pending">No link recorded</p>') +
    sec(3, 'Research purpose', reg('Key finding / purpose', 'Register paraphrase · purpose and finding combined') + ta(r.ID, 'purpose', 'Research purpose, from the full text', r.purpose)) +
    sec(4, 'Key findings', ta(r.ID, 'findings', 'Key findings, from the full text', r.findings, 4)) +
    sec(5, 'Methodology and limitations', ta(r.ID, 'method', 'Methodology', r.method) + ta(r.ID, 'limits', 'Limitations', r.limits)) +
    sec(6, 'Alignment with FAVR', reg('FAVR comparison / next action', 'Register comparison · proposed interpretation') + ta(r.ID, 'align', 'Alignment after reading', r.align)) +
    sec(7, 'Conceptual disagreement or differentiation', ta(r.ID, 'differ', 'Where this source differs from or challenges FAVR', r.differ)) +
    sec(8, 'Implications for instructional design', ta(r.ID, 'impInst', 'Instructional design implications', r.impInst)) +
    sec(9, 'Implications for technical development', ta(r.ID, 'impTech', 'Technical development implications', r.impTech)) +
    sec(10, 'Implications for research validation', ta(r.ID, 'impVal', 'Research validation implications', r.impVal)) +
    sec(11, 'Evidence extraction and page references', ta(r.ID, 'Evidence / page notes', 'Quotations, page or section references, methods, observations', r['Evidence / page notes'], 5)) +
    sec(12, 'Resulting FAVR design decisions', ta(r.ID, 'Decision / integration', 'Decision / integration', r['Decision / integration']) + ta(r.ID, 'revision', 'Framework revision (logged in Traceability)', r.revision, 2) +
      '<div class="ld-trace"><p class="kicker">Traceability links · <span class="lk ' + (r.linkStatus === 'reviewed' ? 'rev' : 'prop') + '">' + (r.linkStatus === 'reviewed' ? 'reviewed' : 'proposed, pending review') + '</span></p>' +
      chkGroup(r.ID, 'principles', dimItems('principles'), r.links.principles) + chkGroup(r.ID, 'safeguards', dimItems('safeguards'), r.links.safeguards) + chkGroup(r.ID, 'modules', dimItems('modules'), r.links.modules) + chkGroup(r.ID, 'hypotheses', dimItems('hypotheses'), r.links.hypotheses) + chkGroup(r.ID, 'measures', dimItems('measures'), r.links.measures) +
      '<label class="ld-confirm"><input type="checkbox" id="ldReviewed" data-id="' + esc(r.ID) + '"' + (r.linkStatus === 'reviewed' ? ' checked' : '') + '> I have reviewed these links</label></div>');
  if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  dlg.querySelector('.ld-inner').scrollTop = 0;
  $('ldClose').onclick = closeLit;
  [].forEach.call(dlg.querySelectorAll('[data-nav]'), function (b) { b.onclick = function () { if (b.dataset.nav) openLit(b.dataset.nav); }; });
  try { history.replaceState(null, '', '#' + id.toLowerCase()); } catch (e) {}
}
window.openLit = openLit;
function closeLit() { if (dlg.open) dlg.close(); }
dlg.addEventListener('close', function () { openId = null; try { history.replaceState(null, '', '#literature'); } catch (e) {} overview(); renderLibrary(); renderComparators(); if (lastFocus && lastFocus.focus) lastFocus.focus(); });
dlg.addEventListener('click', function (e) { if (e.target === dlg) closeLit(); });
dlg.addEventListener('input', function (e) {
  var t = e.target;
  if (t.matches('textarea[data-f]')) { setField(t.dataset.id, t.dataset.f, t.value); var em = t.parentNode.querySelector('.pending'); if (em) em.style.display = t.value ? 'none' : ''; }
});
dlg.addEventListener('change', function (e) {
  var t = e.target;
  if (t.matches('input[data-link]')) {
    var r = byId[t.dataset.id], links = JSON.parse(JSON.stringify(r.links)), key = t.dataset.key;
    if (t.dataset.link === 'principles' || t.dataset.link === 'modules' || t.dataset.link === 'measures') key = +key;
    var arr = links[t.dataset.link]; var i = arr.indexOf(key);
    if (t.checked && i < 0) arr.push(key); if (!t.checked && i >= 0) arr.splice(i, 1);
    setField(t.dataset.id, 'links', links); setField(t.dataset.id, 'linkStatus', 'reviewed');
    var c = $('ldReviewed'); if (c) c.checked = true;
  }
  if (t.id === 'ldReviewed') setField(t.dataset.id, 'linkStatus', t.checked ? 'reviewed' : 'proposed');
  if (t.matches('select[data-stage]')) { var chip = dlg.querySelector('.ld-head .stage-chip'); if (chip) { var k = STAGES.indexOf(t.value); chip.className = 'stage-chip s' + k; chip.textContent = t.value; } }
});
document.addEventListener('click', function (e) {
  var b = e.target.closest && e.target.closest('[data-open-lit]');
  if (b) { e.preventDefault(); if (window.go && document.getElementById('literature').hidden) window.go('literature', true); openLit(b.dataset.openLit); }
});

/* ---------- Add publication ---------- */
$('litAdd').onclick = function () {
  if (!dlg.open) lastFocus = document.activeElement;
  var id = nextId();
  $('ldBody').innerHTML = '<div class="ld-head"><div><span class="lc-id">' + id + '</span><h3 id="ldTitle">Add a publication</h3><p class="small muted">The new record gets the next permanent ID. Required: title. Everything else can stay pending.</p></div><div class="ld-nav"><button class="btn ghost small" id="ldClose">Cancel</button></div></div>' +
    '<form id="addForm" class="add-form">' +
    [['Title', 'Title', true], ['Author / organization', 'Author / organization'], ['Year', 'Year'], ['Source type', 'Source type'], ['Discipline', 'Discipline'], ['Primary source URL', 'Primary source URL'], ['Additional links', 'Additional links (separate with ;)'], ['Key finding / purpose', 'Key finding / purpose (preliminary)'], ['FAVR comparison / next action', 'FAVR comparison / next action']].map(function (f) { return '<label class="ld-field"><span>' + esc(f[1]) + (f[2] ? ' *' : '') + '</span>' + (/finding|comparison/.test(f[0]) ? '<textarea name="' + esc(f[0]) + '" rows="3"></textarea>' : '<input name="' + esc(f[0]) + '"' + (f[2] ? ' required' : '') + (f[0] === 'Primary source URL' ? ' type="url" placeholder="https://"' : '') + '>') + '</label>'; }).join('') +
    '<div class="add-row"><label class="ld-field"><span>Priority</span><select name="Priority"><option>1</option><option selected>2</option><option>3</option></select></label><label class="ld-field"><span>Evidence type</span><select name="evidenceClass"><option value="">Pending</option>' + Object.keys(L.classes).map(function (k) { return '<option value="' + k + '">' + esc(L.classes[k]) + '</option>'; }).join('') + '</select></label></div>' +
    '<fieldset class="ld-chk"><legend>FAVR tags</legend>' + ['F', 'A', 'V', 'R'].map(function (k) { return '<label><input type="checkbox" name="tag" value="' + k + '"> ' + k + '</label>'; }).join('') + '</fieldset>' +
    '<fieldset class="ld-chk"><legend>Categories</legend>' + L.categories.map(function (c) { return '<label><input type="checkbox" name="cat" value="' + esc(c) + '"> ' + esc(c) + '</label>'; }).join('') + '</fieldset>' +
    '<div class="btn-row"><button class="btn" type="submit">Add ' + id + '</button></div></form>';
  if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', ''); }
  $('ldClose').onclick = closeLit;
  $('addForm').onsubmit = function (e) {
    e.preventDefault();
    var fd = new FormData(e.target), rec = {};
    REG_KEYS.forEach(function (k) { rec[k] = ''; });
    ['Title', 'Author / organization', 'Year', 'Source type', 'Discipline', 'Primary source URL', 'Additional links', 'Key finding / purpose', 'FAVR comparison / next action'].forEach(function (k) { rec[k] = String(fd.get(k) || '').trim(); });
    if (!rec.Title) return;
    rec.ID = nextId(); rec.Priority = +fd.get('Priority'); rec['FAVR tags'] = fd.getAll('tag').join(' '); rec['Reading status'] = 'Queued'; rec['Source-check status'] = 'Added in portal; not checked';
    rec.categories = fd.getAll('cat'); rec.evidenceClass = String(fd.get('evidenceClass') || '');
    rec.links = { principles: [], safeguards: [], modules: [], hypotheses: [], measures: [] }; rec.linkStatus = 'proposed';
    EXT.forEach(function (f) { rec[f[0]] = ''; });
    store.added.push(rec); persist(); reindex(); refreshTypeYear(); renderAll(); openLit(rec.ID);
  };
};

/* ---------- Export / import ---------- */
function exportObj() {
  return { as_of: new Date().toISOString().slice(0, 10), seed_as_of: L.as_of, scope: L.scope, exported_from: 'FAVR AI portal · Literature & Research Intelligence', note: 'Local research progress export. Inclusion does not imply validation of FAVR. Traceability links marked proposed are unreviewed.',
    sources: ALL.map(function (r) { var o = {}; REG_KEYS.forEach(function (k) { o[k] = r[k]; }); o.Categories = r.categories; o['Evidence type'] = r.evidenceClass ? classLabel(r.evidenceClass) : ''; o['Evidence class code'] = r.evidenceClass; EXT.forEach(function (f) { o[f[1]] = r[f[0]]; }); o['FAVR links'] = r.links; o['Link status'] = r.linkStatus; return o; }) };
}
function csvCell(v) { v = v == null ? '' : (typeof v === 'object' ? JSON.stringify(v) : String(v)); return /[",\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; }
function exportCsv() {
  var o = exportObj(), keys = Object.keys(o.sources[0]);
  return [keys.map(csvCell).join(',')].concat(o.sources.map(function (r) { return keys.map(function (k) { return csvCell(Array.isArray(r[k]) ? r[k].join('; ') : r[k]); }).join(','); })).join('\r\n');
}
function download(text, name, type) {
  try { var a = document.createElement('a'), u = URL.createObjectURL(new Blob([text], { type: type })); a.href = u; a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 1000); io('Downloaded ' + name + '. If nothing downloaded, use Copy JSON.'); } catch (e) { io('Download was blocked here; use Copy JSON instead.'); }
}
function io(t) { $('litIoStatus').textContent = t; }
var stamp = function () { return new Date().toISOString().slice(0, 10); };
$('litExportJson').onclick = function () { download(JSON.stringify(exportObj(), null, 2), 'FAVR_Literature_Register_' + stamp() + '.json', 'application/json'); };
$('litExportCsv').onclick = function () { download(exportCsv(), 'FAVR_Literature_Register_' + stamp() + '.csv', 'text/csv'); };
$('litCopyJson').onclick = function () { try { navigator.clipboard.writeText(JSON.stringify(exportObj(), null, 2)).then(function () { io('Register JSON copied to the clipboard.'); }, function () { io('Copy was blocked; use Export JSON.'); }); } catch (e) { io('Copy was blocked; use Export JSON.'); } };
var EXT_BY_LABEL = {}; EXT.forEach(function (f) { EXT_BY_LABEL[f[1]] = f[0]; });
var CLASS_BY_LABEL = {}; Object.keys(L.classes).forEach(function (k) { CLASS_BY_LABEL[L.classes[k]] = k; });
$('litImport').onchange = function (e) {
  var f = e.target.files[0]; if (!f) return;
  var rd = new FileReader();
  rd.onload = function () {
    try {
      var o = JSON.parse(rd.result), list = Array.isArray(o) ? o : o.sources;
      if (!Array.isArray(list)) throw new Error('No "sources" array found.');
      var upd = 0, add = 0, skip = 0;
      list.forEach(function (x) {
        var id = String(x.ID || '').trim().toUpperCase();
        if (!/^FAVR-\d{3,}$/.test(id) || !x.Title) { skip++; return; }
        var rec = {};
        REG_KEYS.forEach(function (k) { if (x[k] != null) rec[k] = k === 'Priority' ? +x[k] || x[k] : String(x[k]); });
        rec.ID = id;
        if (x.Categories) rec.categories = Array.isArray(x.Categories) ? x.Categories : String(x.Categories).split(/;\s*/).filter(Boolean);
        if (x['Evidence class code'] != null) rec.evidenceClass = x['Evidence class code']; else if (x['Evidence type'] && CLASS_BY_LABEL[x['Evidence type']]) rec.evidenceClass = CLASS_BY_LABEL[x['Evidence type']];
        Object.keys(EXT_BY_LABEL).forEach(function (lbl) { if (x[lbl] != null) rec[EXT_BY_LABEL[lbl]] = String(x[lbl]); });
        if (x['FAVR links'] && typeof x['FAVR links'] === 'object') rec.links = x['FAVR links'];
        if (x['Link status']) rec.linkStatus = x['Link status'];
        if (seedById[id]) {
          var base = baseRecord(seedById[id], L.enrich[id]), ed = {};
          Object.keys(rec).forEach(function (k) { if (k !== 'ID' && JSON.stringify(rec[k]) !== JSON.stringify(base[k])) ed[k] = rec[k]; });
          if (Object.keys(ed).length) { store.edits[id] = ed; upd++; }
        } else {
          var base2 = { categories: [], evidenceClass: '', links: { principles: [], safeguards: [], modules: [], hypotheses: [], measures: [] }, linkStatus: 'proposed' };
          REG_KEYS.forEach(function (k) { base2[k] = ''; }); EXT.forEach(function (fx) { base2[fx[0]] = ''; });
          var full = Object.assign(base2, rec);
          var at = store.added.findIndex(function (a) { return a.ID === id; });
          if (at >= 0) store.added[at] = full; else store.added.push(full);
          add++;
        }
      });
      persist(); reindex(); refreshTypeYear(); renderAll();
      io('Imported: ' + upd + ' updated, ' + add + ' added' + (skip ? ', ' + skip + ' skipped (missing ID or title)' : '') + '. IDs preserved.');
    } catch (err) { io('Import failed: ' + err.message); }
    e.target.value = '';
  };
  rd.readAsText(f);
};
var resetArmed = false;
$('litReset').onclick = function () {
  if (!resetArmed) { resetArmed = true; this.textContent = 'Confirm reset'; var b = this; setTimeout(function () { resetArmed = false; b.textContent = 'Reset local changes'; }, 4000); io('Reset removes all notes, reading stages, edits and added publications from this browser. Export first if you need them.'); return; }
  store = { v: 1, edits: {}, added: [] }; try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  resetArmed = false; this.textContent = 'Reset local changes'; reindex(); refreshTypeYear(); renderAll(); storeStatus(); io('Local changes cleared. The original register is restored.');
};

/* ---------- Static documentation ---------- */
$('litAsOf').textContent = L.as_of;
$('litScope').textContent = L.scope;
$('litGuide').innerHTML = L.guide.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('');
$('litClassKey').innerHTML = Object.keys(L.classes).map(function (k) { return '<li>' + classTag(k) + ' ' + esc(L.classes[k]) + '</li>'; }).join('') + '<li><span class="tag hypothesis">FAVR hypothesis</span> FAVR’s own proposed claims (Research section, H1–H8): not literature.</li>';

function renderAll() { overview(); renderLibrary(); renderReading(); renderComparators(); renderGaps(); renderMatrix(); renderTrace(); renderMap(); }
refreshTypeYear(); renderAll(); storeStatus();
if (window.__litDeep && byId[window.__litDeep]) setTimeout(function () { openLit(window.__litDeep); }, 50);
})();
