# MMY.YE — Evaluation Phase 4

## Included
- Evaluation material records now support a 0–100 quality inspection score and a required inspection reference/note when a score is supplied.
- The detailed evaluation engine calculates the quality axis from the average of scored material inspections in the selected period. Legacy accept/reject flags are retained and are not silently converted into numeric quality grades.
- Material records can reference documented people by their unique personnel record IDs. Counts in detailed assessments are deduplicated across material records and validated against the selected center's personnel directory.
- Legacy count-only records remain intact. They are identified as unverified and do not satisfy the new identity-verification gate until reconciled with individual personnel IDs.
- New detailed assessments require explicit period targets for material size, documented people, lessons, and the total people required. Previous legacy target defaults are not silently applied.
- Existing assessment criteria snapshots, approved snapshots, and legacy data are preserved. The approved assessment remains read-only.

## Explicitly not included
- No role system or manager permissions were introduced.
- Revision creation/editing of approved assessments remains deferred because the user asked not to work on manager permissions yet.
- A multi-dimension quality rubric has not been invented. The current inspection input is a numeric grade plus evidence reference; the quality dimensions/scoring rubric still require user approval before being made standard.

## Verification
- All 21 inline JavaScript blocks passed Node syntax compilation.
- Node functional checks passed for unique-person deduplication, quality averaging, undocumented-person calculation, final weighted score, legacy-data completion gates, and invalid/cross-center personnel references.
- Browser UI verification was attempted with headless Chromium but did not complete in this environment. No claim of a successful browser interaction test is made.
