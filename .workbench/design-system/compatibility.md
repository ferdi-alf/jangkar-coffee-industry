# Compatibility

How styles and treatments combine (ADR-0019). The `treatments` frontmatter of each recipe is the machine-readable version of the first table; the catalog only offers what a recipe lists.

## Rule

One **visual style** per surface, plus optional **treatments** the style allows, plus one **brand palette** (`palettes/`). Colors belong to the project, not to the style: every style works with every palette. A page may use a second style only for a clearly separate region (for example a glass header over a minimalism page), never on the same surface.

## Style × treatment

| Style | ambient-glow | gradient | grain | drop-shadow | outline | Why |
| --- | --- | --- | --- | --- | --- | --- |
| minimalism | ✓ | ✓ | ✓ | ✓ | ✓ | Flat identity; every treatment adds something without erasing it |
| glassmorphism | ✓ | ✓ | ✓ | ✗ | ✗ | Glow and gradient give the blur something to show (one hue); grain adds matte frost. Hard shadows and ink outlines break the frosted edge. |
| liquid-glass | ✓ | ✓ | ✗ | ✗ | ✗ | Glow and gradient give the refraction light to bend (one hue); the glass also reads on a flat page through its rim and edge. Grain fights the clean lens; outline and shadow replace the specular edges. |
| claymorphism | ✓ | ✓ | ✓ | ✗ | ✗ | Pastel washes and matte texture fit clay. Its identity already is shadow, so drop-shadow and outline would replace it. |
| soft-bento | ✗ | ✓ | ✗ | ✓ | ✗ | Tonal layers carry the depth; a soft drop shadow or a faint wash adds to them. Glow and grain muddy the clean tones, and outline replaces them with lines. |
| neumorphism | ✗ | ✗ | ✗ | ✗ | ✗ | Works only when surfaces and page are the same flat color lit by the same light. Every treatment breaks that. |

## Effects that are identity, not treatment

| Effect | Belongs to | Why it is not a treatment |
| --- | --- | --- |
| Backdrop blur | glassmorphism, liquid-glass | Without it they are just transparent boxes |
| Inner + outer soft shadow | claymorphism, neumorphism | The shape of every surface comes from it |
| Specular edge highlight | liquid-glass | The "liquid" look is the highlight |
| Tonal layering (page → gray panel → white card) | soft-bento | Without it the bento blocks have no structure |
| Thick outline + hard offset shadow | neo-brutalism (not yet a recipe) | The whole style is the outline |

## Style on style (same surface)

| Combination | Status | Reason |
| --- | --- | --- |
| glassmorphism + neumorphism | ✗ clash | Neumorphism needs an opaque surface the same color as the page; glass is translucent. |
| claymorphism + neumorphism | ✗ clash | Two different light models (inflated clay vs. extruded material) on one surface look like a rendering error. |
| glassmorphism + liquid-glass | ✗ clash | Two glass materials with different blur and edges side by side read as inconsistent; pick one. |
| glassmorphism + claymorphism | ✗ clash | Blurred translucency over puffy opaque shadows muddies both. |
| minimalism + any glass (separate regions) | ✓ allowed | A glass header or hero over a minimalism page works when regions do not overlap. |
| soft-bento + neumorphism or claymorphism | ✗ clash | Tonal flat blocks next to shadow-modeled surfaces read as two products. |
| minimalism + claymorphism (separate regions) | ⚠ careful | Allowed for a single playful hero block; keep the rest flat. |

## Treatment × treatment

| Combination | Status | Reason |
| --- | --- | --- |
| gradient + ambient-glow | ⚠ marketing only | Strong together; too loud for apps used all day |
| grain + ambient-glow | ✓ | Grain softens the glow banding |
| outline + drop-shadow | ⚠ careful | Reads as neo-brutalism; fine if intended |
| More than two treatments | ⚠ | Usually noise; justify it in the design direction |
