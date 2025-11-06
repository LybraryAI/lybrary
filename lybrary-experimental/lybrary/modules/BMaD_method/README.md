# README_modules_BMaD_method

## Purpose
Package the BMaD (Breakdown, Make, Assess, Deliver) workflow so humans and agents can reuse it across repositories without hunting for scattered Markdown. This module lives inside `/lybrary/` to keep the normalized method, project adaptations, and supporting prompts easy to ingest.

## Intake and Curation Flow
1. Capture raw BMaD prompts, transcripts, or scripts in `/agents/<model>/bmad/...` when they are still model-specific.
2. Normalize those assets, or draft new guidance directly here, so the instructions apply to any assistant or teammate.
3. Reference the intake source (`Source: /agents/...`) or originating project when you publish curated files in this module.

## Suggested Layout
- `overview.md` -- High-level explanation of the method, objectives, and when to apply it.
- `prompts/` -- System and user prompts that coordinate the stages after normalization.
- `checklists/` -- Stage-specific validation steps for humans and agents.
- `examples/` -- Sanitized scenarios that show the method in action, with links back to their sources.
- Additional folders (for example `adapters/`, `metrics/`) as the module evolves.

## Collaboration Notes
- Agents should ingest this module whenever they are asked to facilitate BMaD work; keep headings descriptive so the flow is obvious.
- Project-specific tweaks belong here once they are explained clearly. Note whether they are optional or required for a given context.
- When adding another README within the module, keep the `README_` prefix short. The nested folder name already tells agents where they are.

## Maintenance
- Track revisions at the top of each file so teams can see when the method changes.
- Archive superseded assets instead of deleting them; tag their status (`deprecated`, `experimental`) and point to the replacement.
- Capture open questions or follow-up tasks in a `## Handoff` section to support ongoing research by the Lybrary Team alpha.
