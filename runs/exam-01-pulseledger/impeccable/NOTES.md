# Pulseledger: Impeccable Design Notes

## Visual World & OKLCH Palette
Instead of defaulting to dark mode by category habit, Pulseledger uses a warm daylight operational ledger in OKLCH (`oklch(0.976 0.005 85)` canvas, `oklch(0.996 0.002 85)` surfaces, `oklch(0.195 0.016 255)` ink). Signal Cobalt (`oklch(0.465 0.165 258)`) is reserved for primary actions, focus rings, and the Team plan border. Status badges pair authored SVG icons with hue-matched text on tinted surfaces rather than gray.

## Typography & Spatial Hierarchy
Instrument Sans carries headings (`text-wrap: balance`, `-0.025em` tracking) and UI copy within a comfortable measure. JetBrains Mono is restricted to event IDs, regions, commit diffs, and tabular latency values. Health metrics live in one unified hairline telemetry strip with an inline SVG 24h p99 chart instead of generic KPI cards.

## Anti-Slop Craft Floor
Eliminated eyebrow kickers, section numbers, nested cards, gradient text, side-stripe borders, glassmorphism, and emoji glyphs. Elevation is declared once (1px borders on panels; soft offset shadow solely on the slide-over inspector drawer).
