# README_knowledge_model_agnostic_data

## Purpose
Collect prompts, scaffolds, and operational guidelines that apply across multiple AI models. Housing them here ensures every agent finds the neutral version without digging through staging areas.

## What Belongs Here
- System prompts that define collaboration etiquette or coding standards for any assistant.
- Helper snippets such as review checklists or bug triage workflows proven to work across assistants.
- Evaluation rubrics, scoring guides, and reusable JSON/YAML schemas documented for multi-model use.

## Collaboration Notes
- Record a `Source` annotation pointing to the intake transcript, project, or research that informed the neutral version when applicable.
- Agents should favor these assets whenever they need a starting point; keep inputs, outputs, and assumptions explicit.
- Note compatibility considerations (context window sizes, token budgets) so contributors understand boundaries.
- Additional README titles can stay short with the `README_` prefix because the folder path conveys context.

## Guardrails
- If guidance is model-specific, keep the raw asset in `/agents/...` and reference it here only after normalization.
- Keep data formats simple and document schema requirements so agents can parse them deterministically.
- Do not include sensitive datasets; link to secure storage when necessary.
