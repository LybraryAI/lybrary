# BMaD Method Module

## Purpose
Package the BMaD (Breakdown, Make, Assess, Deliver) workflow so humans and agents can reuse it across repositories without dragging project-specific clutter into codebases. All materials included here should be normalized outputs derived from `/agents` intake artefacts or upstream BMaD sources.

## Intake and Normalization Flow
1. Gather raw BMaD prompts, scripts, or transcripts in `/agents/<model>/bmad/...` or a similar staging path.
2. Follow the normalization guidance in `lybrary/lybrary_rules.md` to convert those assets into vendor-neutral documents.
3. Reference the intake source within each file here (`Source: /agents/...`) so consumers can trace lineage or revisit model-specific nuances.

## Module Composition
Aim to structure the module with the following components (add more as needed, each with its own README when appropriate):
- `overview.md` — High-level description of the method, its pillars, and when to apply it, including links to source intake files.
- `prompts/` — Reusable system/user prompts that coordinate the BMaD stages after normalization.
- `checklists/` — Stage-specific validation steps for humans and agents, citing any originating transcripts.
- `examples/` — Anonymized scenarios showing the method in action with references to the intake data.

## Getting Started
1. Clone or copy upstream BMaD assets into `/agents/...` before rewriting them here.
2. Map incoming files to the structure above; if the source structure differs, document the mapping and note it in the relevant README.
3. Update this README with quick-start instructions once the module stabilizes and the normalization loop is proven.

## Customization Guidelines
- Keep core concepts intact; note deviations clearly so downstream teams know what changed and why.
- Link to shared resources in `knowledge/model_agnostic_data/` or `practices/quality_assurance/` instead of duplicating content.
- When integrating model-specific tweaks, maintain them in `lybrary/agents` and reference them here along with guidance on how to normalize future updates.

## Maintenance
- Record the upstream source (repository, commit, date) in a `## Revision History` section once populated.
- Archive superseded assets rather than deleting them outright—mark their status and reason for retirement, along with any associated intake files.
- Add a `handoff.md` whenever work is mid-flight so agents know how to resume the method setup and which intake items remain unprocessed.

