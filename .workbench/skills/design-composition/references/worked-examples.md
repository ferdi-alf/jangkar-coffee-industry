# Worked examples

These are examples of reasoning, not templates. Each shows how content leads to relationships, relationships to directions, and directions to a choice. Do not reuse a form from here unless the content in front of you has the same relationships, and even then change it to the project's identity (`references/frontend/visual-composition.md`, "Variety across projects"). Two of them come from things Ferdi pointed at; they were chosen because the reasoning is clear, not because the result is the target.

## 1. Technology stack on a developer portfolio

**Content:** ten technologies the developer uses, and the developer's name or mark.

**Relationships:** the technologies come in pairs (a language and its framework, a datastore and the tool that runs it), and all of them meet in one person. Two relationships: pairs, and one center with members. Skill level is not a relationship in this content; there is no honest number for it.

**Directions**
- A. **Network with a center.** Pairs on the left and right, each joined to a mark in the middle by a line; light travels along the lines into the center. Shows both relationships at once.
- B. **Paired rows.** Each row is a pair joined by a short bridge, rows grouped by area (frontend, backend, infrastructure). Calmer, easy on mobile, but the "one person" relationship disappears.
- C. **Orbit.** The mark in the center, technologies on rings by area. Shows the center but loses the pairs.

**Choice:** A for a portfolio, because the section's message is "these tools come together in me" and A is the only one that shows pairs and the center. B would be right for a team page or a services page, where there is no single center.

**Technical notes that carry over to any connector layer**
- Measure endpoints from the element boxes relative to the container; recompute in a `ResizeObserver`, debounced, and skip when the paths did not change.
- Start each line at the edge of the source circle and end it under the center mark, which sits on a higher layer, so the line reads as entering it.
- Three layers per line: a neutral wire that is always there, a one-shot highlight on entrance, and an ambient pulse run by SVG `<animate>` and paused off screen.
- Mobile: the left and right columns become one list; each row keeps a short connector to a spine that ends at the mark at the top or bottom.
- Still tier: everything connected and lit, nothing moving.

**What not to copy:** the left and right symmetry, the beam style, the travelling light. A project with no pairs has no reason for this layout.

## 2. A dashboard that feels monotonous

**Content:** a team app home with members, a time stat, an impact chart, a statistics block, an upcoming event, an upgrade offer, recent videos, and notifications.

**Relationships:** one primary message for this user right now (invite teammates), several equal-weight summaries, and one commercial offer. Hierarchy is the relationship: one thing matters most, one is different in kind (the offer), the rest are peers.

**Directions**
- A. **Color break plus sculpture.** The primary message becomes a wide banner in a low-chroma tint of the brand color, with a large soft 3D object bleeding off its right edge. The offer gets a tall tile with a second object in the same material. Every other block stays neutral.
- B. **Typographic emphasis only.** The primary message gets a large heading and an inverted (dark) tile; no illustration. Faster to build, no asset needed, but less warmth.
- C. **Background field.** A soft wash behind the whole grid. Fails the meaning test: it makes everything louder and nothing more important.

**Choice:** A when the product wants a friendly identity and assets can be produced; B when assets are not available yet (B can ship now, and A's objects arrive through an asset request). C is rejected.

**What not to copy:** the lavender, the flower and spiral shapes. The reasoning is "one tinted block for the most important message, one object family for warmth, everything else neutral".

## 3. Class detail in a school admin app

**Content:** a class with its homeroom teacher, academic year, status, number of students, exams held, subjects, and the student list.

**Relationships:** identity and summary at the top, then a large member list. Hierarchy, plus one center (the class) with members (students).

**Directions**
- A. **Header plus list.** An identity header (name, year, teacher, status), a row of three stat blocks, then the student table. Plain and fast to scan.
- B. **Center with members.** The class as a node with students around it. Wrong for this content: 36 students in a radial layout cannot be scanned, sorted, or searched.

**Choice:** A. This example exists to show that most app screens do not need decoration; the composition work is choosing what goes on top and which one stat, if any, gets emphasis. Use `skills/design-composition` here only if the spec gives the page a visual brief; otherwise the feature loop and `composition.md` are enough.

## 4. "How it works" for a waste bank service

**Content:** four steps: sort the waste at home, bring it to the collection point, it is weighed and recorded, the balance can be withdrawn.

**Relationships:** a process in order, and a change of state (waste becomes value).

**Directions**
- A. **Numbered steps on a line.** Four steps on one horizontal line on desktop, a vertical line on mobile; the line fills as the user scrolls.
- B. **Transformation strip.** Each step is a card whose illustration changes material from left to right (a mixed bag, sorted bins, a scale, a coin), so the change of state carries the story; no connector line.
- C. **Single number focus.** One large example ("5 kg plastik = Rp ...") with the steps as small text. Strong, but only with real prices from the client.

**Choice:** B if the illustrations can be requested as one set (one asset request, shared style block), because it shows the state change, which is what makes the service attractive. A as the fallback that ships without assets. C only after the client confirms prices; otherwise the number would be invented.

**What not to copy:** nothing here is circuit-like, and that is the point: a process with a state change does not need beams.

## 5. When the answer is no decoration

**Content:** a short contact section: one sentence, a WhatsApp button, an address, opening hours.

**Relationships:** none beyond one primary action.

**Direction:** large type, generous space, one button in the brand color, the address and hours as plain text. Any line, orbit, or illustration would fail the meaning test. The composition skill's job here is to say so and keep the section quiet, which also gives the louder sections around it more contrast.
