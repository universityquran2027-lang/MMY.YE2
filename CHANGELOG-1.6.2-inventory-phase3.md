# MMY.YE — Inventory Phase 3

## Custody-to-catalog matching
- Custody camera codes are matched against inventory catalog serial codes using trimmed, case-insensitive exact matching.
- A custody row is linked only when exactly one catalog item matches.
- New/edited custody records with an ambiguous duplicate serial are rejected with a clear validation message.
- Unmatched and ambiguous legacy custody rows remain preserved and unlinked.
- Custody cards and details show the linked catalog item or the unlinked state.
- Backup/import relationship validation checks that every custody inventory reference exists and that its serial code exactly matches the custody camera code.

## Important accounting boundary
- This phase links custody records to catalog identity only. It does not create issue/return stock movements or change balances because the existing custody schema does not identify the source center/location. No location or movement has been inferred.
- Existing custody records and all historical inventory movements remain preserved.
