# Agents

## Purpose
The `/agents` tree is the controlled intake zone for model-specific Markdown. Use it to capture raw prompts, skills, and integration notes exactly as they arrive from hosted assistants (for example `claude/skills/sr_dev_skill/skill.md`). Follow the normalization flow in `lybrary/lybrary_rules.md` to convert those assets into reusable guidance for the wider Lybrary.

## Workflow
1. Land the incoming file in the correct model subfolder without altering its original intent or formatting.
2. Record provenance (source, date, model version) at the top of the file or in a sibling note.
3. Trigger a normalization pass—prompt an agent (`ingest /agents/...`) or perform a manual rewrite—to extract model-agnostic insights.
4. Store the normalized output under `lybrary/knowledge/...`, add cross-links back to the source file, and capture any assumptions or gaps.

## Subfolders
- `claude/` — Anthropic Claude-specific assets awaiting or documenting normalization work.
- `codex/` — Codex or Copilot-style instructions, prompts, and observations prior to generalization.
- `gemini/` — Google Gemini-specific materials, including multimodal prompts and operational notes.

## Usage Notes
- Keep each model folder self-contained with its own README describing expectations.
- Do not store normalized content here; once generalized, move it into the appropriate location under `knowledge/`.
- When guidance is model-agnostic from the outset, bypass `/agents` and place it directly in `knowledge/model_agnostic_data`.
- If a new model is introduced, add a dedicated subfolder with a README before importing files.

