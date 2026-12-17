# Kestrel Roasters Implementation Notes (UI Skills)

Built as a self-contained single-page experience for Kestrel Roasters driven strictly by `baseline-ui`, `fixing-accessibility`, and `fixing-motion-performance`.

## Key Decisions

- **Visual baseline:** Used a flat Tailwind stone palette (`#fafaf9` to `#1c1917`), a single roasted sienna accent (`#9a3412`), default shadow tokens, zero gradients, zero glow effects, and default letter-spacing throughout.
- **Typography and layout:** Applied `text-wrap: balance` on headings, `text-wrap: pretty` on body copy, `tabular-nums` on all prices, weights, elevations, brew parameters, and hours, `100dvh` viewport sizing, `safe-area-inset` padding on fixed surfaces, and a fixed `z-index` scale (`0` to `50`).
- **Accessibility:** Native controls, visible focus outlines, skip link, semantic tables, inline form errors linked with `aria-describedby` and `aria-invalid`, live status announcements, focus-trapped slide-over bag drawer, empty states with one clear next action, and an `alertdialog` confirmation before clearing the bag.
- **Motion performance:** Compositor-only `transform` and `opacity` transitions under `200ms` using `ease-out`, zero scroll listeners, zero `will-change`, and full `prefers-reduced-motion` support.
