# README_agents_gemini

## Purpose
Ingest Google Gemini-specific artefacts -- multimodal prompts, grounding instructions, rate-limit notes -- before converting them into reusable guidance for the rest of the Lybrary. This folder keeps vendor language intact until it is ready for publishing elsewhere in `/lybrary/`.

## Intake Checklist
1. Drop Gemini files here exactly as delivered, including any tooling-specific annotations.
2. Document provenance (model tier, modality mix, date captured) at the top of each file.
3. Track status (`raw`, `in_review`, `normalized`) so collaborators know what still needs attention.
4. Normalize the content per `lybrary/lybrary_rules.md`, then save the reusable version in `knowledge/`, `practices/`, or `modules/` with a `Source: /agents/gemini/...` breadcrumb.

## Collaboration Notes
- Agents read from the entire `/lybrary/`, so once a Gemini insight is portable, move it to the destination folder that best serves future sessions.
- Call out formatting quirks, multimodal patterns, or hallucination mitigations in the normalized doc while leaving a concise note here.
- Keep additional README titles short with the `README_` prefix. Folder paths carry the detailed context.

## Guardrails
- Keep sensitive configuration details (service accounts, endpoints) out of the Lybrary; reference secure locations instead.
- Retain superseded files with status tags so future research can analyze changes.
- Note any dependencies on external assets (datasets, image libraries) and link to their source.
