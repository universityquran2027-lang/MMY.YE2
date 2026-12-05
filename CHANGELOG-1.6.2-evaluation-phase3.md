# MMY.YE — Evaluation Engine Phase 3

## Integrated automatic indicators with detailed assessment
- Connected the production (50%) and output-quality (20%) axes to legacy material records within the assessment's selected date range.
- Production is calculated from the approved indicator weights: supplied material volume (20 points), documented lessons (10), documented people (10), and the inverse undocumented-people indicator (10).
- Quality is calculated from accepted material records in the selected period. It is not exposed as a manually scored criterion, preventing double counting.
- The remaining four axes (7.5% each) use human criteria with evidence and criterion-level scores.
- Every new assessment snapshots its date range, required-people denominator, and current reference targets so later settings changes do not silently rewrite the draft's measurement basis.
- Approved assessments retain a frozen snapshot of automatic metrics, manual scores, axes, weights, and evidence.
- Corrected production-axis normalization so a full 50-point production contribution displays as a 100% axis score rather than an inflated value.
- A criterion is treated as used as soon as it appears in an assessment's criteria snapshot, even before its first score is entered.

## Preserved constraints
- Legacy evaluation records are retained and are read by date range; they are not migrated or rewritten.
- No automatic/manual quality double counting.
- The four manual axes must each have active criteria totaling exactly 100% before a draft can be created.
- Manager-only revision creation remains unavailable because the existing application has a single local login and no implemented role model. Approved assessments remain immutable; no unsupported manager permission is claimed.

## Verification
- All 21 inline JavaScript blocks passed Node.js syntax parsing.
- Isolated tests passed for period filtering, automatic production and quality calculations, 50/20 axis contributions, incomplete data blocking completion, four manual axes, 100% overall scoring, and locking criteria referenced by an assessment snapshot.
- A headless Chromium runtime attempt did not complete in this environment; therefore no successful full browser/UI execution is claimed.
- Windows and Android builds were not run.
