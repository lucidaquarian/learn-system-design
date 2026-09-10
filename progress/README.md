# Worker notes

One file per module, named `<module-id>.md`. Module workers write prose notes here — decisions
local to the module, claims flagged for content review, anything the next person needs.

`pnpm gen:progress` folds these into `PROGRESS.md`. Nothing else writes to `PROGRESS.md`, which
is what keeps parallel module workers from conflicting over it.
