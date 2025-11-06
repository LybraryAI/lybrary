# Knowledge

## Purpose
Store the normalized, reusable insights that emerge after processing raw assets from `/agents`. Documents here should help any human or model, regardless of vendor, apply consistent patterns, reference material, or domain expertise.

## Relationship to `/agents`
- Treat `/agents` as the staging area and `knowledge/` as the destination for generalized outputs.
- Each document should reference its source intake file to preserve traceability (`Origin: /agents/claude/...`).
- If a knowledge entry later requires model-specific nuance, add pointers back to the relevant `/agents` materials rather than duplicating them.

## Subfolders
- `general_knowledge/` — Language-agnostic patterns, algorithms, and reference glossaries.
- `art_and_design/` — Design and UX-centric guidance distilled into tool-agnostic principles.
- `specialized_knowledge/` — Deep dives into particular domains, frameworks, or compliance spaces.
- `model_agnostic_data/` — Prompts and scaffolds proven to work across multiple AI models.

## Usage Notes
- Choose the narrowest applicable folder; link between documents when knowledge spans multiple areas.
- Annotate each document with scope, dependencies, and authoritative external references.
- When a new knowledge area emerges, create a subfolder with its own README and ensure the normalization workflow from `lybrary/lybrary_rules.md` still applies.

