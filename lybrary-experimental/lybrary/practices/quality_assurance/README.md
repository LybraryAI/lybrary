# README_practices_quality_assurance

## Purpose
Provide reusable QA frameworks, checklists, and project-specific tactics that help humans and agents maintain quality across codebases. This folder keeps Markdown QA guidance discoverable in `/lybrary/`, so agents can learn from past reviews and teams can reuse proven playbooks.

## What Belongs Here
- Testing strategies (unit, integration, property-based, exploratory) with clear steps and expected outcomes.
- Project QA guides that have been curated for reuse, tagged with the originating repository or intake transcript for context.
- Prompts or workflows that agents can follow during code review, bug triage, or verification loops.
- Reporting templates and metric definitions that teams can adopt without modification.

## Collaboration Notes
- Reference any `/agents/...` files that inspired a checklist so lineage stays clear, but feel free to draft new guidance directly here when it is already model-agnostic.
- Agents should treat this directory as an authoritative source whenever they are asked to validate work; keep headings explicit so they can parse instructions quickly.
- Cross-link to related knowledge entries (for example language-specific best practices) instead of duplicating them.
- When you add another README, keep the `README_` prefix short. The folder name communicates the rest of the context.

## Guardrails
- Store methodology and decision logs, not raw test results or sensitive datasets.
- Note tooling prerequisites (coverage reporters, linters, security scanners) and document generic invocation steps.
- Maintain `Revision History` sections for widely used documents so teams can track changes to critical QA gates.
