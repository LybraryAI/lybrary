# README_knowledge_general_knowledge

## Purpose
Store broadly applicable facts, heuristics, and references that support coding tasks across languages, domains, and models. Placing them in `/lybrary/` keeps the knowledge handy for every agent run.

## What Belongs Here
- Language-agnostic design patterns, architectural checklists, and decision trees.
- Algorithm summaries, complexity tables, and troubleshooting guides that any collaborator can apply.
- Curated project notes that became generally useful (for example, service interaction overviews) with a `Source` annotation.

## Collaboration Notes
- If the material originated in `/agents/...`, link back to the staging file so readers can review the original transcript.
- Agents should treat this folder as an authoritative reference during coding sessions. Keep headings clear and highlight expected outputs or acceptance criteria.
- Cross-link to specialized knowledge when a topic dives deep into a particular domain.
- When adding another README, keep the `README_` prefix short because the directory already signals the scope.

## Guardrails
- Keep entries concise and sourced; link out to canonical references and note the authoritative owner when applicable.
- Move narrow domain content to `knowledge/specialized_knowledge/` and leave a pointer here if needed.
- Track factual corrections in a small revision section so teams can see when updates occur.
