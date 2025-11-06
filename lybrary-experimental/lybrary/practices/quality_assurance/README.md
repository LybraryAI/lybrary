# Quality Assurance

## Purpose
Provide frameworks and reusable artefacts for verifying code quality, catching regressions, and maintaining high standards across human and agent contributions after QA lessons have been distilled from `/agents` intake experiments.

## Typical Contents
- Testing strategy templates (unit, integration, property-based) and example checklists, each noting their originating agent transcripts when applicable.
- Prompt scripts to guide agents through code review or QA triage, rewritten in model-agnostic language.
- Metrics and reporting formats for tracking quality over time that any team can adopt.

## Boundaries
- Execution-specific test suites belong with their codebases; capture the methodology here and refer to the project for concrete implementations.
- Security-focused reviews may warrant their own folders if they become substantial—link accordingly and cite the relevant intake assets.
- Language- or framework-specific best practices should live in `knowledge/specialized_knowledge/` with cross-links back to this folder.

## Tips for Humans and Agents
- Include reproducible steps and expected outcomes so agents can self-validate their work, referencing source artefacts in `/agents`.
- Highlight required tooling (linters, coverage reporters) and explain how to invoke them generically across environments.
- Capture decision logs when QA gates are adjusted or waived, noting which agent-specific insight prompted the change.
