# Architecture

## Current starter architecture

- React + TypeScript frontend
- In-memory seed data
- Deterministic graph traversal simulation
- SVG one-line proxy view
- Markdown templates for switching procedures and revision logs

## Production architecture recommendation

```text
React UI
  ↓
API layer: FastAPI / Node / .NET
  ↓
PostgreSQL
  ├─ circuits
  ├─ devices
  ├─ switching_orders
  ├─ switching_steps
  ├─ clearances
  ├─ status_history
  └─ revision_log
  ↓
Optional integrations
  ├─ GIS read/import
  ├─ Odoo project/work-order link
  ├─ Microsoft Entra ID authentication
  ├─ PDF export
  └─ Read-only SCADA comparison
```

## Core database entities

- Circuit
- GridNode
- Device
- SwitchingOrder
- SwitchingStep
- Clearance
- RevisionEntry
- SimulationScenario

## Permission model

| Role | Suggested permissions |
|---|---|
| Viewer | Read dashboards and historical records |
| Planner | Create draft switching procedures and simulations |
| Dispatcher/Operator | Activate procedures and update current device state |
| Crew Lead | Complete assigned steps and attach field notes |
| Supervisor | Approve switching orders and override conflicts |
| Admin | Manage users, circuits, and master device data |

## Conflict rules to implement next

- Block close action on tagged-open device.
- Warn if a device appears in more than one active switching order.
- Warn if procedure completion leaves devices abnormal.
- Warn if a critical load becomes de-energized.
- Warn if load exceeds configured circuit capacity.
- Require explanation for any UNKNOWN state.
