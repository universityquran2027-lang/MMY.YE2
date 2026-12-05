# MMY.YE 1.6.3 — Central Inventory Upgrade (v16)

## Implemented
- Reworked the former “جاهزية القسم المركزي” area into a central warehouse dashboard while retaining the existing readiness calculation and surrounding UI.
- Added ledger-backed central stock metrics, per-item central status balances, quantities distributed to centers, and the latest five inventory movements.
- Kept the equipment catalog structure and its existing fields intact; added live ledger-derived availability information to each catalog item card.
- Changed the inventory movement item field to a searchable free-text input with suggestions from saved catalog items.
- New item names entered during an inbound or positive-adjustment movement are saved to the equipment catalog and reused by later movements. New items are not silently created for issue/return/transfer operations without a balance.
- Removed only the two untouched built-in demo equipment records (Sony FX6 camera and wireless microphone) and their exact seed opening balances. Cleanup is guarded by exact IDs/names/codes/quantities and skips any item with non-seed movement history or linked maintenance/custody/equipment records. Real or edited records are preserved.

## Data integrity
- Inventory balances continue to derive from the immutable movement ledger.
- Existing movement history is not deleted as part of general catalog cleanup.
- No changes to sidebar, login screen, catalog field definitions, or the existing inventory movement types.

## Validation
- All 24 inline JavaScript blocks passed `node --check`.
- ZIP integrity and required file presence checked.
- Static assertions checked the free-text item field, datalist suggestions, new-item persistence path, ledger dashboard, catalog linkage, and guarded demo-data cleanup.
- Full interactive Chromium, Android, and Windows testing was not available in this environment.
