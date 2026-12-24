# Hand off work to a fresh AI agent

A useful handoff tells the next agent what changed, what you verified and where to start. Lybrary stores the current checkpoint as Markdown so a new chat can check it against the working tree.

## Separate progress from assumptions

Suppose you fixed CSV quoting and have one regression test left. Ask the outgoing agent for a short record while the evidence is still available. Here is an example of what to review.

```markdown
## Decision
Keep quoted commas in one CSV field.

## Verified
The quoted-comma case passed locally. The full suite has not run.

## Next
Add a regression test for a newline inside a quoted field.
```

Replace these details with your actual results. Keep credentials, customer data and raw terminal logs out of the checkpoint.

## Save only after review

Use the project with [Core installed](https://lybrary.ai/docs/quickstart/). For an existing checkpoint, ask the outgoing agent to preserve the owner's notes.

```text
Read lybrary/lybrary.md and the current handoff. Draft an update with the decision, evidence from this session, remaining uncertainty and one next action. Preserve owner notes outside the managed block. Show the diff and wait for approval.
```

After approval and saving, read back the checkpoint from the project root.

```sh
node ./lybrary resume
```

The CLI reads the managed block. If the handoff is empty, check that the agent saved to the right project and that memory is enabled.

## Challenge the checkpoint

Start a new Codex, Claude Code or Gemini CLI chat in the same folder. Try this read-only request.

```text
Read lybrary/lybrary.md and resume. Compare the checkpoint with the current diff and tests. Report work already done, anything stale and the smallest next step. Do not change files or run tests yet.
```

If the newline test already exists, inspect what it covers before adding another one. A checkpoint records a prior session's understanding. The working tree may have moved on.

## Decide whether to continue

Check for three things. The new agent should keep the quoted-comma rule, avoid claiming the full suite passed and identify the missing test or its existing equivalent. Resolve conflicts with the owner before proceeding.

For a longer gap between sessions, review the optional [Checkpoint Audit skill](https://lybrary.ai/packages/lybrary/checkpoint-audit/). [Agent setup](https://lybrary.ai/docs/integrations/) explains the three instruction files and manual fallback.
