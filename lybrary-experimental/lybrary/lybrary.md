# lybrary.md

## Quick Start Overview
1. **Read the rules.** Begin with `lybrary_rules.md` to understand folder purposes, naming conventions, and how humans + agents collaborate inside `/lybrary/`.
2. **Place your starting context.**
   - Copy any existing Markdown artefacts into the appropriate directory (create subfolders when needed).
   - Drop model-specific files (e.g., `AGENTS.md`, prompts, transcripts) under `/agents/<model>/...`.
   - Store reusable knowledge, practices, or project docs in `knowledge/`, `practices/`, `modules/`, or `idea_space/`.
3. **Instruct your agent.** Once initial files are in place, direct the AI agent to ingest and crawl the entire `/lybrary/` so it understands the available context.
4. **Collaborate centrally.** From here, interact with the Lybrary either through your agent (ask it to read, create, or modify files) or by editing Markdown directly. Agents should autonomously leverage `/lybrary/` during future tasks.

## For Humans
- Use `/lybrary/` to collect existing and capture new Markdown as projects evolve. 
- Create custom subdirectories when needed and add short `README_` files to describe them.
- Keep Markdown up to date; note sources (i.e. `Source: /lybrary/agents/AGENTS.md`) when importing or cleaning up documents to trace lineage.
- Treat `/lybrary/` as the project's shared memory. Add new guidance, specs, or documentation here rather than scattering files in app repos.

## For Agents
- If instructed to use the Lybrary system, review this guide and `lybrary_rules.md` first.
- Continuously rely on files inside `/lybrary/` to refine your contextual awareness, surface relevant knowledge, and inform your responses.
- When new Markdown emerges during sessions, decide whether it belongs in `/agents/` (raw intake) or directly in a destination folder, then save it accordingly.
- Infer when user requests depend on Lybrary content. Proactively read or reference existing Markdown to reduce follow-up questions and improve outcomes.

## Living Directory
- `/lybrary/` should grow with the project. Users and agents add, modify, and maintain Markdown here as work progresses.
- Keep folder structures tidy, update README files when adding new subdirectories, and document significant changes with quick revision notes.
- Regularly prompt agents to refresh their understanding of `/lybrary/` so new documents are incorporated into their context.
