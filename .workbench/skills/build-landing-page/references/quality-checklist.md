# Landing page quality checklist

Every item gets "ok", or "gagal: {reason and fix}", in the feature spec. Checks marked ⚙ are covered by the ui-react landing tests for the sections themselves, but must still be confirmed for the page as assembled.

## Message

- [ ] One primary action, visible in the header and hero, repeated at the end.
- [ ] The h1 states the visitor's outcome in their words; it is understandable without the rest of the page.
- [ ] Every section answers a visitor question from the pattern.
- [ ] The layout check of `skills/visual-qa/SKILL.md` (step 2) reports no `gagal` at 1440 and 390 px.
- [ ] The main sections come from the content that can be shown (usually four or more, not counting the header, the footer, or any decorative band); on a multi-page site the home page shows a short version of each important page with a link to it.

## Structure and navigation

- [ ] One-page site: the header links every main section except the footer, in page order; multi-page site: it links every page.
- [ ] The phone menu holds the same links; on a one-page site the active link follows the scroll.
- [ ] No label, ribbon, marquee, badge strip, or decorative band on the edge between the hero and the next section. A sculpted edge, and the main action in a tab of that edge, are fine.
- [ ] No card carries a sequence number ("01", "02"); card sections with different content use different card anatomies.
- [ ] The main button stands out: at least 3:1 against the background behind it, its text at least 4.5:1.
- [ ] No invented testimonials, logos, numbers, certifications, or urgency.

## Responsive

- [ ] Checked at 360, 768, 1024, and 1440 px wide; no horizontal scroll at 360 px.
- [ ] Tap targets at least 40 × 40 px; the mobile menu opens, closes with Escape, and closes after choosing a link ⚙.
- [ ] Text never smaller than 14 px; line length at most ~75 characters.
- [ ] Tables (schedules) scroll inside their container on mobile ⚙.

## Accessibility

- [ ] One h1, no skipped heading levels, `header` / `main` / `footer` landmarks ⚙.
- [ ] Every image has `alt` (empty only for decorative images); illustrations built from shapes have `role="img"` and a label ⚙.
- [ ] Contrast: the chosen style passes `npm run check:styles`. Text over photos was checked by eye or with a contrast tool, because the checker cannot see images.
- [ ] Keyboard: every link, button, FAQ item, and pricing toggle is reachable and shows a focus ring ⚙.
- [ ] `prefers-reduced-motion` respected for any animation added in the project.
- [ ] Language set (`<html lang="id">`), page title and meta description written.

## Performance

- [ ] LCP element is the hero h1 or the hero image. The image is passed through `Hero image` (eager, `fetchpriority="high"`, explicit width and height) ⚙, in WebP or AVIF, with a `srcset` that reaches twice its display width and no loss visible at 100%; it is preloaded instead of shrunk (`references/frontend/visual-assets.md`, Quality first, then loading).
- [ ] All other images lazy with explicit size (`LandingImg`) ⚙. No layout shift when they load.
- [ ] At most 2 font families and 3 weights; fonts preloaded or served by the framework's font loader.
- [ ] No map or video iframe above the fold; maps open by link.
- [ ] Blur (glass, liquid glass) limited to header, cards, and hero. Scrolling stays smooth on a mid-range phone.
- [ ] Lighthouse (mobile) Performance and Accessibility ≥ 90, or each lower score has a recorded reason.

## SEO and sharing

- [ ] Unique `<title>` and meta description with the business name and location (local businesses).
- [ ] Open Graph title, description, and image (1200 × 630).
- [ ] Contact details as text (not only in images), so search engines and screen readers read them.
