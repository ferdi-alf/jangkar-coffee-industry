---
name: form-layout
type: reference
scope: global
version: 0.3.0
status: draft
description: Form rules a project reads from its synced copy - inputs, selects with rich options, file dropzone states, the upload flow on the client, field layout pairs per container, and validation behavior.
depends_on: [ui-behavior, upload-backend, writing-and-visual-style]
stacks: []
verification: "packages/ui-react tests for input, search-select, upload, and form-layout pass, and every row of the layout table has a catalog preview"
components: [input, search-select, upload, form-layout]
---

# Form layout

The form rules from `PLAN.md` (section "Frontend: Form System"), in the copy that projects receive through the sync. When the two differ, this file wins and PLAN is updated. Behavior of the individual components is in `references/frontend/ui-behavior.md`; upload security on the server is in `references/backend/upload.md`.

## Inputs

- `PasswordInput`: the eye toggle is a `type="button"` with an `aria-label`. Use the right `autocomplete` (`current-password`, `new-password`).
- `NumericInput`: never `type="number"` (spinner, the mouse wheel changes the value, `e` is accepted). Use `type="text"` with `inputMode="numeric"` or `"decimal"` and sanitize.
- `MoneyInput`: thousands separators while typing ("Rp 1.500.000"); the value sent is an integer.
- `PhoneInput`: a searchable country code select with flags (by name, code, or dial code), then the number. Store E.164 (+62812...), normalize a leading 0, validate with libphonenumber-js.
- Few static options (an enum such as role or status, about 7 or fewer): a plain select, radio group, or segmented control.
- `SearchSelect` for many records from the database: a search bar on top, the list below, initial suggestions before typing, server search with a 300 ms debounce and a limit of 20, loading, empty, and error states, keyboard navigation.
- `MultiSelect`: the same, with chips. Creatable mode for hashtags, no duplicates, Backspace removes the last chip, an optional maximum.

## Leading icons

Every single-line input carries an icon on the left that names what it holds (`icon` prop on `Input` and `NumericInput`; `PasswordInput` has a padlock by default). A textarea has none. `MoneyInput` shows its currency prefix and `PhoneInput` its flag and country code in that place, so they need no extra icon.

Mapping (contoh: pick the icon that matches the meaning, from the project's icon set or lucide-react):

| Field holds | Icon |
| --- | --- |
| Email | envelope (`Mail`) |
| Phone number without `PhoneInput` | phone (`Phone`) |
| A person's name, username | user (`User`) |
| Search | magnifier (`Search`) |
| Date, date range | calendar (`CalendarDays`) |
| Time, duration | clock (`Clock`) |
| Money | currency (the `MoneyInput` prefix) |
| URL, link | link (`Link2`) |
| Password | padlock (`LockKeyhole`, the default) |
| Address, location | map pin (`MapPin`) |
| Code, number, ID | hash (`Hash`) |

## Options by data type

| Data | Option row and picked value |
| --- | --- |
| User | Round avatar on the left (photo, or colored initials), full name, and a smaller dimmer second line with the email or role |
| Image | Small thumbnail on the left, title on the right |
| File | File type icon on the left, title on the right |

The picked value shows the same content as its option row (avatar, logo, or file icon, name, second line), not only text (`renderValue`). A select with avatars is at least 20 rem wide.

File type icon colors come from tokens: PDF red, XLS/XLSX/CSV green, DOC/DOCX blue, PPT/PPTX orange, ZIP/RAR yellow, video purple, audio pink, others gray.

## FileDropzone

| State | Look |
| --- | --- |
| Idle | Dashed border, centered icon (image icon when `accept` is images only, file icon otherwise), accepted types, maximum count, maximum size |
| Drag over | Border and background change, text "Lepaskan file di sini" |
| Uploading | The item pulses softly in opacity |
| Done | The item shows in full; hovering shows an X button at the top left |
| Failed | The item is marked red with a retry button |
| Disabled | Lower opacity and `cursor-not-allowed` |

- A single image or avatar opens a dialog to position, zoom, and rotate before uploading. The frame follows the field: a circle for avatars, 1:1 for square fields, 16:9 by default. Upload starts on Simpan; Batal cancels.
- Single mode: the preview replaces the placeholder inside a container of fixed height, the image fits with `object-contain`, the file name sits below. A non-image file shows its type icon and name.
- Bulk mode: items line up below the drop area inside the same parent, with shorter names and an X on each.
- Avatar variant: 1:1 and `rounded-full`.
- Names: always the original name from the server metadata. Truncate the name part with CSS and keep the extension visible (`shrink-0`). Fallback limits: 40 characters for single, 20 for bulk. Handle double extensions (`.tar.gz`) and files without one.

## Upload flow on the client

1. Each file uploads on its own, before the main form is sent.
2. The server answers `{ id, original_name, mime, size, kind, url }`, never a raw path.
3. The main form sends `upload_ids`, never paths.
4. Submit stays disabled while an upload runs or a required upload failed.

One toast per batch, updated through the same id: "Mengunggah gambar..." then success or failure; for bulk "Mengunggah N gambar" with "Berhasil x · Gagal y" updated per file. The word is "gambar" when every file is an image, otherwise "file". Counts come from the browser promises (`Promise.allSettled`), not SSE. Failed items stay with a retry button.

Removing: a temporary upload not yet attached disappears at once and its DELETE runs in the background (failure brings it back with an error toast). A file already attached in an edit form is only marked for removal and is removed when the form is saved.

## Field layout

Every field is full width by default. Width follows the container (CSS container queries), not the screen. Containers: `modal` (narrow), `drawer` (wide), `page` (wide).

| Pattern | Ratio | Allowed in | Notes |
| --- | --- | --- | --- |
| Country code + phone number | 20/80 | Everywhere, including modal and mobile | The code is a SearchSelect with flags |
| Currency + amount | 20/80 | Everywhere | |
| Number + related text (count + note) | 20/80 | Everywhere | |
| Value + unit (10 kg, 30 menit) | 80/20 | Everywhere | |
| Date from-to | 50/50 | Everywhere, including modal | |
| Time or day from-to | 50/50 | Everywhere, including modal | |
| Number range min-max | 50/50 | Everywhere | |
| Latitude + longitude | 50/50 | Everywhere | |
| General pairs (full name + username, email + organization, password + confirmation) | 50/50 | Drawer and page only | Stacked in a modal and on mobile |
| City + postal code | 70/30 | Drawer and page only | |
| File + fields (`MediaFieldGroup`) | Media side = height of the field column | Drawer and page only | Square media only, always on the left; 2 or 3 stacked fields beside it (`beside`), whichever leaves no empty space; other fields go below, full width or 50/50 |

Media rules:

- `MediaFieldGroup` is only for 1:1 media: avatar, logo, icon. The component has no option to put the media on the right, and it sizes the square to the height of the fields beside it.
- An image with a free ratio (a question picture, a banner, a cover) never sits beside fields. It takes a full-width dropzone above the other fields.

Build these with the ui-react layout components (`FieldPair`, `MediaFieldGroup`, `TranslatableGroup`, `BulkFieldArray`), not with a hand-written grid: the components hold the ratio, the side, and the container rule.

`TranslatableGroup`: one container with language tabs on top (Indonesia, English) holding only the translated fields (title, description, tags, SEO meta). Fields that are not translated sit outside it. A tab shows a red dot when it holds an error. Required languages are decided at kickoff.

## Validation and state

- Server validation is the source of truth; client validation is for comfort.
- Dotted error keys (`questions.2.options.0.text`) map straight to field paths.
- A failed submit scrolls to the first error in DOM order, focuses it, and opens the tab or accordion that holds it.
- `BulkFieldArray`: add, remove, and duplicate rows, numbering, collapsible groups, an error badge per group, a summary such as "3 baris bermasalah", and a scroll to the first group with an error.
- Bulk create on the server runs in one transaction (all or nothing). Partial results are for import flows only.
- Warn before closing a form with unsaved changes.
- Prevent double submit: the button is disabled and shows a spinner while the request runs.
