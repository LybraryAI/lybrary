# README_knowledge

## Purpose
Store the normalized, reusable insights and project documentation that help any human or model solve problems. Knowledge entries live here so agents can ingest them without rummaging through individual repositories.

## What Belongs Here
- Language-agnostic patterns, algorithms, or decision guides that support daily work.
- Domain notes, glossaries, and curated project docs that explain how a system behaves, including a short `Source` annotation.
- Prompts, rubrics, or reference data that apply across assistants once they have been normalized or authored for broad use.

## Relationship to `/agents`
- `/agents/` remains the staging area for raw, model-specific material. Link back to those files when they inspired an entry.
- Humans and agents can also draft content directly in this folder when it is already portable or when cleaning up project documentation for future reuse.
- Agents should treat the entire `/lybrary/` as context-rich; keep headings and summaries clear so they can reason quickly.

## Subfolders
- `general_knowledge/` -- Broad engineering heuristics and reference material.
- `art_and_design/` -- Design and UX guidance distilled into tool-agnostic principles.
- `specialized_knowledge/` -- Deep dives into particular domains, frameworks, or compliance spaces.
- `model_agnostic_data/` -- Prompts and scaffolds proven to work across multiple AI models.

## Usage Notes
- Choose the narrowest applicable folder; link between documents when knowledge spans multiple areas.
- When creating a new README, use the `README_` prefix plus a short descriptor. The directory path provides the rest of the context.
- Annotate each document with origin details (`Source: ...`), scope, and dependencies so future contributors can extend it safely.
