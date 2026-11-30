# Studio floor for an object stage

**Workbench-authored** (0.5.0), not part of the imported three.js skills (`../NOTICE.md`). It builds the "studio stage" of the Instrument stage pattern (`references/patterns/visual-patterns.md`) in React Three Fiber and drei. Check any API against the docs of the installed version.

**Force.** Must: no visible floor edge or box at rest and at the lowest camera preset, a visible pool of light under the object, a reflection that is blurred and fades, a contact shadow for every part, a polar limit so the camera never reaches floor level, the same look on the cheaper tier (taste S-47, optimize, do not reduce). Default: every number below. Guided models copy the component and change only the object and the colors.

Running example: `skills/threejs/examples/studio-floor/` (`StudioFloor.tsx` is the component, `useObjectBox.ts` the hook, `Scene.tsx` a demo object). Run it with `npm install`, then `npm run dev` or `npm run build && npm run preview` inside that folder. The query `?cam=rest|low` poses the camera and `?tier=cheap` switches the cheaper tier. Versions are pinned in its `package.json`; re-check them with `npm run deps:check -- --project skills/threejs/examples/studio-floor` before copying.

## The failure this prevents

A first attempt (a direction at Gate 5 of B6) showed a floor that read as a box with a visible edge, no pool of light, and a rough reflection that did not follow the object when the camera tilted down. The reference is an engine in a near-black studio: no edge, a soft pool of light under the object, a blurred reflection that fades with distance, contact shadows.

## Layers

| Layer | What it does | Values that worked |
| --- | --- | --- |
| Void | `scene.background` and `fog` use the same near-black, so the floor melts into the background | color `#050506`; fog near 11, far 30 (the floor circle radius 40 ends inside the fog) |
| Floor | `MeshReflectorMaterial` on a large `circleGeometry` (a circle has no corners to find). The reflection is a dim, heavily blurred smear that fades within a short distance | `resolution` 1024 (512 cheap), `blur` `[1600, 700]` (cheap `[500, 200]`), `mixBlur` 14, `mixStrength` 1 (cheap 0.8), `mixContrast` 1, `depthScale` 8, `depthToBlurRatioBias` 3, `min/maxDepthThreshold` 0.05 / 0.5, `roughness` 1, `metalness` 0.5, `mirror` 0, color `#131416` |
| Pool of light | A neutral `spotLight` straight above (`angle` 0.38, `penumbra` 1, `intensity` 380, `decay` 2, white) plus a small soft additive radial disc just above the floor (radius 4.2, strength 0.28, color `#d6dade`, power 2.6 falloff). No warm tint unless a direction asks for one | The disc is what makes the pool visible on a dark floor; the void around it stays near black |
| Contact shadows | `ContactShadows` at y 0.006 | `opacity` 0.9, `scale` 14, `blur` 2.2, `far` 2.4; for a static object freeze it (`frames={1}`) |
| Environment | `Environment` with `Lightformer`s, no HDR download. A key from above, two side strips, and large soft panels on the camera side (a big one behind the camera at `[-3, 3, 9]`, intensity 6, plus a low strip and a left strip) so chrome and paint show highlights instead of black | intensities 3 to 6 |
| Camera | `OrbitControls` with `maxPolarAngle` 1.42 (floor level is 1.5708), `enablePan` off; `minDistance` and `maxDistance` are set from the fitted distance (0.55 and 1.6 times) | |

How the reflection behaves: `MeshReflectorMaterial` blurs more the farther a reflected point is from the floor, so a part resting on the floor stays crisp at its foot and softens upward. With `mirror` 0 the reflection only multiplies the floor color, so a darker floor color and a low `mixStrength` (1 to 2) keep it faint. Raise `blur`, `mixBlur`, `depthScale` and `depthToBlurRatioBias`, and lower `maxDepthThreshold`, to make it fade sooner. Pass test: at the low preset no straight edge of the object stays crisp in the floor, so the reflection never reads as a lighter box under the object. Give the object legs or rounded parts; a block resting on the floor makes its reflection read as a slab.

## Camera presets and the fit rule

Presets are directions around the object (azimuth, polar from the up axis): `rest` is a three-quarter view (0.72, 1.18) and `low` is the lowest allowed angle looking down at the floor near the object (0.2, 1.38, inside the 1.42 limit). Always screenshot the `low` preset: that is where an edge, a missing pool, or a rough reflection shows. Keep presets inside the polar limit, because the controls clamp anything lower and the preset would not be what you reviewed.

Fit rule (taste S-52, the subject shows whole, above all on a phone): on every resize, take the object's bounding sphere (`Box3.getBoundingSphere` of the group that holds all parts), compute the horizontal field of view from the aspect (`hfov = 2 * atan(tan(vfov / 2) * aspect)`), and place the camera at `distance = radius * margin / sin(min(vfov, hfov) / 2)` along the current direction, looking at the sphere center. Margin 1.12 here (12% air); the controls' distance limits follow the fitted distance and `far` follows it too. The preset sets the direction only on the first fit; later resizes keep the visitor's direction.

## Cheaper tier (same look)

Reflector resolution 512 and `blur` `[500, 200]`, shadows frozen after one frame (`frames={1}`), `dpr` capped at 1.25. Do not remove the reflection, the pool, or the shadows. Use it on phones and for `prefers-reduced-motion` or low-power signals.

## Reporting the object box

Write `data-object-box="left top width height"` (fractions of the element: 0 to 1 when the object is whole, below 0 or above 1 when it leaves the holder) on the canvas holder that carries `data-check="hero-subject"`. `useObjectBox(ref)` projects the 8 corners of the object's `Box3`, writes them unclamped, so a crop stays visible to the check, and writes the attribute once the camera has rested (250 ms after the last controls change) and on resize. The layout check reads it to judge how much of the stage the object fills. Pass the group that holds every part, not one mesh. The fit rule above uses the same group.

## Check list

- At `cam=rest` and `cam=low`, in 1440 and 390 (the object is whole at both widths): no straight floor edge or box, a pool of light under the object, a blurred fading reflection, a contact shadow under each part.
- Metal parts show highlights from the lightformers, not flat black.
- `data-object-box` is present and matches the object on screen.
- The cheaper tier looks the same at a glance.
