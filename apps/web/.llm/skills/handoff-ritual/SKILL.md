---
name: handoff-ritual
description: Load at end of session, or when HANDOFF.md nears 150 lines, or when a
  procedure has been re-derived twice.
---
# Handoff ritual

## Condense Triggers (apply immediately)
- File > 150 lines.
- A `Decisions` line's rationale no longer fits one line → move rationale to a skill.
- A `Gotchas` entry irrelevant for 3 sessions → delete.
- `Current state` has bullets describing finished work → delete.
- Two sections describe the same thing → keep one.

## Skill Triggers (create a skill)
- Same procedure re-derived in 2+ sessions.
- Procedure in `HANDOFF.md` exceeds ~20 lines.
- Procedure is task-scoped, not state-scoped.
- You explained the same context twice in one session.

## Anti-triggers (do NOT create a skill)
- One-off debugging steps.
- Project state → belongs in `HANDOFF.md`.
- A skill whose `description` is a topic, not a *situation*.