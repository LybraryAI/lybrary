# Codex

## Purpose
Collect raw guidance for GitHub Copilot / OpenAI Codex-style assistants. Use this folder to capture prompts, completion tuning notes, and integration quirks before turning them into model-agnostic practices.

## Intake Checklist
1. Place new Codex assets here without modifying their structure or language.
2. Add provenance details (model, plugin version, date, originating repo) so later readers understand the context.
3. Normalize the content per `lybrary/lybrary_rules.md`: extract reusable lessons, limitations, and workflows.
4. Save the generalized output in `knowledge/model_agnostic_data/` or `knowledge/specialized_knowledge/` as appropriate, linking back to this staging file.

## Boundaries
- Keep this folder for pre-normalized content only; once a lesson applies beyond Codex, move it to the knowledge hierarchy.
- Proprietary API details or secrets must remain in secure systems—reference them abstractly.
- Model-neutral heuristics belong in `knowledge/model_agnostic_data/` from the outset.

## Tips for Humans and Agents
- Capture scenarios where Codex excels or struggles, then translate the takeaways into reusable mitigation strategies.
- Record collaboration loops (spec → generation → review) and surface the transferable steps in the knowledge Lybrary.
- Preserve raw diffs or transcripts long enough to complete normalization, then mark their status (`processed`, `deprecated`, etc.).

