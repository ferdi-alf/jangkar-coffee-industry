#!/usr/bin/env node
/**
 * Layout check for a rendered page: measures the DOM with Playwright and reports in text,
 * so a model that cannot read screenshots still gets a verdict (skills/visual-qa/SKILL.md).
 *
 *   node .workbench/skills/visual-qa/scripts/check-layout.mjs --url http://localhost:3000 [--widths 1440,390]
 *     [--out .screenshots/layout-check.md] [--json docs/design/layout-check.json] [--channel chrome]
 *     [--laptops 1366x768,1536x864 | none]
 *
 * Playwright is resolved from the current folder (the project's own dev dependency, pre-approved by
 * Ferdi on 2026-11-09). When Playwright's own browser is not installed, the installed Chrome or Edge
 * is used. --json writes every row with a stable id, which skills/visual-qa/scripts/rubric.mjs reads
 * to cap rubric scores.
 *
 * The page type comes from data-page on body or the page root:
 *   data-page="landing"    landing checks plus the cinematic layer (references/frontend/cinematic-layer.md):
 *                          data-cinematic="scene" on the hero scene, data-cinematic="<play>" in sections
 *   data-page="dashboard"  dashboard checks (references/frontend/dashboard-signature.md):
 *                          data-check="opening", data-check="widget" with data-widget="<anatomy>"
 *   data-page="app"        any other app screen: general and polish checks only
 *   data-cinematic-off="<reason>" on body: Ferdi or the client turned the cinematic layer off (a warning, not a failure)
 * Without data-page, a page with a marked hero or sections is checked as a landing page.
 * The page marks what to check with data attributes:
 *   data-check="hero"            the hero container (the crop or stage)
 *   data-check="hero-subject"    the main subject (product image, 3D canvas)
 *   data-check="hero-headline"   the h1
 *   data-check="section"         every main content section (not the hero, navbar, footer, closing CTA band)
 *   data-check="band"            a closing CTA or decorative band (never counted)
 *   data-check="primary-action"  the main button
 *   data-check="nav-toggle"      the phone menu button; data-check="nav-menu" the opened menu
 *   data-check="lang-switch"     the language switch; the switch rows apply only to a page that offers two or more
 *                                languages (<html lang> with hreflang alternates, data-languages="id en" on html or
 *                                body) or that has a switch at all
 *   data-journey-rail            the rail of a scroll-stack: content, never an empty column (no-empty-columns)
 *   data-check="promo"           a promotional banner (inset with a radius on phones)
 * Without marks it also checks the polish of any screen (references/frontend/polish-pass.md):
 * selected states, floating actions, and rows of controls.
 * Visibility and appearance rules of the measures (FB-0022, FB-0023, FB-0025, FB-0033):
 *   - the main action is the first data-check="primary-action" that is shown at the measured width (a copy hidden there is skipped);
 *   - hero-text-group and hero-scale-contrast choose reading blocks by appearance, never by tag: the outermost visible
 *     block-level element that holds text (p, ul, ol, div, a span displayed as block), so p and div give the same rows;
 *     small print (below the body size, a line or two per item, such as a spec list) is an annotation and is not judged;
 *   - selected-states skips selected elements and siblings that are not shown;
 *   - the dashboard figure rows ignore select, option, datalist, small, [role="note"], and aria-describedby helper text.
 *   data-composition="type-behind" on the hero: the subject overlaps the end of the headline
 * Marks of 0.36.0 (a page without any of them was built before and gets warnings where a row needs them):
 *   data-hero="tall"            the hero is tall on purpose (hero-fits-viewport then only wants the action above the fold)
 *   data-form="<form>"          the visual form of a content section (section-forms); "annotated" figures are centered on phones
 *   data-form-reason="<why>"    a section allowed to break the card grid limit
 *   data-subject-offset         a hero subject or annotated figure placed off center on a phone on purpose
 *   data-accent                 text or a ground the neutral-text row ignores (one accent word, a colored band)
 *   data-journey="stage" and data-journey-step="<chapter>"; data-journey="light" on the root at intensity tenang
 *   data-nav-pattern="<pattern>" on the phone menu, data-nav-bar="<form>" on the closed header (menu-pattern)
 *   data-mobile="fit|overlap|over|background|stack|hide", data-mobile-cols="1", data-mobile-reason, data-core (mobile-plan-*)
 * Marks of 0.37.0 (ADR-0057, ADR-0058):
 *   data-page-model="sections|stage|journey|tool|editorial|app"  on body, the page root, or html. sections-min and sections-target
 *                                 hold only for "sections" (no mark means sections); an unknown value warns (page-model)
 *   data-nav-brand                the brand link of the header, excluded from nav-destinations (else the first header link to "/")
 *   Rows nav-destinations (fails when two header controls lead to the same destination), cta-repeats (warns on the primary label
 *   used by more than two links, or one destination under three labels), ground-variety (warns when three or more sections share
 *   one plain ground with no image, gradient, or data-ground)
 * Stage model (data-page-model="stage"; references/patterns/visual-patterns.md, Instrument stage). The hero is the stage:
 *   data-object-box="left top width height"  on the hero-subject (the canvas wrapper): the object's box at rest, as unclamped fractions of
 *                                 that element, written by the scene. subject-size wants a height of 45 to 85% and subject-position wants the
 *                                 box whole inside the stage (no crop at rest). Missing: both rows warn "objek tidak dilaporkan"; the canvas
 *                                 is never measured as the subject. hero-scale-contrast does not apply (the identity sits small in a corner).
 *   data-instrument="identity|modes|readouts|dock|status|hint"  on each cluster of controls over the stage
 *   data-instrument-sheet         on the phone sheet; controls inside an open sheet or role="dialog" are not counted
 *   Without any data-instrument mark the controls are every visible button, a[href], input, select, and role button, tab, radio, switch,
 *   or slider that is fixed or absolute (itself or an ancestor below the stage) and intersects the stage.
 *   Rows stage-controls-rows (phone, under 768: at most two rows by vertical center, 12 px tolerance; more fails, a group whose last row
 *   holds under half of its first row warns) and stage-center-clear (every width: no control over the middle 50% x 50% of the stage; fails).
 * Marks of the motion plan (references/frontend/motion.md, The motion plan). A page that declares a plan is measured against it;
 * a page without data-motion-plan anywhere is measured exactly as before:
 *   data-motion-plan="<pattern>"  on html, body, or the page root: none, opening, transform, mixed, late, episodes, full, or the
 *                                 direction's own id (row motion-modes). On a declared page data-cinematic-off is ignored
 *                                 and cinematic-off is never emitted: the plan replaces it
 *   data-motion-mode="<mode>"     on each hero and section (or an ancestor): still, regular, interactive, sequence.
 *                                 cinematic-scene is required only when the hero's mode is sequence; cinematic-sections checks
 *                                 the sections whose mode is sequence (each holds data-cinematic, data-journey-step, or data-segment);
 *                                 journey-stage runs only when a sequence is declared (a plan other than none, or a sequence section)
 *   data-segment="scrub|play|hold|snap"  the element a segment drives (scroll-journey.md, Contract marks)
 *   data-width="bleed|wide|content|text|split"  on a section (composition.md, Width modes): row content-width, measured in an extra
 *                                 pass at 1920 x 1080 on a landing page; a page without any data-width gets a warning there
 *   data-ground="field"           on the page root or a section: a declared colored ground; neutral-text skips the ground chroma
 *                                 limit there and keeps the ink limit
 *   data-segment-state="start|running|end"  on every element a segment drives, written by the timeline (a hand-written sequence
 *                                 writes it itself). Row fast-scroll-settles: on a landing page with a sequence (declared, or marks
 *                                 data-journey, data-journey-step, data-segment, data-sequence in the DOM), at every measured width,
 *                                 a fresh page is scrolled to the end and back with real wheel input (3 viewport heights every 50 ms).
 *                                 It fails when the end is not reached in 5 s plus 9 s per play segment (data-segment-id), when a
 *                                 segment that reports a state is not "end" at the end, when a section keeps more than 20% of its text
 *                                 unseen on the way back (box in view, opacity 0.5 or more), or when the top is not reached again.
 *                                 data-sequence-locked="true" on the timeline root marks a scroll lock. On a page without
 *                                 data-motion-plan a failure is a warning. A segment without a state is judged by visibility only.
 * Marks and arguments of 0.40.0 (ADR-0063):
 *   --tools <file>      the asset-tools.json written by asset-tools-status.mjs ({ version, tools, usable }). With it, row real-visual
 *                       fails a placeholder: visible text, alt, or aria-label with "pengganti", "placeholder", "stand-in", "dummy",
 *                       or "lorem"; a hero-subject without data-asset, with a path that does not exist under --root, or without a
 *                       manifest row whose Sumber or Status is not a placeholder; a subject of SVG primitives or divs only. An empty
 *                       "usable" list passes with a note: the agent must ask Ferdi. Without --tools the row is not emitted (a slice fails it).
 *   --manifest <file>   docs/design/asset-manifest.md (templates/asset-manifest.md), the rows real-visual looks the data-asset paths up in
 *   --root <dir>        the project root the data-asset paths are relative to (default: the current folder)
 *   data-asset="<path> [<path>...]"  on the hero-subject: root-relative files, separated by spaces or commas
 *   --slice             the page is a slice (ADR-0063 K1: a hero plus at most one section, one stage, or one app screen); data-slice on
 *                       <html> or <body> means the same. Rows that judge a whole page come back with skipped: true and "n/a untuk slice",
 *                       and never fail. The rows (SLICE_SKIPPED):
 *                         sections-min, sections-target  count the content sections of a page
 *                         ground-variety                 asks for three or more sections
 *                         cta-repeats                    needs the call to action repeated across a page of sections
 *                         section-forms                  the cards share (one section in three) and the neighbouring cards of a page
 *                         journey-stage                  needs two chapters the stage stays in view across
 *                         cinematic-sections             needs two content sections that carry a cinematic element
 *                       Every other row stays: a hero and one section still need a fitting hero, a centered subject, text contrast,
 *                       no leaks, no hard seam, no overlapping text, and a real visual.
 *   data-seam="hard" with data-seam-reason="<why>"  on a section: an intentional hard cut at its edge (row section-seam passes, with a note)
 *   data-overlap                    text that overlaps other text on purpose (a giant background word): skipped by text-overlap, as by no-leaks
 *   data-deco                       a decoration of a card; data-deco-reason="<why>" on the card set: the same place on purpose
 * New rows (all widths unless noted): section-seam (desktop widths: a column-wise hard luminance jump at the boundary of two adjacent
 * sections), text-overlap (visible text on visible text at the section starts), card-deco-repeat (warning: the same decoration cell in
 * every card of a set of three or more), real-visual (with --tools).
 * Exit code 1 when any item fails.
 */
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const PAGE_MODELS = ["sections", "stage", "journey", "tool", "editorial", "app"];

export const THRESHOLDS = {
  minSections: 4, // content sections, Ferdi (RP2, RP3)
  targetSections: 5,
  thinSection: 0.45, // a section shorter than this share of the viewport height is "thin" and does not count
  subjectMin: 0.4, // subject height / hero height
  subjectMax: 0.85,
  stageObjectMin: 0.45, // stage model: the reported object box height / stage height at rest (data-object-box)
  stageObjectMax: 0.85,
  stageBoxSlack: 0.005, // the object box stays whole inside the stage, within this fraction
  stageMaxRows: 2, // stage model on a phone: rows the controls over the stage may form
  stageRowTolerance: 12, // px: controls whose vertical centers differ by less share a row
  stageWrapBalance: 0.5, // a group whose last row holds fewer than this share of its first row wraps unbalanced
  stageCenterZone: 0.5, // stage model: the middle share of the stage width and height that no control may cover
  subjectCenterMin: 0.35, // vertical center of the subject in the hero, as a share of its height
  subjectCenterMax: 0.72,
  phoneEdgeMargin: 8, // px between the crop and the screen edge on a phone
  leakPx: 8, // painted outside its section by more than this, without a mask
  emptyColumnRatio: 0.3, // a column with less content than this share of its neighbor
  buttonContrast: 3,
  stateContrast: 3, // a selected item against its unselected siblings
  stateContrastFail: 2,
  floatSeparation: 3, // a floating action against what it rests on
  rowStyles: 3, // distinct control styles in one row that make it a warning
  sceneMin: 0.3, // the cinematic scene covers at least this share of the hero
  canvasDrawn: 0.005, // the scene's canvas changes at least this share of the scene's pixels
  canvasColors: 8, // in at least this many colors (a cleared, flat canvas has one)
  cinematicSections: 2, // content sections besides the hero that carry a cinematic element
  heroScale: 4, // the hero's display type against its body text on desktop (references/frontend/visual-composition.md, Scale contrast)
  mediaResolution: 2, // delivered pixels per displayed CSS pixel for raster media (references/frontend/visual-assets.md, Quality first)
  mediaResolutionFail: 1.5,
  videoResolution: 1.33, // video carries motion, so it may sit closer to its display size
  videoResolutionFail: 1,
  mediaMinWidth: 240, // media displayed narrower than this are icons and thumbnails, not judged
  textGroupMin: 40, // a gap in the hero's reading column may reach the largest of these (visual-composition.md, Reading group):
  textGroupSmall: 3, // three times the smaller font size of the two blocks,
  textGroupLarge: 0.5, // or half the larger one
  textGroupFilled: 0.3, // a gap whose area the subject covers this much holds the subject, not empty space
  textContrast: 4.5, // hero text against the pixels behind its letters, on the worst tenth (visual-composition.md, Text over imagery)
  textContrastLarge: 3, // display text: 24 px or more, or 18.66 px bold
  entranceWindow: 2500, // ms after the first paint in which the hero's entrance is sampled (motion.md, Hero motion language)
  openingFigures: 4, // key figures allowed in a dashboard opening
  varietyMin: 6, // widgets from which size and anatomy variety is required
  cardSizes: 3,
  sizeTolerance: 0.15, // two widgets within this share of each other's width and height have one size
  darkTilesMax: 2, // dark tiles on a light page before the emphasis is lost
  darkTile: 0.06, // relative luminance under which a tile counts as dark
  // 0.36.0 (ADR-0051, ADR-0052): laptops, the phone subject, section forms, neutral first, the journey, the phone map
  laptops: [[1366, 768], [1536, 864]], // the laptop screens the hero must fit (responsive-art-direction.md, Hero height on laptops)
  heroFold: 0.04, // the hero may end at most this share of the viewport height below the fold
  subjectCenterPhone: 0.08, // the visible center of the hero subject or an annotated figure, off the viewport center, at most
  cardsShare: 1 / 3, // data-form="cards" on at most one content section in three, rounded up (visual-composition.md)
  textChroma: 0.03, // OKLCH chroma of the dominant body and heading text (cinematic-layer.md, Color)
  groundChroma: 0.04, // OKLCH chroma of a section ground at lightness groundDark and above
  groundDark: 0.3, // below this OKLCH lightness a ground is judged by chroma relative to lightness (a green-black is low in chroma by geometry)
  groundRelChroma: 0.1, // chroma / lightness of a dark ground, at most: #020c07 measures 0.16 and fails, #0b0c0e measures 0.03
  journeyChapters: 2, // chapters marked data-journey-step, and chapters the stage stays in view across (scroll-journey.md)
  overlapMax: 0.6, // data-mobile="overlap": the box covers text by more than 0 and less than this share of the smaller box
  overShare: 0.6, // data-mobile="over": at least this share of the section's text area lies inside the box
  backgroundCover: 0.8, // data-mobile="background": the box covers at least this share of its section
  // No squeezed center (references/frontend/composition.md, S-49): on a 1920 px screen a section that is not data-width="text"
  // keeps its content at about two thirds of the width or more, and sections of one width mode share their left edge.
  contentWidthMin: 0.66,
  contentEdgeTolerance: 8, // px between the left edges of sections of one width mode
  // Fast scroll settles (scroll-journey.md, Contract marks): a reader who scrolls at once reaches the end inside the base time
  // plus one lock ceiling per play segment, every segment ends, and the text is seen again on the way back.
  lockCeiling: 9000, // ms a play segment may hold the scroll (ADR-0054)
  fastScrollBase: 5000, // ms of fast scrolling before the lock ceilings are added
  fastScrollHidden: 0.2, // share of a section's text characters never seen visible on the way back, at most
  // 0.40.0 (ADR-0063, K6): section seams, overlapping text, repeated card decoration
  seamStrip: 16, // px above and below the boundary of two adjacent sections that are read
  seamJump: 10, // luminance (0 to 255) between the rows just above and just below the boundary, for a column to count as a hard seam
  seamFlat: 2.5, // the largest row-to-row luminance change 2 to 12 px each side of the boundary: a smooth ground, so the jump is a cut
  seamShare: 0.15, // share of the width in hard-seam columns that fails the boundary
  frameClipArea: 2000, // px2: the smallest glow or gradient element that frame-clip looks at
  frameClipOver: 2, // px: how far a glow must reach past the frame edge to be a candidate
  frameClipJump: 10, // luminance (0 to 255) the glow adds 3 px inside the frame edge, for a position along the edge to count as cut
  frameClipShare: 0.3, // share of the glow span along the edge that is cut to warn
  seamAdjacent: 2, // px: the bottom of one section and the top of the next count as adjacent within this
  textOverlapMin: 24, // px² of two glyph boxes of different elements that overlap before it counts
  textOverlapInset: 0.15, // each glyph box shrinks by this share of its height top and bottom: a line box is taller than the glyphs, so tight leading is not overlap
  textOverlapPositions: 12, // scroll positions sampled per width: the top and the start of each section
  coverAlpha: 0.9, // a fixed or sticky element whose ground is at least this opaque covers the text under it (a header over scrolled text)
  decoShare: 0.3, // an img counts as a decoration when it is smaller than this share of its card
  decoMinSet: 3, // cards in a set
  decoCardMin: [120, 100], // a card is at least this wide and this tall (a row of icon and label is a list, not a card set)
};

/** The motion modes of a section and the page patterns of a motion plan (references/frontend/motion.md, The motion plan). */
export const MOTION_MODES = ["still", "regular", "interactive", "sequence"];
export const MOTION_PLANS = ["none", "opening", "transform", "mixed", "late", "episodes", "full"];

/** The phone menu patterns of references/patterns/visual-patterns.md (Navigation patterns). */
export const NAV_PATTERNS = ["sheet", "overlay", "bottom-sheet", "dock", "drawer", "pill", "index"];
/** The closed bar forms on a phone (same section): reported by menu-pattern when declared, never failed in 0.36.0. */
export const NAV_BARS = ["pill", "pill-text", "float-button", "autohide", "bottom", "progress", "corners", "bar"];

/**
 * sRGB bytes to OKLCH (Björn Ottosson's OKLab, https://bottosson.github.io/posts/oklab/): lightness 0 to 1, chroma from 0
 * (neutral) up, hue in degrees. The neutral-text row reads the chroma (references/frontend/cinematic-layer.md, Color).
 */
export function oklch([r, g, b]) {
  const lin = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
  const [R, G, B] = [r, g, b].map(lin);
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B);
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B);
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const Bb = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const C = Math.hypot(A, Bb);
  return { l: L, c: C < 1e-4 ? 0 : C, h: C < 1e-4 ? 0 : (Math.atan2(Bb, A) * 180) / Math.PI + (Bb < 0 ? 360 : 0) };
}

/**
 * How tinted a ground is, as a share of its limit (above 1 fails). A ground lighter than groundDark is judged by its
 * absolute chroma against groundChroma. A darker ground is judged by chroma relative to lightness against
 * groundRelChroma, because near black every hue has little chroma: #020c07 (green-black) has chroma 0.023, under the
 * absolute limit, but 0.16 of its lightness 0.14.
 */
export function groundTint(rgb, t = THRESHOLDS) {
  const { l, c } = oklch(rgb);
  if (l < t.groundDark) {
    const rel = l > 0 ? c / l : 0;
    return { l, c, value: rel, limit: t.groundRelChroma, unit: "kroma/terang", score: rel / t.groundRelChroma };
  }
  return { l, c, value: c, limit: t.groundChroma, unit: "kroma", score: c / t.groundChroma };
}

/** The chroma that holds the larger half of the weight: one accent word does not move it. */
export function dominantChroma(entries) {
  const list = entries.map((e) => ({ c: oklch(e.rgb).c, w: e.weight })).filter((e) => e.w > 0).sort((a, b) => a.c - b.c);
  const total = list.reduce((sum, e) => sum + e.w, 0);
  let seen = 0;
  for (const e of list) {
    seen += e.w;
    if (seen >= total / 2) return e.c;
  }
  return 0;
}

function args(argv) {
  const out = { widths: [1440, 390] };
  for (let i = 0; i < argv.length; i += 1) {
    const [key, value] = [argv[i], argv[i + 1]];
    if (key === "--url") out.url = value;
    if (key === "--widths") out.widths = value.split(",").map(Number);
    if (key === "--out") out.out = value;
    if (key === "--json") out.json = value;
    if (key === "--channel") out.channel = value;
    if (key === "--playwright") out.playwright = value;
    if (key === "--tools") out.tools = value;
    if (key === "--manifest") out.manifest = value;
    if (key === "--root") out.root = value;
    // Penyesuaian proyek Jangkar 2026-12-07: halaman panel butuh sesi masuk (storageState Playwright).
    if (key === "--storage") out.storage = value;
    if (key === "--slice") out.slice = true;
    if (key === "--laptops") out.laptops = value === "none" ? [] : value.split(",").map((size) => size.split("x").map(Number));
  }
  return out;
}

export function loadPlaywright(explicit) {
  const req = createRequire(join(process.cwd(), "package.json"));
  for (const name of [explicit, "playwright", "@playwright/test"].filter(Boolean)) {
    try {
      return req(name);
    } catch {}
  }
  throw new Error('Playwright not found in this project. Add it as a pinned dev dependency (pre-approved by Ferdi, 2026-11-09): npm install --save-dev --save-exact playwright@1.64.1');
}

/** Playwright's own Chromium first, then the installed Chrome or Edge, so a missing browser download never skips the check. */
export async function launchBrowser(chromium, channel) {
  const tries = channel ? [channel] : [undefined, "chrome", "msedge"];
  let last;
  for (const c of tries) {
    try {
      return await chromium.launch(c ? { channel: c } : {});
    } catch (err) {
      last = err;
    }
  }
  throw new Error(`No browser for Playwright (${String(last?.message).split("\n")[0]}). Install Chrome, or run: npx playwright install chromium`);
}

/** Runs inside the page: every measurement the checks need. */
function measure(t) {
  const q = (sel) => document.querySelector(sel);
  const qa = (sel) => [...document.querySelectorAll(sel)];
  // The main action at this width: the first marked one that is shown (a copy hidden at this width never counts).
  const visibleBox = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0;
  };
  const primaryAction = () => qa('[data-check="primary-action"]').find(visibleBox) ?? null;
  const rect = (el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + scrollY, left: r.left + scrollX, width: r.width, height: r.height, bottom: r.bottom + scrollY, right: r.right + scrollX };
  };
  const intersect = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const canvas = document.createElement("canvas").getContext("2d");
  const rgb = (color) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = "#000";
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    const [r, g, b, a] = canvas.getImageData(0, 0, 1, 1).data;
    return { r, g, b, a };
  };
  const lum = ({ r, g, b }) => [r, g, b].map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)).reduce((s, v, i) => s + v * [0.2126, 0.7152, 0.0722][i], 0);
  const bgOf = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const c = rgb(getComputedStyle(n).backgroundColor);
      if (c.a > 200) return c;
    }
    return { r: 255, g: 255, b: 255, a: 255 }; // nothing painted: the browser's default ground is white
  };
  const masked = (el) => {
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const s = getComputedStyle(n);
      if ((s.maskImage && s.maskImage !== "none") || (s.webkitMaskImage && s.webkitMaskImage !== "none")) return true;
    }
    return false;
  };
  const clipped = (el, stop) => {
    for (let n = el.parentElement; n && n !== stop.parentElement; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (s.overflow !== "visible" || s.overflowX !== "visible" || s.clipPath !== "none") return true;
    }
    return false;
  };

  const out = { viewport: { width: innerWidth, height: innerHeight }, scrollWidth: document.documentElement.scrollWidth, h1: qa("h1").length };
  const hero = q('[data-check="hero"]');
  const subject = q('[data-check="hero-subject"]');
  const headline = q('[data-check="hero-headline"]');
  out.hero = hero && { ...rect(hero), radius: parseFloat(getComputedStyle(hero).borderTopLeftRadius) || 0, typeBehind: (hero.dataset.composition || "").includes("type-behind") };
  out.subject = subject && rect(subject);
  out.headline = headline && rect(headline);
  out.navBottom = Math.max(0, ...qa("header, nav").filter((n) => !hero || !hero.contains(n)).map((n) => rect(n).bottom));
  if (subject && headline) {
    const a = rect(subject), b = rect(headline);
    out.overlap = intersect(a, b);
    if (out.overlap > 0) {
      const x = (Math.max(a.left, b.left) + Math.min(a.right, b.right)) / 2 - scrollX;
      const y = (Math.max(a.top, b.top) + Math.min(a.bottom, b.bottom)) / 2 - scrollY;
      const top = document.elementFromPoint(x, y);
      out.subjectOnTop = !!top && (subject.contains(top) || top === subject);
    }
  }
  out.sections = qa('[data-check="section"]').map((s) => ({ id: s.id || s.getAttribute("aria-labelledby") || s.className.toString().slice(0, 40), height: rect(s).height }));

  // --- the declared motion plan (references/frontend/motion.md, The motion plan): plan is null when the page declares none ---
  const planHolder = [document.documentElement, document.body, q("[data-page]")].find((el) => el && el.hasAttribute("data-motion-plan")) ?? q("[data-motion-plan]");
  out.motion = {
    plan: planHolder ? planHolder.getAttribute("data-motion-plan") : null,
    sections: qa('[data-check="hero"], [data-check="section"]').map((s) => ({
      name: s.id || s.getAttribute("aria-labelledby") || s.className.toString().slice(0, 40) || s.getAttribute("data-check"),
      kind: s.matches('[data-check="hero"]') ? "hero" : "section",
      mode: s.closest("[data-motion-mode]")?.getAttribute("data-motion-mode") ?? null,
      cinematic: s.matches("[data-cinematic]") || !!s.querySelector("[data-cinematic]"),
      step: s.matches("[data-journey-step]") || !!s.querySelector("[data-journey-step]"),
      segment: !!s.querySelector("[data-segment]"),
    })),
  };

  out.leaks = [];
  for (const s of qa('[data-check="section"], [data-check="hero"]')) {
    const sr = rect(s);
    for (const el of s.querySelectorAll("img, svg, canvas, video, picture, div")) {
      const r = rect(el);
      if (r.width * r.height < 2000) continue;
      const over = Math.max(sr.top - r.top, r.bottom - sr.bottom, sr.left - r.left, r.right - sr.right);
      if (over > t.leakPx && !clipped(el, s) && !masked(el) && !el.closest("[data-overlap]")) out.leaks.push({ section: s.dataset.check, element: el.tagName.toLowerCase() + (el.className ? "." + el.className.toString().split(" ")[0] : ""), px: Math.round(over) });
    }
  }

  out.empty = [];
  // The rail of a scroll-stack (data-journey-rail, or a textless column that holds one) runs the section's height by
  // design: it is content, never an empty column, and never the neighbor that makes a text column look empty.
  const isRail = (k) => k.matches("[data-journey-rail]") || (!!k.querySelector("[data-journey-rail]") && !k.innerText.trim());
  for (const s of qa('[data-check="section"]')) {
    for (const parent of s.querySelectorAll("*")) {
      const kids = [...parent.children].filter((k) => rect(k).height > 80 && !isRail(k));
      if (kids.length < 2) continue;
      const tops = kids.map((k) => rect(k).top);
      if (Math.max(...tops) - Math.min(...tops) > 24) continue; // not side by side
      const content = kids.map((k) => {
        const rs = [...k.querySelectorAll("*")].map(rect).filter((r) => r.height > 0 && r.width > 0);
        return rs.length ? Math.max(...rs.map((r) => r.bottom)) - Math.min(...rs.map((r) => r.top)) : 0;
      });
      const tallest = Math.max(...content);
      content.forEach((h, i) => {
        if (tallest > 300 && h < tallest * t.emptyColumnRatio) out.empty.push({ section: s.id || s.dataset.check, column: i + 1, content: Math.round(h), neighbor: Math.round(tallest) });
      });
      break;
    }
  }

  const action = primaryAction();
  if (action) {
    const r = action.getBoundingClientRect();
    // Points on the center line stay inside a pill shape; corners would fall outside its curve.
    const cy = r.top + r.height / 2;
    const points = [0.15, 0.5, 0.85].map((f) => [r.left + r.width * f, cy]);
    const coveredByOther = points.some(([x, y]) => {
      const el = document.elementFromPoint(x, y);
      return el && !action.contains(el) && el !== action;
    });
    // A badge pinned on the button ("Segera hadir") is a positioned child that sticks out of it.
    const badge = [...action.querySelectorAll("*")].some((el) => {
      const s = getComputedStyle(el);
      if (s.position !== "absolute" && s.position !== "fixed") return false;
      const b = el.getBoundingClientRect();
      return b.top < r.top - 2 || b.right > r.right + 2 || b.left < r.left - 2 || b.bottom > r.bottom + 2;
    });
    const covered = coveredByOther || badge;
    const own = rgb(getComputedStyle(action).backgroundColor);
    const behind = bgOf(action.parentElement);
    const [l1, l2] = [lum(own.a > 200 ? own : behind), lum(behind)].sort((a, b) => b - a);
    out.action = { covered: r.top >= 0 && r.bottom <= innerHeight ? covered : null, text: action.textContent.trim(), contrast: +((l1 + 0.05) / (l2 + 0.05)).toFixed(2) };
  }
  out.soonOnButtons = qa("a, button").filter((b) => {
    const br = rect(b);
    return qa("body *").some((el) => el.children.length === 0 && /segera hadir|coming soon/i.test(el.textContent) && (b.contains(el) || intersect(rect(el), br) > 0));
  }).length;

  // Loops (references/frontend/motion.md, Ambient loops): every running loop, every looping video that plays, and
  // every element that reports data-playing="true" (a canvas or JS loop) must sit inside an ambient or cinematic mark.
  const loopName = (el) => el.id || el.getAttribute("data-motion") && `${el.tagName.toLowerCase()}[data-motion]` || el.className?.toString?.().slice(0, 30) || el.tagName;
  const marked = (el) => !!el.closest('[data-motion="ambient"], [data-cinematic]');
  const running = document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.getTiming().iterations === Infinity && a.playState === "running");
  // A looping video counts when it plays, or when it carries autoplay: Chromium pauses a muted autoplay video
  // off screen by itself, so at the top of the page it may look paused while it plays for the user later.
  const videoLoops = qa("video").filter((v) => v.loop && (v.autoplay || (!v.paused && !v.ended && !v.error)));
  out.loops = [...running.map((a) => loopName(a.effect.target)), ...videoLoops.map(loopName)];
  out.unmarkedLoops = [
    ...running.filter((a) => !marked(a.effect.target)).map((a) => loopName(a.effect.target)),
    ...videoLoops.filter((v) => !marked(v)).map(loopName),
    ...qa('[data-playing="true"]').filter((el) => !marked(el)).map(loopName),
  ];
  const flag = (el) => !!el && (el.querySelector("img, svg, [data-flag], .flag-emoji") !== null || /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(el.textContent));
  out.langSwitch = q('[data-check="lang-switch"]') ? { flag: flag(q('[data-check="lang-switch"]')) } : null;
  // The languages the page offers: <html lang>, the hreflang alternates (x-default aside), and data-languages="id en"
  // on html or body. The language-switch rows apply only when there are two or more, or a switch exists.
  const primary = (code) => (code || "").trim().toLowerCase().split("-")[0];
  out.languages = [...new Set([
    primary(document.documentElement.lang),
    ...qa('link[rel~="alternate"][hreflang]').map((l) => l.getAttribute("hreflang")).filter((h) => h && h.toLowerCase() !== "x-default").map(primary),
    ...`${document.documentElement.dataset.languages || ""} ${document.body.dataset.languages || ""}`.split(/[\s,]+/).map(primary),
  ].filter(Boolean))];
  // --- the phone map (references/frontend/responsive-art-direction.md) ---
  const shown = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0.01 && r.width > 0 && r.height > 0;
  };
  const ownText = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
  const mobileName = (el) => el.id || el.getAttribute("data-check") || el.className?.toString?.().trim().slice(0, 30) || el.tagName.toLowerCase();
  const scopeOf = (el) => el.parentElement?.closest('section, [data-check="hero"], [data-check="section"]') ?? document.body;
  const textsOf = (scope, el) => [...scope.querySelectorAll("*")].filter((t) => !el.contains(t) && !t.contains(el) && ownText(t) && shown(t));
  // The text block of a piece of text: its nearest block-level container inside the scope (a headline split into
  // inline word spans is measured per line or per heading, never per word). A container that holds the measured
  // element itself is no text block, so the text keeps its own box.
  const blockOf = (t, scope, el) => {
    for (let n = t; n && n !== scope; n = n.parentElement) {
      const d = getComputedStyle(n).display;
      if (d === "contents" || d.startsWith("inline")) continue;
      return n.contains(el) ? t : n;
    }
    return t;
  };
  const textBlocksOf = (scope, el) => [...new Set(textsOf(scope, el).map((t) => blockOf(t, scope, el)))];
  const area = (r) => r.width * r.height;
  // Columns of an arrangement: the distinct left edges of its visible children (through single wrappers).
  const columnsOf = (el) => {
    let box = el;
    for (let i = 0; i < 3 && box.children.length === 1; i += 1) box = box.children[0];
    const lefts = [...box.children].filter(shown).map((k) => k.getBoundingClientRect().left).sort((a, b) => a - b);
    return lefts.filter((l, i) => i === 0 || l - lefts[i - 1] > 8).length;
  };
  out.mobilePlan = {
    layer: qa('[data-mobile="layer"]').map((el) => {
      const r = rect(el);
      return { name: mobileName(el), overlaps: shown(el) && textsOf(scopeOf(el), el).some((t) => intersect(r, rect(t)) > 0) };
    }),
    hide: qa('[data-mobile="hide"]').map((el) => ({ name: mobileName(el), shown: shown(el), reason: (el.getAttribute("data-mobile-reason") || "").trim(), core: el.matches("[data-core]") || !!el.querySelector("[data-core]") })),
    phoneOnly: qa('[data-mobile="phone-only"]').map((el) => ({ name: mobileName(el), shown: shown(el) })),
    // ADR-0052: the placements of the phone map, measured.
    fit: qa('[data-mobile="fit"]').map((el) => {
      const r = el.getBoundingClientRect();
      const spills = (d) => {
        const dr = d.getBoundingClientRect();
        return (dr.right > innerWidth + 1 || dr.left < -1) && !clipped(d, el);
      };
      const inside = r.left >= -1 && r.right <= innerWidth + 1 && ![...el.querySelectorAll("*")].slice(0, 400).filter(shown).some(spills);
      return { name: mobileName(el), shown: shown(el), inside, columns: columnsOf(el), oneColumn: el.getAttribute("data-mobile-cols") === "1" };
    }),
    overlap: qa('[data-mobile="overlap"], [data-mobile="over"]').map((el) => {
      const r = rect(el);
      const texts = textBlocksOf(scopeOf(el), el).map(rect).filter((t) => area(t) > 0);
      const most = Math.max(0, ...texts.map((t) => intersect(r, t) / Math.min(area(r) || 1, area(t))));
      const total = texts.reduce((s, t) => s + area(t), 0);
      return { name: mobileName(el), mode: el.dataset.mobile, shown: shown(el), most, inside: total ? texts.reduce((s, t) => s + intersect(r, t), 0) / total : 0 };
    }),
    background: qa('[data-mobile="background"]').map((el) => {
      const scope = scopeOf(el);
      const sr = rect(scope);
      const cover = area(sr) ? intersect(rect(el), sr) / area(sr) : 0;
      // Content above it: the topmost element at the center of each text of the section is not the background.
      window.scrollTo({ top: Math.max(0, sr.top - 40), behavior: "instant" });
      const checked = textsOf(scope, el).slice(0, 8).map((t) => {
        const tr = t.getBoundingClientRect();
        const [x, y] = [tr.left + tr.width / 2, tr.top + tr.height / 2];
        if (x < 0 || y < 0 || x > innerWidth || y > innerHeight) return null;
        const top = document.elementFromPoint(x, y);
        return !!top && !el.contains(top);
      }).filter((v) => v !== null);
      window.scrollTo({ top: 0, behavior: "instant" });
      return { name: mobileName(el), shown: shown(el), cover, above: checked.every(Boolean), checked: checked.length };
    }),
  };
  // Marks introduced in 0.36.0: a page without any of them was built before, and the rows that need them only warn.
  out.modern = !!q('[data-form], [data-journey], [data-journey-step], [data-nav-pattern], [data-nav-bar], [data-mobile-reason], [data-core], [data-mobile="fit"], [data-mobile="overlap"], [data-mobile="over"], [data-mobile="background"], [data-mobile="stack"]');
  // The subject of the hero and every annotated figure, centered on a phone (S-36, responsive-art-direction.md, Annotated object).
  out.centered = [...new Set([subject, ...qa('[data-form="annotated"]')].filter(Boolean))].filter(shown).map((el) => {
    const r = el.getBoundingClientRect();
    const [left, right] = [Math.max(0, r.left), Math.min(innerWidth, r.right)];
    return { name: el === subject ? "hero-subject" : mobileName(el), offset: right > left ? ((left + right) / 2 - innerWidth / 2) / innerWidth : 0, declared: el.hasAttribute("data-subject-offset") };
  });
  // The visual form of every content section (visual-composition.md, A visual form per section).
  out.anyForm = !!q("[data-form]");
  out.forms = qa('[data-check="section"]').map((s) => {
    const holder = s.hasAttribute("data-form") ? s : s.querySelector(":scope > [data-form]");
    return { name: s.id || s.getAttribute("aria-labelledby") || mobileName(s), form: holder ? holder.getAttribute("data-form").trim() : null, reason: ((holder ?? s).getAttribute("data-form-reason") || s.getAttribute("data-form-reason") || "").trim() };
  });
  // Reading blocks are chosen by how they look, never by tag (a runner may turn p and ul into div): the outermost visible
  // block-level element that holds text and no other block of text (a list counts as one block). Links, buttons, form
  // controls, nav, media, and aria-hidden pieces are not reading text.
  const NOT_READING = 'script, style, noscript, svg, canvas, img, picture, video, a, button, label, input, select, textarea, nav, [aria-hidden="true"], [data-check="primary-action"]';
  const readingBlocksIn = (box, skip) => {
    const live = (el) => !el.closest(NOT_READING) && /^(block|flex|grid|list-item|flow-root|table)/.test(getComputedStyle(el).display) && shown(el) && el.textContent.trim().length > 0;
    const leaves = [...box.querySelectorAll("*")].filter((el) => live(el) && !skip(el) && ![...el.querySelectorAll("*")].some((d) => live(d) && !skip(d) && getComputedStyle(d).display !== "list-item"));
    return leaves.filter((el) => !leaves.some((o) => o !== el && o.contains(el)));
  };
  // --- scale contrast of the hero (references/frontend/visual-composition.md, Scale contrast) ---
  const heroHeadline = q('[data-check="hero-headline"]');
  if (heroHeadline && shown(heroHeadline)) {
    const size = (el) => parseFloat(getComputedStyle(el).fontSize) || 0;
    const display = Math.max(...[heroHeadline, ...heroHeadline.querySelectorAll("*")].filter((el) => shown(el)).map(size));
    const heroBox = q('[data-check="hero"]') ?? document.body;
    const reading = readingBlocksIn(heroBox, (el) => heroHeadline.contains(el) || el.contains(heroHeadline)).filter((p) => p.textContent.trim().length > 20).sort((a, b) => b.textContent.trim().length - a.textContent.trim().length)[0];
    const body = reading ? size(reading) : size(document.body);
    out.scale = { display: Math.round(display), body: Math.round(body), ratio: Math.round((display / body) * 10) / 10 };
  }
  // --- the reading group of the hero (references/frontend/visual-composition.md, Reading group) ---
  if (heroHeadline && shown(heroHeadline) && hero) {
    const fontOf = (el) => parseFloat(getComputedStyle(el).fontSize) || 0;
    const action = primaryAction();
    const inHero = action && hero.contains(action) ? action : null;
    const row = inHero && inHero.parentElement && inHero.parentElement !== hero && [...inHero.parentElement.children].every((c) => c.matches("a, button")) ? inHero.parentElement : inHero;
    const allBlocks = readingBlocksIn(hero, (el) => heroHeadline.contains(el) || el.contains(heroHeadline) || !!(row && (row.contains(el) || el.contains(row))));
    const longest = [...allBlocks].sort((a, b) => b.textContent.trim().length - a.textContent.trim().length)[0];
    // Small print (a spec list, a meta line): smaller than the body and short, a line or two per item. It is an annotation:
    // judged only while it sits between two reading pieces (it bridges them), never when it leads or trails the group.
    const bodyFont = longest ? fontOf(longest) : 0;
    const smallPrint = (el) => {
      if (!longest || el === longest || fontOf(el) >= bodyFont * 0.95) return false;
      const items = el.matches("ul, ol") ? Math.max(1, el.children.length) : 1;
      return rect(el).height / items <= 3.3 * fontOf(el);
    };
    const blocks = allBlocks;
    const columns = [rect(heroHeadline), ...(longest ? [rect(longest)] : [])];
    const across = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left));
    // Pieces outside the reading column (a corner annotation, a price beside the subject) stand alone and are not judged.
    const inColumn = (r) => columns.some((c) => across(r, c) >= 0.3 * Math.min(r.width, c.width));
    const label = (el) => (el === heroHeadline ? "h1" : el === row ? "aksi" : `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 18)}…"`);
    const reading = [
      { el: heroHeadline, r: rect(heroHeadline), font: Math.max(...[heroHeadline, ...heroHeadline.querySelectorAll("*")].filter((el) => shown(el)).map(fontOf)) },
      ...blocks.map((el) => ({ el, r: rect(el), font: fontOf(el), note: smallPrint(el) })),
      ...(row && shown(row) ? [{ el: row, r: rect(row), font: fontOf(inHero) }] : []),
    ].filter((b) => b.el === heroHeadline || inColumn(b.r)).sort((a, b) => a.r.top - b.r.top);
    while (reading.length && reading[0].note) reading.shift();
    while (reading.length && reading[reading.length - 1].note) reading.pop();
    const held = subject && shown(subject) ? rect(subject) : null;
    const gaps = [];
    for (let i = 1; i < reading.length; i++) {
      const [a, b] = [reading[i - 1], reading[i]];
      const gap = Math.round(b.r.top - a.r.bottom);
      if (gap <= 0) continue;
      const limit = Math.round(Math.max(t.textGroupMin, t.textGroupSmall * Math.min(a.font, b.font), t.textGroupLarge * Math.max(a.font, b.font)));
      const region = { left: Math.min(a.r.left, b.r.left), right: Math.max(a.r.right, b.r.right), top: a.r.bottom, bottom: b.r.top };
      const area = (region.right - region.left) * (region.bottom - region.top);
      gaps.push({ from: label(a.el), to: label(b.el), gap, limit, filled: !!held && area > 0 && intersect(region, held) / area > t.textGroupFilled });
    }
    out.textGroup = { gaps, split: (hero.dataset.composition || "").includes("split") };
  }
  // --- polish (references/frontend/polish-pass.md) ---
  const contrast = (a, b) => {
    const [l1, l2] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (l1 + 0.05) / (l2 + 0.05);
  };
  const opaque = (el) => rgb(getComputedStyle(el).backgroundColor).a > 128;
  const behind = (el) => bgOf(el.parentElement || el);
  // The fill that shows an element: its own background, else its largest filled descendant, else what is behind it.
  const fillOf = (el) => {
    if (opaque(el)) return rgb(getComputedStyle(el).backgroundColor);
    const r = el.getBoundingClientRect();
    let best = null;
    for (const d of el.querySelectorAll("*")) {
      if (!opaque(d)) continue;
      const dr = d.getBoundingClientRect();
      const area = dr.width * dr.height;
      if (area >= r.width * r.height * 0.3 && (!best || area > best.area)) best = { area, color: rgb(getComputedStyle(d).backgroundColor) };
    }
    return best ? best.color : behind(el);
  };
  const SEL = '[aria-selected="true"], [aria-pressed="true"], [aria-current="page"], [aria-current="true"], [aria-checked="true"], [data-state="active"], [data-state="on"], [data-selected="true"]';
  out.states = [];
  for (const el of qa(SEL)) {
    if (!shown(el)) continue; // a copy hidden at this width (a phone menu on desktop) is not measured
    let level = el;
    let sibs = [];
    for (let i = 0; i < 3 && level.parentElement && !sibs.length; i += 1, level = level.parentElement) {
      sibs = [...level.parentElement.children].filter((n) => n !== level && n.tagName === level.tagName && shown(n) && !n.matches(SEL) && !n.querySelector(SEL)).map((n) => (level === el ? n : n.querySelector(el.tagName) || n));
    }
    if (!sibs.length) continue;
    const other = sibs[0];
    const unFill = fillOf(other);
    let score = contrast(fillOf(el), unFill);
    const st = getComputedStyle(el);
    for (const side of ["Top", "Right", "Bottom", "Left"]) {
      if (parseFloat(st[`border${side}Width`]) >= 2 && contrast(rgb(st[`border${side}Color`]), unFill) >= 3) score = Math.max(score, 3);
    }
    for (const pseudo of ["::before", "::after"]) {
      const ps = getComputedStyle(el, pseudo);
      if (ps.content !== "none" && rgb(ps.backgroundColor).a > 128) score = Math.max(score, contrast(rgb(ps.backgroundColor), unFill));
    }
    score = Math.max(score, contrast(rgb(st.color), rgb(getComputedStyle(other).color)));
    out.states.push({ label: (el.textContent || el.getAttribute("aria-label") || el.tagName).trim().slice(0, 24), score: +score.toFixed(2) });
  }

  // Floating actions: fixed or sticky elements that are not bars; at rest they should not sit on text and should stand apart.
  out.floating = [];
  for (const el of qa("body *")) {
    const fs = getComputedStyle(el);
    if (fs.position !== "fixed" && fs.position !== "sticky") continue;
    if (el.closest('header, nav, footer, [role="navigation"], [data-check="nav-menu"]')) continue;
    let nested = false;
    for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
      if (["fixed", "sticky"].includes(getComputedStyle(a).position)) { nested = true; break; }
    }
    if (nested) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height || r.width > innerWidth * 0.8 || r.height > innerHeight * 0.3) continue;
    let onText = false;
    let under = null;
    for (const f of [0.2, 0.5, 0.8]) {
      const x = r.left + r.width * f, y = r.top + r.height / 2;
      const below = document.elementsFromPoint(x, y).find((n) => n !== el && !el.contains(n));
      if (!below) continue;
      under = under || below;
      for (const t of below.childNodes) {
        if (t.nodeType !== 3 || !t.textContent.trim()) continue;
        const range = document.createRange();
        range.selectNodeContents(t);
        if ([...range.getClientRects()].some((cr) => x >= cr.left && x <= cr.right && y >= cr.top && y <= cr.bottom)) onText = true;
      }
    }
    const ownFill = opaque(el) ? rgb(fs.backgroundColor) : null;
    const underFill = under ? fillOf(under) : bgOf(document.body);
    let separation = ownFill ? contrast(ownFill, underFill) : 1;
    if (parseFloat(fs.borderTopWidth) >= 2 && contrast(rgb(fs.borderTopColor), underFill) >= 3) separation = Math.max(separation, 3);
    out.floating.push({ label: el.textContent.trim().slice(0, 24) || el.tagName.toLowerCase(), onText, separation: +separation.toFixed(2) });
  }

  // Rows of controls: three or more side by side should not use three or more different styles.
  const controls = qa('button, [role="button"], [role="tab"], a[class*="btn"], a[class*="button"], input[type="button"], input[type="submit"]').filter((c) => {
    const r = c.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && r.height <= 64 && r.width < innerWidth * 0.6 && !c.closest('[data-check="nav-menu"]');
  });
  const signature = (c) => {
    if (c.matches('[aria-pressed], [aria-selected], [aria-checked], [role="tab"], [role="radio"]')) return "choice";
    const cs = getComputedStyle(c);
    const fill = opaque(c) && contrast(rgb(cs.backgroundColor), behind(c)) >= 1.1 ? "fill" : "plain";
    const border = ["Top", "Right", "Bottom", "Left"].some((side) => parseFloat(cs[`border${side}Width`]) >= 1 && rgb(cs[`border${side}Color`]).a > 128) ? "border" : "none";
    const h = c.getBoundingClientRect().height;
    const rad = parseFloat(cs.borderTopLeftRadius) || 0;
    return `${fill}|${border}|${rad === 0 ? "square" : rad >= h / 2 - 1 ? "pill" : "round"}`;
  };
  out.mixedRows = [];
  const seen = new Set();
  for (const c of controls) {
    if (seen.has(c)) continue;
    const cy = c.getBoundingClientRect().top + c.getBoundingClientRect().height / 2;
    let row = null;
    for (let a = c.parentElement, i = 0; a && i < 3; a = a.parentElement, i += 1) {
      const inRow = controls.filter((o) => a.contains(o) && Math.abs(o.getBoundingClientRect().top + o.getBoundingClientRect().height / 2 - cy) <= 8);
      if (inRow.length >= 3) { row = inRow; break; }
    }
    if (!row) continue;
    row.forEach((o) => seen.add(o));
    const styles = new Set(row.map(signature));
    if (styles.size >= t.rowStyles) out.mixedRows.push({ controls: row.map((o) => o.textContent.trim().slice(0, 12)).join(", "), styles: styles.size });
  }

  const promo = q('[data-check="promo"]');
  out.promo = promo && { ...rect(promo), radius: parseFloat(getComputedStyle(promo).borderTopLeftRadius) || 0 };

  // --- neutral first (references/frontend/cinematic-layer.md, Color): the colors of text and grounds in sRGB bytes;
  // the OKLCH chroma is computed outside the page (oklch below), weighted by text length and by area. ---
  const ink = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const chars = n.textContent.replace(/\s+/g, "").length;
    const el = n.parentElement;
    if (!chars || !el || el.closest('script, style, noscript, svg, [aria-hidden="true"], [data-accent], [data-check="primary-action"]') || !shown(el)) continue;
    const st = getComputedStyle(el);
    let c = rgb(st.webkitTextFillColor && st.webkitTextFillColor !== st.color ? st.webkitTextFillColor : st.color);
    if (c.a < 13) continue; // a transparent fill (gradient text) has no ink to measure
    if (c.a < 250) {
      const g = bgOf(el);
      c = { r: (c.r * c.a + g.r * (255 - c.a)) / 255, g: (c.g * c.a + g.g * (255 - c.a)) / 255, b: (c.b * c.a + g.b * (255 - c.a)) / 255 };
    }
    const kind = el.closest("h1, h2, h3, h4, h5, h6") ? "heading" : "body";
    const key = `${kind}|${Math.round(c.r)},${Math.round(c.g)},${Math.round(c.b)}`;
    ink.set(key, (ink.get(key) ?? 0) + chars);
  }
  out.ink = [...ink].map(([key, chars]) => {
    const [kind, color] = key.split("|");
    return { kind, rgb: color.split(",").map(Number), chars };
  });
  // The ground of a section: its own fill, else a fill covering half of it, else what is behind it; gradient stops count too.
  const STOP = /(?:rgba?|hsla?|oklch|oklab|lab|lch|color)\([^()]*\)|#[0-9a-f]{3,8}\b/gi;
  out.grounds = qa('[data-check="hero"], [data-check="section"]').filter((s) => shown(s) && !s.closest("[data-accent]")).map((s) => {
    const r = s.getBoundingClientRect();
    const holder = opaque(s) ? s : [...s.querySelectorAll("*")].find((d) => opaque(d) && area(d.getBoundingClientRect()) >= area(r) * 0.5) ?? null;
    const fill = holder ? rgb(getComputedStyle(holder).backgroundColor) : bgOf(s.parentElement || s);
    const image = getComputedStyle(holder ?? s).backgroundImage;
    const stops = image && image !== "none" && !/url\(/.test(image) ? (image.match(STOP) ?? []).map(rgb).filter((c) => c.a > 128) : [];
    return { name: s.id || s.getAttribute("data-check"), rgb: [fill.r, fill.g, fill.b], stops: stops.map((c) => [c.r, c.g, c.b]), area: Math.round(area(r)), field: !!s.closest('[data-ground="field"]') };
  });

  // --- page type contracts (references/frontend/cinematic-layer.md, dashboard-signature.md) ---
  const root = document.body.dataset.page ? document.body : q("[data-page]");
  out.page = root ? root.dataset.page : "";
  out.cinematicOff = document.body.getAttribute("data-cinematic-off"); // Ferdi or the client turned the layer off, with the reason
  // --- page model, navigation destinations, link repeats, grounds (ADR-0057, ADR-0058) ---
  out.pageModel = document.body.getAttribute("data-page-model") || (root && root.getAttribute("data-page-model")) || document.documentElement.getAttribute("data-page-model") || "";
  // --- the stage model (references/patterns/visual-patterns.md, Instrument stage): the object box and the controls over the stage ---
  if (out.pageModel === "stage") {
    const box = subject && (subject.getAttribute("data-object-box") || "").trim().split(/[\s,]+/).map(Number);
    out.objectBox = box && box.length === 4 && box.every((n) => Number.isFinite(n)) ? { left: box[0], top: box[1], width: box[2], height: box[3] } : null;
    const stageEl = hero || subject;
    if (stageEl) {
      const sr = stageEl.getBoundingClientRect();
      out.stageRect = { left: sr.left, top: sr.top, width: sr.width, height: sr.height };
      const CONTROL = 'button, a[href], input, select, textarea, [role="button"], [role="tab"], [role="radio"], [role="switch"], [role="slider"]';
      const visible = (el) => {
        const r = el.getBoundingClientRect();
        if (!(r.width > 0 && r.height > 0)) return false;
        for (let n = el; n && n !== document.documentElement; n = n.parentElement) {
          const s = getComputedStyle(n);
          if (s.display === "none" || s.visibility === "hidden" || s.opacity === "0" || n.hasAttribute("hidden") || n.getAttribute("aria-hidden") === "true") return false;
        }
        return true;
      };
      // a sheet or dialog the visitor opened does not count; a closed one is already invisible
      const inSheet = (el) => !!el.closest('[data-instrument-sheet], [role="dialog"], dialog');
      const floating = (el) => {
        for (let n = el; n && n !== stageEl.parentElement && n !== document.body; n = n.parentElement) {
          const p = getComputedStyle(n).position;
          if (p === "fixed" || p === "absolute") return true;
        }
        return false;
      };
      const clusters = qa("[data-instrument]");
      const picked = [];
      if (clusters.length) {
        clusters.forEach((c, gi) => {
          const list = c.matches(CONTROL) ? [c] : [...c.querySelectorAll(CONTROL)];
          for (const el of list) picked.push({ el, group: `${c.getAttribute("data-instrument") || "cluster"}#${gi}` });
        });
      } else {
        for (const el of qa(CONTROL)) if (floating(el)) picked.push({ el, group: "" });
      }
      out.stageControls = picked
        .filter(({ el }) => !inSheet(el) && visible(el))
        .map(({ el, group }) => {
          const r = el.getBoundingClientRect();
          return { group, name: (el.getAttribute("aria-label") || el.textContent || el.tagName).trim().replace(/\s+/g, " ").slice(0, 24), left: r.left, top: r.top, right: r.right, bottom: r.bottom };
        })
        .filter((c) => c.right > sr.left && c.left < sr.right && c.bottom > sr.top && c.top < sr.bottom);
    }
  }
  const navShown = (el) => {
    const r = el.getBoundingClientRect();
    if (!(r.width > 0 && r.height > 0) || getComputedStyle(el).visibility === "hidden") return false;
    if (el.closest('[hidden], [aria-hidden="true"]')) return false;
    const dialog = el.closest("dialog");
    return !dialog || dialog.open;
  };
  // Decorative parts (an arrow in an aria-hidden span) are not part of the label a visitor reads.
  const labelOf = (el) => {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    return (copy.textContent || "").replace(/\s+/g, " ").trim() || (el.getAttribute("aria-label") || "").trim();
  };
  const destOf = (a) => {
    try {
      const u = new URL(a.href, location.href);
      const path = u.pathname.length > 1 ? u.pathname.replace(/\/+$/, "") || "/" : u.pathname;
      return { path: path + u.hash, origin: u.origin };
    } catch {
      return null;
    }
  };
  const headerEls = [...new Set(qa("header, [data-nav-bar]").flatMap((h) => [...h.querySelectorAll("a[href], button")]))].filter(navShown);
  let brandSeen = false;
  out.headerControls = headerEls.map((el) => {
    const isLink = el.matches("a[href]");
    const d = isLink ? destOf(el) : null;
    const label = labelOf(el);
    const dest = isLink && d ? d.path : "button:" + label;
    let brand = el.hasAttribute("data-nav-brand");
    if (!brand && isLink && !brandSeen && dest === "/") brand = true;
    if (brand) brandSeen = true;
    return { label, dest, brand };
  });
  out.pageLinks = qa("a[href]")
    .filter(navShown)
    .map((a) => ({ label: labelOf(a), d: destOf(a) }))
    .filter((l) => l.d && l.d.origin === location.origin)
    .map((l) => ({ label: l.label, dest: l.d.path }));
  out.primaryLabel = labelOf(primaryAction() || q('[data-check="primary-action"]') || document.createElement("i"));
  out.sectionGrounds = qa('[data-check="section"]').map((s) => {
    let color = "";
    for (let n = s; n; n = n.parentElement) {
      const c = getComputedStyle(n).backgroundColor;
      if (rgb(c).a > 0) {
        color = c;
        break;
      }
    }
    const image = [getComputedStyle(s), getComputedStyle(s, "::before"), getComputedStyle(s, "::after")].some((x) => x.backgroundImage && x.backgroundImage !== "none");
    return { color, image, ground: s.getAttribute("data-ground") || "" };
  });

  if (out.page === "landing") {
    const scene = q('[data-cinematic="scene"]'); // may sit inside the hero or behind the page (window cards)
    if (scene && hero) {
      const hr = rect(hero);
      const painted = [scene, ...scene.querySelectorAll("*")].some((n) => {
        if (n.matches("canvas, video, img, svg, picture")) return true;
        const s = getComputedStyle(n);
        return s.backgroundImage && s.backgroundImage !== "none";
      });
      out.scene = { share: hr.width * hr.height ? intersect(hr, rect(scene)) / (hr.width * hr.height) : 0, painted };
    } else out.scene = null;
    out.cinematic = qa('[data-check="section"]')
      .map((s) => (s.matches("[data-cinematic]") ? s : s.querySelector("[data-cinematic]")))
      .filter(Boolean)
      .map((el) => el.dataset.cinematic);
  }
  if (out.page === "dashboard") {
    const opening = q('[data-check="opening"]');
    const widgets = qa('[data-check="widget"]').filter((w) => {
      const r = w.getBoundingClientRect();
      return r.width > 0 && r.height > 0;
    });
    // Key figures: three digits or more, a percentage, a separator, or a currency. Plain years and <time> are skipped.
    const KEY = /(?:Rp\s?|[$€£¥₹]\s?)?[+-]?\d+(?:[.,]\d+)*(?:\s?%|[KkMmBb](?![A-Za-z]))?/g;
    // Options of a select, datalist suggestions, and helper text (small, a note, anything an aria-describedby points at) are not figures.
    const helpers = qa("[aria-describedby]").flatMap((e) => e.getAttribute("aria-describedby").split(/\s+/).map((id) => document.getElementById(id)).filter(Boolean));
    const figuresOf = (owner) => {
      const found = new Set();
      const walker = document.createTreeWalker(owner, NodeFilter.SHOW_TEXT);
      for (let n = walker.nextNode(); n; n = walker.nextNode()) {
        const parent = n.parentElement;
        if (!parent || parent.closest('time, script, style, select, option, datalist, small, [role="note"], [data-check-ignore]') || helpers.some((h) => h.contains(parent))) continue;
        if (parent.closest('[data-check="widget"], [data-check="opening"]') !== owner) continue; // a nested widget counts for itself
        for (const raw of n.textContent.match(KEY) || []) {
          const token = raw.replace(/\s/g, "");
          const money = /^(Rp|[$€£¥₹])/.test(token);
          const pct = token.endsWith("%");
          const sep = /\d[.,]\d/.test(token);
          if (/^(19|20)\d\d$/.test(token)) continue;
          if ((token.match(/\d/g) || []).length >= 3 || money || pct || sep) found.add(token.replace(/^(Rp|[$€£¥₹])/, "").replace(/^\+/, ""));
        }
      }
      return found;
    };
    const where = new Map();
    const note = (fig, place) => where.set(fig, (where.get(fig) || new Set()).add(place));
    const openingFigures = opening ? figuresOf(opening) : new Set();
    openingFigures.forEach((f) => note(f, "opening"));
    widgets.forEach((w, i) => figuresOf(w).forEach((f) => note(f, `${w.dataset.widget || "widget"}#${i + 1}`)));
    const sizes = [];
    for (const w of widgets) {
      const r = w.getBoundingClientRect();
      if (!sizes.some((g) => Math.abs(g.w - r.width) <= g.w * t.sizeTolerance && Math.abs(g.h - r.height) <= g.h * t.sizeTolerance)) sizes.push({ w: r.width, h: r.height });
    }
    out.dashboard = {
      opening: !!opening,
      openingFigures: openingFigures.size,
      repeated: [...where].filter(([, places]) => places.size > 1).map(([fig, places]) => `${fig} (${[...places].join(", ")})`),
      widgets: widgets.length,
      sizes: sizes.length,
      anatomies: new Set(widgets.map((w) => w.dataset.widget || "unmarked")).size,
      unmarked: widgets.filter((w) => !w.dataset.widget).length,
      darkTiles: lum(bgOf(document.body)) > 0.5 ? widgets.filter((w) => lum(fillOf(w)) < t.darkTile).length : 0,
    };
  }
  return out;
}

/** Runs inside the page: where the hero and its main action end against the fold (responsive-art-direction.md, Hero height on laptops). */
export function heroFit() {
  const hero = document.querySelector('[data-check="hero"]');
  if (!hero) return null;
  const shown = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0;
  };
  const bottom = (el) => el.getBoundingClientRect().bottom + scrollY;
  const action = [...hero.querySelectorAll('[data-check="primary-action"]')].find(shown) ?? [...document.querySelectorAll('[data-check="primary-action"]')].find(shown);
  return { fold: innerHeight, bottom: Math.round(bottom(hero)), action: action ? Math.round(bottom(action)) : null, tall: (hero.dataset.hero || "").split(/\s+/).includes("tall") };
}

/**
 * Runs inside the page at 1920 x 1080 (references/frontend/composition.md, Width modes): the horizontal extent of the visible
 * content of every content section. Content is text, img, picture, video, canvas, svg, elements with a background image,
 * and visible surfaces narrower than the section (a card or a panel: a fill or a border), so a grid of text-only cards is
 * measured by its cards and not by where their ragged text ends. A backdrop (absolute or fixed, covering 90% of the
 * section), a fill as wide as the section (a ground), the cinematic scene, the journey stage, and anything aria-hidden
 * are not content.
 */
export function contentWidth() {
  const marked = !!document.querySelector("[data-width]");
  const shown = (el) => {
    const s = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0.01 && r.width > 0 && r.height > 0;
  };
  const ignored = (el) => !!el.closest('script, style, noscript, [aria-hidden="true"], [data-cinematic="scene"], [data-journey="stage"]');
  const painted = (color) => !!color && color !== "transparent" && !/(?:,|\/)\s*0(?:\.0+)?\s*\)$/.test(color); // not fully transparent
  const sections = [];
  for (const section of document.querySelectorAll('[data-check="section"]')) {
    if (section.closest('[data-check="hero"], [data-check="band"]')) continue;
    const sr = section.getBoundingClientRect();
    const sectionArea = sr.width * sr.height;
    const backdrop = (el) => {
      for (let n = el; n && n !== section; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (s.position !== "absolute" && s.position !== "fixed") continue;
        const r = n.getBoundingClientRect();
        const w = Math.max(0, Math.min(r.right, sr.right) - Math.max(r.left, sr.left));
        const h = Math.max(0, Math.min(r.bottom, sr.bottom) - Math.max(r.top, sr.top));
        if (sectionArea && (w * h) / sectionArea >= 0.9) return true;
      }
      return false;
    };
    const found = []; // { left, right, owner }
    const take = (r, owner) => {
      if (r.width > 0 && r.height > 0) found.push({ left: r.left, right: r.right, owner });
    };
    const walker = document.createTreeWalker(section, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const el = n.parentElement;
      if (!el || !n.textContent.trim() || ignored(el) || !shown(el)) continue;
      const range = document.createRange();
      range.selectNodeContents(n);
      for (const r of range.getClientRects()) take(r, el);
    }
    for (const el of section.querySelectorAll("*")) {
      const media = el.matches("img, picture, video, canvas, svg");
      const cs = getComputedStyle(el);
      const image = !media && /url\(/.test(cs.backgroundImage);
      const box = el.getBoundingClientRect();
      // A card or a panel: a fill or a border on a box narrower than the section. A fill as wide as the section is a ground.
      const surface = !media && !image && box.width < sr.width * 0.98 && !el.closest("svg") &&
        (painted(cs.backgroundColor) || ["Top", "Right", "Bottom", "Left"].some((side) => parseFloat(cs[`border${side}Width`]) > 0 && cs[`border${side}Style`] !== "none" && painted(cs[`border${side}Color`])));
      if ((!media && !image && !surface) || ignored(el) || !shown(el) || backdrop(el)) continue;
      take(box, el);
    }
    if (!found.length) continue;
    const left = Math.max(0, Math.min(...found.map((f) => f.left)));
    const right = Math.min(innerWidth, Math.max(...found.map((f) => f.right)));
    const first = found.reduce((a, f) => (f.left < a.left ? f : a));
    sections.push({
      name: section.id || section.getAttribute("aria-labelledby") || section.className.toString().slice(0, 40) || "section",
      width: section.closest("[data-width]")?.getAttribute("data-width") ?? null,
      left: Math.round(left),
      right: Math.round(right),
      share: (right - left) / innerWidth,
      centered: getComputedStyle(first.owner).textAlign === "center",
    });
  }
  return { marked, sections };
}

/** The content-width row (references/frontend/composition.md, No squeezed center) from the result of contentWidth(). */
export function contentWidthRow(result, t = THRESHOLDS) {
  const row = (ok, detail, level = "gagal") => ({ id: "content-width", width: 1920, item: "Lebar isi di layar 1920 px (minimal dua pertiga)", result: ok ? "ok" : level, detail });
  if (!result.marked) return row(false, "halaman sebelum 0.36.0: belum ada data-width", "peringatan");
  const pct = (share) => `${Math.round(share * 100)}%`;
  const modeOf = (s) => s.width ?? "content"; // a missing width on a marked page counts as content
  const measured = result.sections ?? [];
  const wide = measured.filter((s) => modeOf(s) !== "text");
  const narrow = wide.filter((s) => s.share < t.contentWidthMin);
  if (narrow.length) return row(false, narrow.slice(0, 5).map((s) => `${s.name} ${modeOf(s)} ${pct(s.share)}`).join("; "));
  // Sections of one mode (not bleed) share their left edge; the lower median is the reference, so two sections can disagree.
  const edges = [];
  for (const mode of new Set(measured.map(modeOf))) {
    if (mode === "bleed") continue;
    const group = measured.filter((s) => modeOf(s) === mode && !s.centered);
    if (group.length < 2) continue;
    const lefts = group.map((s) => s.left).sort((a, b) => a - b);
    const median = lefts[Math.floor((lefts.length - 1) / 2)];
    for (const s of group) if (Math.abs(s.left - median) > t.contentEdgeTolerance) edges.push(`${s.name} ${s.left} px lawan ${median} px (mode ${mode})`);
  }
  if (edges.length) return row(false, `tepi kiri berbeda: ${edges.slice(0, 3).join("; ")}`, "peringatan");
  const narrowest = wide.reduce((a, s) => (!a || s.share < a.share ? s : a), null);
  return row(true, narrowest ? `tersempit ${narrowest.name} ${modeOf(narrowest)} ${pct(narrowest.share)}` : measured.length ? "semua section bermode text" : "tidak ada section yang diukur");
}

/**
 * The journey (references/frontend/scroll-journey.md, Contract marks): the stage, the chapters, and whether the stage is
 * in view when the reader has scrolled into each chapter. Scrolls the page and returns to the top.
 */
export async function journeyStage(page) {
  return page.evaluate(async () => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const root = document.body.dataset.page ? document.body : document.querySelector("[data-page]");
    const stage = document.querySelector('[data-journey="stage"]');
    const steps = [...document.querySelectorAll("[data-journey-step]")];
    const light = [document.documentElement, document.body, root].some((el) => el && el.getAttribute("data-journey") === "light");
    const result = { stage: !!stage, steps: steps.length, light, marked: !!document.querySelector("[data-journey], [data-journey-step], [data-form]"), inView: [], checked: 0 };
    if (stage && steps.length) {
      const visible = () => {
        const st = getComputedStyle(stage);
        const r = stage.getBoundingClientRect();
        return st.display !== "none" && st.visibility !== "hidden" && Number(st.opacity) > 0.01 && r.width > 0 && r.height > 0 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
      };
      for (const step of steps) {
        const top = step.getBoundingClientRect().top + scrollY;
        window.scrollTo({ top: Math.max(0, top + Math.min(step.offsetHeight, innerHeight) * 0.3), behavior: "instant" });
        await wait(350);
        result.checked += 1;
        if (visible()) result.inView.push(step.getAttribute("data-journey-step") || step.id || String(result.checked));
      }
      window.scrollTo({ top: 0, behavior: "instant" });
      await wait(200);
    }
    result.inView = [...new Set(result.inView)];
    return result;
  });
}

/**
 * Fast scroll to the end and back (references/frontend/scroll-journey.md, Contract marks): a reader who scrolls at once,
 * with real wheel input, on a fresh page. The content and the segments must settle: every segment that reports
 * data-segment-state is "end" at the end of the page, a scroll lock lets go inside its ceiling, and the text that was
 * on the page is seen again when the reader walks back up. Returns a plain result for fastScrollRow().
 */
export async function fastScrollSettles(browser, url, width, t = THRESHOLDS) {
  const height = width < 768 ? 844 : 900;
  const page = await browser.newPage({ viewport: { width, height } });
  try {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    await page.mouse.move(width / 2, height / 2);
    // The text a reader is meant to read: displayed, inside the viewport horizontally, not hidden for assistive tech or by a closed control.
    const plays = await page.evaluate(() => {
      const skip = '[aria-hidden="true"], [hidden], [inert], details:not([open]), [data-check="nav-menu"], script, style, .sr-only';
      const items = [];
      const byEl = new Map();
      for (const holder of document.querySelectorAll('[data-check="hero"], [data-check="section"]')) {
        const name = holder.id || holder.getAttribute("aria-labelledby") || holder.className.toString().slice(0, 40) || holder.getAttribute("data-check");
        const walker = document.createTreeWalker(holder, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          const chars = n.textContent.trim().length;
          if (!el || !chars || el.closest(skip)) continue;
          if (byEl.has(el)) {
            byEl.get(el).chars += chars;
            continue;
          }
          const r = el.getBoundingClientRect();
          if (getComputedStyle(el).display === "none" || r.width <= 1 || r.height <= 1 || r.right <= 0 || r.left >= innerWidth) continue;
          const item = { el, chars, section: name, seen: false };
          el.setAttribute("data-wb-fs", String(items.length));
          byEl.set(el, item);
          items.push(item);
        }
      }
      window.__wbFastScroll = items;
      const ids = new Set();
      let anonymous = 0;
      for (const el of document.querySelectorAll('[data-segment="play"]')) {
        const id = el.getAttribute("data-segment-id");
        if (id) ids.add(id);
        else anonymous += 1;
      }
      return ids.size + anonymous;
    });
    const budget = t.fastScrollBase + plays * t.lockCeiling;
    const read = () => page.evaluate(() => ({ y: scrollY, max: document.documentElement.scrollHeight - innerHeight, locked: !!document.querySelector("[data-sequence-locked]") }));
    let lockedMs = 0;

    // Down: real wheel input, three viewport heights every 50 ms.
    let reachedEnd = false;
    const downStart = Date.now();
    for (let last = downStart; ; ) {
      const s = await read();
      const now = Date.now();
      if (s.locked) lockedMs += now - last;
      last = now;
      if (s.y >= s.max - 2) {
        reachedEnd = true;
        break;
      }
      if (now - downStart > budget) break;
      await page.mouse.wheel(0, 3 * height);
      await page.waitForTimeout(50);
    }
    const downMs = Date.now() - downStart;

    // Settle: the lock lets go inside its ceiling, finite animations finish, then a short rest.
    const settleStart = Date.now();
    for (let last = settleStart; Date.now() - settleStart < t.lockCeiling; ) {
      const s = await read();
      const now = Date.now();
      if (!s.locked) break;
      lockedMs += now - last;
      last = now;
      await page.waitForTimeout(100);
    }
    const finish = (limit) => page.evaluate((limit) => Promise.race([
      Promise.allSettled(document.getAnimations().filter((a) => Number.isFinite(a.effect?.getTiming?.().iterations)).map((a) => a.finished)),
      new Promise((res) => setTimeout(res, limit)),
    ]).then(() => true), limit);
    await finish(2000);
    await page.waitForTimeout(400);

    // The state of every segment at the end of the page.
    const segments = await page.evaluate(() => [...document.querySelectorAll("[data-segment]")].map((el) => ({
      driver: el.getAttribute("data-segment"),
      id: el.getAttribute("data-segment-id"),
      state: el.getAttribute("data-segment-state"),
    })));

    // Up: half a viewport at a time, marking the text that is shown at each stop.
    const markSeen = () => page.evaluate(() => {
      for (const item of window.__wbFastScroll ?? []) {
        if (item.seen || !item.el.isConnected) continue;
        const r = item.el.getBoundingClientRect();
        if (r.width <= 0 || r.height <= 0 || r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) continue;
        if (getComputedStyle(item.el).visibility === "hidden") continue;
        let opacity = 1;
        for (let n = item.el; n; n = n.parentElement) opacity *= Number(getComputedStyle(n).opacity);
        if (opacity >= 0.5) item.seen = true;
      }
    });
    const end = await read();
    const stops = [];
    for (let y = end.y; y > 0; y = Math.max(0, y - height / 2)) stops.push(y);
    stops.push(0);
    for (const y of stops) {
      await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
      await finish(1500);
      await page.waitForTimeout(300);
      await markSeen();
    }

    // Back to the top with real input, inside the same budget.
    const upStart = Date.now();
    let reachedTop = false;
    for (;;) {
      const s = await read();
      if (s.y <= 2) {
        reachedTop = true;
        break;
      }
      if (Date.now() - upStart > budget) break;
      await page.mouse.wheel(0, -3 * height);
      await page.waitForTimeout(50);
    }

    const sections = await page.evaluate(() => {
      const by = new Map();
      for (const item of window.__wbFastScroll ?? []) {
        const s = by.get(item.section) ?? { name: item.section, chars: 0, hiddenChars: 0 };
        s.chars += item.chars;
        if (!item.seen) s.hiddenChars += item.chars;
        by.set(item.section, s);
      }
      return [...by.values()];
    });
    return { reachedEnd, reachedTop, downMs, budget, plays, lockedMs, segments, unstated: segments.filter((s) => !s.state).length, sections };
  } finally {
    await page.close();
  }
}

/** The fast-scroll-settles row from the result of fastScrollSettles(). A page without a declared plan gets a warning, not a failure. */
export function fastScrollRow(result, width, { declared = true } = {}, t = THRESHOLDS) {
  const secs = (ms) => (ms / 1000).toFixed(1).replace(".", ",");
  const row = (level, detail) => ({ id: "fast-scroll-settles", width, item: "Gulir cepat ke akhir dan kembali: konten dan segmen selesai", result: level, detail });
  const problems = [];
  if (!result.reachedEnd) problems.push(`tidak sampai ke akhir dalam ${Math.round(result.budget / 1000)} dtk (batas kunci ${result.plays} segmen putar)`);
  const unfinished = [...new Set((result.segments ?? []).filter((s) => s.state && s.state !== "end").map((s) => `${s.id || s.driver} (${s.state})`))];
  if (unfinished.length) problems.push(`segmen belum selesai: ${unfinished.slice(0, 5).join(", ")}`);
  const hidden = (result.sections ?? []).filter((s) => s.chars > 0 && s.hiddenChars / s.chars > t.fastScrollHidden);
  if (hidden.length) problems.push(`konten tidak terlihat: ${hidden.slice(0, 5).map((s) => `${s.name} ${Math.round((s.hiddenChars / s.chars) * 100)}%`).join(", ")}`);
  if (!result.reachedTop) problems.push("tidak kembali ke awal");
  if (problems.length) return row(declared ? "gagal" : "peringatan", `${declared ? "" : "halaman tanpa rencana gerak: "}${problems.join("; ")}`);
  // A segment is counted once by its id; an element without an id counts by itself.
  const finished = new Set();
  let anonymous = 0;
  for (const s of result.segments ?? []) {
    if (s.state !== "end") continue;
    if (s.id) finished.add(s.id);
    else anonymous += 1;
  }
  const note = result.unstated > 0 ? `; ${result.unstated} segmen tanpa data-segment-state dinilai dari keterlihatan` : "";
  return row("ok", `akhir dalam ${secs(result.downMs)} dtk, ${finished.size + anonymous} segmen selesai, kunci ${secs(result.lockedMs)} dtk${note}`);
}

async function checkMenu(page) {
  const toggle = await page.$('[data-check="nav-toggle"]');
  if (!toggle || !(await toggle.isVisible())) return null;
  await toggle.click();
  await page.waitForTimeout(400);
  return page.evaluate(() => {
    const menu = document.querySelector('[data-check="nav-menu"]');
    if (!menu) return { found: false };
    const links = [...menu.querySelectorAll("a")];
    const lang = menu.querySelector('[data-check="lang-switch"]');
    const holder = menu.closest("[data-nav-pattern]") ?? document.querySelector('[data-check="nav-toggle"]')?.closest("[data-nav-pattern]") ?? document.querySelector("[data-nav-pattern]");
    const bar = document.querySelector('[data-check="nav-toggle"]')?.closest("[data-nav-bar]") ?? document.querySelector("[data-nav-bar]");
    return {
      found: true,
      pattern: holder ? holder.getAttribute("data-nav-pattern").trim() : null,
      bar: bar ? bar.getAttribute("data-nav-bar").trim() : null,
      links: links.length,
      withIcon: links.filter((a) => a.querySelector("svg, img")).length,
      lang: !!lang,
      flag: !!lang && (lang.querySelector("img, svg, [data-flag], .flag-emoji") !== null || /[\u{1F1E6}-\u{1F1FF}]{2}/u.test(lang.textContent)),
      action: [...menu.querySelectorAll('[data-check="primary-action"], a[class*="btn"], button')].some((el) => {
        if (!el.matches('[data-check="primary-action"]')) return true;
        const s = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        return s.display !== "none" && s.visibility !== "hidden" && r.width > 0 && r.height > 0;
      }),
    };
  });
}

/**
 * How every loop behaves when its element moves away and comes back (references/frontend/motion.md, Ambient loops).
 * A loop host is an element with data-playing (a canvas or JS loop that reports itself), an element marked
 * data-motion="ambient", or the nearest host of a running CSS loop or a looping video. A host plays when it
 * reports data-playing="true", or when a CSS loop or a looping video inside it runs. For each host:
 * - stuck: it still plays while it is more than half a viewport outside the screen;
 * - late: it does not play yet while its top sits 15% of a viewport below the fold, so the user would see it start.
 * A host that cannot be moved that far (a short page, the top of the hero) is not judged on that point.
 */
export async function loopBehavior(page) {
  return page.evaluate(async () => {
    const wait = (ms) => new Promise((res) => setTimeout(res, ms));
    const name = (el) => el.id || el.getAttribute("data-motion") && `${el.tagName.toLowerCase()}[data-motion]` || el.className?.toString?.().slice(0, 30) || el.tagName;
    const runningIn = (el) => el.getAnimations({ subtree: true }).some((a) => a.effect && a.effect.getTiming().iterations === Infinity && a.playState === "running");
    const videoPlays = (v) => v.loop && !v.paused && !v.ended && !v.error;
    const videosIn = (el) => (el.tagName === "VIDEO" ? [el] : [...el.querySelectorAll("video")]);
    const playing = (el) => el.getAttribute("data-playing") === "true" || runningIn(el) || videosIn(el).some(videoPlays);
    const hosts = new Set(document.querySelectorAll('[data-playing], [data-motion="ambient"]'));
    for (const a of document.getAnimations()) {
      if (!a.effect || !a.effect.target || a.effect.getTiming().iterations !== Infinity || a.playState !== "running") continue;
      hosts.add(a.effect.target.closest('[data-playing], [data-motion="ambient"]') ?? a.effect.target);
    }
    for (const v of document.querySelectorAll("video[loop]")) {
      if (videoPlays(v) || v.autoplay) hosts.add(v.closest('[data-playing], [data-motion="ambient"]') ?? v);
    }
    const top = (el) => el.getBoundingClientRect().top + scrollY;
    const far = (el) => {
      const r = el.getBoundingClientRect();
      return r.bottom < -innerHeight * 0.5 || r.top > innerHeight * 1.5;
    };
    const stuck = [];
    const late = [];
    for (const el of hosts) {
      if (el.offsetWidth === 0 && el.offsetHeight === 0) continue; // hidden at this width
      window.scrollTo(0, top(el) + el.offsetHeight + innerHeight);
      await wait(350);
      if (!far(el)) {
        window.scrollTo(0, 0);
        await wait(350);
      }
      if (far(el) && playing(el)) stuck.push(name(el));
      const before = top(el) - innerHeight * 1.15;
      if (before > 0) {
        window.scrollTo(0, before);
        await wait(350);
        const r = el.getBoundingClientRect();
        if (r.top >= innerHeight && r.top <= innerHeight * 1.3 && !playing(el)) late.push(name(el));
      }
    }
    // autoplay hands the loop to the browser: Chromium pauses it off screen, other browsers may not, and none
    // follows reduced motion. The ambient controller plays it instead.
    for (const v of document.querySelectorAll("video[loop][autoplay]")) stuck.push(`${name(v)} (autoplay)`);
    window.scrollTo(0, 0);
    await wait(200);
    return { hosts: hosts.size, stuck: [...new Set(stuck)], late };
  });
}

/**
 * Whether the canvas of the cinematic scene draws anything. The scene rows pass on the still frame behind a canvas,
 * so a model that never reached the screen (clipped by the camera, off frame, zero draw calls) still passed.
 * The scene is captured with its canvases shown and hidden: the pixels that change are what the canvas draws.
 * Returns null when the scene has no visible canvas (an image, a video, or CSS is judged by the painted row).
 */
export async function sceneCanvasDraws(page) {
  const scene = await page.$('[data-cinematic="scene"]');
  if (!scene) return null;
  const hasCanvas = await scene.evaluate((el) => [...el.querySelectorAll("canvas")].some((c) => c.offsetWidth > 0 && c.offsetHeight > 0));
  if (!hasCanvas) return null;
  // One scroll position and one clip for both captures. Everything outside the scene is hidden during them:
  // text over a WebGL layer is antialiased differently than over a plain background, which reads as drawing.
  await page.evaluate(() => window.scrollTo(0, 0));
  await scene.evaluate((el) => {
    for (const other of document.body.querySelectorAll("*")) {
      if (other.contains(el) || el.contains(other)) continue;
      other.dataset.checkVisibility = other.style.visibility;
      other.style.visibility = "hidden";
    }
  });
  await page.waitForTimeout(600); // let a crossfade from the still frame finish
  const box = await scene.boundingBox();
  const restore = () => page.evaluate(() => {
    for (const other of document.querySelectorAll("[data-check-visibility]")) {
      other.style.visibility = other.dataset.checkVisibility;
      delete other.dataset.checkVisibility;
    }
  });
  if (!box || box.width < 1 || box.height < 1) {
    await restore();
    return null;
  }
  const clip = { x: Math.max(0, Math.floor(box.x)), y: Math.max(0, Math.floor(box.y)), width: Math.floor(box.width), height: Math.floor(box.height) };
  const shown = await page.screenshot({ clip });
  await scene.evaluate((el) => el.querySelectorAll("canvas").forEach((c) => {
    c.dataset.checkVisibility = c.style.visibility;
    c.style.visibility = "hidden";
  }));
  await page.waitForTimeout(100);
  const hidden = await page.screenshot({ clip });
  await restore();
  return page.evaluate(async ([a, b]) => {
    const load = (data) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = `data:image/png;base64,${data}`;
    });
    const [x, y] = await Promise.all([load(a), load(b)]);
    const w = Math.min(320, x.width);
    const h = Math.max(1, Math.round((w * x.height) / x.width));
    const pixels = (img) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      const ctx = c.getContext("2d");
      ctx.drawImage(img, 0, 0, w, h);
      return ctx.getImageData(0, 0, w, h).data;
    };
    const p = pixels(x);
    const q = pixels(y);
    let changed = 0;
    const colors = new Set();
    for (let i = 0; i < p.length; i += 4) {
      if (Math.abs(p[i] - q[i]) + Math.abs(p[i + 1] - q[i + 1]) + Math.abs(p[i + 2] - q[i + 2]) > 30) {
        changed += 1;
        colors.add(`${p[i] >> 4},${p[i + 1] >> 4},${p[i + 2] >> 4}`);
      }
    }
    return { share: changed / (w * h), colors: colors.size };
  }, [shown.toString("base64"), hidden.toString("base64")]);
}

/**
 * Raster media against the size they are shown at (references/frontend/visual-assets.md, Quality first): every
 * <img> (its largest srcset candidate), every background image drawn with cover, contain, or a set size, and every
 * <video>, shown at least `minWidth` CSS px wide. The page is scrolled once so lazy images load first.
 */
export async function mediaResolution(page, minWidth = THRESHOLDS.mediaMinWidth) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight * 0.8) {
      scrollTo(0, y);
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
    scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle").catch(() => {});
  return page.evaluate(async (minWidth) => {
    const visible = (el) => {
      const s = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return s.display !== "none" && s.visibility !== "hidden" && Number(s.opacity) > 0.01 && r.width >= minWidth && r.height > 0;
    };
    const vector = (url) => /\.svg(\?|#|$)/i.test(url) || url.startsWith("data:image/svg");
    const label = (el, url) => (el.id ? `#${el.id}` : "") || el.getAttribute("data-check") || decodeURIComponent((url || "").split(/[?#]/)[0].split("/").pop()).slice(0, 48) || el.tagName.toLowerCase();
    const absolute = (url) => {
      try {
        return new URL(url, document.baseURI).href;
      } catch {
        return url;
      }
    };
    // The widest file the srcset offers: w descriptors directly, x descriptors through the loaded candidate.
    const offered = (img) => {
      const sets = [img.getAttribute("srcset"), ...[...(img.closest("picture")?.querySelectorAll("source") ?? [])].filter((source) => !source.media || matchMedia(source.media).matches).map((source) => source.getAttribute("srcset"))].filter(Boolean);
      let widest = img.naturalWidth;
      for (const set of sets) {
        const candidates = set.split(",").map((part) => part.trim().split(/\s+/)).filter((c) => c[0]);
        const loaded = candidates.find((c) => absolute(c[0]) === img.currentSrc);
        const loadedDensity = loaded && /x$/.test(loaded[1] || "") ? parseFloat(loaded[1]) : 1;
        for (const [, descriptor = "1x"] of candidates) {
          if (/w$/.test(descriptor)) widest = Math.max(widest, parseFloat(descriptor));
          else if (/x$/.test(descriptor)) widest = Math.max(widest, Math.round((img.naturalWidth / loadedDensity) * parseFloat(descriptor)));
        }
      }
      return widest;
    };
    // How wide the picture is drawn inside its box.
    const drawnWidth = (box, naturalWidth, naturalHeight, fit) => {
      if (!naturalWidth || !naturalHeight) return box.width;
      if (fit === "cover") return Math.max(box.width, (box.height * naturalWidth) / naturalHeight);
      if (fit === "contain" || fit === "scale-down") return Math.min(box.width, (box.height * naturalWidth) / naturalHeight);
      return box.width;
    };
    const out = [];
    for (const img of document.querySelectorAll("img")) {
      const url = img.currentSrc || img.src;
      if (!url || vector(url) || !img.naturalWidth || !visible(img)) continue;
      const drawn = drawnWidth(img.getBoundingClientRect(), img.naturalWidth, img.naturalHeight, getComputedStyle(img).objectFit);
      const delivered = offered(img);
      out.push({ kind: "image", name: label(img, url), delivered, drawn: Math.round(drawn), ratio: delivered / drawn });
    }
    for (const el of document.querySelectorAll("body *")) {
      const style = getComputedStyle(el);
      const match = style.backgroundImage && style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/);
      if (!match || vector(match[1]) || !visible(el)) continue;
      // A repeated texture is a pattern, not a picture; a size of auto draws one file pixel per CSS pixel.
      if (!/no-repeat/.test(style.backgroundRepeat) && !/cover|contain/.test(style.backgroundSize)) continue;
      const img = new Image();
      img.src = match[1];
      try {
        await img.decode();
      } catch {
        continue;
      }
      const box = el.getBoundingClientRect();
      const size = style.backgroundSize.split(" ")[0];
      let drawn = drawnWidth(box, img.naturalWidth, img.naturalHeight, size);
      if (/px$/.test(size)) drawn = parseFloat(size);
      else if (/%$/.test(size)) drawn = (box.width * parseFloat(size)) / 100;
      else if (size === "auto") drawn = img.naturalWidth;
      out.push({ kind: "background", name: label(el, match[1]), delivered: img.naturalWidth, drawn: Math.round(drawn), ratio: img.naturalWidth / drawn });
    }
    for (const video of document.querySelectorAll("video")) {
      if (!video.videoWidth || !visible(video)) continue;
      const drawn = drawnWidth(video.getBoundingClientRect(), video.videoWidth, video.videoHeight, getComputedStyle(video).objectFit);
      out.push({ kind: "video", name: label(video, video.currentSrc), delivered: video.videoWidth, drawn: Math.round(drawn), ratio: video.videoWidth / drawn });
    }
    return out.map((item) => ({ ...item, ratio: Math.round(item.ratio * 100) / 100 }));
  }, minWidth);
}

/**
 * Text over imagery (references/frontend/visual-composition.md): every text block of the hero against the pixels right
 * behind its letters. Three captures of the hero: the text hidden, shown, and hidden again. Glyph pixels are where the
 * shown capture differs from the hidden ones; pixels that change between the two hidden captures belong to a moving
 * scene and are left out. Shadows stay in the hidden captures, since they are part of the separation.
 */
export async function heroTextContrast(page) {
  const hero = await page.$('[data-check="hero"]');
  if (!hero) return null;
  await page.evaluate(() => window.scrollTo(0, 0));
  // A letter still fading in is not the text the visitor reads: wait for finite animations (at most 4 s).
  await page.evaluate(() => Promise.race([
    Promise.all(document.getAnimations().filter((a) => a.effect?.getTiming?.().iterations !== Infinity).map((a) => a.finished.catch(() => {}))),
    new Promise((resolve) => setTimeout(resolve, 4000)),
  ]));
  const blocks = await hero.evaluate((root) => {
    const shown = (el) => {
      const st = getComputedStyle(el);
      const r = el.getBoundingClientRect();
      return st.display !== "none" && st.visibility !== "hidden" && Number(st.opacity) > 0.05 && r.width > 0 && r.height > 0;
    };
    const own = (el) => [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 1);
    // The fill of the letters in sRGB bytes, whatever color space the page wrote it in.
    const paint = document.createElement("canvas").getContext("2d");
    const srgb = (color) => {
      paint.clearRect(0, 0, 1, 1);
      paint.fillStyle = "rgba(0, 0, 0, 0)";
      paint.fillStyle = color;
      paint.fillRect(0, 0, 1, 1);
      return [...paint.getImageData(0, 0, 1, 1).data];
    };
    const box = root.getBoundingClientRect();
    const texts = [...root.querySelectorAll("*")].filter((el) => own(el) && shown(el) && !el.closest('[aria-hidden="true"]'));
    // Hold the page still between the captures; only what was running resumes afterwards. CSS animations are held with a
    // temporary style rule, never pause() and play(): on a CSSAnimation those calls override animation-play-state from then on,
    // and a page that pauses its loops through that property could no longer pause them (FB-0020). CSS transitions are finite
    // and already awaited above, so they are left alone. Only script-created animations use the Web Animations API.
    const isCss = (a) => (typeof CSSAnimation !== "undefined" && a instanceof CSSAnimation) || (typeof CSSTransition !== "undefined" && a instanceof CSSTransition);
    const hold = document.createElement("style");
    hold.setAttribute("data-check-hold", "");
    hold.textContent = "*, *::before, *::after { animation-play-state: paused !important; }";
    document.head.appendChild(hold);
    window.__wbHeld = { animations: document.getAnimations().filter((a) => a.playState === "running" && !isCss(a)), videos: [...document.querySelectorAll("video")].filter((v) => !v.paused) };
    for (const a of window.__wbHeld.animations) a.pause();
    for (const v of window.__wbHeld.videos) v.pause();
    return texts.map((el, i) => {
      el.dataset.checkText = String(i);
      const r = el.getBoundingClientRect();
      const st = getComputedStyle(el);
      const size = parseFloat(st.fontSize) || 16;
      const weight = parseInt(st.fontWeight, 10) || 400;
      const fill = st.webkitTextFillColor && st.webkitTextFillColor !== st.color ? st.webkitTextFillColor : st.color;
      return {
        fill: srgb(fill),
        i,
        name: `${el.tagName.toLowerCase()} "${el.textContent.trim().slice(0, 18)}…"`,
        x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height,
        large: size >= 24 || (size >= 18.66 && weight >= 700),
        children: texts.filter((c) => c !== el && el.contains(c)).map((c) => texts.indexOf(c)),
      };
    });
  });
  if (!blocks.length) {
    await page.evaluate(() => {
      for (const el of document.querySelectorAll("style[data-check-hold]")) el.remove();
      for (const a of window.__wbHeld?.animations ?? []) a.play();
      for (const v of window.__wbHeld?.videos ?? []) v.play().catch(() => {});
      delete window.__wbHeld;
    });
    return [];
  }
  const box = await hero.boundingBox();
  const clip = { x: Math.max(0, Math.floor(box.x)), y: Math.max(0, Math.floor(box.y)), width: Math.max(1, Math.floor(Math.min(box.width, 2400))), height: Math.max(1, Math.floor(Math.min(box.height, 2400))) };
  const hide = () => page.addStyleTag({ content: '[data-check="hero"] [data-check-text], [data-check="hero"] [data-check-text] * { color: transparent !important; -webkit-text-fill-color: transparent !important; text-decoration-color: transparent !important; }' });
  const style = await hide();
  const hiddenA = await page.screenshot({ clip, fullPage: true });
  await style.evaluate((el) => el.remove());
  const shown = await page.screenshot({ clip, fullPage: true });
  const again = await hide();
  const hiddenB = await page.screenshot({ clip, fullPage: true });
  await again.evaluate((el) => el.remove());
  await page.evaluate(() => {
    for (const el of document.querySelectorAll("[data-check-text]")) delete el.dataset.checkText;
    for (const el of document.querySelectorAll("style[data-check-hold]")) el.remove();
    for (const a of window.__wbHeld?.animations ?? []) a.play();
    for (const v of window.__wbHeld?.videos ?? []) v.play().catch(() => {});
    delete window.__wbHeld;
  });
  return page.evaluate(async ([a, b, c, blocks, clipWidth]) => {
    const load = (data) => new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = `data:image/png;base64,${data}`;
    });
    const [ha, sh, hb] = await Promise.all([load(a), load(b), load(c)]);
    const pixels = (img) => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(0, 0, img.width, img.height).data;
    };
    const [pa, ps, pb] = [pixels(ha), pixels(sh), pixels(hb)];
    const width = sh.width;
    const scale = sh.width / clipWidth; // screenshots are taken at the device pixel ratio of the page
    const lin = (v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
    const lum = (d, i) => 0.2126 * lin(d[i]) + 0.7152 * lin(d[i + 1]) + 0.0722 * lin(d[i + 2]);
    const results = [];
    for (const block of blocks) {
      const skip = block.children.map((k) => blocks[k]);
      const changed = [];
      let area = 0;
      let most = 0;
      for (let y = Math.max(0, Math.floor(block.y * scale)); y < Math.min(sh.height, Math.ceil((block.y + block.h) * scale)); y++) {
        for (let x = Math.max(0, Math.floor(block.x * scale)); x < Math.min(width, Math.ceil((block.x + block.w) * scale)); x++) {
          if (skip.some((k) => x >= k.x * scale && x < (k.x + k.w) * scale && y >= k.y * scale && y < (k.y + k.h) * scale)) continue;
          area += 1;
          const i = (y * width + x) * 4;
          if (Math.abs(pa[i] - pb[i]) + Math.abs(pa[i + 1] - pb[i + 1]) + Math.abs(pa[i + 2] - pb[i + 2]) > 30) continue; // a moving scene
          const change = Math.abs(ps[i] - pa[i]) + Math.abs(ps[i + 1] - pa[i + 1]) + Math.abs(ps[i + 2] - pa[i + 2]);
          if (change < 12) continue;
          changed.push([i, change]);
          most = Math.max(most, change);
        }
      }
      if (!area) continue;
      // The glyph pixels only say where the letters are: the contrast is between the fill of the letters and the
      // pixel behind them, so antialiased edges do not pull it down. A transparent fill (gradient text) uses the shown pixel.
      const [fr, fg, fb, fa] = block.fill;
      const ratios = changed.filter(([, change]) => change >= most * 0.5).map(([i]) => {
        const text = fa > 0 ? [0, 1, 2].map((k) => (block.fill[k] * fa + pa[i + k] * (255 - fa)) / 255) : [ps[i], ps[i + 1], ps[i + 2]];
        const [l1, l2] = [lum(text, 0), lum(pa, i)].sort((m, n) => n - m);
        return (l1 + 0.05) / (l2 + 0.05);
      }).sort((m, n) => m - n);
      // Letters too close to their ground to tell apart leave almost no glyph pixels: that is the worst case.
      const worst = most < 24 || ratios.length < area * 0.005 ? 1 : ratios[Math.floor(ratios.length * 0.1)];
      results.push({ name: block.name, large: block.large, ratio: Math.round(worst * 10) / 10 });
    }
    return results;
  }, [hiddenA.toString("base64"), shown.toString("base64"), hiddenB.toString("base64"), blocks, clip.width]);
}

/**
 * The entrance of the hero (references/frontend/motion.md, Hero motion language): a fresh load, the styles of each
 * layer sampled every 100 ms from the first frame for `window` ms. A layer moved when its sampled styles changed;
 * the hero is alive when an animation runs, a video plays, or a scene host reports data-playing="true" inside it.
 */
export async function heroEntrance(browser, url, width, { reduced = false, window: span = THRESHOLDS.entranceWindow } = {}) {
  const context = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, reducedMotion: reduced ? "reduce" : "no-preference" });
  try {
    const page = await context.newPage();
    await page.addInitScript((span) => {
      window.__wbEntrance = { samples: [], alive: false };
      const props = ["opacity", "transform", "filter", "clipPath", "letterSpacing", "translate", "scale", "rotate", "fontVariationSettings"];
      const layers = () => {
        const hero = document.querySelector('[data-check="hero"]');
        if (!hero) return null;
        const headline = document.querySelector('[data-check="hero-headline"]');
        const within = (sel) => [...hero.querySelectorAll(sel)];
        return {
          hero,
          sets: [
            ["headline", headline ? [headline, ...[...headline.querySelectorAll("*")].slice(0, 60)] : []],
            ["subject", within('[data-check="hero-subject"]')],
            ["scene", within('[data-cinematic="scene"], [data-cinematic="scene"] > *').slice(0, 12)],
            ["text", within("p").filter((p) => !headline || !headline.contains(p)).slice(0, 8)],
            ["actions", within("a, button").slice(0, 6)],
          ],
        };
      };
      const tick = (start) => {
        const found = layers();
        if (found) {
          window.__wbEntrance.samples.push(found.sets.map(([name, els]) => [name, els.map((el) => {
            const st = getComputedStyle(el);
            return props.map((prop) => st[prop]).join("|");
          }).join("~")]));
          // An entrance is not life: only an endless animation (a loop) counts.
          const running = document.getAnimations().some((a) => a.playState === "running" && a.effect?.getTiming?.().iterations === Infinity && a.effect?.target && found.hero.contains(a.effect.target));
          const playing = [...found.hero.querySelectorAll("video")].some((v) => !v.paused) || found.hero.querySelector('[data-playing="true"]') !== null;
          if (running || playing) window.__wbEntrance.alive = true;
        }
        if (performance.now() - start < span) setTimeout(() => tick(start), 100);
      };
      document.addEventListener("DOMContentLoaded", () => tick(performance.now()), { once: true });
    }, span);
    await page.goto(url, { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(span + 300);
    const { samples, alive } = await page.evaluate(() => window.__wbEntrance);
    if (!samples.length) return null;
    const seen = {};
    for (const sample of samples) for (const [name, value] of sample) (seen[name] ??= new Set()).add(value);
    return { ...Object.fromEntries(Object.entries(seen).map(([name, values]) => [name, values.size > 1])), alive };
  } finally {
    await context.close();
  }
}

/** What still moves when the user asked for reduced motion: running loops, playing looped videos, and hosts that report data-playing="true". */
export async function loopsUnderReducedMotion(browser, url, width) {
  const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 900 }, reducedMotion: "reduce" });
  try {
    await page.goto(url, { waitUntil: "networkidle" });
    await page.waitForTimeout(800);
    return await page.evaluate(async () => {
      const wait = (ms) => new Promise((res) => setTimeout(res, ms));
      const name = (el) => el.id || el.getAttribute("data-motion") && `${el.tagName.toLowerCase()}[data-motion]` || el.className?.toString?.().slice(0, 30) || el.tagName;
      const running = document.getAnimations().filter((a) => a.effect && a.effect.target && a.effect.getTiming().iterations === Infinity && a.playState === "running");
      // A video is judged where the user would see it: Chromium keeps an off-screen autoplay video paused.
      const videos = [];
      for (const v of document.querySelectorAll("video[loop]")) {
        v.scrollIntoView({ block: "center" });
        await wait(600);
        if (!v.paused && !v.ended && !v.error) videos.push(name(v));
      }
      window.scrollTo(0, 0);
      return [...new Set([...running.map((a) => name(a.effect.target)), ...videos, ...[...document.querySelectorAll('[data-playing="true"]')].map(name)])];
    });
  } finally {
    await page.close();
  }
}

/**
 * Collects what breaks a page without showing it on screen: uncaught errors, failed requests, and console errors.
 * A 3D model that 404s or lacks its decoder still leaves a painted canvas behind, so the scene rows cannot see it.
 * Counted: same-origin requests, and any script, stylesheet, or 3D asset (glb, gltf, bin, ktx2, hdr, wasm),
 * because the page cannot render without them. The browser's own favicon request is not counted.
 */
export function watchPage(page, url) {
  const origin = (() => {
    try {
      return new URL(url).origin;
    } catch {
      return null;
    }
  })();
  const needed = (request) => {
    const target = request.url();
    if (/\/favicon\.ico(\?|$)/.test(target)) return false;
    if (["script", "stylesheet"].includes(request.resourceType())) return true;
    if (/\.(glb|gltf|bin|ktx2|hdr|wasm)(\?|$)/i.test(target)) return true;
    try {
      return new URL(target).origin === origin;
    } catch {
      return false;
    }
  };
  const label = (target) => {
    try {
      const { pathname } = new URL(target);
      return pathname.split("/").filter(Boolean).pop() || pathname;
    } catch {
      return target;
    }
  };
  const found = { errors: [], failed: [], console: [] };
  page.on("pageerror", (error) => found.errors.push(String(error?.message ?? error).split("\n")[0].slice(0, 140)));
  page.on("requestfailed", (request) => {
    if (needed(request)) found.failed.push(`${label(request.url())} (${request.failure()?.errorText ?? "gagal"})`);
  });
  page.on("response", (response) => {
    if (response.status() >= 400 && needed(response.request())) found.failed.push(`${label(response.url())} (${response.status()})`);
  });
  page.on("console", (message) => {
    // Failed resources are already counted above; the browser repeats them as console errors.
    if (message.type() === "error" && !/^Failed to load resource/.test(message.text())) found.console.push(message.text().split("\n")[0].slice(0, 140));
  });
  return found;
}

/** The row of hero-fits-viewport for one screen (S-37): the hero ends near the fold, the main action above it. */
export function heroFitRow(fit, width, t = THRESHOLDS) {
  const limit = Math.round(fit.fold * t.heroFold);
  const over = fit.bottom - fit.fold;
  const heroOk = fit.tall || over <= limit;
  const actionOk = fit.action === null || fit.action <= fit.fold;
  const hero = fit.tall ? 'hero data-hero="tall"' : `hero berakhir ${over > 0 ? `${over} px di bawah` : `${-over} px di atas`} lipatan (batas ${limit} px)`;
  const action = fit.action === null ? "tombol utama tidak ada" : `tombol utama ${actionOk ? "di atas" : `${fit.action - fit.fold} px di bawah`} lipatan`;
  return { id: "hero-fits-viewport", width, item: "Hero muat di layar laptop, tombol utama di atas lipatan", result: heroOk && actionOk ? "ok" : "gagal", detail: `${width}x${fit.fold}: ${hero}; ${action}` };
}

/**
 * What the declared motion plan says. declared is false when the page has no data-motion-plan: every row then behaves as
 * before 0.36.0. sequenceDeclared: a plan other than none, or any hero or section with mode sequence.
 */
export function motionState(motion) {
  const declared = !!motion && motion.plan !== null && motion.plan !== undefined;
  const entries = declared ? motion.sections ?? [] : [];
  const sequenceDeclared = declared && (motion.plan !== "none" || entries.some((e) => e.mode === "sequence"));
  return { declared, plan: declared ? motion.plan : null, entries, sequenceDeclared };
}

export function evaluate(m, width, t = THRESHOLDS, extra = {}) {
  const rows = [];
  // id: stable English key for rubric.mjs; item: the Indonesian label Ferdi reads.
  const add = (id, item, ok, detail, level = "gagal") => rows.push({ id, width, item, result: ok ? "ok" : level, detail });
  const phone = width < 768;
  const page = m.page || (m.hero || m.sections.length ? "landing" : "app");
  const landing = page === "landing";
  if (extra.problems) {
    const broken = [...extra.problems.errors.map((e) => `error: ${e}`), ...extra.problems.failed.map((f) => `request: ${f}`)];
    add("page-errors", "Tanpa error halaman dan request yang gagal", broken.length === 0, broken.slice(0, 4).join("; ") || "-");
    add("console-errors", "Tanpa console.error", extra.problems.console.length === 0, extra.problems.console.slice(0, 3).join("; ") || "-", "peringatan");
  }
  add("no-horizontal-scroll", "Tanpa scroll horizontal", m.scrollWidth <= m.viewport.width, `scrollWidth ${m.scrollWidth}`);
  add("one-h1", "Satu h1", m.h1 === 1, `${m.h1} h1`);
  // Page model (references/frontend/composition.md, Page models; ADR-0058): the section counts hold only for "sections"; no mark means "sections".
  const model = m.pageModel || "sections";
  if (!PAGE_MODELS.includes(model)) add("page-model", "Model halaman dikenal", false, `model tidak dikenal: ${model}`, "peringatan");
  // Navigation destinations (ADR-0057): no two header controls lead to the same place; the brand link home is the one exception.
  if ((m.headerControls ?? []).length) {
    const byDest = new Map();
    for (const c of m.headerControls) if (!c.brand) byDest.set(c.dest, [...(byDest.get(c.dest) ?? []), c.label]);
    const shared = [...byDest].filter(([, labels]) => labels.length > 1).map(([dest, labels]) => `${dest}: ${labels.map((l) => `"${l}"`).join(", ")}`);
    add("nav-destinations", "Tujuan navigasi unik di header", shared.length === 0, shared.length ? shared.join("; ") : `${m.headerControls.length} kontrol header, tiap tujuan satu`);
  }
  if (landing && !phone) {
    const counted = m.sections.filter((s) => s.height >= m.viewport.height * t.thinSection);
    const thin = m.sections.length - counted.length;
    if (model !== "sections") add("sections-min", "Section konten (minimal 4)", true, `tidak berlaku untuk model ${model}`);
    else add("sections-min", "Section konten (minimal 4)", counted.length >= t.minSections, `${counted.length} dihitung${thin ? `, ${thin} terlalu tipis` : ""}`);
    if (model === "sections" && counted.length >= t.minSections) add("sections-target", "Section konten (target 5)", counted.length >= t.targetSections, `${counted.length}`, "peringatan");
  }
  if (landing && m.pageLinks) {
    const repeats = [];
    const byLabel = new Map();
    const byDest = new Map();
    for (const l of m.pageLinks) {
      byLabel.set(l.label, (byLabel.get(l.label) ?? 0) + 1);
      byDest.set(l.dest, new Set([...(byDest.get(l.dest) ?? []), l.label]));
    }
    if (m.primaryLabel && byLabel.get(m.primaryLabel) > 2) repeats.push(`"${m.primaryLabel}" dipakai ${byLabel.get(m.primaryLabel)} tautan`);
    for (const [dest, labels] of byDest) if (labels.size >= 3) repeats.push(`${dest} lewat ${labels.size} label: ${[...labels].map((l) => `"${l}"`).join(", ")}`);
    add("cta-repeats", "CTA tidak diulang tanpa alasan", repeats.length === 0, repeats.join("; ") || "-", "peringatan");
  }
  if (landing && (m.sectionGrounds ?? []).length >= 3) {
    const g = m.sectionGrounds;
    const plain = g.every((x) => x.color === g[0].color && !x.image && !x.ground);
    add("ground-variety", "Latar diolah dan berganti antar section", !plain, plain ? `semua ${g.length} section memakai dasar ${g[0].color} tanpa gambar, gradient, atau data-ground (references/patterns/visual-patterns.md, Background and stage patterns, Section transitions)` : `${new Set(g.map((x) => x.color)).size} warna dasar, ${g.filter((x) => x.image).length} dengan gambar, ${g.filter((x) => x.ground).length} dengan data-ground`, "peringatan");
  }
  const stage = model === "stage";
  if (landing && stage && m.hero && m.subject) {
    // The stage model: the canvas spans the stage, so the object is measured from data-object-box (fractions of the subject element), never from the canvas.
    const b = m.objectBox;
    if (!b) {
      add("subject-size", "Ukuran subjek di hero", false, "objek tidak dilaporkan (data-object-box)", "peringatan");
      add("subject-position", "Posisi vertikal subjek", false, "objek tidak dilaporkan (data-object-box)", "peringatan");
    } else {
      add("subject-size", "Ukuran subjek di hero", b.height >= t.stageObjectMin && b.height <= t.stageObjectMax, `${(b.height * 100).toFixed(0)}% dari tinggi panggung (${t.stageObjectMin * 100} sampai ${t.stageObjectMax * 100}%)`);
      const s = t.stageBoxSlack;
      const whole = b.left >= -s && b.top >= -s && b.left + b.width <= 1 + s && b.top + b.height <= 1 + s;
      add("subject-position", "Posisi vertikal subjek", whole, whole ? `objek utuh di dalam panggung, pusat di ${((b.top + b.height / 2) * 100).toFixed(0)}% tinggi` : `objek terpotong panggung (kotak ${[b.left, b.top, b.width, b.height].map((n) => n.toFixed(2)).join(" ")})`);
    }
  } else if (landing && (!m.hero || !m.subject || (!m.headline && !stage))) {
    add("hero-marked", "Hero ditandai (hero, hero-subject, hero-headline)", false, "atribut data-check tidak lengkap");
  } else if (landing) {
    const ratio = m.subject.height / m.hero.height;
    add("subject-size", "Ukuran subjek di hero", ratio >= t.subjectMin && ratio <= t.subjectMax, `${(ratio * 100).toFixed(0)}% dari tinggi hero (${t.subjectMin * 100} sampai ${t.subjectMax * 100}%)`);
    const center = (m.subject.top + m.subject.height / 2 - m.hero.top) / m.hero.height;
    add("subject-position", "Posisi vertikal subjek", center >= t.subjectCenterMin && center <= t.subjectCenterMax, `pusat di ${(center * 100).toFixed(0)}% tinggi hero`);
    if (m.hero.typeBehind) add("type-behind", "Headline tertimpa subjek", m.overlap > 0 && m.subjectOnTop === true, m.overlap > 0 ? `overlap ${Math.round(m.overlap)} px², subjek ${m.subjectOnTop ? "di atas" : "di bawah"} teks` : "headline dan subjek tidak bersentuhan");
    if (phone) {
      add("phone-hero-layered", "Hero HP berlapis, bukan tumpukan biasa", m.overlap > 0 || m.subject.top < m.headline.bottom, m.overlap > 0 ? "subjek dan teks berlapis" : "subjek sepenuhnya di bawah teks");
      if (extra.desktopCrop ?? true) {
        const margin = Math.min(m.hero.left, m.viewport.width - m.hero.right);
        add("phone-crop", "Crop tetap terpahat di HP", m.hero.radius > 0 && margin >= t.phoneEdgeMargin, `radius ${m.hero.radius}px, margin tepi ${Math.round(margin)}px`);
        add("crop-below-nav", "Crop mulai di bawah navbar", m.hero.top >= m.navBottom - 1 || m.navBottom === 0, `hero ${Math.round(m.hero.top)}px, navbar ${Math.round(m.navBottom)}px`, "peringatan");
      }
    }
  }
  if (stage && m.stageRect && m.stageControls) {
    const ctrls = m.stageControls;
    const sr = m.stageRect;
    if (phone) {
      // Rows: cluster by vertical center; the whole set may form two rows, and no group wraps unbalanced.
      const rowsOf = (list) => {
        const rs = [];
        for (const c of [...list].sort((a, b) => (a.top + a.bottom) - (b.top + b.bottom))) {
          const cy = (c.top + c.bottom) / 2;
          const row = rs.find((r) => Math.abs(r.cy - cy) <= t.stageRowTolerance);
          if (row) { row.items.push(c); row.cy = row.items.reduce((s, x) => s + (x.top + x.bottom) / 2, 0) / row.items.length; } else rs.push({ cy, items: [c] });
        }
        return rs.sort((a, b) => a.cy - b.cy);
      };
      const all = rowsOf(ctrls);
      const lopsided = [];
      for (const g of new Set(ctrls.map((c) => c.group).filter(Boolean))) {
        const gr = rowsOf(ctrls.filter((c) => c.group === g));
        if (gr.length > 1 && gr[gr.length - 1].items.length < gr[0].items.length * t.stageWrapBalance) lopsided.push(`${g.split("#")[0]} (${gr.map((r) => r.items.length).join("+")})`);
      }
      const label = "Kontrol di atas panggung HP paling banyak dua baris";
      if (all.length > t.stageMaxRows) add("stage-controls-rows", label, false, `${ctrls.length} kontrol membentuk ${all.length} baris (${all.map((r) => r.items.length).join("+")}, batas ${t.stageMaxRows})`);
      else if (lopsided.length) add("stage-controls-rows", label, false, `kelompok membungkus tidak seimbang: ${lopsided.join(", ")}`, "peringatan");
      else add("stage-controls-rows", label, true, `${ctrls.length} kontrol dalam ${all.length} baris`);
    }
    const cz = t.stageCenterZone;
    const zone = { left: sr.left + sr.width * (1 - cz) / 2, right: sr.left + sr.width * (1 + cz) / 2, top: sr.top + sr.height * (1 - cz) / 2, bottom: sr.top + sr.height * (1 + cz) / 2 };
    const covering = ctrls.filter((c) => c.right > zone.left && c.left < zone.right && c.bottom > zone.top && c.top < zone.bottom);
    add("stage-center-clear", "Tengah panggung bebas dari kontrol", covering.length === 0, covering.length ? `menutupi tengah panggung: ${covering.slice(0, 4).map((c) => `"${c.name}"`).join(", ")}` : `${ctrls.length} kontrol, tengah panggung bersih`);
  }
  if (landing && !phone && extra.heroFit) rows.push(heroFitRow(extra.heroFit, width, t));
  if (landing && phone && (m.centered ?? []).length) {
    const off = m.centered.filter((c) => !c.declared && Math.abs(c.offset) > t.subjectCenterPhone);
    const say = (c) => `${c.name} ${c.offset > 0 ? "+" : ""}${Math.round(c.offset * 100)}%`;
    add("subject-centered-phone", "Subjek hero dan objek beranotasi di tengah HP", off.length === 0, off.length ? `bergeser dari tengah: ${off.map(say).join(", ")} (batas ${t.subjectCenterPhone * 100}%, kecuali data-subject-offset)` : m.centered.map(say).join(", "));
  }
  // --- a visual form per section (references/frontend/visual-composition.md) ---
  if (landing && !phone && (m.forms ?? []).length) {
    const label = "Setiap section punya bentuk visual; kisi kartu paling banyak satu dari tiga";
    if (!m.anyForm) {
      add("section-forms", label, false, "halaman sebelum 0.36.0: belum ada data-form di section", "peringatan");
    } else {
      const missing = m.forms.filter((f) => !f.form);
      const cards = m.forms.map((f, i) => ({ ...f, i })).filter((f) => f.form === "cards" && !f.reason);
      const limit = Math.ceil(m.forms.length * t.cardsShare);
      const pairs = cards.filter((c, k) => k > 0 && cards[k - 1].i === c.i - 1).map((c) => `${m.forms[c.i - 1].name} + ${c.name}`);
      const problems = [
        ...(missing.length ? [`tanpa data-form: ${missing.map((f) => f.name).join(", ")}`] : []),
        ...(cards.length > limit ? [`cards di ${cards.length} dari ${m.forms.length} section (batas ${limit})`] : []),
        ...(pairs.length ? [`cards berurutan: ${pairs.join("; ")}`] : []),
      ];
      add("section-forms", label, problems.length === 0, problems.join("; ") || m.forms.map((f) => `${f.name}: ${f.form}${f.reason ? " (dengan alasan)" : ""}`).join(", "));
    }
  }
  // --- neutral first (references/frontend/cinematic-layer.md, Color) ---
  if (landing && (m.ink ?? []).length) {
    const kinds = ["body", "heading"].map((kind) => {
      const entries = m.ink.filter((e) => e.kind === kind).map((e) => ({ rgb: e.rgb, weight: e.chars }));
      return { kind, n: entries.length, c: entries.length ? dominantChroma(entries) : 0 };
    }).filter((k) => k.n);
    // A ground with gradient stops is judged by its median stop; a dark ground by chroma relative to lightness (groundTint).
    const grounds = (m.grounds ?? []).map((g) => {
      const tints = [g.rgb, ...(g.stops ?? [])].map((c) => groundTint(c, t)).sort((a, b) => a.score - b.score);
      return { name: g.name, field: !!g.field, ...tints[Math.floor((tints.length - 1) / 2)] };
    });
    const inked = kinds.filter((k) => k.c > t.textChroma);
    // A declared color field (data-ground="field") skips the ground limit; the ink limit above still holds there.
    const fields = grounds.filter((g) => g.field);
    const tinted = grounds.filter((g) => !g.field && g.score > 1);
    const say = (x, unit) => `${unit} ${x.c.toFixed(3)}`;
    const sayGround = (g) => `latar ${g.name} ${g.unit} ${g.value.toFixed(3)} (batas ${g.limit})`;
    const kindName = (k) => (k.kind === "body" ? "teks isi" : "teks judul");
    const worst = grounds.filter((g) => !g.field).reduce((a, g) => (!a || g.score > a.score ? g : a), null);
    add("neutral-text", "Teks dan latar netral dulu (kroma OKLCH)",
      !inked.length && !tinted.length,
      inked.length || tinted.length
        ? [...inked.map((k) => `${say(k, kindName(k))} (batas ${t.textChroma})`), ...tinted.map(sayGround)].slice(0, 5).join("; ")
        : [...kinds.map((k) => say(k, kindName(k))), worst ? `latar tertinggi ${worst.name} ${worst.unit} ${worst.value.toFixed(3)}` : "latar -", ...(fields.length ? [`latar bidang warna: ${fields.map((g) => g.name).join(", ")}`] : [])].join("; "),
    );
  }
  add("no-leaks", "Tidak ada efek yang bocor dari container", m.leaks.length === 0, m.leaks.map((l) => `${l.section}: ${l.element} +${l.px}px`).slice(0, 4).join("; ") || "-");
  add("no-empty-columns", "Tidak ada kolom kosong", m.empty.length === 0, m.empty.map((e) => `${e.section} kolom ${e.column}: ${e.content}/${e.neighbor}px`).slice(0, 4).join("; ") || "-", "peringatan");
  if (!m.action) {
    if (page !== "app") add("action-marked", "Tombol utama ditandai", false, "data-check=primary-action tidak ada");
  } else {
    if (m.action.covered !== null) add("action-not-covered", "Tombol utama tidak tertimpa", !m.action.covered, m.action.covered ? "ada elemen di atas tombol" : "-");
    add("action-contrast", "Kontras tombol utama dengan latarnya", m.action.contrast >= t.buttonContrast, `${m.action.contrast}:1`);
  }
  add("no-soon-badge", "Tidak ada 'segera hadir' di tombol", m.soonOnButtons === 0, `${m.soonOnButtons} tombol`);
  // --- loops (references/frontend/motion.md, Ambient loops) ---
  const unmarked = [...new Set(m.unmarkedLoops ?? [])];
  add("loops-marked", "Loop ditandai ambient atau scene", unmarked.length === 0, unmarked.slice(0, 4).join(", ") || "-");
  const behavior = extra.loops ?? { stuck: [], late: [] };
  add("loops-pause", "Tidak ada loop yang terus berjalan di luar layar", behavior.stuck.length === 0, behavior.stuck.join(", ") || "-");
  add("loops-prestart", "Loop sudah berjalan sebelum terlihat", behavior.late.length === 0, behavior.late.join(", ") || "-");
  if (extra.reduced) add("loops-reduced", "Loop diam saat reduced motion", extra.reduced.length === 0, extra.reduced.slice(0, 4).join(", ") || "-");
  if (m.langSwitch) add("lang-flag", "Switch bahasa memakai bendera", m.langSwitch.flag, m.langSwitch.flag ? "-" : "tanpa bendera");
  // --- the phone map (references/frontend/responsive-art-direction.md) ---
  const plan = m.mobilePlan ?? { layer: [], hide: [], phoneOnly: [] };
  const names = (list) => list.map((x) => x.name).slice(0, 4).join(", ");
  if (phone) {
    if (plan.layer.length) {
      const flat = plan.layer.filter((l) => !l.overlaps);
      add("mobile-plan-layer", "Elemen 'lapis' menumpang teks di HP", flat.length === 0, flat.length ? `tidak menumpang teks: ${names(flat)}` : `${plan.layer.length} elemen`);
    }
    if (plan.hide.length) {
      const still = plan.hide.filter((h) => h.shown);
      add("mobile-plan-hide", "Elemen 'sembunyi' tidak tampil di HP", still.length === 0, still.length ? `masih tampil: ${names(still)}` : `${plan.hide.length} elemen`);
    }
    const fit = plan.fit ?? [];
    if (fit.length) {
      const desktop = extra.desktopFit ?? [];
      const bad = fit.map((f, i) => {
        if (!f.shown) return `${f.name}: tidak tampil`;
        if (!f.inside) return `${f.name}: melewati lebar layar`;
        if ((desktop[i] ?? 0) >= 2 && f.columns === 1 && !f.oneColumn) return `${f.name}: ${desktop[i]} kolom di desktop menjadi 1 kolom (tulis data-mobile-cols="1" bila disengaja)`;
        return null;
      }).filter(Boolean);
      add("mobile-plan-fit", "Elemen 'muat' tetap bersusun seperti desktop dan muat di HP", bad.length === 0, bad.slice(0, 3).join("; ") || `${fit.length} elemen`);
    }
    const layered = plan.overlap ?? [];
    const partial = layered.filter((o) => o.mode === "overlap");
    if (partial.length) {
      const bad = partial.filter((o) => !o.shown || o.most <= 0 || o.most >= t.overlapMax);
      const why = (o) => (!o.shown ? "tidak tampil" : o.most <= 0 ? "tidak menumpang teks" : `menumpang ${Math.round(o.most * 100)}% dari kotak terkecil, itu tumpang penuh`);
      add("mobile-plan-overlap", "Elemen 'tumpang sebagian' menumpang sebagian teks", bad.length === 0, bad.length ? bad.slice(0, 3).map((o) => `${o.name}: ${why(o)}`).join("; ") : partial.map((o) => `${o.name} ${Math.round(o.most * 100)}%`).join(", "));
    }
    const full = layered.filter((o) => o.mode === "over");
    if (full.length) {
      const bad = full.filter((o) => !o.shown || o.inside < t.overShare);
      const why = (o) => (!o.shown ? "tidak tampil" : `${Math.round(o.inside * 100)}% luas teks section di atasnya (perlu ${t.overShare * 100}%)`);
      add("mobile-plan-over", "Elemen 'tumpang penuh' membawa teks di atasnya", bad.length === 0, bad.length ? bad.slice(0, 3).map((o) => `${o.name}: ${why(o)}`).join("; ") : full.map((o) => `${o.name} ${Math.round(o.inside * 100)}%`).join(", "));
    }
    const behind = plan.background ?? [];
    if (behind.length) {
      const bad = behind.filter((b) => !b.shown || b.cover < t.backgroundCover || !b.above);
      const why = (b) => (!b.shown ? "tidak tampil" : b.cover < t.backgroundCover ? `menutup ${Math.round(b.cover * 100)}% section (perlu ${t.backgroundCover * 100}%)` : "berada di atas teks");
      add("mobile-plan-background", "Elemen 'jadi latar' menutup section dan konten di atasnya", bad.length === 0, bad.length ? bad.slice(0, 3).map((b) => `${b.name}: ${why(b)}`).join("; ") : behind.map((b) => `${b.name} ${Math.round(b.cover * 100)}%`).join(", "));
    }
    if (plan.hide.length) {
      const core = plan.hide.filter((h) => h.core);
      const silent = plan.hide.filter((h) => !h.reason);
      const detail = [...(core.length ? [`inti disembunyikan: ${names(core)}`] : []), ...(silent.length ? [`tanpa data-mobile-reason: ${names(silent)}`] : [])].join("; ");
      // A page built before 0.36.0 never had data-mobile-reason: a hide without it warns there; a hidden core always fails.
      add("mobile-plan-hide-reason", "Elemen 'hapus' punya alasan dan bukan inti", core.length === 0 && silent.length === 0, detail || `${plan.hide.length} elemen dengan alasan`, core.length || m.modern ? "gagal" : "peringatan");
    }
    if (plan.phoneOnly.length) {
      const missing = plan.phoneOnly.filter((p) => !p.shown);
      add("mobile-plan-phone-only", "Elemen khusus HP tampil di HP", missing.length === 0, missing.length ? `tidak tampil: ${names(missing)}` : `${plan.phoneOnly.length} elemen`);
    }
  } else if (plan.phoneOnly.length) {
    const leaked = plan.phoneOnly.filter((p) => p.shown);
    add("mobile-plan-phone-only", "Elemen khusus HP tidak tampil di desktop", leaked.length === 0, leaked.length ? `tampil di desktop: ${names(leaked)}` : `${plan.phoneOnly.length} elemen`);
  }
  // --- media resolution (references/frontend/visual-assets.md, Quality first) ---
  if (extra.media && extra.media.length) {
    const floor = (x) => (x.kind === "video" ? t.videoResolutionFail : t.mediaResolutionFail);
    const target = (x) => (x.kind === "video" ? t.videoResolution : t.mediaResolution);
    const soft = extra.media.filter((x) => x.ratio < floor(x));
    const short = [...extra.media.filter((x) => x.ratio < target(x))].sort((a, b) => a.ratio - b.ratio);
    const list = short.slice(0, 3).map((x) => `${x.name}: ${x.delivered} px untuk ${x.drawn} px (${x.ratio}x)`).join("; ");
    add("media-resolution", "Resolusi media cukup untuk layar 2x", short.length === 0, short.length ? list : `${extra.media.length} media, semua minimal ${t.mediaResolution}x (video ${t.videoResolution}x)`, soft.length ? "gagal" : "peringatan");
  }
  if (landing && m.textGroup && m.textGroup.gaps.length) {
    const say = (g) => `${g.from} → ${g.to}: ${g.gap} px (batas ${g.limit})`;
    let over = m.textGroup.gaps.filter((g) => !g.filled && g.gap > g.limit).sort((a, b) => b.gap - a.gap);
    // data-composition="split": one deliberate split between a statement group and a detail group.
    const split = m.textGroup.split && over.length ? over[0] : null;
    if (split) over = over.slice(1);
    add("hero-text-group", "Teks hero tetap satu kelompok", over.length === 0, over.length ? over.slice(0, 3).map(say).join("; ") : `${m.textGroup.gaps.length} jarak dalam batas${split ? `; satu belahan disengaja: ${say(split)}` : ""}`, "peringatan");
  }
  // --- text over imagery and the hero's entrance (visual-composition.md, Text over imagery; motion.md, Hero motion language) ---
  if (extra.textContrast && extra.textContrast.length) {
    const weak = extra.textContrast.filter((b) => b.ratio < (b.large ? t.textContrastLarge : t.textContrast)).sort((a, b) => a.ratio - b.ratio);
    add("hero-text-contrast", "Teks hero terbaca di atas latarnya (diukur dari piksel)", weak.length === 0, weak.length ? weak.slice(0, 3).map((b) => `${b.name}: ${b.ratio}:1 (perlu ${b.large ? t.textContrastLarge : t.textContrast}:1)`).join("; ") : `${extra.textContrast.length} blok teks, terendah ${Math.min(...extra.textContrast.map((b) => b.ratio))}:1`);
  }
  if (extra.entrance) {
    const e = extra.entrance;
    const others = ["subject", "text", "actions", "scene"].filter((k) => e[k]).concat(e.alive ? ["loop"] : []);
    add("hero-entrance", "Hero punya gerak masuk dan lapisan lain yang hidup", !!e.headline && others.length > 0, `headline masuk: ${e.headline ? "ya" : "tidak"}; lapisan lain bergerak: ${others.join(", ") || "tidak ada"}`, "peringatan");
  }
  if (extra.entranceReduced) {
    const moved = ["headline", "subject", "text", "actions"].filter((k) => extra.entranceReduced[k]);
    add("hero-entrance-reduced", "Gerak masuk hero dilewati saat reduced motion", moved.length === 0, moved.length ? `masih bergerak: ${moved.join(", ")}` : "-");
  }
  if (landing && !stage && width >= 1024 && m.scale) {
    add("hero-scale-contrast", "Kontras skala headline hero dan teks", m.scale.ratio >= t.heroScale, `${m.scale.display}px lawan ${m.scale.body}px (${m.scale.ratio}x, target ${t.heroScale}x)`, "peringatan");
  }
  const weak = (m.states ?? []).filter((x) => x.score < t.stateContrast);
  const invisible = weak.filter((x) => x.score < t.stateContrastFail);
  add("selected-states", "Status terpilih terlihat jelas", weak.length === 0, weak.map((x) => `${x.label}: ${x.score}:1`).slice(0, 4).join("; ") || `${(m.states ?? []).length} dicek`, invisible.length ? "gagal" : "peringatan");
  const floatBad = (m.floating ?? []).filter((x) => x.onText || x.separation < t.floatSeparation);
  add("floating-actions", "Tombol melayang terpisah dan tidak menutupi teks", floatBad.length === 0, floatBad.map((x) => `${x.label}: ${x.onText ? "di atas teks" : ""}${x.onText && x.separation < t.floatSeparation ? ", " : ""}${x.separation < t.floatSeparation ? `pemisahan ${x.separation}:1` : ""}`).join("; ") || `${(m.floating ?? []).length} dicek`, "peringatan");
  add("row-styles", "Gaya kontrol dalam satu baris konsisten", (m.mixedRows ?? []).length === 0, (m.mixedRows ?? []).map((x) => `${x.controls} (${x.styles} gaya)`).slice(0, 3).join("; ") || "-", "peringatan");
  if (m.promo && phone) {
    const margin = Math.min(m.promo.left, m.viewport.width - m.promo.right);
    add("promo-inset", "Banner promo terinset di HP", m.promo.radius > 0 && margin >= t.phoneEdgeMargin, `radius ${m.promo.radius}px, margin tepi ${Math.round(margin)}px`, "peringatan");
  }
  if (extra.menu) {
    add("menu-opens", "Menu HP terbuka", extra.menu.found, extra.menu.found ? "-" : "data-check=nav-menu tidak ada");
    if (extra.menu.found) {
      const pattern = extra.menu.pattern ?? null;
      const label = "Pola menu HP dinyatakan (data-nav-pattern)";
      // The closed bar (data-nav-bar) is reported beside the pattern when declared; it never fails in 0.36.0.
      const bar = extra.menu.bar ? `; bar tertutup ${NAV_BARS.includes(extra.menu.bar) ? extra.menu.bar : `"${extra.menu.bar}" (bukan salah satu dari ${NAV_BARS.join(", ")})`}` : "";
      if (pattern === null) add("menu-pattern", label, false, `${m.modern ? "data-nav-pattern tidak ada" : "halaman sebelum 0.36.0: data-nav-pattern belum ada"}${bar}`, m.modern ? "gagal" : "peringatan");
      else add("menu-pattern", label, NAV_PATTERNS.includes(pattern), `${NAV_PATTERNS.includes(pattern) ? pattern : `"${pattern}" bukan salah satu dari ${NAV_PATTERNS.join(", ")}`}${bar}`);
      // An icon per link belongs to the sheet pattern only (visual-patterns.md, Navigation patterns).
      if (pattern === null || pattern === "sheet") add("menu-icons", "Setiap tautan menu punya ikon", extra.menu.links > 0 && extra.menu.withIcon === extra.menu.links, `${extra.menu.withIcon}/${extra.menu.links}`);
      // Only a page that offers more than one language needs the switch in its menu; a switch, when present, has flags.
      const languages = m.languages ?? [];
      if (languages.length > 1 || m.langSwitch || extra.menu.lang) {
        add("menu-lang-flag", "Menu punya switch bahasa dengan bendera", extra.menu.lang && extra.menu.flag, extra.menu.lang ? (extra.menu.flag ? "-" : "tanpa bendera") : `tidak ada switch bahasa${languages.length > 1 ? ` (halaman menawarkan ${languages.join(", ")})` : ""}`);
      }
    }
  }
  // --- the declared motion plan (references/frontend/motion.md): every width, landing pages that declare a plan ---
  const motion = motionState(m.motion);
  const declared = m.page === "landing" && motion.declared;
  if (declared) {
    const names = (list) => list.slice(0, 5).map((e) => e.name).join(", ");
    const unmoded = motion.entries.filter((e) => !e.mode);
    const unknown = motion.entries.filter((e) => e.mode && !MOTION_MODES.includes(e.mode));
    const sequenced = motion.entries.filter((e) => e.mode === "sequence");
    const problems = [
      ...(unmoded.length ? [`tanpa data-motion-mode: ${names(unmoded)}`] : []),
      ...unknown.slice(0, 5).map((e) => `mode tidak dikenal: ${e.mode} di ${e.name}`),
      ...(motion.plan === "none" && sequenced.length ? [`rencana none tetapi ${names(sequenced)} bermode sequence`] : []),
    ];
    const label = "Rencana gerak: tiap section menyatakan modenya";
    if (problems.length) add("motion-modes", label, false, problems.join("; "));
    else if (motion.plan !== "none" && MOTION_PLANS.includes(motion.plan) && !sequenced.length) add("motion-modes", label, false, `rencana ${motion.plan} tanpa section bermode sequence`, "peringatan");
    else {
      const count = (mode) => motion.entries.filter((e) => e.mode === mode).length;
      add("motion-modes", label, true, `rencana ${motion.plan}: ${MOTION_MODES.map((mode) => `${count(mode)} ${mode}`).join(", ")}${MOTION_PLANS.includes(motion.plan) ? "" : " (id sendiri)"}`);
    }
  }
  // --- cinematic layer (references/frontend/cinematic-layer.md) ---
  if (declared) {
    // The plan replaces data-cinematic-off. The scene is required only for a hero that sequences.
    const heroMode = motion.entries.find((e) => e.kind === "hero")?.mode ?? null;
    if (heroMode === "sequence") add("cinematic-scene", "Lapisan sinematik: ada scene di hero", !!m.scene, m.scene ? "-" : 'hero bermode sequence tetapi data-cinematic="scene" tidak ada, atau hero tidak ditandai');
    else if (m.scene) add("cinematic-scene", "Lapisan sinematik: ada scene di hero", true, "-");
    if (m.scene) {
      add("cinematic-scene-size", "Scene menutup minimal 30% hero", m.scene.share >= t.sceneMin, `${Math.round(m.scene.share * 100)}% dari hero`);
      add("cinematic-scene-content", "Scene berisi canvas, video, gambar, SVG, atau latar bergambar", m.scene.painted, m.scene.painted ? "-" : "kotak kosong");
      if (extra.drawn) {
        const drawn = extra.drawn.share >= t.canvasDrawn && extra.drawn.colors >= t.canvasColors;
        add("cinematic-scene-drawn", "Canvas scene benar-benar menggambar", drawn, `${(extra.drawn.share * 100).toFixed(1)}% piksel dari canvas, ${extra.drawn.colors} warna${drawn ? "" : ": model terpotong kamera, di luar bingkai, atau tidak dimuat"}`);
      }
    }
    if (motion.sequenceDeclared && extra.journey) {
      const j = extra.journey;
      const label = "Perjalanan scroll: panggung tetap lintas bab";
      if (!j.stage && !j.steps && motion.plan !== "full") add("journey-stage", label, true, "sekuens di dalam section, tanpa panggung lintas bab");
      else {
        const problems = [
          ...(j.stage ? [] : ['tidak ada data-journey="stage"']),
          ...(j.steps < t.journeyChapters ? [`${j.steps} section dengan data-journey-step (minimal ${t.journeyChapters})`] : []),
          ...(j.stage && j.steps >= t.journeyChapters && j.inView.length < t.journeyChapters ? [`panggung terlihat di ${j.inView.length} dari ${j.checked} bab${j.inView.length ? `: ${j.inView.join(", ")}` : ""}`] : []),
        ];
        add("journey-stage", label, problems.length === 0, problems.join("; ") || `panggung terlihat di ${j.inView.length} bab: ${j.inView.join(", ")}`);
      }
    }
    const sequenceSections = motion.entries.filter((e) => e.kind === "section" && e.mode === "sequence");
    if (!phone && sequenceSections.length) {
      const lacking = sequenceSections.filter((e) => !(e.cinematic || e.step || e.segment));
      add("cinematic-sections", "Section bermode sequence punya elemen sekuens", lacking.length === 0,
        lacking.length ? `tanpa data-cinematic, data-journey-step, atau data-segment: ${lacking.slice(0, 5).map((e) => e.name).join(", ")}` : `${sequenceSections.length}: ${sequenceSections.slice(0, 5).map((e) => e.name).join(", ")}`);
    }
  } else if (m.page === "landing" && typeof m.cinematicOff === "string") {
    add("cinematic-off", "Lapisan sinematik dimatikan", false, `alasan: ${m.cinematicOff.trim() || "tidak ditulis"}`, "peringatan");
  } else if (m.page === "landing") {
    add("cinematic-scene", "Lapisan sinematik: ada scene di hero", !!m.scene, m.scene ? "-" : 'data-cinematic="scene" tidak ada, atau hero tidak ditandai');
    if (m.scene) {
      add("cinematic-scene-size", "Scene menutup minimal 30% hero", m.scene.share >= t.sceneMin, `${Math.round(m.scene.share * 100)}% dari hero`);
      add("cinematic-scene-content", "Scene berisi canvas, video, gambar, SVG, atau latar bergambar", m.scene.painted, m.scene.painted ? "-" : "kotak kosong");
      if (extra.drawn) {
        const drawn = extra.drawn.share >= t.canvasDrawn && extra.drawn.colors >= t.canvasColors;
        add("cinematic-scene-drawn", "Canvas scene benar-benar menggambar", drawn, `${(extra.drawn.share * 100).toFixed(1)}% piksel dari canvas, ${extra.drawn.colors} warna${drawn ? "" : ": model terpotong kamera, di luar bingkai, atau tidak dimuat"}`);
      }
    }
    if (extra.journey) {
      const j = extra.journey;
      const label = "Perjalanan scroll: panggung tetap lintas bab";
      if (j.light) add("journey-stage", label, false, 'data-journey="light": perjalanan ringan untuk intensitas tenang', "peringatan");
      else if (!j.marked) add("journey-stage", label, false, "halaman sebelum 0.36.0: belum ada data-journey dan data-form", "peringatan");
      else {
        const problems = [
          ...(j.stage ? [] : ['tidak ada data-journey="stage"']),
          ...(j.steps < t.journeyChapters ? [`${j.steps} section dengan data-journey-step (minimal ${t.journeyChapters})`] : []),
          ...(j.stage && j.steps >= t.journeyChapters && j.inView.length < t.journeyChapters ? [`panggung terlihat di ${j.inView.length} dari ${j.checked} bab${j.inView.length ? `: ${j.inView.join(", ")}` : ""}`] : []),
        ];
        add("journey-stage", label, problems.length === 0, problems.join("; ") || `panggung terlihat di ${j.inView.length} bab: ${j.inView.join(", ")}`);
      }
    }
    if (!phone) add("cinematic-sections", "Section dengan elemen sinematik (minimal 2)", (m.cinematic ?? []).length >= t.cinematicSections, (m.cinematic ?? []).length ? `${m.cinematic.length}: ${m.cinematic.join(", ")}` : "tidak ada");
  }
  // --- dashboard signature (references/frontend/dashboard-signature.md) ---
  if (m.page === "dashboard" && m.dashboard) {
    const d = m.dashboard;
    add("dashboard-opening", "Pembuka dashboard ditandai", d.opening, d.opening ? "-" : 'data-check="opening" tidak ada', "peringatan");
    add("dashboard-repeated-figures", "Tidak ada angka yang diulang", d.repeated.length === 0, d.repeated.slice(0, 4).join("; ") || "-");
    add("dashboard-opening-figures", "Pembuka memuat paling banyak 4 angka kunci", d.openingFigures <= t.openingFigures, `${d.openingFigures} angka`);
    if (!phone && d.widgets >= t.varietyMin) {
      add("dashboard-card-sizes", "Ukuran kartu bervariasi (minimal 3)", d.sizes >= t.cardSizes, `${d.sizes} ukuran dari ${d.widgets} kartu`);
      const need = Math.max(3, Math.ceil(d.widgets / 2));
      add("dashboard-anatomies", "Anatomi widget beragam", d.anatomies >= need, `${d.anatomies} anatomi, perlu ${need}${d.unmarked ? `; ${d.unmarked} kartu tanpa data-widget` : ""}`);
    }
    add("dashboard-dark-tiles", "Paling banyak 2 tile gelap di halaman terang", d.darkTiles <= t.darkTilesMax, `${d.darkTiles} tile gelap`, "peringatan");
  }
  // --- 0.40.0 (ADR-0063, K6): seams, overlapping text, repeated card decoration ---
  if (extra.seam?.length) rows.push(seamRow(extra.seam, width, t));
  if (extra.frameClip?.framed) rows.push(frameClipRow(extra.frameClip, width, t));
  if (extra.overlap) rows.push(overlapRow(extra.overlap, width));
  if (extra.deco?.length) rows.push(decoRow(extra.deco, width));
  return extra.slice ? applySlice(rows) : rows;
}

// ---------------------------------------------------------------------------------------------------------------------
// 0.40.0 (ADR-0063): real-visual, section-seam, text-overlap, card-deco-repeat, and the slice
// ---------------------------------------------------------------------------------------------------------------------

/** The words that mark a stand-in (ADR-0063 D4). */
export const PLACEHOLDER_WORDS = /\b(pengganti|placeholder|stand-?in|dummy|lorem)\b/i;

/**
 * Rows that judge a whole page, skipped under --slice (ADR-0063 K1: a hero plus at most one section). Each id has the reason it
 * does not apply to a slice. Every other row stays.
 */
export const SLICE_SKIPPED = {
  "sections-min": "counts the content sections of a page; a slice has one",
  "sections-target": "counts the content sections of a page; a slice has one",
  "ground-variety": "asks for three or more sections that change ground",
  "cta-repeats": "needs the call to action repeated across a page of sections",
  "section-forms": "the cards share and neighbouring cards are page-wide; a slice has one section",
  "journey-stage": "needs two chapters the stage stays in view across",
  "cinematic-sections": "needs two content sections that carry a cinematic element",
};

/** Runs inside the page: what real-visual needs to know about the hero subject and the visible words. */
export function realVisualProbe(source) {
  const word = new RegExp(source, "i");
  const hits = [];
  const note = (kind, text) => {
    const m = word.exec(text);
    if (m) hits.push(`${kind} "${text.trim().slice(Math.max(0, m.index - 12), m.index + m[0].length + 12)}"`);
  };
  note("teks", document.body.innerText || "");
  for (const el of document.querySelectorAll("[alt], [aria-label]")) {
    if (el.hasAttribute("alt")) note("alt", el.getAttribute("alt"));
    if (el.hasAttribute("aria-label")) note("aria-label", el.getAttribute("aria-label"));
  }
  const subject = document.querySelector('[data-check="hero-subject"]');
  let info = null;
  if (subject) {
    const media = "img, picture, video, canvas";
    const own = subject.matches(media) || !!subject.querySelector(media);
    const painted = [subject, ...subject.querySelectorAll("*")].some((el) => /url\(/.test(getComputedStyle(el).backgroundImage));
    info = { asset: subject.getAttribute("data-asset"), media: own || painted };
  }
  return { words: hits, subject: info };
}

/** The rows of a manifest table (templates/asset-manifest.md): the cells of each row and the whole line. */
export function parseManifest(text) {
  const rows = [];
  let header = null;
  for (const line of String(text).split(/\r?\n/)) {
    if (!line.trim().startsWith("|")) continue;
    const cells = line.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
    if (cells.every((c) => /^:?-{2,}:?$/.test(c))) continue;
    if (!header && cells.some((c) => /^sumber$/i.test(c))) {
      header = cells.map((c) => c.toLowerCase());
      continue;
    }
    if (!header) continue;
    const at = (name) => cells[header.indexOf(name)] ?? "";
    rows.push({ raw: line, sumber: at("sumber"), status: at("status") });
  }
  return rows;
}

/**
 * Row real-visual (ADR-0063 D4). Returns null when the row does not apply (no --tools, outside a slice). `tools` is the parsed
 * asset-tools.json, `manifest` the text of asset-manifest.md, `exists(path)` tells whether a root-relative file is there.
 */
export function realVisualRow(probe, { tools, manifest, exists = () => true, slice = false }, width = 1440) {
  const item = "Visual nyata, bukan pengganti (ADR-0063)";
  const row = (ok, detail) => ({ id: "real-visual", width, item, result: ok ? "ok" : "gagal", detail });
  if (!tools) return slice ? row(false, "--tools wajib untuk slice") : null;
  if (!Array.isArray(tools.usable) || !tools.usable.length) return row(true, "tools tidak tersedia; agen wajib bertanya ke Ferdi (ADR-0063)");
  const causes = [];
  if (probe.words.length) causes.push(`teks pengganti terlihat: ${probe.words.slice(0, 3).join(", ")}`);
  if (!probe.subject) {
    causes.push("tanpa subjek bertanda (data-check=\"hero-subject\")");
  } else {
    const paths = String(probe.subject.asset ?? "").split(/[\s,]+/).filter(Boolean);
    if (!paths.length) causes.push("subjek tanpa data-asset");
    const rows = manifest == null ? null : parseManifest(manifest);
    for (const raw of paths) {
      const path = raw.replace(/^\.?\//, "");
      if (!exists(path)) causes.push(`berkas tidak ada: ${path}`);
      if (!rows) {
        causes.push(`tanpa --manifest untuk ${path}`);
        continue;
      }
      const base = path.split("/").pop().toLowerCase();
      const found = rows.find((r) => r.raw.toLowerCase().includes(path.toLowerCase()) || r.raw.toLowerCase().includes(base));
      if (!found) causes.push(`tanpa baris di asset-manifest: ${path}`);
      else if (PLACEHOLDER_WORDS.test(found.sumber) || PLACEHOLDER_WORDS.test(found.status)) causes.push(`manifest menandai pengganti: ${path} (Sumber "${found.sumber}", Status "${found.status}")`);
    }
    if (!probe.subject.media) causes.push("subjek hanya primitif SVG atau div, tanpa img, picture, video, canvas, atau latar bergambar");
  }
  return row(!causes.length, causes.join("; ") || `subjek bersumber dari berkas: ${String(probe.subject.asset).trim()}`);
}

/** Runs in the page: the sections in document order with their edges, for section-seam. */
export function sectionEdges() {
  const items = [...document.querySelectorAll('[data-check="hero"], [data-check="section"]')].filter((el) => getComputedStyle(el).display !== "none");
  return {
    width: document.documentElement.clientWidth,
    sections: items.map((el, i) => {
      const r = el.getBoundingClientRect();
      const form = el.getAttribute("data-form");
      const css = getComputedStyle(el);
      const round = (...sides) => sides.some((side) => parseFloat(css[side]) > 0);
      return {
        framedTop: round("borderTopLeftRadius", "borderTopRightRadius"),
        framedBottom: round("borderBottomLeftRadius", "borderBottomRightRadius"),
        name: `#${i} ${el.getAttribute("data-check")}${form ? ` (${form})` : el.id ? ` (#${el.id})` : ""}`,
        top: r.top + scrollY,
        bottom: r.bottom + scrollY,
        hard: el.getAttribute("data-seam") === "hard" && !!(el.getAttribute("data-seam-reason") || "").trim(),
        reason: (el.getAttribute("data-seam-reason") || "").trim(),
      };
    }),
  };
}

/** Runs in the page: decodes one strip and returns the share of columns that are a hard seam (see THRESHOLDS.seamJump). */
export async function seamShareInStrip([data, t]) {
  const img = await new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = `data:image/png;base64,${data}`;
  });
  const c = document.createElement("canvas");
  c.width = img.width;
  c.height = img.height;
  const ctx = c.getContext("2d");
  ctx.drawImage(img, 0, 0);
  const px = ctx.getImageData(0, 0, c.width, c.height).data;
  const mid = t.seamStrip; // the row at y is the first row of the section below
  const lum = (x, row) => {
    const i = (row * c.width + x) * 4;
    return 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
  };
  const steady = (x, from, to) => {
    for (let row = from; row < to; row += 1) if (Math.abs(lum(x, row + 1) - lum(x, row)) > t.seamFlat) return false;
    return true;
  };
  let hard = 0;
  for (let x = 0; x < c.width; x += 1) {
    if (Math.abs(lum(x, mid + 1) - lum(x, mid - 1)) < t.seamJump) continue;
    if (steady(x, mid - 12, mid - 2) && steady(x, mid + 2, mid + 12)) hard += 1;
  }
  return hard / c.width;
}

/** Every boundary of two adjacent sections with the share of its width that is a hard seam. Desktop widths only. */
export async function sectionSeams(page, t = THRESHOLDS) {
  const { width, sections } = await page.evaluate(sectionEdges);
  const out = [];
  for (let i = 0; i + 1 < sections.length; i += 1) {
    const [a, b] = [sections[i], sections[i + 1]];
    if (Math.abs(a.bottom - b.top) > t.seamAdjacent) continue;
    const y = Math.round((a.bottom + b.top) / 2);
    if (y - t.seamStrip < 0) continue;
    const shot = await page.screenshot({ clip: { x: 0, y: y - t.seamStrip, width, height: 2 * t.seamStrip }, fullPage: true });
    const share = await page.evaluate(seamShareInStrip, [shot.toString("base64"), t]);
    // A section with rounded corners at the boundary is a framed card on the page ground (a sculpted crop), not two grounds meeting.
    out.push({ from: a.name, to: b.name, y, share, intent: a.hard ? a.reason : b.hard ? b.reason : null, framed: a.framedBottom || b.framedTop });
  }
  return out;
}

export function seamRow(seams, width, t = THRESHOLDS) {
  const hard = seams.filter((s) => s.share >= t.seamShare && !s.framed);
  const cut = hard.filter((s) => s.intent === null);
  const intended = hard.filter((s) => s.intent !== null);
  const pct = (s) => `${Math.round(s.share * 100)}% lebar`;
  const note = intended.length ? `; potongan disengaja: ${intended.map((s) => `${s.from} ke ${s.to} (${s.intent})`).join(", ")}` : "";
  return {
    id: "section-seam",
    width,
    item: "Sambungan antar section tanpa garis potong keras",
    result: cut.length ? "gagal" : "ok",
    detail: cut.length
      ? `${cut.slice(0, 3).map((s) => `${s.from} ke ${s.to} di y ${s.y}: ${pct(s)} berupa potongan keras (glow terpotong atau dua ground tanpa tepi; pakai tepi gradien 80 sampai 160 px, atau data-seam="hard" dengan data-seam-reason)`).join("; ")}${note}`
      : `${seams.length} batas${seams.some((s) => s.framed) ? " (termasuk kartu berbingkai bersudut bulat)" : ""}, terkeras ${pct(seams.reduce((a, s) => (s.share > a.share ? s : a), seams[0]))}${note}`,
  };
}

/**
 * Runs in the page: the glows and gradients of framed sections (rounded corners and a clipping edge) that reach past the frame,
 * for frame-clip (FB-0027). A candidate is a descendant of at least `frameClipArea` px2 with a gradient background (and no url()),
 * a blur() filter, or data-glow, whose box extends past the frame by more than `frameClipOver` px. Images, videos, masked
 * elements, and elements already clipped by a box inside the frame are left out; the pixel test runs in frameClips().
 */
export function frameClipCandidates(t) {
  const style = (el) => getComputedStyle(el);
  const clips = (s) => /^(hidden|clip)$/.test(s.overflowX) || /^(hidden|clip)$/.test(s.overflowY) || s.clipPath !== "none";
  const maskedBetween = (el, stop) => {
    for (let n = el; n; n = n.parentElement) {
      const s = style(n);
      if ((s.maskImage && s.maskImage !== "none") || (s.webkitMaskImage && s.webkitMaskImage !== "none")) return true;
      if (n === stop) break;
    }
    return false;
  };
  const clippedBetween = (el, stop) => {
    for (let n = el.parentElement; n && n !== stop; n = n.parentElement) if (clips(style(n))) return true;
    return false;
  };
  const items = [];
  let framed = 0;
  const sections = [...document.querySelectorAll('[data-check="hero"], [data-check="section"]')].filter((el) => style(el).display !== "none");
  sections.forEach((section, i) => {
    const css = style(section);
    const radii = ["borderTopLeftRadius", "borderTopRightRadius", "borderBottomRightRadius", "borderBottomLeftRadius"].map((k) => parseFloat(css[k]) || 0);
    if (!radii.some((r) => r > 0) || !clips(css)) return;
    framed += 1;
    const fr = section.getBoundingClientRect();
    const corner = Math.max(...radii);
    const form = section.getAttribute("data-form");
    const sectionName = `#${i} ${section.getAttribute("data-check")}${form ? ` (${form})` : section.id ? ` (#${section.id})` : ""}`;
    const found = [];
    for (const d of section.querySelectorAll("*")) {
      if (/^(IMG|VIDEO|PICTURE|CANVAS|SOURCE|SCRIPT|STYLE)$/.test(d.tagName)) continue;
      const r = d.getBoundingClientRect();
      if (r.width * r.height < t.frameClipArea) continue;
      const s = style(d);
      const gradient = s.backgroundImage.includes("gradient(") && !s.backgroundImage.includes("url(");
      if (!gradient && !/blur\(/.test(s.filter) && !d.hasAttribute("data-glow")) continue;
      if (s.display === "none" || s.visibility === "hidden" || Number(s.opacity) < 0.05) continue;
      const over = { top: fr.top - r.top, bottom: r.bottom - fr.bottom, left: fr.left - r.left, right: r.right - fr.right };
      const sides = Object.keys(over).filter((k) => over[k] > t.frameClipOver);
      if (!sides.length || maskedBetween(d, section) || clippedBetween(d, section)) continue;
      found.push({ d, r, sides });
    }
    for (const { d, r, sides } of found) {
      if (found.some((o) => o.d !== d && o.d.contains(d))) continue; // the outermost glow stands for its children
      const edges = sides.map((side) => {
        const horizontal = side === "top" || side === "bottom";
        const lo = Math.max(horizontal ? r.left : r.top, horizontal ? fr.left : fr.top) + corner;
        const hi = Math.min(horizontal ? r.right : r.bottom, horizontal ? fr.right : fr.bottom) - corner;
        const shift = horizontal ? scrollX : scrollY;
        return { side, lo: lo + shift, hi: hi + shift, at: { top: fr.top + scrollY, bottom: fr.bottom + scrollY, left: fr.left + scrollX, right: fr.right + scrollX }[side] };
      }).filter((e) => e.hi - e.lo >= 8);
      if (!edges.length) continue;
      d.setAttribute("data-check-clip", String(items.length));
      items.push({
        section: sectionName,
        element: d.tagName.toLowerCase() + (d.className && d.className.toString().trim() ? "." + d.className.toString().trim().split(/\s+/)[0] : ""),
        edges,
        note: d.closest("[data-overlap]") ? "data-overlap" : section.hasAttribute("data-seam-reason") ? `data-seam-reason "${section.getAttribute("data-seam-reason").trim()}"` : null,
      });
    }
  });
  return { framed, items };
}

/** Runs in the page: the share of positions along one edge where two strips (with and without the glow) differ by `t.frameClipJump` or more, 3 px inside the edge. */
export async function frameClipShare([withData, withoutData, side, t]) {
  const load = (data) => new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = reject;
    image.src = `data:image/png;base64,${data}`;
  });
  const read = async (data) => {
    const img = await load(data);
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0);
    return { w: c.width, h: c.height, px: ctx.getImageData(0, 0, c.width, c.height).data };
  };
  const [a, b] = [await read(withData), await read(withoutData)];
  const horizontal = side === "top" || side === "bottom";
  const depth = side === "top" || side === "left" ? 3 : (horizontal ? a.h : a.w) - 4;
  const along = horizontal ? a.w : a.h;
  const lum = (img, k) => {
    const i = (horizontal ? depth * img.w + k : k * img.w + depth) * 4;
    return 0.2126 * img.px[i] + 0.7152 * img.px[i + 1] + 0.0722 * img.px[i + 2];
  };
  let cut = 0;
  for (let k = 0; k < along; k += 1) if (Math.abs(lum(a, k) - lum(b, k)) >= t.frameClipJump) cut += 1;
  return cut / along;
}

/** Every glow or gradient that reaches past a framed section, with the share of its edge where it is still visible at the edge (so cut by it). Desktop widths only. */
export async function frameClips(page, t = THRESHOLDS) {
  const { framed, items } = await page.evaluate(frameClipCandidates, t);
  if (items.length) {
    const hold = await page.addStyleTag({ content: "*, *::before, *::after { animation-play-state: paused !important; transition: none !important; }" });
    const thick = 8;
    for (const [index, item] of items.entries()) {
      for (const e of item.edges) {
        const horizontal = e.side === "top" || e.side === "bottom";
        const near = e.side === "top" || e.side === "left";
        const from = Math.max(0, Math.round(e.at - (near ? 0 : thick)));
        const clip = horizontal
          ? { x: Math.max(0, Math.round(e.lo)), y: from, width: Math.max(1, Math.round(e.hi - e.lo)), height: thick }
          : { x: from, y: Math.max(0, Math.round(e.lo)), width: thick, height: Math.max(1, Math.round(e.hi - e.lo)) };
        const withGlow = await page.screenshot({ clip, fullPage: true });
        const off = await page.addStyleTag({ content: `[data-check-clip="${index}"] { visibility: hidden !important; }` });
        const without = await page.screenshot({ clip, fullPage: true });
        await off.evaluate((el) => el.remove());
        e.share = await page.evaluate(frameClipShare, [withGlow.toString("base64"), without.toString("base64"), e.side, t]);
      }
    }
    await hold.evaluate((el) => el.remove());
    await page.evaluate(() => { for (const el of document.querySelectorAll("[data-check-clip]")) el.removeAttribute("data-check-clip"); });
  }
  return { framed, items };
}

export function frameClipRow({ framed, items }, width, t = THRESHOLDS) {
  const side = { top: "atas", bottom: "bawah", left: "kiri", right: "kanan" };
  const worst = (item) => item.edges.reduce((a, e) => ((e.share ?? 0) > (a.share ?? 0) ? e : a), item.edges[0]);
  const clipped = items.filter((item) => (worst(item).share ?? 0) >= t.frameClipShare);
  const warn = clipped.filter((item) => item.note === null);
  const noted = clipped.filter((item) => item.note !== null);
  const pct = (e) => `${Math.round((e.share ?? 0) * 100)}%`;
  const note = noted.length ? `; disengaja: ${noted.map((item) => `${item.section} ${item.element} (${item.note})`).join(", ")}` : "";
  return {
    id: "frame-clip",
    width,
    item: "Glow atau gradien terpotong tepi bingkai",
    result: warn.length ? "peringatan" : "ok",
    detail: warn.length
      ? `${warn.slice(0, 3).map((item) => `${item.section} ${item.element}: terpotong tepi ${side[worst(item).side]} bingkai di ${pct(worst(item))} bentangnya (buat memudar sebelum tepi, beri mask-image, atau tandai data-overlap bila disengaja)`).join("; ")}${note}`
      : `${framed} section berbingkai, tanpa glow atau gradien terpotong tepi${note}`,
  };
}

/**
 * Runs in the page: the overlapping text at the current scroll position. Glyph boxes are the client rects of a Range over each
 * text node, grouped by the parent element and shrunk a little vertically.
 */
export function textOverlapsHere(o) {
  const canvas = document.createElement("canvas").getContext("2d");
  const alphaOf = (color) => {
    canvas.clearRect(0, 0, 1, 1);
    canvas.fillStyle = "#000";
    canvas.fillStyle = color;
    canvas.fillRect(0, 0, 1, 1);
    return canvas.getImageData(0, 0, 1, 1).data[3] / 255;
  };
  const style = (el) => getComputedStyle(el);
  const hidden = (el) => {
    if (style(el).visibility === "hidden") return true;
    for (let n = el; n; n = n.parentElement) {
      const s = style(n);
      if (s.display === "none" || parseFloat(s.opacity) <= 0.01) return true;
    }
    return false;
  };
  const clip = (r, el) => {
    let box = { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
    for (let n = el.parentElement; n && n !== document.documentElement; n = n.parentElement) {
      const s = style(n);
      if (s.overflowX === "visible" && s.overflowY === "visible") continue;
      const c = n.getBoundingClientRect();
      box = { left: Math.max(box.left, c.left), right: Math.min(box.right, c.right), top: Math.max(box.top, c.top), bottom: Math.min(box.bottom, c.bottom) };
    }
    return box.right > box.left && box.bottom > box.top ? box : null;
  };
  const groups = new Map();
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.data.replace(/\s+/g, " ").trim();
    const el = node.parentElement;
    if (!text || !el || /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|TEXTAREA)$/.test(el.tagName)) continue;
    if (el.closest('[aria-hidden="true"], [data-overlap]')) continue;
    if (!groups.has(el) && hidden(el)) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const raw of range.getClientRects()) {
      if (raw.width < 1 || raw.height < 1 || raw.bottom < 0 || raw.top > innerHeight || raw.right < 0 || raw.left > innerWidth) continue;
      const trim = raw.height * o.inset;
      const box = clip({ left: raw.left, right: raw.right, top: raw.top + trim, bottom: raw.bottom - trim }, el);
      if (!box) continue;
      const g = groups.get(el) ?? { el, text, boxes: [] };
      g.boxes.push(box);
      groups.set(el, g);
    }
  }
  const fixedRoot = (el) => {
    for (let n = el; n && n !== document.documentElement; n = n.parentElement) if (/^(fixed|sticky)$/.test(style(n).position)) return n;
    return null;
  };
  const covers = (el) => {
    const root = fixedRoot(el);
    if (!root) return false;
    for (let n = el; n; n = n.parentElement) {
      const s = style(n);
      if (alphaOf(s.backgroundColor) >= o.alpha || (s.backdropFilter && s.backdropFilter !== "none")) return true;
      if (n === root) break;
    }
    return false;
  };
  const area = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
  const list = [...groups.values()];
  const pairs = [];
  for (let i = 0; i < list.length; i += 1) {
    for (let j = i + 1; j < list.length; j += 1) {
      const [a, b] = [list[i], list[j]];
      if (a.el.contains(b.el) || b.el.contains(a.el)) continue;
      let overlap = 0;
      for (const p of a.boxes) for (const q of b.boxes) overlap += area(p, q);
      if (overlap <= o.min) continue;
      if (covers(a.el) || covers(b.el)) continue;
      // The one that is fixed or sticky, else the later one in the document, lies on the other.
      const aOver = !!fixedRoot(a.el) !== !!fixedRoot(b.el) ? !!fixedRoot(a.el) : !!(a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_PRECEDING);
      const [over, under] = aOver ? [a, b] : [b, a];
      pairs.push({ over: over.text.slice(0, 30), under: under.text.slice(0, 30), px: Math.round(overlap) });
    }
  }
  return pairs;
}

/** The scroll positions sampled for text-overlap: the top, then the start of each section, at most `limit` in all. */
export function overlapPositions(tops, limit = THRESHOLDS.textOverlapPositions) {
  const all = [...new Set([0, ...tops.map((y) => Math.max(0, Math.round(y)))])].sort((a, b) => a - b);
  if (all.length <= limit) return all;
  return [0, ...Array.from({ length: limit - 1 }, (_, k) => all[1 + Math.round((k * (all.length - 2)) / (limit - 2))])].filter((y, i, a) => a.indexOf(y) === i);
}

/** Text on text, sampled while scrolling (K6). Leaves the page at the top. */
export async function textOverlaps(page, t = THRESHOLDS) {
  const tops = await page.evaluate(() => [...document.querySelectorAll('[data-check="hero"], [data-check="section"]')].map((el) => el.getBoundingClientRect().top + scrollY));
  const found = [];
  for (const y of overlapPositions(tops, t.textOverlapPositions)) {
    await page.evaluate((top) => window.scrollTo({ top, behavior: "instant" }), y);
    await page.waitForTimeout(120);
    const at = await page.evaluate(() => Math.round(scrollY));
    for (const p of await page.evaluate(textOverlapsHere, { min: t.textOverlapMin, inset: t.textOverlapInset, alpha: t.coverAlpha })) found.push({ ...p, scroll: at });
  }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  return found;
}

export function overlapRow(found, width) {
  const seen = new Set();
  const unique = found.filter((p) => {
    const key = `${p.over}|${p.under}`;
    return seen.has(key) ? false : seen.add(key);
  });
  return {
    id: "text-overlap",
    width,
    item: "Teks tidak menimpa teks lain",
    result: unique.length ? "gagal" : "ok",
    detail: unique.length
      ? `${unique.slice(0, 5).map((p) => `"${p.over}" menimpa "${p.under}" (scroll ${p.scroll}, ${p.px} px²)`).join("; ")}${unique.length > 5 ? `; dan ${unique.length - 5} lagi` : ""} (disengaja: data-overlap)`
      : "-",
  };
}

const DECO_CELLS = [["kiri atas", "tengah atas", "kanan atas"], ["kiri tengah", "tengah", "kanan tengah"], ["kiri bawah", "tengah bawah", "kanan bawah"]];

/** Runs in the page: the card sets and the 3 x 3 cells their decorations sit in, for card-deco-repeat. */
export function cardDecoSets(t) {
  const sizeOf = (el) => el.getBoundingClientRect();
  const similar = (a, b) => Math.abs(a.width - b.width) <= t.sizeTolerance * Math.max(a.width, b.width) && Math.abs(a.height - b.height) <= t.sizeTolerance * Math.max(a.height, b.height);
  const sets = new Map();
  const consider = (parent, cards) => {
    if (sets.has(parent) || cards.length < t.decoMinSet) return;
    const sizes = cards.map(sizeOf);
    if (sizes.some((r) => r.width < t.decoCardMin[0] || r.height < t.decoCardMin[1] || !similar(r, sizes[0]))) return;
    sets.set(parent, cards);
  };
  for (const holder of document.querySelectorAll('[data-form="cards"]')) consider(holder, [...holder.children]);
  for (const parent of document.body.querySelectorAll("*")) {
    if (parent.children.length < t.decoMinSet || parent.closest("nav, footer, header")) continue;
    const kids = [...parent.children];
    const key = (el) => `${el.tagName}.${el.classList[0] ?? ""}`;
    consider(parent, kids.filter((el) => key(el) === key(kids[0])));
  }
  return [...sets].map(([parent, cards]) => ({
    name: parent.id || `${parent.tagName.toLowerCase()}${parent.classList[0] ? `.${parent.classList[0]}` : ""}`,
    reason: (parent.getAttribute("data-deco-reason") || parent.closest("[data-deco-reason]")?.getAttribute("data-deco-reason") || "").trim(),
    cards: cards.map((card) => {
      const box = sizeOf(card);
      const cells = new Set();
      const decos = [...card.querySelectorAll("svg, img, [data-deco], [aria-hidden='true']")].filter((el) => {
        if (el.matches("svg, [data-deco]")) return true;
        const r = sizeOf(el);
        if (el.matches("img")) return r.width * r.height < t.decoShare * box.width * box.height;
        return !el.textContent.trim() && !el.matches("svg *");
      });
      for (const el of decos) {
        const r = sizeOf(el);
        if (r.width < 1 || r.height < 1) continue;
        const col = Math.min(2, Math.max(0, Math.floor(((r.left + r.width / 2 - box.left) / box.width) * 3)));
        const row = Math.min(2, Math.max(0, Math.floor(((r.top + r.height / 2 - box.top) / box.height) * 3)));
        cells.add(row * 3 + col);
      }
      return [...cells];
    }),
  }));
}

export function decoRow(sets, width) {
  const item = "Dekorasi kartu tidak seragam di satu set";
  const repeats = [];
  const declared = [];
  for (const set of sets) {
    const shared = set.cards[0].filter((cell) => set.cards.every((c) => c.includes(cell)));
    if (!shared.length) continue;
    const where = shared.map((cell) => DECO_CELLS[Math.floor(cell / 3)][cell % 3]).join(", ");
    const text = `${set.name}: dekorasi di posisi yang sama di ${set.cards.length} kartu (${where})`;
    if (set.reason) declared.push(`${text}, dengan alasan: ${set.reason}`);
    else repeats.push(text);
  }
  const note = declared.length ? `; disengaja: ${declared.join("; ")}` : "";
  return { id: "card-deco-repeat", width, item, result: repeats.length ? "peringatan" : "ok", detail: repeats.length ? `${repeats.join("; ")} (variasikan penempatan atau tulis data-deco-reason)${note}` : `${sets.length} set kartu${note}` };
}

/** Marks the rows a slice does not judge (SLICE_SKIPPED): never failing, and ignored by rubric.mjs. */
export function applySlice(rows) {
  return rows.map((row) => (SLICE_SKIPPED[row.id] ? { ...row, result: "ok", skipped: true, detail: "n/a untuk slice" } : row));
}

export function report(rows) {
  const lines = ["| Lebar | Butir | Hasil | Rincian |", "| --- | --- | --- | --- |", ...rows.map((r) => `| ${r.width} | ${r.item} | ${r.result} | ${r.detail} |`)];
  const failed = rows.filter((r) => r.result === "gagal").length;
  const warned = rows.filter((r) => r.result === "peringatan").length;
  lines.push("", failed ? `Verdict: belum lolos (${failed} gagal, ${warned} peringatan)` : `Verdict: lolos (${warned} peringatan)`);
  return { text: lines.join("\n"), failed, warned, rows };
}

export async function checkLayout({ url, widths = [1440, 390], laptops = THRESHOLDS.laptops, playwright, channel, tools, manifest, root, slice = false }) {
  const { chromium } = playwright;
  // ADR-0063: the asset-tools.json, the asset manifest, and the project root real-visual reads (paths, parsed once).
  const projectRoot = resolve(root ?? process.cwd());
  const readTools = tools ? (() => { try { return JSON.parse(readFileSync(tools, "utf8")); } catch (err) { return { unreadable: String(err.message).split("\n")[0] }; } })() : null;
  const manifestText = manifest ? (() => { try { return readFileSync(manifest, "utf8"); } catch { return null; } })() : null;
  const browser = await launchBrowser(chromium, channel);
  const rows = [];
  let pageType = "";
  // Whether the hero is a sculpted crop on desktop (rounded): only then must the phone keep it one (RP3).
  let desktopCrop;
  // The columns of every data-mobile="fit" element on desktop, so the phone can tell a kept arrangement from a stack.
  let desktopFit;
  let heroLanding = false;
  try {
    for (const width of widths) {
      const page = await browser.newPage({ viewport: { width, height: width < 768 ? 844 : 900 } });
      const problems = watchPage(page, url);
      await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForTimeout(800);
      const fit = width >= 1024 ? await page.evaluate(heroFit) : null;
      const m = await page.evaluate(measure, THRESHOLDS);
      pageType = pageType || m.page || "";
      heroLanding = heroLanding || (!!m.hero && (m.page || "landing") === "landing");
      if (width >= 1024) desktopFit = (m.mobilePlan?.fit ?? []).map((f) => f.columns);
      // A declared plan replaces data-cinematic-off: the stage is measured only when a sequence is declared.
      const plan = motionState(m.motion);
      const journey = m.page === "landing" && (plan.declared ? plan.sequenceDeclared : typeof m.cinematicOff !== "string") ? await journeyStage(page) : null;
      // Fast scroll: only when the page has a sequence (declared, or marks of one in the DOM on a page without a plan).
      const hasSequence = m.page === "landing" && (plan.declared ? plan.sequenceDeclared : await page.evaluate(() => !!document.querySelector('[data-journey="stage"], [data-journey-step], [data-segment], [data-sequence]')));
      const drawn = m.page === "landing" ? await sceneCanvasDraws(page) : null;
      const textContrast = m.hero ? await heroTextContrast(page) : null;
      const media = await mediaResolution(page);
      const isSlice = slice || (await page.evaluate(() => document.documentElement.hasAttribute("data-slice") || document.body.hasAttribute("data-slice")));
      const visual = width !== widths[0] ? null : readTools?.unreadable !== undefined ? { id: "real-visual", width, item: "Visual nyata, bukan pengganti (ADR-0063)", result: "gagal", detail: `--tools tidak terbaca: ${readTools.unreadable}` }
        : (readTools || isSlice) ? realVisualRow(await page.evaluate(realVisualProbe, PLACEHOLDER_WORDS.source), { tools: readTools, manifest: manifestText, exists: (path) => existsSync(join(projectRoot, path)), slice: isSlice }, width) : null;
      const loops = await loopBehavior(page);
      const menu = width < 768 ? await checkMenu(page) : null;
      // Reduced motion needs a fresh load; once per check is enough, at the first width.
      const reduced = width === widths[0] ? await loopsUnderReducedMotion(browser, url, width) : undefined;
      // The entrance needs a fresh load from the first frame; once per check, at the first width.
      const entrance = width === widths[0] && m.hero ? await heroEntrance(browser, url, width) : null;
      const entranceReduced = entrance ? await heroEntrance(browser, url, width, { reduced: true }) : null;
      if (width >= 1024 && m.hero) desktopCrop = m.hero.radius > 0;
      // The scroll walk first, so reveals have run; the seams are read last, at the desktop widths only.
      const overlap = await textOverlaps(page);
      const deco = await page.evaluate(cardDecoSets, THRESHOLDS);
      await page.waitForTimeout(300);
      const seam = width >= 1024 ? await sectionSeams(page) : null;
      const frameClip = width >= 1024 ? await frameClips(page) : null;
      rows.push(...evaluate(m, width, THRESHOLDS, { slice: isSlice, overlap, deco, seam, frameClip, loops, reduced, menu, problems, drawn, desktopCrop, desktopFit, media, textContrast, entrance, entranceReduced, heroFit: fit, journey }));
      await page.close();
      if (visual) rows.push(visual);
      if (hasSequence) rows.push(fastScrollRow(await fastScrollSettles(browser, url, width), width, { declared: plan.declared }));
    }
    // The laptop screens (S-37): only the hero's fit is measured there.
    for (const [width, height] of heroLanding ? laptops : []) {
      const page = await browser.newPage({ viewport: { width, height } });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForTimeout(800);
      const fit = await page.evaluate(heroFit);
      if (fit) rows.push(heroFitRow(fit, width));
      await page.close();
    }
    // The wide screen (S-49): only the width of the content is measured there.
    if (pageType === "landing" || heroLanding) {
      const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
      await page.goto(url, { waitUntil: "networkidle" });
      await page.waitForTimeout(800);
      rows.push(contentWidthRow(await page.evaluate(contentWidth)));
      await page.close();
    }
  } finally {
    await browser.close();
  }
  return { ...report(rows), page: pageType };
}

/** The JSON that rubric.mjs reads: every row with its stable id. */
export function toJson({ url, page, rows, failed, warned }) {
  return { url, page, checkedAt: new Date().toISOString(), failed, warned, rows };
}

if (process.argv[1] && (import.meta.url === `file:///${process.argv[1].replace(/\\/g, "/")}` || import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop()))) {
  const opts = args(process.argv.slice(2));
  if (!opts.url) {
    console.error("usage: node check-layout.mjs --url <url> [--widths 1440,390] [--laptops 1366x768,1536x864|none] [--tools <asset-tools.json>] [--manifest <asset-manifest.md>] [--root <dir>] [--slice] [--out <file>] [--json <file>] [--channel chrome]");
    process.exit(2);
  }
  let playwright = loadPlaywright(opts.playwright);
  if (opts.storage) {
    /* Penyesuaian proyek Jangkar: setiap konteks dan halaman membawa sesi masuk panel. */
    const withState = (o = {}) => ({ storageState: opts.storage, ...o });
    const launch = playwright.chromium.launch.bind(playwright.chromium);
    const chromium = Object.create(playwright.chromium);
    chromium.launch = async (o) => {
      const browser = await launch(o);
      const newPage = browser.newPage.bind(browser);
      const newContext = browser.newContext.bind(browser);
      browser.newPage = (o2) => newPage(withState(o2));
      browser.newContext = (o2) => newContext(withState(o2));
      return browser;
    };
    playwright = { ...playwright, chromium };
  }
  const result = await checkLayout({ ...opts, playwright });
  console.log(result.text);
  if (opts.out) writeFileSync(opts.out, `${result.text}\n`);
  if (opts.json) writeFileSync(opts.json, `${JSON.stringify(toJson({ url: opts.url, ...result }), null, 2)}\n`);
  process.exit(result.failed ? 1 : 0);
}
