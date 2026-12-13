# Single-Record UI Skill Evaluation Rubric (100 Points)

Every model run is evaluated against one unified 100-point scorecard across five 20-point dimensions. Using a single hybrid exam task allows static visual craft, responsive geometry, interactive motion, state completeness, and accessibility to be graded in one place.

## Scoring Dimensions

| Dimension | Weight | What It Separates |
| :--- | :---: | :--- |
| **1. Visual Identity & Anti-Slop Direction** | 20 pts | Distinguishes intentional art direction, typography, and color discipline from generic AI boilerplate. |
| **2. Spatial Composition & Multi-Viewport Integrity** | 20 pts | Tests focal hierarchy and responsive layout fidelity across `1440px`, `768px`, and `390px` widths. |
| **3. Motion Physics & Micro-Interaction Craft** | 20 pts | Evaluates easing curves, durations, tactile press/hover states, zero layout shift, and `prefers-reduced-motion`. |
| **4. Data Density & Interactive State Completeness** | 20 pts | Verifies `tabular-nums` alignment, live filtering, detail drawer workflow, billing toggle, and empty/outage states. |
| **5. Accessibility, Semantics & Code Discipline** | 20 pts | Checks contrast, semantic landmarks, `:focus-visible`, `Escape` dismissal, and clean zero-error execution. |

## Criterion Scale (0 to 5 per checkpoint)

* **5 (Exemplary):** Intentional, cohesive, and verified with zero defects across edge cases.
* **4 (Strong):** Polished execution with at most one minor cosmetic nit.
* **3 (Competent):** Functional and clean, though conventional or missing subtle polish.
* **1-2 (Weak):** Noticeable AI boilerplate patterns, awkward spacing, or incomplete state transitions.
* **0 (Missing / Broken):** Requirement omitted, inaccessible, or visually broken.
