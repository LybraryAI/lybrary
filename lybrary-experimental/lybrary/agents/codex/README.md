# README_agents_codex

## Purpose
Collect raw guidance for GitHub Copilot and OpenAI Codex-style assistants. This folder preserves prompts, completion notes, and integration quirks before they are rewritten for broader reuse inside `/lybrary/`.

## Intake Checklist
1. Place new Codex assets here without modifying their structure or language.
2. Add provenance details (model, plugin version, date, originating repo) so later readers understand the context.
3. Track status (`raw`, `in_review`, `normalized`) to highlight what still needs transformation.
4. Normalize the content per `lybrary/lybrary_rules.md`, then save the reusable version in the destination folder with a `Source: /agents/codex/...` reference.

## Collaboration Notes
- Agents ingest the entire `/lybrary/`, so once a doc is ready, publish it where future sessions will look first (knowledge, practices, modules, or idea_space).
- Capture scenarios where Codex excels or struggles, then translate the takeaways into mitigation strategies in the appropriate target folder.
- When adding a README deeper in this tree, keep the `README_` prefix concise; the path already signals the context.

## Guardrails
- Keep proprietary API details or secrets out of these files; reference secure systems if required.
- Retain raw diffs or transcripts long enough to complete normalization, then mark their status instead of deleting them.
- Note any tooling assumptions so normalization passes can update them when versions change.
