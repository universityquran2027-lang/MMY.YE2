# MMY.YE — Personnel Links Phase 2

- Added an optional producer/preparer link from each annual-archive media record to a personnel record.
- The annual archive record detail view now allows selecting or clearing its linked media staff member while the record is live.
- Archive exports/snapshots include the linked personnel ID and a name snapshot, preserving attribution if personnel records later change.
- Education library records can now be linked to a media staff member as producer/preparer from the existing settings/admin list; the association is stored in IndexedDB and shown on education cards.
- Existing education and archive records remain unassigned unless explicitly linked; no inferred matches or destructive migrations are performed.
- Existing layout and styling were not intentionally redesigned; controls are added within existing archive detail and education administration rows.
- No role/permission model or new database table was introduced.
