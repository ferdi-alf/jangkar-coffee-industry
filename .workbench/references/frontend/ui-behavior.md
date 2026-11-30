---
name: ui-behavior
type: reference
scope: global
version: 0.10.0
status: draft
description: Behavior rules for the ui-react building blocks that Ferdi reviewed - overlays (bottom sheet, side drawer, dialog), scrollbars, selects with rich values, icon containers, table row actions, and illustrated states.
depends_on: [motion, navigation-and-loading, writing-and-visual-style]
stacks: [laravel-inertia-react, nextjs-go, nextjs-express]
verification: "packages/ui-react tests pass (drawer, bottom-sheet, search-select, icon-badge, data-table, states) and the catalog dashboard preview shows each rule"
---

# UI behavior

What every screen built with `@workbench/ui-react` does. When a project does not use the package, implement the same behavior.

## Overlays

Choose the container from the amount and the shape of the content (Ferdi's names in quotes):

| Container | Use for | Not for |
| --- | --- | --- |
| `SideDrawer` full ("drawer side full", the default) | Details rich in relations, long forms, steppers, and views that work like a page (with a breadcrumb) | Short confirmations |
| `SidePanel` ("drawer side tidak full") | Data read top to bottom like a receipt or an invoice, plus one small extra such as a history chart | Much data or many relations |
| `BottomSheet` ("drawer bottom") | A short detail with at most three sections, a preview | Forms |
| `Dialog` ("modal", "dialog") | Short forms, confirmations | Long content |

When in doubt between SidePanel and SideDrawer, take the full SideDrawer. A `DetailDrawer` is a SideDrawer that loads its record after it opens; give it the size that this table picks.

| Overlay | Rule |
| --- | --- |
| BottomSheet | Full width on every screen, 85% of the height, handle to drag it closed. Only its body scrolls. Its content (header, sections, footer) is centered at `max-w-6xl` so lines stay readable on desktop. For viewing, never for forms (ADR-0022). |
| SideDrawer | Slides in from the right and stops at the sidebar edge (`--workbench-sidebar-width`, set by the app sidebar). Below `lg`, where the sidebar is hidden, it covers the full width. The header spans the drawer: back button at the left edge, title centered. A `full` drawer keeps its body and footer at `max-w-6xl`. Opening a drawer does not change the URL (`useDetailState`, ADR-0026). Opens at once with a skeleton (`references/frontend/navigation-and-loading.md`). |
| SidePanel | The same behavior as SideDrawer in one narrow column (`max-w-xl` on desktop). |
| Dialog | Short forms and confirmations; pops in. |
| Mobile sidebar | Slides in from the left. |

- Overlays render inside the style wrapper (`OverlayRoot`), so they use the active style, palette, and font.
- The browser or Android back button closes the top-most overlay without leaving the page or touching the URL; a form with unsaved changes asks first (`useCloseOnBack`, ADR-0026).
- Enter animations are keyframes on mount (`references/frontend/motion.md`).
- Layers come from tokens, never from numbers: content, then the sticky header and sidebar (`--z-sticky`), then overlays (`--z-overlay`), toasts (`--z-toast`), and tooltips (`--z-tooltip`). A page or component never writes `z-50` or `z-[9999]` on something that floats; local stacking inside one component (a sticky table column) is the only exception.
- Inside the overlay layer the order follows the order of opening, not the kind: the overlay opened last is on top (`useOverlayLayer`), so a drawer opened from a dialog covers it, and a select opened inside that drawer covers both. Escape and a backdrop click close only the top overlay, focus returns to the overlay below, and the page stays scroll-locked until the last overlay closes.
- A full `SideDrawer` that works like a page of its own (proctoring, an editor) shows a breadcrumb above its title: `breadcrumb={<Breadcrumbs navigation={menu} extra={[...]} />}`, the same menu config as the sidebar, for example "Ujian / Pengawasan / UTS Fisika". It still slides in over the page it was opened from and keeps no URL (ADR-0026); content that should be a real page is a page, with the shell breadcrumb.

## Fields

- Every field has a label above it and a placeholder inside it: an example of the format or a short prompt. The placeholder never replaces the label.
- Example names are generic (John Doe, Jane Doe, john@example.com), never Indonesian names or real people. Prompts read "Masukkan nama lengkap Anda", "Pilih kota", "Minimal 8 karakter".
- Text fields and selects carry the `field-control` class (ui-react adds it). Recipes size and round only `field-control`; checkboxes, radios, switches, sliders, and segmented groups keep their own size and shape.

## Dropdowns

- Select options, multi-select lists, and menus open in the overlay portal (`AnchoredPanel`), never inside their parent, so no `overflow` or neighboring card clips or covers them.
- They open below the field when there is room and above it near the bottom of the viewport; their height shrinks to the space available; they follow scroll and resize.

## Uploads

- A single image (avatar, cover, product photo) opens a dialog to move, zoom, and rotate it before anything uploads. The frame follows the field: a circle for avatars, 1:1 for square fields, 16:9 by default (`cropAspect` to change).
- The dialog has Batal and Simpan. Batal leaves the field as it was; Simpan crops in the browser and uploads the result. The server still validates type and size.
- The dialog opens above a form dialog or drawer that holds the field (`Dialog stacked`).
- A crop button on the uploaded image opens the dialog again with the original image.
- Bulk uploads and non-image files upload at once, without the dialog.

## Phone numbers

- The country picker shows the flag and dial code once picked (`+62` with the flag); the list shows flag, name, and code.
- Flags are emoji rendered with the `flag-emoji` class, which falls back to the Twemoji flag font from the design system where the OS has no flag emoji (Windows).

## Focus

Focus rings are thin in every style: 2 px at 30% of the ring color (`focus-visible:ring-2 ring-ring/30`), one color, no glow. Soft-bento fields use the same ring. Liquid-glass fields have no ring: focus is a 1 px neutral edge along the glass.

## Accessibility

Target WCAG 2.2 level AA. ui-react components already meet these; custom UI in a project checks them (adapted from the ECC `frontend-a11y` and `accessibility` skills, MIT).

- Every field has a visible label connected to it (`Field` does this); placeholders are examples, never the label.
- Errors are tied to their field (`aria-describedby`, `aria-invalid`) and announced; the first invalid field gets focus after submit.
- Anything clickable is a `button` or a link. No `onClick` on a `div` or `span`.
- Icon-only buttons have an `aria-label` and a tooltip (row actions, toolbar buttons).
- Decorative icons and illustrations are `aria-hidden`; images that carry meaning have `alt` text.
- Everything works with the keyboard: Tab order follows the layout, Escape closes overlays, arrow keys move in menus, lists, and tabs.
- Overlays trap focus while open and return it to the control that opened them.
- Status changes the user did not trigger by focus (toasts, upload progress, saved states) are announced through a live region.
- Text and icons meet the contrast of the style contract (`npm run check:styles` checks the tokens); color is never the only signal for status.
- Targets are at least 24 by 24 px; rows and buttons in touch layouts at least 44 px high.
- Motion follows `prefers-reduced-motion` (`references/frontend/motion.md`).
- Check a new page with the keyboard only and with the browser's accessibility tree before calling it done.

## Scrollbars

Thin everywhere: a 4 px thumb, no track, no arrows, a stronger thumb on hover (`design-system/styles/base.css`). Never hide the scrollbar in an app; it is the only scroll cue on desktop.

## Selects

- A picked item looks the same in the closed field as in the list: avatar or logo or file icon, name, and second line (email, role, size). `SearchSelect` uses `renderValue`, which defaults to `renderOption`.
- The clear button takes the chevron's place, so the picked item keeps the width; the full label is in the field's `title`. Give a select with avatars at least 20 rem.
- MultiSelect chips use a small version (`<UserOption size="sm" … />`).
- A select of people always passes `entity="user"` (with `getUser` when the record uses other field names). The rows and the picked value then show the avatar (photo, or colored initials from `Avatar`), the full name, and the email or role without a hand-written renderer. A people select that renders only the name is a defect.
- Option rows by data type: person (avatar, name, email), image (thumbnail, title), file (type icon, title).

## Icons

`IconBadge` variants, used in the sidebar, stat cards, card headers, and list rows:

| Variant | Look | Typical use |
| --- | --- | --- |
| `plain` | Icon only, tone color | Sidebar items, inline labels |
| `muted` | Tone icon on a neutral dim background | Neutral cards, settings rows |
| `soft` | Tone icon on a dim background of the same tone | Stat cards (default) |
| `solid` | White icon on the full tone | The one emphasized stat, brand mark |
| `outline` | Tone icon in a thin ring | Secondary stats, quiet lists |

Shape `auto` (default) lets the visual style decide the shape and material: flat in minimalism, a raised disk in neumorphism, a clay tile in claymorphism, glass in glassmorphism and liquid glass, a circle in soft-bento (the "Icon badge" row of each recipe). Pass `rounded` or `circle` only when a layout needs one fixed shape. Keep one variant per row of cards, except one emphasized card.

Tone: `primary` (the default) for every decorative badge, in every row and on every page. Use `success`, `warning`, `destructive`, or `info` only when the badge states that meaning (a status, a threshold result, an error), never to tell cards apart (`rules/global/writing-and-visual-style.md`, Visual 4).

## Tables

- Row actions are icon buttons visible in every row, each with a tooltip and an `aria-label`. No "⋯" menu by default; a page may set `maxInlineActions` when a row has many actions.
- Destructive actions are red and confirm through `useConfirm`.
- A row click opens the detail drawer; action clicks never trigger the row click.

## Layout

- Split rows (one block beside a stack): equal heights, content that grows to fill them, no half-empty panel. Rules in `references/frontend/composition.md`, section Split rows. Every horizontal group is a `SectionRow`.
- A panel whose content can grow while the page is open (live log, activity, notifications) or can be empty is a `DataPanel`: its height is fixed from the first render, rows that do not fit scroll inside it, and its loading, empty (`EmptyState` in the middle), and error states are built in. Never let such a panel grow with its data (`max-h` plus "muat lebih" is not enough).

## States

- Empty, no results, no access, and error blocks show an illustration, never an icon. The illustration rises once and reacts to hover or focus; its accents use the project palette.
- Pick the illustration that fits the page (`EmptyState illustration`, `DataTable empty.illustration`):

  | Page | Illustration |
  | --- | --- |
  | Orders, cart, products | `cart` |
  | Reports, analytics | `chart` |
  | Tasks, documents, notes | `clipboard` |
  | Transactions, balance, payments | `wallet` |
  | Users, team, customers | `users` |
  | Messages, inbox | `inbox` |
  | Notifications | `bell` |
  | Schedule, events, bookings | `calendar` |
  | Images, media | `gallery` |
  | Files, uploads | `upload` |
  | Anything else | `empty` (folder) |
  | No search or filter results | `search` (automatic in `FilterEmptyState`) |
  | No access | `locked` (automatic in `NoAccessState`) |
  | Failed to load / offline | `error` / `offline` (`ErrorState illustration`) |

- Every state has a title, one sentence, and at most one action. The create action shows only when the server says the user may create.
- Skeletons are shaped like the content they replace.
