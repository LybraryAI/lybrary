# README_agents_claude

## Purpose
Stage Anthropic Claude-specific artefacts -- system prompts, `skills.md`, safeguard notes -- exactly as delivered before turning them into reusable guidance. This folder keeps raw context organized so the normalized versions can live elsewhere in `/lybrary/`.

## Intake Checklist
1. Drop new files into this folder structure without reformatting the original content.
2. Annotate the top of each file with model version, date received, and originating workflow if known.
3. Mark status (`raw`, `in_review`, `normalized`) to signal progress.
4. Reference `lybrary/lybrary_rules.md` for normalization expectations, then publish the reusable lessons in the appropriate destination folder with a `Source: /agents/claude/...` note.

## Collaboration Notes
- Agents ingest material from the entire `/lybrary/`; once you publish a normalized doc, cross-link it so future Claude sessions can reuse it immediately.
- Capture examples of successful Claude interactions, then distill the transferable lessons in `knowledge/` or `practices/` while leaving the raw transcript here for provenance.
- When adding additional README files under this tree, use short `README_` prefixes so the directory supplies the remaining context.

## Guardrails
- Keep secrets and API tokens out of the Lybrary. Reference secure configuration docs instead.
- Retain superseded files with a status tag and pointer to the updated guidance.
- Note prompt tokens or safety levers that must remain unchanged so downstream conversions preserve intent.
