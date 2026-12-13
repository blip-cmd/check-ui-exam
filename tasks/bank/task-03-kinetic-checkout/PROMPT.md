# Task 03: Kinetic Seat Selection & Express Checkout Sheet

Build a self-contained single-page interface (`index.html`) for booking seats at **Klanghaus Chamber Hall** for an evening performance.

## Required Capabilities

1. **Interactive SVG Seating Map:** Render 4 acoustic zones (`Orchestra`, `Parterre`, `Balcony`, `Gallery`) with available, held, Wheelchair-accessible, and sold seats. Clicking or pressing `Enter`/`Space` toggles up to 4 seats.
2. **Live Selection Tray & Express Sheet:** Maintain a persistent summary bar that expands into an express checkout drawer with line-item pricing (`tabular-nums`), student discount code validation (`CHAMBER20` applies 20% off; invalid codes show accessible inline error feedback), and an optimistic hold timer (`08:00` countdown).
3. **State & Motion Polish:** Ensure zero layout shift as seats are added or removed, smooth enter/exit transitions, reduced-motion support, and clean 390px mobile thumb ergonomics.
