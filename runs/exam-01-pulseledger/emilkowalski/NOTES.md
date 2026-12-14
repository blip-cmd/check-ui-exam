# Pulseledger Design Engineering Notes

This build applies Emil Kowalski's design-engineering craft so unseen details compound into a fast, cohesive console.

- **Surfaces and Typography:** Semi-transparent hairline borders (`rgba(0, 0, 0, 0.08)`) and layered shadows define depth. Headings use tight tracking (`-0.03em`), copy stays under `65ch`, counts use `Intl.PluralRules`, and all metrics, counts, and prices use `tabular-nums` to prevent jitter.
- **Responsive Motion:** Pressable controls scale to `0.97` on `:active` (`160ms` custom `ease-out`). Transitions specify explicit compositor properties (`transform`, `opacity`, `filter`) with zero `transition: all` and zero `scale(0)` entrances.
- **Interruptible, Purposeful UI:** The Event Detail Inspector uses an asymmetric drawer curve (`240ms` enter, `180ms` exit), adapts to a bottom sheet on mobile, and dismisses instantaneously (`0ms`) on `Escape` while restoring focus.
- **Polish:** Tooltips anchor `transform-origin` to triggers and skip delay on adjacent hovers; pricing swaps use a `2px` blur crossfade with zero layout shift; hover states are pointer-gated and `prefers-reduced-motion` removes spatial motion.
