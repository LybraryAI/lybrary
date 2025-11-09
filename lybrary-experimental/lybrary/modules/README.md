# README_modules

## Purpose
Curate reusable, multi-file systems (methods, workflows, toolchains) that teams can plug into human + agent loops. Modules live in `/lybrary/modules/` so agents can ingest them alongside project docs without rummaging through source repositories.

## What Belongs Here
- Self-contained method bundles (for example BMad) with their own internal structure, quick-starts, and references to intake sources.
- Project modules that have been cleaned up for reuse, including service-specific playbooks or orchestration kits with clear `Source` notes.
- Integration guides that explain how to connect agents, humans, and tooling using normalized prompts or checklists.

## Relationship to `/agents`
- Stage raw, vendor-specific materials in `/agents/...` when they still need normalization.
- Once a module is ready for collaborators, publish the curated version here and link back to the intake files for traceability.
- Agents should treat every folder under `/lybrary/` as available context; do not limit ingestion to `/agents` when a module already exists.

## Structuring Modules
- Give each module its own subfolder with a short `README_<context>` title (for example `README_modules_BMaD_method`). The prefix can stay brief because directory paths provide additional context.
- Organize supporting files (`overview.md`, `checklists/`, `prompts/`, `examples/`, etc.) so agents can follow the flow without guessing.
- Surface dependencies on other Lybrary assets through explicit links.

## Guardrails
- Keep modules decoupled; share common assets through `knowledge/` or other neutral folders to avoid duplication.
- Avoid storing binaries or large datasets; link to external storage if needed.
- Track revisions so teams know when behavior changes and whether they should revisit the intake artefacts.

