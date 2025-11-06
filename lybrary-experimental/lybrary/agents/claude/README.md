# Claude

## Purpose
Stage Anthropic Claude-specific artefacts—system prompts, `skills.md`, safeguard notes—exactly as delivered before they are translated into reusable guidance.

## Intake Checklist
1. Drop new files into this folder structure without reformatting the original content.
2. Annotate the top of each file with model version, date received, and originating workflow if known.
3. Reference `lybrary/lybrary_rules.md` for normalization expectations, then prompt an agent (e.g., `ingest /agents/claude/...`) or perform a manual review to extract model-agnostic insights.
4. Publish the generalized output under `knowledge/` (such as `knowledge/specialized_knowledge/` or `knowledge/model_agnostic_data/`) and link back to the source file here.

## Boundaries
- Keep instructions versioned or tagged when behaviour differs between Claude releases.
- Do not store generalized patterns here; move them into `knowledge/` once normalized.
- Avoid secrets or API keys—link to secure configuration docs instead.

## Tips for Humans and Agents
- Capture examples of successful Claude interactions, then distill their transferable lessons for the knowledge Lybrary.
- Note prompt tokens or safety levers that must remain untouched so downstream conversions preserve intent.
- When a file is superseded, retain it with a clear status note and point readers to the updated knowledge entry.

