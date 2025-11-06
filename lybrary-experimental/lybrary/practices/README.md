# Practices

## Purpose
Capture repeatable processes and playbooks that shape how humans and agents collaborate during delivery, documentation, and verification once those processes have been validated and generalized from `/agents` intake experiments.

## Relationship to `/agents`
- Use `/agents` to collect raw workflow transcripts or prompts tied to a specific model.
- Translate the reusable steps into tool-agnostic guidance here, referencing the intake artefact (`Source: /agents/...`) for provenance.
- If a practice still depends on a vendor-specific capability, keep the details in the corresponding `/agents` folder and link to it from the relevant practice document.

## Subfolders
- `documentation/` — Templates and conventions for authoring high-quality project docs.
- `quality_assurance/` — QA methodologies, review prompts, and testing checklists.

## Usage Notes
- Keep each practice tool-agnostic; reference project-specific scripts from their home repositories.
- Cross-link to modules or knowledge entries instead of duplicating steps, following the flow defined in `lybrary/lybrary_rules.md`.
- Expand this area thoughtfully—add a subfolder README before introducing additional disciplines (e.g., `release_management`).

