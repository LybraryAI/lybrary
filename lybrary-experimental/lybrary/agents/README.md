# README_agents

## Purpose
The `/agents` tree is the intake zone for model-specific Markdown. Use it to capture raw prompts, skills, transcripts, and integration notes exactly as they arrive from hosted assistants (for example `claude/skills/sr_dev_skill/skill.md`). Once material is ready for teammates, publish the curated version elsewhere in `/lybrary/` so agents can ingest it alongside every other document.

## How to Use This Folder
1. Drop incoming files into the correct model subfolder without altering their original intent or formatting.
2. Record provenance (source, date, model version) at the top of the file or in a sibling note.
3. Mark status (`raw`, `in_review`, `normalized`) so agents and humans know what still needs attention.
4. When the content becomes reusable, move or copy the normalized version to the destination folder (`knowledge/`, `practices/`, `modules/`, `idea_space/`) and keep a backlink here.

## Publishing and Discoverability
- Agents are encouraged to read the entire `/lybrary/`, not just `/agents`. Make sure normalized documents clearly reference their intake source so the lineage is obvious.
- If guidance is already model-agnostic when received, skip staging and author it directly in the appropriate destination, leaving a note here only if helpful.
- Create new model folders as needed, each with a short `README_agents_<...>` title describing expectations.

## Guardrails
- Do not store secrets or private API credentials. Reference secure systems instead.
- Keep large attachments out of this folder; link to external storage if required for context.
- Retain superseded files with a status tag rather than deleting them outright so future research can trace their evolution.
