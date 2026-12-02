# FAVR AI — Founder Portal

*Human capacity by design.*

A static website that presents the FAVR methodology, instructional architecture, proposed technology and proposed research. It works as a live founder presentation, a research repository, a technology demonstration and a company website. It contains the full founder documentation and a library of working instructional demonstrations.

**December 2026 redesign:** dark brand system (near-black, electric blue → violet → orchid), Space Grotesk / Inter / IBM Plex Mono (self-hosted), a new landing hero, presentation mode, and a three-layer structure in every section (executive overview → interactive exploration → complete documentation). Everything listed in `INVENTORY.md` was preserved and is regression-tested.

No backend, build step, accounts, API keys or external services. Every file uses relative paths, so the folder runs from any static host or straight from disk.

## Structure

```
index.html                     Portal entry point: the 7-section briefing
INVENTORY.md                   Preservation inventory of every section, component and function
assets/site.css                Shared brand design system (tokens, fonts, components, docs layout)
assets/portal.css              Portal layout (hero, dashboards, presentation mode)
assets/portal.js               Portal interactions (navigation, presentation mode, explorers, simulator, charts, demos, notes)
assets/favr-data.js            Verbatim text pulled from the founder documents for the interactive panels (generated)
assets/fonts/                  Space Grotesk, Inter, IBM Plex Mono (woff2) + SIL Open Font License files
demos/library.js               Demonstration registry: add a lesson here, no redesign needed
assets/literature.js|.css      Literature & Research Intelligence repository (section 08)
literature/register.js         Seed register (generated from the JSON below) + preliminary classifications and proposed links
literature/FAVR_Literature_Register.json|.csv|.xlsx   The register as supplied (50 sources, as of 2026-12-02)
assets/docs.js                 Table-of-contents highlighting on document pages
assets/lightbox.js             Click-to-enlarge viewer for the founder's original models
assets/models/*.png            The ten original model figures from FAVR.pdf, unchanged
docs/index.html                Documentation library
docs/executive-summary.html            01
docs/foundational-framework.html       02
docs/technical-specification.html      03
docs/research-protocol.html            04
docs/research-initiative.html          05
docs/models.html               Model gallery (all ten original figures)
docs/files/FAVR-founder-documentation.pdf   Source PDF (63 pp.)
demos/*.html                   The founder's self-paced lessons, unchanged apart from file names
demos/materials/               Supporting PDFs; the PAACE lesson plan as PDF (linked) and the original .docx
```

## Publishing it at a shareable URL

Any of the options below gives you a public link that works without a Claude or ChatGPT account. The entry point is always `index.html`.

**Option A: Netlify Drop (fastest, no account setup beyond a free sign-in)**
1. Unzip `favr-portal.zip`.
2. Go to https://app.netlify.com/drop and drag the unzipped `favr-portal` folder onto the page.
3. Netlify returns a URL like `https://<random-name>.netlify.app`. Rename it in **Site configuration → Change site name**.

**Option B: GitHub Pages**
1. Create a new public repository and upload the contents of the folder (so `index.html` is at the repository root). Keep the `.nojekyll` file.
2. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
3. After a minute or two the site is live at `https://<username>.github.io/<repository>/`.

**Option C: Cloudflare Pages**
1. In the Cloudflare dashboard, open **Workers & Pages → Create → Pages → Upload assets**.
2. Upload the folder (or the zip) and deploy. The site is served at `https://<project>.pages.dev`.

**After publishing, check:**
- The briefing opens on the Vision section and every nav item works.
- Each of the five documents opens from the Documents link.
- In Demos, **Open demo** shows each lesson inside the page and **Open full experience** opens it in a new tab.
- Supporting PDFs and the .docx download.
- Open the URL on a phone as well as a laptop.

## How the demonstrations are embedded

Embedded previews use a sandboxed iframe that allows scripts, forms, print dialogs, downloads and pop-ups, but not same-origin access. This was chosen after reviewing each lesson:

- All four lessons wrap their `localStorage` / `sessionStorage` calls in `try/catch`, so they run fully in the sandbox. Only autosave is off in the preview.
- *Download my work* uses a file download, so `allow-downloads` is granted.
- The PAACE lesson links to four real external websites, so `allow-popups` is granted.
- *Open full experience* opens the lesson unframed, with autosave, resume and copy-to-clipboard working as students would use them.

The local-file preview (Demos → "Preview an HTML file locally") stays scripts-only and never uploads anything.

To add a demonstration, put the HTML file in `demos/` and add one entry to `demos/library.js` (title, path, objective, overview, FAVR components, environment, length, safeguards, languages, materials, and optionally the curriculum lesson it belongs to). The library cards, counts and curriculum links update automatically.

## Items for founder confirmation before public release

1. **Curriculum.** Confirmed: the 14-lesson map is shown as a *sample working map* of a curriculum still in development.
2. **Instructional environments (FC/SC/AA/IT).** Confirmed; shown without a confirmation label.
3. **Grouping of the five documents (confirmed).** The source PDF contains the Executive Summary, the Foundational Framework, the Technical Product Specification and the Research & Validation Protocol, followed by founder commentary on the comparative study, the AIPG measure, Proposed Study 001, the timeline and existing work. That commentary is published as document 05, *Research Initiative Overview*. Its wording is unchanged.
4. **Third-party reading excerpts (confirmed fine).** The *My Story, My Decisions* lesson and its Reading & Notes PDF quote cohort readings (e.g., published articles). Confirm you are comfortable publishing those excerpts on a public URL.
5. **Teacher name.** The PAACE lesson and exemplar name "Ms. Zamora" as the teacher. No student names or IDs appear: exemplars use made-up students ("Student M", "Student K"), and lessons ask for aliases only.

## Literature & Research Intelligence (section 08)

A living, searchable register of the 50 sources in `FAVR_Literature_Register.json`, each with its permanent FAVR reference ID.

- **Library:** search plus filters (FAVR component, category, evidence type, source type, year, priority, reading status). Each record opens a 12-part detail view (deep link: `index.html#favr-009`). Register text is shown as-is; every field not yet reviewed reads *Pending review*.
- **Views:**
  - priority reading list;
  - interdisciplinary research map (11 categories);
  - alignment matrix (F/A/V/R tags, modules, hypotheses);
  - closest comparators with prior-art, differentiation and disagreement panels;
  - charts of the reported FAVR-010 skill-formation results with the authors' limitations;
  - a traceability dashboard with a revision log;
  - research gaps and citation checks.
- **Your progress:** notes, reading stages, link edits and added publications save in *this browser's local storage only*. Nothing is shared or synced. Use **Export JSON / CSV** to keep or move them and **Import JSON** on another device. Added publications get the next free ID, and existing IDs never change.
- **Updating the seed for every visitor:** replace `literature/FAVR_Literature_Register.json`, then regenerate `literature/register.js` (or ask Claude to merge an exported file).
- **Preliminary items to review:**
  - each source's evidence type (peer-reviewed empirical, conceptual, preprint/report, policy, technical docs, product docs);
  - its research categories;
  - its proposed links to principles, safeguards, modules, hypotheses and measures.

  Links stay marked *proposed* until you tick "I have reviewed these links" in a record.
- **Fixed rules:** inclusion never means validation of FAVR, and the site never claims FAVR is the first or only framework of its kind.

## Using it as a live briefing

- The briefing now has eight sections; Literature is section 08.
- **Present** (top right, or press `P`) turns on presentation mode: the documentation layers fold away, a floating control bar shows progress, and `←` / `→` move between sections. `Esc` exits.
- The gradient bar under the header always shows how far through the seven sections you are.
- Visitors can still jump to any section from the navigation at any time.

## Drafted wording to review

A few interactive panels needed short connective text that the founder documents don't contain word for word. They are labeled "Illustrative" on the page; please confirm or edit them in `assets/portal.js`:
- **Safeguard demonstration:** the rationale lines for FC and SC come from your original model figures. The AA and IT rationales, and all four "objective-essential human contribution" lines, are drafts.
- **Environment cards (FC/SC/AA/IT):** the safeguards and evidence lists map items from the specification (Modules 3–6, §16) onto each environment. The mapping is a draft.
- **F/A/V/R "Evidence" and "Technical implications" facets** pair each component with research measures (§8) and modules (§6). The pairing is a draft; the quoted text is verbatim.
- **RAVEN** is described only as a source-credibility check, because the supplied materials don't spell out its letters.

## Founder models

The ten diagrams in FAVR.pdf are included as the original images (extracted unchanged) in three places:
- in the briefing section each belongs to (Framework, Technology, Research), click to enlarge;
- under each rebuilt diagram in the documents, as "View the original model";
- together on `docs/models.html`.

The rebuilt HTML versions stay alongside them because they are sharper, readable by screen readers and responsive on phones.

## Privacy and integrity

- No identifiable student information, no secrets, no analytics, no cookies.
- Meeting notes in the Discussion section stay in the browser tab. They are never stored or sent, and the page warns before you leave with unsaved notes.
- All scores, timelines and the safeguard simulator are labeled as illustrative or simulated. No validated outcomes are claimed.

## Local preview

Open `index.html` directly in a browser. You can also serve the folder locally, e.g. `python3 -m http.server` in this folder, then visit http://localhost:8000.
