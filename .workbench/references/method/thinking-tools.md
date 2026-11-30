---
name: thinking-tools
type: reference
scope: global
version: 0.1.0
status: draft
description: Thinking tools the AI uses at fixed points of the workbench - Zwicky box to generate directions, decision matrix to recommend one, abstraction laddering for the purpose, inversion and six perspectives for self-critique, Minto pyramid for reports, ladder of inference for references, issue tree and Ishikawa for root causes, impact-effort for priorities, second-order thinking for costs later.
depends_on: [design-intelligence]
stacks: []
verification: "A direction record built with these tools shows the Zwicky box the directions came from, the decision matrix behind the recommendation, and the inversion list of the self-critique; an evaluation shows its root-cause tree and the impact-effort order of the fixes"
---

# Thinking tools

Structured ways of thinking, placed at the points of the workbench where an AI tends to guess. Collected after Ferdi pointed at untools.co (2026-11-06); the text here is the workbench's own. Each tool says where it is used; it is a step to do, not a reading list.

## Generating and choosing

### Zwicky box (morphological box)

Generates varied options by combining attribute values systematically instead of waiting for inspiration.

Where: `skills/design-direction/SKILL.md`, step 4, and creative mode, step 2. Write a table whose rows are the decision dimensions (composition, background or stage, typography, surface, image strategy, motion, signature touch) and whose cells are three to five values each, taken from `references/patterns/visual-patterns.md` and the style words. Each direction is one path through the table; two directions share at most half of their values, and a path that matches a reference on more than two main dimensions fails the copy check. The box goes into `direction.md`.

### Decision matrix

Scores options against weighted criteria so the recommendation has a reason that can be checked.

Where: the recommendation at the direction gate. Criteria and weights: fit to the purpose lines (3), fit to the style words (2), expected rubric score (2), asset load on Ferdi (1), performance cost (1), risk (1). Score each direction from 1 to 5, multiply, and recommend the highest; write the matrix in `direction.md` and one line about it in the gate message. A close result is said honestly ("A dan B hampir sama; A lebih cocok dengan tujuan").

### Abstraction laddering

Moves up ("why?") and down ("how?") from a request to find its real level.

Where: the purpose lines (`design-intelligence.md`, "Purpose first"). Ask "why" until the business goal appears ("landing page" leads to "visitors understand they can design their own tee and want to try"), then "how" down to sections and the hero. A request that sounds like a feature ("buat 3D") is laddered up before it is built.

### First principles

Breaks a problem into facts that cannot be reduced and rebuilds from them.

Where: when a pattern does not fit the product. Start from what the visitor must see, understand, and do, then choose forms from "From content to form" (`references/frontend/visual-composition.md`).

### Second-order thinking

Asks "and then what?" about a decision.

Where: the asset plan and creative techniques. A heavy effect also means a still version, a phone version, longer loading, and maintenance; generated images mean work for Ferdi now and replacements later.

## Checking your own work

### Inversion

Asks how the work would fail instead of how it succeeds.

Where: step 6 of the design reasoning chain (self-critique). Before the gate, list three concrete ways the page fails a visitor ("on a phone the button falls under the fold", "the twin particles hide the shirt", "the FAQ column stays empty"), check each with the layout check (`skills/visual-qa/scripts/check-layout.mjs`) or the rubric, and fix what is true. The lessons of `docs/evaluations/` are the first source of failure ideas.

### Six perspectives (after Six Thinking Hats)

Looks at one result from separate angles, one at a time.

Where: the self-critique and `skills/design-composition/references/visual-review.md`. The angles: the visitor on a phone with little time; the brand and its character words; accessibility (contrast, keyboard, reduced motion); performance (LCP, frame rate); the copy read aloud; and Ferdi's rules (`rules/global/writing-and-visual-style.md` and the evaluations). One line per angle.

### Ladder of inference

Shows how a conclusion climbs from observed data through assumptions.

Where: reference analysis (`skills/reference-analysis/SKILL.md`): every finding stays at its rung, observed, inferred, or unknown; a screenshot never proves motion.

## Reporting

### Minto pyramid

Puts the answer first, then the grouped reasons, then the details.

Where: every gate message and report to Ferdi. Start with the recommendation or the verdict in one sentence, then two or three reasons, then the details and the open questions. Ferdi should be able to stop reading after the first line and still know what to decide.

## Finding causes and priorities

### Issue tree and Ishikawa diagram

Break a problem into its possible causes, branch by branch.

Where: evaluations of real projects and the learning loop (`docs/learning-loop.md`). For each finding, walk the branches before naming the class A, B, or C:
- the rule exists but was ignored;
- the rule is missing;
- the rule is ambiguous or too narrow;
- the check is missing (only screenshots, no measurement);
- the workbench's own rule pushed the wrong way;
- the model or the effort was the limit.

### Impact-effort matrix

Sorts fixes by how much they help against how much they cost.

Where: ordering the tasks of an evaluation and the fixes of a polish pass. High impact and low effort first; high impact and high effort planned as their own task; low impact items dropped or batched. Write the quadrant next to each task.
