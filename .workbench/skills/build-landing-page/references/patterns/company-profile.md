# Pattern: company profile

For service companies and local businesses (contractors, workshops, clinics, consultants, manufacturers) whose visitors want to judge **trust and fit** before contacting.

- **Primary action:** contact for a consultation or quote (WhatsApp is the norm in Indonesia; form or email as alternatives).
- **Visitor questions:** What do you do? Have you done it before for people like me? Can I trust you? How do I reach you, and where are you?
- **Recommended style:** minimalism. Claymorphism suits friendly consumer services. Glass only for creative studios.
- **Treatments:** usually none or `gradient`; `grain` for craft and creative businesses.

## Section order

| # | Section | Component | Answers | Required content | Ask the client if missing |
| --- | --- | --- | --- | --- | --- |
| 1 | Header | `SiteHeader` | Where am I? | Name, logo, 3–5 links, CTA | Logo file and name spelling |
| 2 | Hero | `Hero` (split) | What do you do, for whom? | Outcome-focused h1, one-line proof, CTA, real photo | A photo of real work or team (no stock) |
| 3 | Proof in numbers | `Stats` | Are you established? | 3–4 numbers the client confirms | Years, projects, coverage area |
| 4 | Services | `FeatureGrid` | Can you do my job? | 3–6 services with one-line outcome | Service list and which ones to highlight |
| 5 | Portfolio | `Portfolio` | Have you done it before? | 3–6 projects with photo and category | Photos and permission to show them |
| 6 | How we work | `Steps` | What happens after I contact you? | 3–4 steps, guarantees | Process, warranty terms |
| 7 | Testimonials | `Testimonials` | Do others trust you? | 2–3 real quotes with name and role | Real quotes and consent to publish |
| 8 | Team (optional) | `Team` | Who will I deal with? | Key people with role | Photos and consent |
| 9 | Contact | `Contact` | How and where? | WhatsApp, email, address, hours, map link | Opening hours, map link |
| 10 | Footer | `SiteFooter` | Legal and other links | Company legal name, links | Legal name, NIB if they want it shown |

Optional: client logos (`LogoCloud`) after the hero when they are recognizable names; FAQ before contact for services with common objections (price, area, timeline).

## Pitfalls

- "Tentang kami" history as the second section; move it to a short paragraph near the team, or drop it.
- Portfolio without categories or outcomes ("Proyek 1, Proyek 2").
- Embedded map iframe; link to the map instead (faster, no tracking until clicked).

Example: `CompanyProfilePage` in `packages/ui-react/src/landing/landing.examples.tsx`.
