# Documentation

## Purpose
Provide templates and guidance for documentation workflows that complement codebases after insights have been synthesized from `/agents`-sourced experiments or past projects.

## Typical Contents
- Skeletons for README, CHANGELOG, or onboarding guides that projects can clone, annotated with their intake origins.
- Style rules for narrative documentation, diagrams, or inline code comments that apply regardless of assistant vendor.
- Playbooks for documentation sprints or doc-driven development refined from model-specific trials.

## Boundaries
- Store reusable patterns only; project-specific docs should remain with their repositories and be referenced for context.
- Avoid duplicating standards that already exist elsewhere—link to the authoritative source and note the normalization step that occurred here.
- Keep tooling setup instructions (e.g., Sphinx, Docusaurus) high level unless they apply generically across teams.

## Tips for Humans and Agents
- Include pre-publish checklists that agents can execute (spelling, links, linting) and cite the `/agents` file that inspired them when applicable.
- Offer sample prompts that encourage agents to surface missing context before documenting, ensuring they align with `lybrary/lybrary_rules.md`.
- Maintain revision notes so contributors know when an existing pattern or checklist supersedes older agent-specific guidance.

