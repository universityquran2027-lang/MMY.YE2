# MMY.YE — Inventory Phase 5

## Legacy center-equipment reconciliation
- Added a per-record review workflow for legacy `hub_equipment` rows.
- Each legacy row must be manually matched to an item in the inventory catalog and assigned one explicit reconciliation mode:
  - `OPENING`: create exactly one opening-balance movement for the legacy quantity at its recorded center.
  - `COUNTED`: record the catalog relationship without adding stock, for cases where the quantity is already represented by existing stock/readiness movements.
- No automatic matching by equipment name is performed. The operator chooses the catalog item to avoid false matches.
- The opening movement includes a stable `hub_equipment:<id>` reference and legacy identifiers to prevent duplicate migration.
- The legacy row remains preserved. Once reconciled, direct edits, quantity stepper changes, and deletion are blocked; subsequent quantity changes must use inventory movements.
- Import validation checks that every reconciliation link points to an existing legacy equipment row, center, and catalog item and uses a supported reconciliation mode.
- Unreviewed rows remain visible in the inventory screen. Existing records are not silently migrated or counted.

## Safety
- Reconciliation is transactional: if persistence fails, the new link, movement, compatibility stock projection, and generated IDs are rolled back.
- The operator must explicitly choose whether the legacy quantity is new stock or already counted. This avoids double-counting overlap with historical `stock` rows.
