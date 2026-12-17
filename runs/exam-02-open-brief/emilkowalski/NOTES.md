# Kestrel Roasters: Design Engineering Notes

Built strictly with Emil Kowalski's design-engineering philosophy (`emil-design-eng`, `ui-cheatsheet`, `performance-cheatsheet`):

- **Easing & Timing**: Custom `--ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`), `--ease-in-out`, and `--ease-drawer` (`cubic-bezier(0.32, 0.72, 0, 1)`). Zero `transition: all`, zero `ease-in`, UI controls under 300ms, and faster exits than enters.
- **Tactile Interactions**: Every pressable control scales to `0.97` on `:active`. Hover lifts are gated behind `@media (hover: hover) and (pointer: fine)`. Keyboard toggles (`B` for bag, `Escape` to close) skip animation completely.
- **Clip-Path Craft**: Seamless process filter tabs via duplicated clipped overlay, scroll-revealed inline SVG lot art, a pointer-captured roast comparator slider, and an asymmetric hold-to-clear bag button (1.4s linear hold, 200ms ease-out release).
- **Invisible Polish**: Origin-aware hours popover (`scale(0.95)` entry), instant subsequent tooltips, blur-masked button swaps (`2px`), `tabular-nums`, `Intl.PluralRules`, relative-to-absolute roast dates, and Sonner-style stacked toasts that pause when hidden.
