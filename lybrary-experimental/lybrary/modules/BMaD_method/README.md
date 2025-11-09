# README_modules_BMaD_method

## Purpose
A Pre-Packaged Slot for the BMaD (Breakdown, Make, Assess, Deliver) workflow so humans and agents can reuse it across repositories without hunting for scattered Markdown. This module should live inside `/lybrary/modules/BMaD_method` to keep the normalized method, project adaptations, and supporting prompts easy to ingest.

## How To Use
1. Clone BMad into the `/BMad_method/` directory.
2. Normalize those assets, or draft new guidance directly here, so the instructions apply to any assistant or teammate.
3. Point the Agent to the directory (i.e. "Hello, the BMad Method was added to the `/lybrary/` at `/lybrary/modules/BMad_method/` let's use it to make a PRD for the project...")


## Collaboration Notes
- Agents should ingest this module whenever they are asked to facilitate BMaD work; keep headings descriptive so the flow is obvious.
- Project-specific tweaks belong here once they are explained clearly. Note whether they are optional or required for a given context.
- When adding another README within the module, keep the `README_` prefix short. The nested folder name already tells agents where they are.

## Maintenance
- Track revisions at the top of each file so teams can see when the method changes.
- Archive superseded assets instead of deleting them; tag their status (`deprecated`, `experimental`) and point to the replacement.
- Capture open questions or follow-up tasks in a `## Handoff` section to support ongoing research by the Lybrary Team alpha.

