# Pulseledger Baseline Notes

## Layout and Styling
A sticky header, two-column hero with live operational summary, full-width incident console, and three-tier pricing grid form one cohesive surface. A high-contrast light palette with crisp hairlines, monospace metrics, and semantic status badges keeps telemetry scannable across 1440px, 768px, and 390px viewports with zero horizontal overflow.

## Interactions
- **Operational Summary:** Live KPIs and an inline SVG p99 sparkline adapt to the active console state.
- **Console Toolbar:** Category pills with live counts, instant search, and a `Live Stream` / `Degraded Outage` / `Empty Workspace` state switcher.
- **Event Inspector:** Accessible slide-over drawer showing commit diffs, latency trace bars, two-step verified rollback confirmation, and Escape/close focus restoration.
- **Pricing:** Monthly vs. Annual (Save 20%) toggle across Hobby, Team, and Scale.
