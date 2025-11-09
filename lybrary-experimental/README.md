# Lybrary Experimental

## Overview
This repository introduces a reusable `/lybrary/` directory that can be dropped into any AI-assisted development workspace. It gives humans and agents a shared, well-structured home for Markdown documents, prompts, specs, and playbooks so context stays organized across experiments, sessions, and handoffs. Model-specific artefacts (e.g., Claude `skills.md`, Gemini instructions) land in `/lybrary/agents/`; normalization guidance then directs contributors to convert those files into model-agnostic knowledge elsewhere in the Lybrary.

## Quick Start
1. **Obtain `/lybrary/`.** (You can use `gh repo clone LybraryAI/lybrary` in your terminal, or your preferred method to obtain GitHub repos.)
2. **Add the folder to your workspace.** Place `/lybrary/` inside the repository or local working directory so humans and agents can reference it.
3. **Populate existing materials.**
   - Drop raw agent-specific files under `/lybrary/agents/<model>/...`.
   - Copy other markdown knowledge, prompts, or playbooks into the best-fit subfolder under `/lybrary/knowledge`, `/lybrary/practices`, `/lybrary/modules`, or `/lybrary/idea_space`. (Creating new sub-directories when needed)
   - Optionally add full methods as modules (e.g., the BMaD Method) inside `/lybrary/modules/`.
4. **Orient your agents.** Instruct your AI assistant to read `lybrary/lybrary.md` as well as `lybrary/lybrary_rules.md`. Most agents will crawl directories automatically, but explicit direction ensures they follow the intake ➜ normalization workflow.
5. **Iterate during vibecoding.** As you and your agent generate new context, specs, or lessons learned, deposit them in the appropriate folder. Raw model-specific content always starts in `/lybrary/agents`, and normalized outputs live in knowledge, practices, or modules.

## Directory Reference

### `lybrary/lybrary_rules.md`
- **Purpose:** Canonical instructions that explain how humans and agents should use and expand the Lybrary.
- **Extend:** Update the rules if your team introduces new workflows, status tags, or normalization conventions. Always keep the intake ➜ normalize ➜ publish flow explicit.
- **Examples:** Add a new subsection describing how your orchestration platform loads files; document team-specific naming rules.

### `lybrary/agents/`
- **Purpose:** Staging area for model-specific Markdown. Capture assets exactly as delivered before normalization.
- **How to use:** Drop raw files into the relevant model folder, note provenance, and mark status (`raw`, `in_review`, `normalized`). After you generalize the content, cross-link the output stored elsewhere.
- **Extend:** Create new subfolders when onboarding additional models or agent personas. Include a README describing intake expectations.


#### `lybrary/agents/claude/`, `codex/`, `gemini/`
- **Purpose:** Hold raw artefacts for a specific provider.
- **Extend:** Add nested folders such as `skills/`, `system_prompts/`, `integrations/` to categorize the intake files.
- **Examples:**
  - `lybrary/agents/claude/skills/backend_pairing_skill/skill.md` (an imported Claude skill.md)
  - `lybrary/agents/gemini/workflows/gemini.md` (an existing Gemini.md imported)
  - `lybrary/agents/AGENTS.md` (a model-agnostic AGENTS file)

### `lybrary/knowledge/`
- **Purpose:** Destination for normalized, vendor-neutral knowledge derived from agents intake or collaborative research.
- **How to use:** After converting model-specific insight, save the generalized document here with a `Source` note pointing back to `/lybrary/agents/...`.
- **Extend:** Create new domain folders (each with a README) as your Lybrary grows.
- **Examples:**
  - `lybrary/knowledge/general_knowledge/api_error_handling.md`
  - `lybrary/knowledge/art_and_design/design_token_playbook.md`
  - `lybrary/knowledge/specialized_knowledge/fintech_reg_compliance.md`
  - `lybrary/knowledge/model_agnostic_data/data_schema/order_payload.json`

#### `lybrary/knowledge/general_knowledge/`
- **Use case:** Store broad engineering heuristics, architectural patterns, or language-agnostic references.
- **Extend:** Add `algorithms/`, `patterns/`, or `naming_conventions/` subfolders.
- **Example:** `lybrary/knowledge/general_knowledge/patterns/hexagonal_architecture.md`.

#### `lybrary/knowledge/art_and_design/`
- **Use case:** Preserve vendor-neutral design principles, accessibility checklists, or prompt patterns for UI exploration.
- **Extend:** Add `accessibility/`, `design_systems/`, `visual_style_guides/`.
- **Example:** `lybrary/knowledge/art_and_design/accessibility/dark_mode_contrast.md`.

#### `lybrary/knowledge/specialized_knowledge/`
- **Use case:** Capture deep domain or framework expertise after normalization.
- **Extend:** Introduce `healthcare/`, `finance/`, `embedded/`, etc., each with its own README.
- **Example:** `lybrary/knowledge/specialized_knowledge/healthcare/hipaa_logging_requirements.md`.

#### `lybrary/knowledge/model_agnostic_data/`
- **Use case:** Store templates or data assets that any agent can load—prompt scaffolds, evaluation rubrics, JSON/YAML schemas.
- **Extend:** Structure by format (`prompts/`, `schemas/`, `checklists/`) to keep assets discoverable.
- **Examples:**
  - `lybrary/knowledge/model_agnostic_data/prompts/review_guardrails.md`
  - `lybrary/knowledge/model_agnostic_data/schemas/report_payload.json` (imported from a project to share structure)
  - `lybrary/knowledge/model_agnostic_data/checklists/pr_security_audit.md`

### `lybrary/practices/`
- **Purpose:** Process playbooks derived from normalized workflows. Guides how humans and agents operate together.
- **How to use:** After iterating on a cadence or ritual, document the stable version here. Reference any raw transcripts stored in `/agents`.
- **Extend:** Add new discipline subfolders (e.g., `release_management`, `incident_response`) with their own READMEs.
- **Examples:**
  - `lybrary/practices/best_coding_practice.md` — Team-wide coding conventions referencing source prompts.
  - `lybrary/practices/documentation/dxp_onboarding_flow.md`
  - `lybrary/practices/quality_assurance/security_review_template.md`

#### `lybrary/practices/documentation/`
- **Use case:** Templates and checklists for creating or maintaining documentation.
- **Extend:** Add `style_guides/`, `templates/`, `review_playbooks/`.
- **Example:** `lybrary/practices/documentation/templates/runbook_template.md`.

#### `lybrary/practices/quality_assurance/`
- **Use case:** QA methodologies, review scripts, testing cadences.
- **Extend:** Include `automation/`, `manual_testing/`, `release_gates/`.
- **Example:** `lybrary/practices/quality_assurance/automation/pipeline_smoke_tests.md`.

### `lybrary/modules/`
- **Purpose:** Host complete, reusable systems or methods that bundle multiple documents, prompts, and checklists.
- **How to use:** When a process becomes a modular package, give it its own folder here with internal structure and READMEs.
- **Extend:** Add new module directories (`<module_name>/`) and document their composition.
- **Examples:**
  - `lybrary/modules/BMaD_method/...` — Clone or copy the full BMaD Method here.
  - `lybrary/modules/trunk_based_delivery/` — Future module describing continuous delivery rituals.

#### `lybrary/modules/BMaD_method/`
- **Use case:** Ready-made slot for importing the Breakdown ➜ Make ➜ Assess ➜ Deliver approach.
- **Extend:** Populate `overview.md`, `prompts/`, `checklists/`, `examples/` with normalized content referencing `/agents`.
- **Example:** `lybrary/modules/BMaD_method/prompts/assessment_prompt.md`.

### `lybrary/idea_space/`
- **Purpose:** Sandbox for brainstorming, research, and experiments prior to formal intake or normalization.
- **How to use:** Capture planning discussions, backlog ideas, or exploratory transcripts. Once ready, move relevant artefacts into `/lybrary/agents` or the knowledge/practices areas.
- **Extend:** Create thematic subfolders (`backend_brainstorm/`, `ux_research/`, `integration_spikes/`) with quick context notes.
- **Examples:**
  - `lybrary/idea_space/backend_brainstorm/async_queue_plan.md` — Transcript from planning a backend feature with an agent.
  - `lybrary/idea_space/ux_research/prompt_playground.md` — Rough prompts awaiting validation.

## Workflow Guidance
1. **Capture** raw instructions where they originate—whether a new agent transcript or a human note—and store them in `/lybrary/agents`. Keep the file untouched aside from provenance metadata.
2. **Normalize** the content by prompting an agent (`ingest /lybrary/agents/...`) or manually extracting reusable lessons. Save the generalized output under the relevant knowledge or practice folder with a `Source` reference.
3. **Cross-link** related documents to avoid duplication. Modules and practices should point back to the knowledge entries they depend on, and knowledge entries should cite their agent intake sources.
4. **Version** updates inside each file using the `## Revision History` pattern described in `lybrary_rules.md`, noting whether a human or agent made the change and why.
5. **Hand off** work by adding `## Handoff` sections when context needs to move between collaborators. Remove the section only once the task is stable.

## Best Practices for Writing NEW MD Files
- Be explicit about intent, ownership, and status inside each Markdown file; this helps agents reason about next steps.
- Prefer small, purpose-built files over monolithic catch-alls. Cross-link whenever context spans multiple folders.
- When creating new subdirectories, add a README that sets scope and examples so future contributors know how to expand it.
- Keep sensitive data out of the Lybrary; if a document references secure resources, link to their managed location instead.
- Encourage your agents to respect the intake workflow. Clear instructions reduce hallucinated structure and keep the Lybrary aligned with human expectations.

## Roadmap Notes
- Additional module templates, and example normalization prompts will be layered on as adoption grows.
- Feedback Processing -  Feedback on folder taxonomy or any other topic is welcome! Feel free to discuss any suggestions, changes, etc with us, on GitHub or via E-mail! You can find our Contact Information on our website: `https://lybrary.ai`
- Study 001 - Devs interested in participating are highly appreciated! Again, please visit us at `https://lybrary.ai` for more information.
- Preprint - Paper: Distill the findings into a preliminary research paper on “agent-aligned documentation systems” and publish the preliminary findings.
- Iteration - Lybrary Team α is dedicated to collecting useful data about how agents and humans work with Lybrary to continously improve upon the base directory and ruleset
- More coming soon, Stay tuned...


