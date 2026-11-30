# Pattern: E-commerce

For stores that sell their own products online (fashion, beauty, home goods, food), whose visitors want to know **whether the products suit them, what they cost, and whether buying here is safe** before they browse or buy.

- **Primary action:** browse the collection or shop ("Lihat koleksi", "Belanja sekarang"); secondary is a category or a promo.
- **Visitor questions:** What do they sell? Is it my style? How much? Will it fit me? How do delivery and returns work? Can I trust this store?
- **Main sections:** planned from the content, as for every page type (`SKILL.md`, step 2): usually four to five or more, not counting the header and the footer. A decorative band (ribbon, marquee, label strip, divider) never counts as a section.
- **Recommended style:**
  - minimalism or a soft minimal look for most stores, because the product photos carry the color;
  - liquid glass for a premium or tech-forward brand;
  - claymorphism for playful kids or gift stores.

  The products dominate and the surfaces stay quiet.
- **Treatments:** `grain` for a warm, crafted brand; `ambient-glow` only behind the hero product.

## Section order

| # | Section | Component | Answers | Required content | Ask the client if missing |
| --- | --- | --- | --- | --- | --- |
| 1 | Header | `SiteHeader` | Where am I, what can I find? | Logo; one link per main section on a one-page site, one per page on a multi-page site; the main action | Which pages exist |
| 2 | Hero | `Hero` | What is this store, is it for me? | The promise in the buyer's words, one line on what is sold, the primary action, a real product photo | Hero product photo |
| 3 | New arrivals or best sellers | `CardGrid` with product cards | What do they sell, for how much? | 4 to 8 products with photo, name, price, and colors | Product photos, names, prices |
| 4 | Shop by category or collection | `CardGrid` with category tiles | Is there something for me? | 3 to 6 categories or collections, each with a photo | Category list |
| 5 | Why shop here | `FeatureGrid` | Is it worth it, is it safe? | 3 or 4 concrete reasons: material, sizing help, delivery time, returns, payment methods | Real delivery, return, and payment policies |
| 6 | Lookbook or style | `CardGrid` with cover cards | How do I wear it? | 3 to 6 styled photos, each pointing to its products | Styled photos |
| 7 | Reviews | `Testimonials` | Do other buyers like it? | Real reviews with name and product | Real reviews and consent; leave the section out without them |
| 8 | Promo or newsletter | `CtaBanner` | Is there a reason to buy now? | One real offer, or the newsletter and what subscribers get | The offer and its terms |
| 9 | FAQ | `Faq` | Size, delivery, returns, payment? | 4 to 8 real questions | The policies |
| 10 | Footer | `SiteFooter` | Contact and legal | Contact, social links, policies | Contact details |

Pick sections 3 to 9 by the goal and the content the client has (usually four or more); sections 3 and 5 are almost always needed.

A feature that is not live yet (a 3D view, checkout) is never shown as if it works and never gets a section that explains how it will work. Its buttons keep their final labels without a "segera hadir" badge; the open behavior is a gate note (`SKILL.md`, step 4).

Card anatomies per section are in `references/patterns/visual-patterns.md` (Product card anatomies). Products, categories, and the lookbook each use a different one.

## Pitfalls

- Counting a decorative band as a section, or placing one between the hero and the next section (`rules/global/writing-and-visual-style.md`, visual 12).
- Product cards without a price, or numbered "01", "02" instead of named.
- One card anatomy for every section.
- A "how it works" section for an ordinary store, or sections that explain the page's own effects instead of the products.
- Invented reviews, ratings, sold counts, or "terlaris" badges the client did not confirm.
- Color play as the main idea: when the whole page changes color with each variant, attention moves from the products to the effect.

No example page in `packages/ui-react` yet; a store landing built in a project is a candidate for the workbench backlog.
