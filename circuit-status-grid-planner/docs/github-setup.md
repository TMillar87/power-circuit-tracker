# GitHub Setup

## Create repository

```bash
git init
git add .
git commit -m "Initial circuit status grid planner"
git branch -M main
git remote add origin https://github.com/YOUR_ORG/circuit-status-grid-planner.git
git push -u origin main
```

## Recommended branches

- `main` - stable reviewed version
- `develop` - active integration branch
- `feature/switching-order-approval`
- `feature/gis-import`
- `feature/postgres-api`
- `feature/pdf-export`

## Suggested issues to create

1. Add persistent database.
2. Add user authentication.
3. Add role-based permissions.
4. Add clearance/hold module.
5. Add switching order PDF export.
6. Add GIS import adapter.
7. Add Odoo project link.
8. Add read-only SCADA status comparison.
