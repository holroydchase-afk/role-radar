# Controls inventory: Role Radar

Read-only inventory for the shared Building Blocks base (intake #114, Dec 10). No app code changed. All paths are in `app/role-radar.html` (one page, no components; the names below are the render functions or element ids). Line numbers are from `main` on Dec 10 and will drift, so search by the name.

Building Blocks source column: **BB** = comes from Building Blocks, **copy** = copy of something there, **own** = hand-made here. Not one control here is BB or a copy: the only thing taken from the studio is the design tokens (Paper theme, Atkinson Hyperlegible Next, 17px minimum text, 48px targets), pasted into the page CSS by RR-DS. I did not open the Building Blocks repo (this session cannot read it), so "own" means "not known to exist there".

## Table

| # | Control (purpose) | Where | Source | Stored | Must keep | Call |
|---|---|---|---|---|---|---|
| 1 | **Theme: Paper light, dark, high contrast.** No picker; follows the device (`prefers-color-scheme`, `prefers-contrast: more`). | CSS `:root`, `@media (prefers-color-scheme: dark)`, `:root[data-contrast="more"]`; inline script in `<head>` sets `data-contrast` and `data-mode` | own (tokens pasted from hearth STUDIO-CORE) | none (device setting) | RR-DS-2 pins Paper tokens (light accent `#AD371D`, bg `#F7F7F4`, ink `#1E1B17`, coral accent in dark, stronger in high contrast); no Google font request | Move with changes: take the tokens and the contrast script as a shared theme; add the user picker there (Avocado, Pomegranate) |
| 2 | **Font** Atkinson Hyperlegible Next, weights 400/500/600 only | `@font-face` and `--font-body` | own | none | RR-DS-2 pins the font stack; no mono font (numbers use slashed zero) | Move as-is |
| 3 | **Text size / Easy view / density / motion override**: none exist | n/a | n/a | n/a | Text is fixed at 17px minimum (RR-DS-1); motion only follows `prefers-reduced-motion` (card border, demo-bar chevron, smooth scroll) | Gap, see below |
| 4 | **Tab bar** (Home, Inbox, Pipeline, All, More): segmented tabs, `role="tab"` | `render()` writing `#tabs`; `BAR_TABS`, `TABS` | own | `localStorage` `rr-tab`, also the URL (`setUrlTab`) | 48px targets, picked tab = accent outline plus colour (not colour alone); the picked tab scrolls into view (`tabsInView`) | Move with changes: generic segmented tabs, keep the saved-tab and URL hooks |
| 5 | **More sheet** (People, Ruled out, Criteria, Watch, Filters): modal list of the rest of the tabs | `#moreBtn`, `#moreSheet`, `moreOpen` | own | none | Focus returns to `#moreBtn` on close; due-count dot in the label | Leave here (app navigation) |
| 6 | **Search box** | `#q` in `filterBar()` | own | `localStorage` `rr-view` (`view.q`) | Visible label text (`.qlbl`) | Move as-is (search input) |
| 7 | **Sort picker**: 5 radios (Best match, Newest, Recently changed, Follow-up date, Highest pay), one choice per tab | `#fsort` button, `#fsortSheet`, `SORTS`, `DEF_SORT`, `sortOf()` | own | `rr-view` (`view.sorts[tab]`) | Per-tab default marked "default here"; button label says the current sort | Move with changes: sheet plus radio list is generic; the options stay here |
| 8 | **Quick filter chips** (Last 24 hrs, Remote (US), Strong fit, Good values, Good culture, Dream): toggle chips, `aria-pressed` | `CHIPS`, `.chipbtn`, `chipOn()` | own | `rr-view` | Pressed chip shows a check icon and accent outline, not colour alone; Dream shows a live count | Move with changes: generic toggle chip |
| 9 | **Removable filter chips** (one per filter set in the sheet) | `.chipbtn.unset`, `sheetSet()` | own | `rr-view` | `aria-label` "Remove filter ..." | Move as-is |
| 10 | **Filters sheet toggle** with count badge, plus Done, Reset, Clear all | `#ftoggle`, `#fdone`, `#freset`, `#fclear`, `#fscrim` | own | none | `aria-expanded`/`aria-controls`; Escape and scrim close and return focus to the toggle | Move with changes (shared bottom sheet) |
| 11 | **Option pickers (selects)**: Lane, Found, Source, Tag, Product conflict, Status (All tab only) | `#fv-lane`, `#fv-found`, `#fv-source`, `#fv-tag`, `#fv-conflict`, `#fv-status` | own | `rr-view` | Native selects, "Any" first | Leave here (native select, nothing to share) |
| 12 | **Work checkboxes** (6 workplaces, each with a count) | `workGroup()`, `#fv-work`, `WORK` | own | `rr-view` | Counts are for the current tab; Remote (US) alone belongs to its quick chip | Leave here (the list is domain-specific; the checkbox-with-count row could move) |
| 13 | **Pay range**: two-handle slider ($ from / up to) and "Include roles with no pay listed" checkbox | `range2Html()`, `r2Paint()`, `R2_ON["fv-pay"]`, `#fv-pay`, `#fv-nopay` | own | `rr-view` (`payLo`, `payHi`, `noPay`) | Hand-made `role="slider"` handles; $5K step and handles kept $5K apart; `aria-valuetext` in dollars; checkbox disabled with a hint until a range is set; keyboard and drag tests in `tests/filters-redesign.test.ts` | Move with changes: the best candidate, two-handle slider with keyboard support; make units a parameter |
| 14 | **Settings sliders**: Base pay (same two-handle slider plus two number boxes), Priority-sector floor, Min score to add (0-100 step 5), Digest size (1-20) | `settingsCard()`, `slider()`, `#set-pay`, `#set-pay-min`, `#set-pay-max`, `#set-prio`, `#set-minscore`, `#set-digest` | own | database doc `meta/criteria` (YAML text), after Save | Edits go to a draft (`critDraft`) and the scan keeps the saved criteria until Save; a control is disabled when the criteria key is missing ("Not in your criteria yet") | Move with changes: slider plus live `<output>` is generic; the draft-then-save flow stays here |
| 15 | **Levels** (mid, senior, staff, principal, lead): multi-select toggle chips | `.lvls`, `data-level`, `LEVELS` | own | `meta/criteria` | At least one must stay on (`#lvlMsg` says so) | Leave here |
| 16 | **Sector weights**: Off / Allowed / Good / Priority segmented radio per sector | `secRow()`, `.seg`, `SEC_WEIGHTS` | own | `meta/criteria` | `role="radiogroup"`, one per sector | Move with changes: generic segmented radio group |
| 17 | **Home state** select | `#set-home`, `US_STATES` | own | `meta/criteria` | none | Leave here |
| 18 | **Unsaved bar**: Save, Discard | `#unsavedBar`, `#setSave`, `#setDiscard`, `syncBar()` | own | none | `role="region"`, shows only while the draft differs from saved | Move with changes (generic save bar) |
| 19 | **Criteria editor** (raw YAML text area, Save, example) | `#critText`, `#critSave`, `#critExample`, `critDraft`; collapsible `#critAdv` | own | `meta/criteria` | Validates before writing; the page is the only writer | Leave here |
| 20 | **Role status select** (New ... Closed) in the role detail | `#ds-st` `data-setstatus`, `STATUSES` | own | database, per role | Status change updates the last-changed time used by the Recently changed sort | Leave here |
| 21 | **Lane select** (role detail and Add role form) | `#ln-<id>`, `#aj-ln`, `LANES` | own | database, per role | none | Leave here |
| 22 | **Skip reason chips** (single choice via `aria-pressed`) plus note | `.skipwhy`, `data-skipwhy`, `SKIP_REASONS`; `src/skip-feedback.ts` | own | database, per role | A reason is required before Skip saves (`data-skiperr`) | Leave here (same behaviour as a radio group, could share the segmented control) |
| 23 | **Add role / add company forms**: status select, Board select | `#aj-st`, `#coAts`, `ATS` | own | database | none | Leave here |
| 24 | **Recruiter privacy toggle** "Hide details / Show details" (`aria-pressed`) | `#recPrivacy`, `recPrivate` | own | `localStorage` `rr-rec-private` | Hides names on screen only; the copy says anyone with page access can still read the saved data | Leave here (it is a privacy rule, not a display setting) |
| 25 | **Recruiter type select** (in-house, agency, referral) | `#ar-t` | own | database | none | Leave here |
| 26 | **Gmail and sample-import pick lists**: per-row checkboxes | `data-gmpick`, `data-gspick` | own | none (picked set is in memory until import) | Existing items shown disabled and "already added" | Leave here |
| 27 | **Demo bar toggle** (details panel, `aria-expanded`) | `.demo-bar__toggle`, `#demo-bar-panel` (public demo only) | own | none | 48px row (49 in tests), chevron respects reduced motion | Leave here |

## Gaps noticed

1. **No user-facing theme, text-size, density, contrast or motion control.** Everything follows the device. A shared theme picker (Paper default, Avocado, Pomegranate) would be new UI here, and RR-DS decision 2 recorded that none was added.
2. **Two storage styles with no shared helper.** View state is `localStorage` (`rr-tab`, `rr-view`, `rr-rec-private`) written with repeated `try { ... } catch (_) {}`; settings go to the database. A shared "device preference" helper would remove the repeats. The `rr-*` key names are app-specific and would need a prefix rule.
3. **Selected state is repeated four ways** (`aria-pressed` chips, `aria-selected` tabs, radios, `aria-current`) with one CSS rule line (`#tabs button[aria-selected="true"], .chipbtn[aria-pressed="true"], ...`). One shared "picked" style is an easy win.
4. **Native selects are used for every option picker.** They are accessible and cheap, but they look different from the chips and sheets around them.
5. **Hand-made `role="slider"`** (pay range) has its own keyboard and drag code. Worth testing on a real iPhone with VoiceOver; UX-R9 in HANDOFF is still open for exactly that.
6. **Amber is gone** (no equivalent in the system), so "due" and "maybe" are ink words; a shared status-colour rule would help here.
7. **Not verified:** I read the page source only. I did not run the page or open the live artifact, and the Building Blocks repo was not readable from this session, so the "own" calls are unchecked against it.

## Part 2: design collaboration tools (Chase, Dec 10)

Chase's second ask: list the small tools Claude has built so he and Claude can tune a UI together (his examples: a slider that changes the air between elements, a control that changes background colours across five mocks at once). These are working tools for design reviews, not controls in the product, so they are separate from the table above. The shared base could use them as the "physical UI" for trying values on real controls.

**Searched:** this repo, pm-tools, studio-agents and atlas-portfolio (source, docs, `HANDOFF.md`), and the project's shared folder. **Not found anywhere I can read: the "air between" spacing slider and the one-control-recolours-five-mocks page.** They are probably Hearth-project artifacts, which this session cannot open. Whoever owns Hearth should confirm their names and where they live.

What does exist, taken from pm-tools `docs/ANCILLARY-TOOLS.md` (second-hand: I did not open any of these artifacts):

| Tool | What it lets Chase and Claude tune together | Where it lives | State |
|---|---|---|---|
| Live color tester (Paper Color Tester, Paper White Picker) | Swatches plus a hex box recolour a mock screen live | Artifacts in the Hearth project | Works, tied to Hearth |
| Cut-Open Palettes | Builds an app palette from a cut fruit; editable hex, light and dark, readability checks, CSS and JSON export | Artifact in the Hearth project | Done, 9 presets |
| Fruit theme tester (Avocado Evolved) | Each fruit layer maps to a UI role | Artifact in the Hearth project | Done |
| Screen option tester (Share Screen Tester) | Compares 3 layout options live on one page | Artifact in the Hearth project | Done |
| Font picker (Hearth Font Choices) | Compares fonts side by side | Artifact in the Hearth project | Static |
| Glass bar mock | Tab bar that looks like iOS 26 glass | `hearth` repo, web demo | Live in the demo |
| ux-shots and ux-rules | Screenshots a UI at set sizes and checks it against the design rules | `studio-agents/tools`, copied into Hearth | In use |

In Role Radar itself there is no tuning tool. The nearest things are one-off scripts: the RR-DS restyle script and before/after screenshots for light, dark, phone and laptop (project folder `role-radar/design-preview/`, private, not in this repo) and the review screenshots in `docs/screenshots/`.

**What this suggests for the shared base:** each control in the table could expose its tunable values (spacing, colour roles, size) as parameters, and one preview page could drive all of them across several mocks. The pay range slider (#13) and the segmented controls (#4, #16) are the best first candidates. This is a suggestion only; nothing is built.
