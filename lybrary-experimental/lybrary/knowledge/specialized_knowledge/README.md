# Specialized Knowledge

## Purpose
Organize deep, domain-specific expertise that humans and agents need when working within particular ecosystems, frameworks, or industries after those insights have been normalized from `/agents` intake files or curated research.

## Typical Contents
- Playbooks for regulated environments (e.g., healthcare, finance) that cite their originating agent artefacts and compliance sources.
- Framework-specific quirks, migration guides, or configuration cheat sheets distilled into vendor-neutral language.
- Domain models or canonical data contracts that influence implementation choices across teams.

## Boundaries
- Keep entries scoped narrowly; if knowledge becomes broadly applicable, move it to `knowledge/general_knowledge/`.
- Reference authoritative standards or documentation rather than duplicating large sections, and note the original `/agents` source when relevant.
- Anonymize any sensitive examples; do not store real customer data.

## Tips for Humans and Agents
- Begin with an overview that explains when to reach for this knowledge and include a `Source` annotation pointing to the intake artefact.
- Provide standard vocabulary or taxonomy so agents mirror human terminology consistently.
- Flag assumptions and prerequisites (tooling, access rights) to avoid misapplication, and link back to the staging file for further model-specific nuance.
