# README_knowledge_specialized_knowledge

## Purpose
Organize deep, domain-specific expertise that humans and agents need when working within particular ecosystems, frameworks, or industries. Storing this material in `/lybrary/` keeps it accessible without cluttering application repositories.

## What Belongs Here
- Playbooks for regulated environments (for example healthcare or finance) that cite their originating research and intake artefacts.
- Framework-specific configuration guides, migration notes, or cheat sheets distilled into clear, reusable language.
- Canonical data contracts, domain models, or glossary entries that shape implementation decisions, including a `Source` annotation.

## Collaboration Notes
- When knowledge starts as a raw transcript, reference the `/agents/...` path so collaborators can review the nuance.
- Agents should treat this folder as the go-to location for domain constraints; keep assumptions, prerequisites, and expected outputs explicit.
- Link to `general_knowledge/` when material grows broadly applicable, or leave a pointer if you relocate a document.
- Keep new README titles short with the `README_` prefix. The directory name already communicates the domain focus.

## Guardrails
- Anonymize sensitive examples and avoid storing real customer data or private identifiers.
- Track revisions when regulations or frameworks change so downstream teams can update their usage.
- If a document becomes outdated, mark it `deprecated` and point to the replacement rather than deleting it.
