# MMY.YE — Inventory Phase 4

## Custody issue and return integration
- Added a custody handover location selector: central warehouse or any registered center.
- For a uniquely matched camera, creating a new custody record requires an explicit source location and an available unit at that location.
- Creating custody records a historical `CUSTODY_ISSUE` movement from `AVAILABLE` to `ISSUED` at the same physical location; the camera is no longer counted as available while held by the photographer.
- Recording a sound return moves the unit from `ISSUED` back to `AVAILABLE`; recording a damaged return moves it to `DAMAGED`.
- Linked custody records cannot change camera identity or source location after the movement is recorded, cannot be reopened or have a finalized return condition changed, and cannot be deleted.
- Existing legacy custody rows are not retroactively deducted from stock because their source locations are not known. Unmatched cameras remain preserved and unlinked.

## Center-to-center handover
- The inventory movement screen supports direct transfers between any two registered locations (central warehouse or centers).
- The transfer preserves the selected stock status. To transfer a camera that is currently issued, select `ISSUED`; this moves its issued balance directly between centers without routing it through the central warehouse.
- Transfer history records source, destination, quantity, date, reason, and reference.

## Safety and validation
- Insufficient available stock blocks a new linked custody handover.
- Movement records remain append-only; corrections must be recorded as separate movements.
- No existing stock or custody history was deleted or auto-reconciled in this phase.
- When a unit with `ISSUED` status is transferred between locations, the single active linked custody record (if present) is updated to the destination location. This keeps the later return movement tied to the camera's current center. Ambiguous multiple active custody rows block the transfer.
