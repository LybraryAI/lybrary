# Gemini

## Purpose
Ingest Google Gemini-specific artefacts—multimodal prompts, grounding instructions, rate-limit notes—before converting them into reusable knowledge for other models or workflows.

## Intake Checklist
1. Drop Gemini files here exactly as delivered, including any tooling-specific annotations.
2. Document provenance (model tier, modality mix, date captured) at the top of each file.
3. Normalize the content per `lybrary/lybrary_rules.md` by prompting an agent (`ingest /agents/gemini/...`) or manually synthesizing the reusable insights.
4. Publish the generalized output within `knowledge/`—typically `model_agnostic_data/` for cross-model practices or `specialized_knowledge/` for domain tie-ins—and add backlinks to this staging file.

## Boundaries
- Do not store the normalized artefacts here; this folder remains a staging ground.
- Keep sensitive configuration details (service accounts, endpoints) out of the Lybrary; reference secure locations instead.
- Model-agnostic material discovered during intake should be moved promptly to the knowledge hierarchy.

## Tips for Humans and Agents
- Highlight how Gemini handles multimodal inputs so those techniques can be repurposed elsewhere.
- Call out formatting quirks or hallucination patterns, then codify the mitigations in the appropriate knowledge folder.
- Track status (`raw`, `in_review`, `normalized`) so collaborators know which files still need conversion.

