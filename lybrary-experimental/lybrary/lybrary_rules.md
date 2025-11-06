# Lybrary Rules

## Purpose
This Lybrary is a shared home for curated Markdown that supports human + AI agent coding. Instead of scattering `spec.md` or `skills.md` snippets across repositories, store them here so they stay organized and easy for agents to ingest. The `/agents/` directory remains the controlled intake zone for raw, model-specific artefacts (for example `claude/skills/sr_dev_skill/skill.md`), while the rest of the Lybrary stores normalized guidance, domain notes, and project documentation that is ready for reuse. Assume every folder under `/lybrary/` is part of the ingest surface for agents.

## Guiding Principles
- **Centralize Markdown here.** Keep repositories lean by moving curated project docs, prompts, and session notes into the Lybrary once they are useful to collaborators.
- **Optimize for humans and agents.** Every artefact should be legible to both. Favor unambiguous language, tidy headings, and explicit context.
- **Stay modular.** Use focused documents and cross-link when needed instead of building monoliths.
- **Document the source of truth.** If a document mirrors something elsewhere, note which location is authoritative.
- **Normalize model-specific inputs.** Treat `/agents/` as a staging area: capture raw assets there, then translate them into reusable guidance for the broader Lybrary.
- **Signal scope early.** Use descriptive headings and short README prefixes so agents can route context quickly without bloating filenames.

## Folder Structure
Top-level directories represent model-specific resources (`/agents`), reusable knowledge domains (`/knowledge`), delivery practices (`/practices`), collaborative workspaces (`/idea_space`), and reusable systems (`/modules`). Each folder contains a README describing the intended contents and examples of suitable files. When adding a new directory, provide a README immediately.

## Agents Directory Intake Workflow
- `/agents/` is the landing zone for importing existing model-tuned Markdown (e.g., `claude.md`, `gemini.md`, Claude-format `skills.md`). Drop the file into the correct model subfolder before doing any transformations.
- After landing a file in `/agents`, initiate a normalization pass: prompt an AI agent or perform a manual review to extract reusable insights, then rewrite them in a model-agnostic or domain-specific format.
- Store the normalized output in the appropriate location (for example, `knowledge/specialized_knowledge/domain_name/` or `knowledge/model_agnostic_data/`) and link back to the original source for traceability.
- Example agent workflow:
  1. `ingest /agents/claude/skills/sr_dev_skill/skill.md`
  2. Extract principles and convert them into vendor-neutral guidance.
  3. Save the new document under `knowledge/specialized_knowledge/senior_developer_skillset/README.md` (or a similar folder) and reference the source file.
- Normalization is just one path in; humans and agents can also author new Markdown directly in the destination folders whenever it improves discoverability or coordination.

## Naming and Formatting
- File names use `snake_case.md` unless a folder README specifies otherwise.
- Folder-level README files follow `README_<context>.md` headings or filenames so agents can differentiate at a glance; keep prefixes short because the directory path already reinforces context.
- Use Markdown with fenced code blocks (include an info string) and ordered lists only where order matters.
- Front matter is optional; include it only if consumers expect it.
- When housing prompt templates, prefer one template per file with a short preamble stating purpose, inputs, and expected outputs.

## Contribution Workflow
**Humans**
1. Decide what you are trying to capture (context, direction, documentation) while coding. Choose a folder whose README aligns with that objective.
2. If the artefact is model-specific (e.g., a raw Claude `skills.md`), drop it into `/agents/<model>/...` first and annotate the source.
3. For neutral guidance or curated project documentation, create or update the Markdown directly under `knowledge/`, `practices/`, `idea_space/`, or `modules/` following the folder rules.
4. Summarize intent, dependencies, and status at the top of each document so agents can collaborate intelligently.
5. Link to related Lybrary files instead of duplicating content, and note any open questions for agents to explore.
6. When normalizing intake artefacts, record the originating path (`Source: /agents/...`) and explain major transformations.
7. When adding another README, use a short `README_<context>` prefix; the directory name fills in the rest of the meaning.

**Agents**
1. Before writing, read this file and the target folder README to confirm the destination and expected structure.
2. When asked to expand context during an active coding session, gather the input (prompt, transcript, spec) and decide whether it belongs in `/agents` (raw) or directly within a destination folder once it is ready for teammates.
3. For `/agents` staging files, preserve original wording, add provenance metadata, and mark them as `raw`, `in_review`, or `normalized`.
4. When normalizing, explain assumptions, list unresolved questions, and produce Markdown under `knowledge/`, `practices/`, `idea_space/`, or `modules/`, including a `Source` reference back to `/agents` when applicable.
5. Validate structured artefacts (JSON snippets, tables) and confirm they follow formatting rules before saving.
6. Never delete human-authored context unless explicitly instructed; clearly tag superseded sections and point to the new canonical doc.

## Versioning and Change Notes
- Track changes that alter behaviour, guidance, or expected outcomes using commit messages or explicit change logs inside the affected file.
- When modifying a document, update a `## Revision History` section near the top with date, author (human or agent), summary of change, and the source intake file if applicable.
- If parallel versions exist (e.g., in-flight normalization work), mark draft files with status tags (`draft`, `in_review`, `superseded`) to prevent confusion during collaborative vibecoding sessions.

## Quality Checks
Before adding or updating a file, confirm:
1. The scope matches the folder README guidance.
2. Examples are representative and technically accurate.
3. References include accessible links or paths.
4. Terminology is consistent with other documents.

## Anti-Patterns to Avoid
- Project-specific secrets, credentials, or environment details.
- Duplicating the same prompt or spec in multiple locations—link instead.
- Catch-all documents that attempt to solve "everything"; split into focused pieces.
- Files without context, revision info, or clear ownership.

## Collaboration Handoff Notes
When handing work between humans and agents, add a short `## Handoff` section detailing:
- Current status and known gaps.
- Next actions required.
- Related files worth reviewing.

Removing the `## Handoff` section signals that the work is stable.

