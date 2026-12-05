# MMY.YE v1.6.3 – Evaluation linked indicators

## Evaluation weights
- Media volume: 40%.
- Documented people: 20%; undocumented people are deducted within this same indicator using the required documented-person count.
- Documented lessons: 20%.
- Media quality: 10%.
- Field performance and experience: 5%.
- Punctuality and task commitment: 5%.

## Data links and calculation
- Media volume is calculated from accepted archive records with a positive recorded size. Pending and rejected archive records are excluded.
- A quality review is linked to one archive material. The archive record remains the source of its media size; a linked review does not duplicate the volume.
- Documented people are selected by personnel ID for each evaluated material. The total uses unique IDs, preventing repeat counting across multiple materials.
- Undocumented people = required documented people − unique documented people, floored at zero. The documented-people score is capped at 100% and weighted at 20% only once.
- Documented lessons are counted from education-library files assigned to a personnel record; the personnel record determines the center. Unassigned files are not attributed to a center.
- Quality is averaged across evaluated archive materials; the UI shows reviewed materials versus the accepted archive-material count.
- Performance and commitment remain explicit 0–100 manual assessments (5% each), because the current mission data does not store an actual completion timestamp suitable for an objective on-time calculation.

## Data safety
- Existing evaluation records are retained. Legacy manual totals remain a fallback for centers that have no accepted archive records or no producer-linked education records.
- An archive material linked to an evaluation record cannot be deleted through the generic record-removal flow, preserving the evaluation relationship.
- No lesson dates or extra evaluation axes were added.

## Verification
- ZIP integrity test passed.
- All inline JavaScript blocks passed `node --check` when combined for syntax validation.
- Indicator calculation was exercised with sample data, including archive status filtering, unique-person counting, undocumented-person deduction, lesson attribution, and weighted total.
- No interactive visual/browser test was available in this environment.
