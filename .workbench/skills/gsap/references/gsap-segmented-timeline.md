# A segmented timeline with GSAP ScrollTrigger

**Workbench-authored** (0.36.0), not part of the imported GreenSock skills (`../NOTICE.md`). It builds the segmented timeline of `references/frontend/scroll-journey.md` (ADR-0054) with GSAP: scrub, play with the scroll lock, hold, and snap. Every GSAP API named here is documented in the imported references beside it (`gsap-scrolltrigger.md`, `gsap-timeline.md`, `gsap-core.md`, `gsap-react.md`); where they do not cover something, the text says so. Check anything else against the docs of the installed GSAP version, not from memory.

Without GSAP, `useSegmentedTimeline` of `@workbench/ui-react/motion` does the same with no dependency. With GSAP, reuse two of its parts: `lockScroll` for the play segments, and `layoutSegments` when the labels should come from the motion spec's distances.

## Force

- **Must, every model:** the segments as a structure; the scroll lock during a play segment, released on completion, on a hidden tab, and by a fallback timeout; reduced motion with every segment at its end state, no play, and no lock; the end state that follows the position.
- **Default:** the numbers (catch-up 0.8, play durations, the snap timing) and the structure of the code below.

## The structure

| Segment driver | GSAP piece | Verified in |
| --- | --- | --- |
| `scrub` | A timeline with `scrollTrigger: { trigger, start, end, scrub: 0.8 }`; the number is the seconds the playhead takes to catch up | `gsap-scrolltrigger.md`, Config |
| `play` | A separate timeline created with `paused: true`, started by `play()` from a trigger callback (`onEnter`), driven by time, with `onComplete` releasing the lock | `gsap-timeline.md`, Timeline Options and Controlling Playback; `gsap-scrolltrigger.md`, callbacks |
| `hold` | A stretch of the scrub timeline's scroll range where nothing is tweened (an empty position gap, or a label followed by `"+=1"` of nothing) | `gsap-timeline.md`, position parameter and Labels |
| `snap` | `snap: { snapTo: "labels", duration: 0.4, delay: 0.1 }` on the scrub trigger, with `addLabel()` at the rest points | `gsap-scrolltrigger.md`, Config (`snap` with `"labels"` and the object form); `gsap-timeline.md`, Labels |

Do not combine `scrub` and `toggleActions` on one trigger. Put ScrollTrigger on the top-level timeline, never on a tween nested inside a timeline (`gsap-timeline.md`, Do Not).

## The code

Ferdi's 80/20 example: the object travels across 120vh (scrub), the labels draw on in 1200 ms (play, the scroll locked), the composition rests across 30vh (hold), and the page settles to the rest label.

```js
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { lockScroll } from "@workbench/ui-react/motion";

gsap.registerPlugin(ScrollTrigger);

const LABELS_MS = 1200;
const CEILING_MS = 9000; // never past the ceiling of ADR-0054

export function buildSequence(root) {
  const mm = gsap.matchMedia();
  mm.add({ motion: "(prefers-reduced-motion: no-preference)", reduce: "(prefers-reduced-motion: reduce)" }, (context) => {
    const { reduce } = context.conditions;

    // The play segment: its own paused timeline, driven by time.
    const labels = gsap.timeline({ paused: true, defaults: { ease: "power2.out" } })
      .from(".label", { autoAlpha: 0, y: 12, stagger: 0.12, duration: 0.5 });

    if (reduce) {
      // Reduced motion: every segment at its end state, no play, no lock, no trigger.
      labels.progress(1);
      gsap.set(".product", { x: "30vw" });
      return;
    }

    // The scrub, hold, and snap segments: one timeline on one trigger.
    const travel = gsap.timeline({
      scrollTrigger: {
        trigger: root,
        start: "top top",
        end: "+=150%", // 120vh of travel plus 30vh of hold
        scrub: 0.8,
        pin: root.querySelector(".stage"),
        snap: { snapTo: "labels", duration: 0.4, delay: 0.1 },
      },
    });
    travel.addLabel("start", 0)
      .to(".product", { x: "30vw", duration: 0.8 })
      .addLabel("rest")
      .to({}, { duration: 0.2 }); // the hold: scroll passes, nothing moves

    // The play segment's trigger: the point where the travel ends (80% of the 150% range).
    let release = null;
    const finish = (to) => {
      if (to === "end") labels.progress(1);
      else labels.progress(0);
      release?.();
      release = null;
    };
    const play = ScrollTrigger.create({
      trigger: root,
      start: "top+=120% top",
      onEnter: (self) => {
        // A jump far past the threshold (an anchor, a reload, a hard flick) lands at the end state without playing.
        if (Math.abs(self.getVelocity()) > window.innerHeight * 8) return finish("end");
        release = lockScroll({
          maxMs: Math.min(CEILING_MS, LABELS_MS + 1000),
          onRelease: (reason) => {
            if (reason !== "complete") labels.progress(1); // a hidden tab or the timeout: never half built
          },
        });
        labels.eventCallback("onComplete", () => finish("end"));
        labels.play();
      },
      onLeaveBack: () => {
        // The reverse, as the spec declares it: here a cut to the start state, with no lock.
        labels.pause();
        finish("start");
      },
    });

    // The end state follows the position: a page that loads below the threshold shows the labels at once.
    const thresholdY = root.getBoundingClientRect().top + window.scrollY + window.innerHeight * 1.2;
    if (window.scrollY > thresholdY) labels.progress(1);

    return () => {
      release?.("manual");
      play.kill();
    };
  });
  return () => mm.revert();
}
```

In React, call it inside `useGSAP(() => buildSequence(ref.current), { scope: ref })` and let the hook revert it on unmount (`gsap-react.md`). The `release?.("manual")` in the cleanup makes an unmount during the play release the lock.

## What the imported references do not cover

Said plainly, so nobody asserts them from these files:

- `tl.tweenTo(label)` is not documented here; `tl.tweenFromTo(from, to)` is (`gsap-timeline.md`, Labels), and `play()` on a paused timeline is the simpler choice for a play segment.
- `eventCallback()`, used above to attach `onComplete` after creation, is not in the imported texts; passing `onComplete` in the `gsap.timeline({ ... })` vars is (`gsap-timeline.md`, Timeline Options). Prefer the vars form when the release can be known at creation.
- `onReverseComplete`, for a `play-back` reverse that releases its lock when the backward play ends, is not documented here. For `play-back`, call `labels.reverse()` in `onLeaveBack`, lock with `lockScroll` as in `onEnter`, and release when `labels.progress()` reaches 0 (watch it from the timeline's `onUpdate`, which is documented), or verify `onReverseComplete` in the docs of the installed version.
- Whether ScrollTrigger fires `onEnter` on the first refresh when the page loads past the start is not stated in the imported texts. The recipe therefore sets the end state itself from the measured position, which holds either way.
- The velocity threshold that tells a jump from a fast wheel scroll is a workbench default (eight viewport heights per second), not a GSAP value; `self.getVelocity()` itself is documented (`gsap-scrolltrigger.md`, callbacks).
- A wheel smoother (Lenis) is not covered: stop it before `lockScroll` and start it in `onRelease` (`references/frontend/scroll-journey.md`, Techniques).

## Checks

- Write the segments in `docs/design/motion-spec.md` (Timeline bersegmen) and put `data-segment="scrub|play|hold|snap"` on the elements they drive. To be judged by state as well as visibility, also write `data-segment-state="start|running|end"` on them (in `onEnter`, `onComplete`, and `onLeaveBack`, or from an `onUpdate`); without it the layout check judges the elements by visibility only.
- Run the layout check: `fast-scroll-settles` scrolls fast to the end and back at 1440 and 390 px and fails a lock that never releases, content that is not visible where the scroll rests, or a passed segment not at its end state (`skills/visual-qa/SKILL.md`).
