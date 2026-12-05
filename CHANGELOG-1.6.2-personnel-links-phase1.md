# MMY.YE — Personnel Linkage Phase 1

## Scope
Improve cross-module relationships for the existing media personnel directory while preserving the existing visual design and existing data fields.

## Changes
- Added an optional stable personnel reference (`photographer_id`) to camera custody records.
- Kept the legacy free-text photographer field for backward compatibility and external/unknown names.
- Added conservative one-time migration: legacy custody names are linked only when exactly one personnel record matches the normalized full name; ambiguous and unmatched names remain untouched.
- Selecting a personnel record fills the displayed photographer name from that record.
- Custody cards and details show whether the record is linked to the personnel directory and provide a shortcut to the linked personnel record.
- Personnel cards now show read-only counts of related missions, evaluation records, and linked custody records.
- No CSS, color, layout, or navigation redesign was performed.

## Validation
- All 21 inline JavaScript blocks passed syntax compilation.
- Relationship migration simulation passed: unique match linked, duplicate-name match left unresolved, unknown name preserved, persistence invoked.
- ZIP integrity check passed.
- Browser-level visual and interaction testing remains outstanding.
