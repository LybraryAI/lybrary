# Modules

## Purpose
Serve as a catalog of reusable, multi-file systems (methods, workflows, toolchains) that teams can plug into human + agent development loops after component documents have been normalized from `/agents` intake artefacts or other exploratory work.

## Intake Relationship
- Gather vendor-specific materials (prompts, scripts, transcripts) in `/agents/...` first, then extract the reusable pieces before adding them to a module.
- Reference the original intake path (`Source: /agents/...`) inside module documentation so consumers can trace lineage or revisit vendor nuances.
- When a module requires ongoing synchronization with a specific agent, maintain the live configuration in `/agents` and link to it rather than duplicating content here.

## Typical Contents
- Self-contained method bundles (e.g., BMaD) with their own internal structure and clear references to intake sources.
- Onboarding notes describing prerequisites, inputs, and expected outputs for humans and agents.
- Integration guides that show how to slot the module into an orchestration stack using normalized prompts or checklists.

## Boundaries
- Each submodule should maintain its own README and clear folder layout.
- Keep modules decoupled; shared assets should live in `knowledge/model_agnostic_data/` or another neutral folder and be linked from here.
- Avoid embedding compiled binaries or large datasets—link to external downloads if required.

## Tips for Humans and Agents
- Document versioning strategy (semantic tags, commit references) so consumers can track compatibility and know when to revisit the intake artefacts.
- Include quick-start checklists agents can execute to verify the module is wired correctly, referencing `lybrary/lybrary_rules.md` for normalization practices.
- When a module depends on other Lybrary assets, add explicit cross-links for discoverability and note which intake files informed each dependency.

