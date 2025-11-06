# General Knowledge

## Purpose
Store broadly applicable facts, heuristics, and reference material that support coding tasks across languages, domains, and models after they have been normalized from `/agents` or synthesized within the Lybrary.

## Typical Contents
- Language-agnostic design patterns and architectural checklists derived from model-specific experiments.
- Algorithm summaries, complexity tables, or decision trees that any collaborator can rely on.
- Reference glossaries for terminology frequently used in specs, traced back to the intake source when relevant.

## Boundaries
- Keep entries concise and sourced; link out to canonical references and note the originating `/agents` file when applicable.
- Domain-deep material belongs in `knowledge/specialized_knowledge`.
- Avoid duplicating public documentation unless the Lybrary adds synthesis or actionable guidance.

## Tips for Humans and Agents
- Begin with a `Why it matters` section plus a `Source` annotation whenever the content came from `/agents`.
- Provide structured tables or bullet lists that agents can parse deterministically.
- Maintain revision notes when factual corrections are made, including which intake artefact prompted the change.

