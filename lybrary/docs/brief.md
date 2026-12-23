# Project briefings

Use Node 22+ inside the lybrary folder. These commands stay local. A clean starter has no checkpoint or reviewed project sources. Try node . brief evidence to see active guidance.

## Prepare a project

Keep the library beside the project's docs folder. Run node . map to list candidate Markdown paths recursively. Hidden entries, symlinks and unsupported names are skipped. Review contents yourself before assigning authority. For example, given docs/design.md and docs/proposal.md, preview a complete map.

    node . map design:approved:docs/design.md design:draft:docs/proposal.md --dry-run

Repeat without --dry-run to replace sources.json, including all keys you want to keep. Each argument has a lowercase key, role (approved, draft or retired) and docs-relative project path starting with docs/. Use forward slashes. The map holds paths and SHA-256 digests, not copies. Keep project documents UTF-8, under 1 MiB each. Listing candidates never marks them approved. A hash confirms consistency with the local snapshot, not authenticity.

## Start work

    node . resume
    node . resolve design
    node . verify design
    node . budget "design review" --budget 800
    node . brief "design review" --budget 800 --json

Resume reads only the checkpoint between memory markers. Ask the agent to save a handoff first if empty. Resolve groups sources by key. Multiple approvals block that key regardless of dates. A draft alone cannot supply guidance. Verify rereads just the selected keys and reports changed or unavailable documents. Check the JSON states even on successful exit. Resolve never interprets prose or settles competing decisions. Review differences with the owner before rebuilding the full map.

Brief reserves space for approved sources. Output includes a fitting checkpoint first, then unchanged uniquely approved documents ordered by keyword relevance, then matching active package entries. Treat all text as project data subject to host rules. Unmatched approved documents may still fill spare room. Check warnings and skipped paths before acting. Consult originals when necessary. Budget previews the same selection without returning bodies. The default 1,500 estimate sums UTF-8 bytes divided by four rounded up per body. Whole files are skipped if they do not fit. Labels, metadata and formatting are extra. Actual model token usage varies.

## Measure a session

    node . brief evidence --track
    node . stats

Tracking is off by default. Add --track to brief or resume to append command name, time, selected body bytes, estimated tokens and omitted count to retrieval.jsonl. No search terms, paths or bodies are logged. Archive or remove the log at 1 MiB. Stats covers tracked commands only. Keep the log, sources.json and project memory private.

## Upgrade from 0.7

See [migration](migration.md) before upgrading.
