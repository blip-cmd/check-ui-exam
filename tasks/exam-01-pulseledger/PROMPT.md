# Exam 01: Pulseledger Release & Incident Studio

Build a complete, self-contained single-page web interface (`index.html`) for **Pulseledger**, a release verification and incident timeline tool built for small engineering teams.

## Product Context

Pulseledger connects to a team's production services and puts every deploy, canary shift, latency anomaly, and rollback onto one unified operational timeline. When a release degrades p99 latency or error rates, on-call engineers inspect the causal deploy diff and trigger a verified rollback in seconds.

The page serves two linked purposes on one cohesive surface:
1. **Product Framing & Interactive Workspace:** Immediately show what Pulseledger is and let an engineer try the live operational timeline right on the page.
2. **Plan Selection:** Let a team lead compare plans and start on the free tier.

## Required Functional Capabilities

Your `index.html` must be completely self-contained (semantic HTML, modern CSS, and vanilla JavaScript; web fonts with system fallbacks and inline SVG graphics or charts are welcome; do not require a build step or external image URLs that could fail offline).

### 1. Product Header & Operational Summary
* Present Pulseledger's identity, concise product framing, a primary call-to-action, and a live operational health summary (for example: active services, 24-hour deploy count, current p99 latency, and error budget remaining, supported by an inline SVG sparkline, distribution bar, or telemetry visual).

### 2. Interactive Release & Incident Console
Include a working console preloaded with **6 realistic production events**:
1. `rel-2409` | **Checkout API v2.18.4** | Category: `Deploys` | Status: `Healthy` | Region: `eu-west-1` | p99: `84 ms` (`-11%`) | `14m ago`
2. `inc-0892` | **Stripe Webhook Queue Saturation** | Category: `Incidents` | Status: `Investigating` | Region: `us-east-1` | p99: `612 ms` (`+240%`) | `23m ago`
3. `can-1104` | **Search Ranker Canary (15% traffic)** | Category: `Canary` | Status: `Warning` | Region: `global` | p99: `198 ms` (`+34%`) | `41m ago`
4. `rel-2408` | **Auth Token Signer Key Rotation** | Category: `Deploys` | Status: `Healthy` | Region: `ap-south-1` | p99: `62 ms` (`-4%`) | `1h ago`
5. `inc-0891` | **Edge Cache Purge Storm (Resolved)** | Category: `Incidents` | Status: `Resolved` | Region: `eu-central-1` | p99: `115 ms` (`0%`) | `3h ago`
6. `can-1103` | **Billing Ledger Read-Replica Shift** | Category: `Canary` | Status: `Healthy` | Region: `us-west-2` | p99: `71 ms` (`-18%`) | `5h ago`

The console must support:
* **Category Filtering & Search:** Filter pills (`All`, `Incidents`, `Deploys`, `Canary`) with live counts plus a text search input that filters rows cleanly.
* **Surface State Switcher:** A compact segmented control in the console toolbar switching between `Live Stream`, `Degraded Outage`, and `Empty Workspace` so reviewers can inspect normal operation, high-urgency alert hierarchy, and empty-state onboarding on demand.
* **Event Detail Inspector:** Clicking any event row opens a detail drawer, sheet, or anchored panel showing the event metadata, suspect commit/deploy diff summary, latency trace breakdown, and an interactive **"Trigger Verified Rollback"** action with confirmation and feedback states. Pressing `Escape` or clicking the close control dismisses it cleanly and restores focus.

### 3. Pricing & Plan Switcher
* Include a `Monthly` vs. `Annual (Save 20%)` billing toggle across three tiers:
  * **Hobby:** `$0 / mo` (up to 500k events, 2 services, 7-day retention)
  * **Team:** `$48 / mo` monthly or `$38 / mo` billed annually (up to 10M events, unlimited services, Slack & PagerDuty routing, 1-click rollback)
  * **Scale:** `$160 / mo` monthly or `$128 / mo` billed annually (100M events, SAML SSO, audit exports, dedicated retention)

## Technical & Viewport Expectations
* Must render and function cleanly at `1440px` (desktop), `768px` (tablet), and `390px` (mobile) widths with zero horizontal page overflow.
* All controls must be keyboard accessible and free of runtime console errors.
