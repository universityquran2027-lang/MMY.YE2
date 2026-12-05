# MMY.YE — Evaluation Engine Phase 2

## Added
- Added a detailed evaluation-criteria registry for the six approved axes and their final weights: 50%, 20%, and four axes at 7.5% each.
- Added unique criterion names, positive weights with two-decimal precision, descriptions, and optional mandatory evidence.
- Enforced a maximum active criterion-weight total of 100% per axis while configuring criteria; final approval requires exactly 100% in every axis.
- Prevented editing criteria already referenced by an assessment. Criteria can be deactivated/reactivated; no criterion deletion workflow is provided.
- Added per-center, date-range evaluation drafts with criterion-level scores from zero through criterion weight, up to two decimal places.
- Added draft saving, evidence validation, weighted six-axis score calculation, and final approval.
- Approved evaluations are immutable and store a frozen snapshot of scores, axes, weights, criterion names, and evidence requirements.
- Added the new evaluation-engine data collections to database normalization and annual archive snapshots. Existing legacy evaluation records remain untouched.

## Safety and limitations
- The detailed engine is currently separate from the legacy automatic-indicator dashboard. Its score is not silently blended into the legacy result; this avoids double-counting quality or applying unapproved mappings.
- The current app has one local sign-in and no manager/assistant/archive role model. Therefore manager-only revision authorization is not claimed or enabled. Approved records are read-only; revision authorization should be completed after the role system exists.
- Existing legacy evaluation records are retained without automatic conversion into criterion scores.

## Verification performed
- Parsed every inline JavaScript block with Node.js syntax checking.
- Ran isolated logic tests for criterion creation, uniqueness/weight caps, draft saving, approval completeness, evidence/score bounds, final score calculation, and approved-record immutability.
- ZIP integrity and application-level browser/Electron/Android execution are to be tested separately; no such runtime test is claimed here.
