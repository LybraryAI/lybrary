# Model Agnostic Data

## Purpose
Collect reusable prompts, scaffolds, and operational guidelines that apply across multiple AI models once they have been distilled from `/agents` intake files or designed to be neutral from the outset.

## Typical Contents
- System prompts that define collaboration etiquette or coding standards and note their originating model sources.
- Shared helper snippets such as review checklists or bug triage workflows proven to work across assistants.
- Evaluation rubrics or scoring guides that any agent can follow without vendor-specific tuning.

## Boundaries
- If guidance targets a specific model, keep the raw asset in `/agents/...` and link back here only after normalization.
- Keep data formats simple (Markdown, JSON, YAML) and document any schema requirements so agents can parse them deterministically.
- Do not include sensitive datasets; reference their secure storage location instead.

## Tips for Humans and Agents
- Prepend each document with a `Source` annotation referencing the intake file or research that informed the neutral version.
- Note compatibility assumptions (context window sizes, token budgets) that might affect adoption across models.
- Highlight interactions with external systems or APIs and explain the abstractions needed so other models can integrate safely.
