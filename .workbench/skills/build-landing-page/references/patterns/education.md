# Pattern: education

For courses, training centers, schools, and bootcamps whose visitors (often parents or working adults) want to know **which program fits, when it runs, what it costs, and how to enroll**.

- **Primary action:** enroll, or ask the admin via WhatsApp first (often the real first step in Indonesia).
- **Visitor questions:** Which program suits me or my child? When are classes, online or offline? How much, can I pay in installments? Is it worth it (outcomes, certificate)? How do I register?
- **Recommended style:**
  - claymorphism for children and community programs;
  - minimalism for professional training;
  - glassmorphism for modern online academies.
- **Treatments:** `gradient` or `grain`; `ambient-glow` only on the hero.

## Section order

| # | Section | Component | Answers | Required content | Ask the client if missing |
| --- | --- | --- | --- | --- | --- |
| 1 | Header | `SiteHeader` | Where am I? | Name, Programs/Schedule/Enrollment/FAQ, enroll CTA | |
| 2 | Hero | `Hero` (split) | What will I gain? | Outcome h1, intake status ("Gelombang 2 dibuka"), enroll + WhatsApp CTA, photo of a real class | Current intake and deadline |
| 3 | Programs | `ProgramList` | Which program fits? | Name, level, duration, price, one-line outcome per program | Program list, prices, levels |
| 4 | Schedule | `Schedule` | When and where? | Day, time, online/offline per program | Schedule per intake |
| 5 | Outcomes | `Stats` | Is it worth it? | Alumni count, job placement, partners (only confirmed numbers) | Real outcome numbers |
| 6 | How to enroll | `Steps` | How do I register and pay? | Steps, payment options, installments | Payment methods, installment rules |
| 7 | Why us | `FeatureGrid` | Why here and not elsewhere? | Class size, teachers, certificate | Differentiators |
| 8 | Testimonials | `Testimonials` | Did it work for people like me? | Alumni quotes with current role | Real quotes and consent (parents' consent for minors) |
| 9 | FAQ | `Faq` | Laptop? Missed class? Refund? | Real admin questions | Policies |
| 10 | Final CTA | `CtaBanner` | Ready? | Enroll with scarcity only if true ("kursi terbatas" when classes are capped) | Class capacity |
| 11 | Footer | `SiteFooter` | Legal and contact | Address, WhatsApp, permits if relevant | Institution permit number if it should be shown |

Optional: `Team` for teachers when they are a selling point; `Pricing` when programs have tiered packages.

## Pitfalls

- Prices only on request; parents compare openly and leave.
- Photos of minors without written consent.
- Fake urgency (countdowns that reset).

Example: `EducationPage` in `packages/ui-react/src/landing/landing.examples.tsx`.
