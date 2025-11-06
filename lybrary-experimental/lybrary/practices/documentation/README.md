# README_practices_documentation

## Purpose
Make this folder the home for documentation patterns, templates, and project guides that humans and agents rely on. The entire `/lybrary/` is the organized shelf for Markdown, so place curated docs here instead of scattering them across repositories.

## What Belongs Here
- Ready-to-share READMEs, onboarding packs, and runbooks that teammates or agents will reuse across projects.
- Project-specific documentation that has been cleaned up for ongoing reference (for example, a service glossary or API overview) along with notes about its source.
- Style rules, diagram conventions, and narrative guidelines that keep multi-agent documentation consistent.
- Playbooks for doc sprints, review loops, or other workflows refined from experiments or live delivery.

## Collaboration Notes
- Agents ingest content from the entire `/lybrary/`; keep headings clear and add `Source` breadcrumbs so they can trace provenance.
- When a Markdown file originated in `/agents/...`, record that path in the front matter or opening paragraph once the normalized version lands here.
- Reference related knowledge, practices, or modules rather than duplicating material; link out to live repos if deeper implementation detail is required.
- When adding another README in this folder, prefix the title with `README_` plus a short descriptor. There is no need for overly long names because directory paths provide the remaining context.

## Guardrails
- Keep binary assets out of this folder and link to them externally if needed.
- Document tooling setup (Sphinx, Docusaurus, etc.) at a high level unless the instructions apply generically.
- Maintain revision notes so contributors know when a checklist or template supersedes an older pattern.
