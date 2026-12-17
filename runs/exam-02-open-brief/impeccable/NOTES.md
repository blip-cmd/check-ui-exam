# Kestrel Roasters Implementation Notes

## Visual World & OKLCH Color Strategy
Built around a sunlit morning roastery and tasting room rather than a dark-by-habit coffee template. The OKLCH system pairs warm unbleached parchment (`oklch(0.968 0.012 82)`) and deep espresso ink with kiln terracotta (`oklch(0.47 0.145 38)`) for primary actions, reserving a full-bleed dark espresso band (`oklch(0.195 0.022 52)`) for the brew lab with hue-tinted secondary copy and WCAG AA+ contrast.

## Typography & Craft Floor
Fraunces provides the optical-size editorial display voice (capped under 6rem, balanced headings, `-0.026em` tracking), paired with Plus Jakarta Sans for body prose (65ch measure, `text-wrap: pretty`) and JetBrains Mono strictly for roast telemetry, elevations, and prices (`tabular-nums`). Eyebrow kickers, section numbers, identical icon-card grids, gradient text, decorative blur, and sketchy SVGs are omitted.

## Interactive Craft
Includes an animated SVG roast-curve selector, filterable Roast Ledger with bag-size/grind controls and slide-over bag drawer, interactive bar brew calculator, and validated inline tasting reservation form.
