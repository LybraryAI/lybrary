# Art and Design

## Purpose
Curate the normalized, model-agnostic guidance that improves the visual, UX, and branding aspects of software projects. Every entry here should originate from an `/agents` staging file (or equivalent research) and be rewritten so any human or model can apply it.

## Typical Contents
- Prompt patterns for UI layout generation or component styling, distilled from model-specific experiments.
- Design system summaries that agents can adapt to project needs without depending on a single vendor.
- Checklists for accessibility, typography, or color usage reviews that reference authoritative standards.

## Boundaries
- Do not store binary assets or project-specific mockups; reference external sources instead.
- Keep specs tool-agnostic (e.g., describe Figma layer naming heuristics rather than embedding file-specific instructions).
- When insights remain model-dependent, keep them in `/agents/...` and note the gap here until normalization is complete.

## Tips for Humans and Agents
- Start each document with a `Source` annotation pointing to the intake file (e.g., `/agents/claude/...`) and summarizing the transformation.
- Provide quick-start prompts for agents alongside concise human guidance so both parties can act consistently.
- Flag dependencies on brand guidelines or component libraries maintained elsewhere, and link to their canonical location.
