---
name: handoff
description: Save, inspect or resume a Lybrary project checkpoint across sessions using local Markdown.
---

# Project handoff

Use the current memory path in the project index. Confirm it is the intended project. Work offline unless the user requested otherwise. Do not open an archive or raw transcript to fill missing information.

## Save

Only on explicit request. Read the existing checkpoint first. If it belongs to a different project, appears edited by hand inside the block, or has missing or repeated boundary markers, propose a merge without overwriting it.

Replace only the text between the lybrary:begin and lybrary:end comments. Keep both markers. Carry forward relevant decisions, blockers and unfinished work. Use evidence from the session and actual files. Keep it under 250 words when possible. Do not guess. Use “unknown” or “not run” where appropriate.

```text
Status: paused | blocked | complete
Updated: YYYY-MM-DD
Project: name and identifying relative path
Goal: desired outcome
Done: actual changes and relevant relative paths
Decision: constraint and why it matters
Verification: command or check, result and remaining gaps
Next: first concrete unfinished action or none
Blockers: unresolved questions or none
```

Choose one status. Reread the file, verify the owner notes and boundaries are intact and report the saved path. Do not edit the index or this workflow.

## Inspect or resume

Read only until you can identify the task, decision and next action. If empty, say no checkpoint exists and ask for the task. If complete, report that and stop unless there is a new request.

For a paused or blocked task, check the referenced project state before continuing. Distinguish prior reported checks from checks repeated now. Surface discrepancies. Do not repeat completed work. For inspect-only requests, summarize and stop. For resume, proceed with the authorized next action if feasible. Resolve blockers first. Leave memory untouched unless asked to save again.
