# Circuit Status Grid Planner

A GitHub-ready starter app for tracking open/closed points, drafting switching orders, maintaining revision history, and running sandbox load-transfer simulations for a municipal electric utility.

> **Important:** This is a planning and tracking aid. It is not SCADA, not an approved switching authority, and not a replacement for field verification, utility clearance rules, OSHA requirements, or official switching procedures.

## Why this exists

Power utilities often have multiple construction projects, maintenance activities, emergency repairs, and backfeed conditions happening at once. Open and closed points can change quickly. This app creates a controlled place to track:

- Current open/closed/tagged/unknown device states
- Normal vs current circuit configuration
- Draft switching procedures
- Revision history
- Abnormal point dashboard
- Sandbox load-transfer outcomes
- Public-data-informed Spanish Fork City simulation seed data

## Public-data basis

This starter model is **not** the real Spanish Fork electrical model. It is a safe synthetic model informed by public sources:

- Spanish Fork publishes downloadable GIS layers and notes that GIS data is updated nightly.
- Public Spanish Fork electrical master plan search result indicates fourteen distribution circuits.
- Spanish Fork safety information says the Electrical Division does not have power lines higher than 50,000 volts on its system, while higher-voltage systems pass through city limits.
- PacifiCorp describes a Spanish Fork to Mercer 345 kV project from the existing Spanish Fork Substation in Mapleton to Mercer Substation in Eagle Mountain.

The seed data therefore uses 14 synthetic 12.47 kV distribution feeders, generic source proxies, normally open ties, and sample switching points.

## Quick start

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal.

## Project structure

```text
circuit-status-grid-planner/
├─ docs/
│  ├─ data-sources.md
│  ├─ safety-and-use-disclaimer.md
│  ├─ architecture.md
│  └─ github-setup.md
├─ public/
│  └─ templates/
│     ├─ switching-orders/
│     │  └─ switching-order-template.md
│     └─ revision-log/
│        └─ revision-entry-template.md
├─ scripts/
│  └─ convert-gis-placeholder.js
├─ src/
│  ├─ data/
│  │  └─ spanishForkSeed.ts
│  ├─ lib/
│  │  ├─ revisions.ts
│  │  └─ simulation.ts
│  ├─ styles/
│  │  └─ app.css
│  ├─ types/
│  │  └─ grid.ts
│  └─ main.tsx
├─ tests/
│  └─ simulation.test.ts
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

## MVP features included

### 1. Device status board

Tracks device ID, circuit, type, normal state, current state, and allows sandbox state changes.

### 2. Abnormal point count

Any device whose current state differs from normal is counted as abnormal.

### 3. Revision tracking

Every device-state change creates a revision entry in memory. In production, this should be persisted to PostgreSQL or another durable database.

### 4. Switching order draft template

Includes a sample draft switching order with steps. Steps can be checked off and applied to the sandbox device model.

### 5. Load scenario simulation

A load multiplier changes node load and recalculates rough circuit loading. The model warns on overloads, abnormal devices, tagged points, unknown states, and de-energized critical loads.

### 6. One-line / grid proxy

A simple SVG topology view shows energized/de-energized nodes and open/closed device paths.

## Recommended production upgrades

1. Add authentication with Microsoft Entra ID / Azure AD.
2. Move data to PostgreSQL.
3. Add role-based permissions.
4. Add approval workflow for switching procedures.
5. Add immutable audit log.
6. Add GIS import from approved utility asset data.
7. Add read-only SCADA comparison, not control.
8. Add PDF export for official switching order review.
9. Add clearance/hold module.
10. Add daily abnormal configuration review report.

## Suggested GitHub setup

```bash
git init
git add .
git commit -m "Initial circuit status grid planner"
git branch -M main
git remote add origin https://github.com/YOUR_ORG/circuit-status-grid-planner.git
git push -u origin main
```

## Safety rule baked into the workflow

Every open/closed point should have an owner, a reason, a timestamp, a verification status, and a path back to a switching order or project.
