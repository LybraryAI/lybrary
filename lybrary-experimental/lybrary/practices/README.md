# README_practices

## Purpose
Capture repeatable processes, playbooks, and project-specific guidance that help humans and agents coordinate delivery, documentation, and QA. Use this folder to keep Markdown instructions centralized inside `/lybrary/` so they stay visible to every agent run.

## What Belongs Here
- Collaboration methods, cadences, or rituals that any team member can adopt immediately.
- Curated practice docs pulled from active projects (for example sprint ceremony notes or release checklists) with a short `Source` annotation.
- Links to related modules or knowledge entries that provide deeper context, plus placeholders for upcoming practice areas.

## Relationship to `/agents`
- Land raw, model-specific transcripts in `/agents/...` when they still contain vendor language or experimental prompts.
- Once a workflow is ready for reuse, publish it here and reference the intake source so future normalization passes are traceable.
- Agents should search the entire `/lybrary/` for guidance; do not assume practices must flow through `/agents` first if they are already well-formed.

## Usage Notes
- Organize emerging disciplines (for example `release_management/`) by creating a subfolder and a short README immediately. Prefix those titles with `README_` plus the folder context; the directory name already carries most of the meaning.
- Cross-link to knowledge or modules rather than duplicating long explanations. Mention any dependencies or required tools.
- Keep playbooks actionable: include triggers, owners, and expected outcomes so humans and agents can follow them without guesswork.

## Guardrails
- Avoid storing secrets or environment-specific scripts; link to secured repositories when necessary.
- Note the revision history inside heavily used practice documents so changes are easy to audit.
- If a document grows too broad, split it into focused pieces and connect them with a hub README.
