# Pattern: SaaS

For software products sold by subscription, whose visitors want to know **whether it solves their problem and what it costs** before signing up.

- **Primary action:** start a free trial or free plan; secondary is a demo or contact for the top tier.
- **Visitor questions:** What problem does it solve? How does it look? Will it work for my size? How much? What if I want to leave?
- **Recommended style:**
  - minimalism for B2B tools;
  - glassmorphism or liquid glass for modern consumer and prosumer products;
  - soft-bento for dashboards, finance, and productivity tools whose marketing shows the product UI;
  - claymorphism for playful consumer apps.
- **Treatments:** `gradient` + `ambient-glow` on the hero is the classic SaaS look (marketing only); `grain` for a softer brand.

## Section order

| # | Section | Component | Answers | Required content | Ask the client if missing |
| --- | --- | --- | --- | --- | --- |
| 1 | Header | `SiteHeader` | Where am I? | Product name, Features/Pricing/FAQ links, trial CTA | |
| 2 | Hero | `Hero` (centered) | What problem, what result? | Outcome h1, one-line how, trial CTA, risk reducer ("tanpa kartu kredit"), product screenshot | Real screenshot of the product |
| 3 | Logos / proof | `LogoCloud` | Who uses it? | Customer names or count the client confirms | Which customers may be named |
| 4 | Features | `FeatureGrid` (bento) | What can it do for me? | One headline feature + 3–5 supporting | The one feature that sells |
| 5 | How it starts | `Steps` | Is it hard to start? | 3–4 onboarding steps with time | Real setup time |
| 6 | Pricing | `Pricing` | How much, which plan? | 2–3 plans, period toggle, highlighted plan, what is included | Prices, limits, trial length, discount for yearly |
| 7 | Testimonials | `Testimonials` | Does it work for people like me? | 3 quotes with role and business type | Real quotes and consent |
| 8 | FAQ | `Faq` | What about security, offline, cancel, data export? | 4–8 real objections | Policies (refund, data, cancellation) |
| 9 | Final CTA | `CtaBanner` | Ready? | Repeat the primary action with the risk reducer | |
| 10 | Footer | `SiteFooter` | Legal | Privacy, terms, contact | Privacy policy and terms pages |

## Pitfalls

- Feature lists named after modules ("Modul Inventori") instead of outcomes ("Stok tidak selisih lagi").
- Hiding the price behind "Hubungi kami" for every plan; SME buyers leave.
- Showing a pricing toggle without stating the yearly saving.
- Screenshots that are mockups of features that do not exist yet.

Example: `SaasPage` in `packages/ui-react/src/landing/landing.examples.tsx`.
