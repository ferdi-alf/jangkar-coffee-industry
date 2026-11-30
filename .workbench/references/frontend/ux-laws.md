---
name: ux-laws
type: reference
scope: global
version: 0.1.0
status: draft
description: UX laws and user behavior as concrete design checks - choice and complexity, targets, familiarity, grouping, emphasis, memory, speed, aesthetics, the biases a page may use honestly, and the dark patterns it never uses - plus usability metrics for evaluating a result.
depends_on: [design-intelligence, writing-and-visual-style]
stacks: []
verification: "A self-critique that uses this reference names, for each law that applies to the page, the element it checked and the result; no page built with it uses a dark pattern"
---

# UX laws

Well-known findings about how people use interfaces, written as checks the AI can run on its own design (step 6 of the design reasoning chain in `references/frontend/design-intelligence.md`, and `skills/design-composition/references/visual-review.md`). Collected after Ferdi pointed at uxhints.com (2026-11-06); the text here is the workbench's own.

## Choice and complexity

- **Hick's law:** decision time grows with the number and similarity of choices. Check: one primary action per screen, at most about seven top-level navigation items, long option lists grouped or searchable.
- **Occam's razor:** among designs that work equally well, the simpler one wins. Check: every element passes the meaning test (`references/frontend/visual-composition.md`); remove what serves no purpose line.
- **Tesler's law (conservation of complexity):** some complexity cannot be removed, only moved. Check: move it to the system (defaults, formatting, validation), not to the visitor.
- **Law of the hammer:** a familiar tool used for every problem. Check for the AI itself: one card anatomy, one hero composition, or one effect used everywhere is this law at work (`references/patterns/visual-patterns.md`).

## Targets and motion

- **Fitts's law:** the time to reach a target depends on its size and distance. Check: touch targets at least 44 px, the main action large and near where the eye and thumb already are; destructive actions away from frequent ones.
- **Doherty threshold:** people stay engaged when the system answers within about 400 ms. Check: feedback on every press at once (pressed state, spinner, optimistic update); long tasks show progress.

## Familiarity

- **Jakob's law:** people expect a site to work like the others they know. Check: logo top left goes home, navigation where it usually is, a cart or menu icon where people look for it; surprise belongs to the visual idea, not to how basic controls work.
- **Baby duck effect:** people stay loyal to the first way they learned. Check: in a redesign, keep the controls and the places users already know (`design-intelligence.md`, the inventory of the existing product).

## Grouping and emphasis

- **Proximity, similarity, common region:** things close together, alike, or inside one boundary read as one group. Check: the space inside a group is smaller than the space between groups; related controls share a style and a container.
- **Von Restorff (isolation effect):** the item that differs is remembered. Check: one emphasis per region (the highlight card, the primary button); when everything is emphasized, nothing is.
- **Serial position:** first and last items are remembered best. Check: the most important navigation items at the ends; the promise in the hero and the action repeated at the end of the page.

## Memory and progress

- **Miller's law and chunking:** people hold a few chunks at once. Check: break long content into groups of three to five, phone numbers and codes into chunks, long forms into steps.
- **Goal-gradient effect:** people speed up as a goal gets closer. Check: show progress in multi-step tasks, start the bar slightly filled when the first step is done.
- **Zeigarnik effect:** unfinished tasks stay in mind. Check: show what is left (a checklist, a saved draft) so people come back.
- **Peak-end rule:** an experience is judged by its peak and its end. Check: the signature moment and the last screen of a flow (success, the closing section) get the most care.

## Aesthetics

- **Aesthetic-usability effect:** people see attractive designs as easier to use and forgive small problems. Check: it never excuses a failed rubric item; a beautiful page with a hidden button still fails.

## Biases a page may use honestly

- **Social proof:** real reviews, real customer counts, with consent. Never invented (`skills/build-landing-page/SKILL.md`, step 5).
- **Anchoring:** the first number seen frames the rest. Allowed: a real original price next to a real discount.
- **Default effect:** people keep the default. Allowed: the option most people need preselected; never a paid add-on or a consent.
- **Framing and loss aversion:** the same fact told as a gain or a loss. Allowed when the fact is true and complete.
- **Scarcity:** only when the limit is real (stock, an end date the client confirms).

## Dark patterns: never

Fake countdowns or stock counts, preselected paid extras or consents, confirmshaming ("Tidak, saya tidak mau hemat"), hidden costs revealed at the end, cancellation harder than sign-up, disguised ads, nagging that cannot be dismissed. A request for one goes back to Ferdi as a conflict with this rule.

## Measuring usability

For evaluating a built product, and for Ferdi's real project tests (`docs/evaluations/`):
- **SEQ (Single Ease Question):** after a task, one question on a scale of 1 to 7, "How easy was it?". For the workbench tests: "How easy was it to get the design you wanted?".
- **SUS (System Usability Scale):** ten standard statements, a score from 0 to 100; about 68 is average.
- **NPS:** how likely people are to recommend, from 0 to 10; promoters minus detractors.
- **HEART:** happiness, engagement, adoption, retention, and task success, each with a goal, a signal, and a metric, chosen before launch.
