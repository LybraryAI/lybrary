# Use Markdown memory for AI coding agents

Give decisions a source the agent can check. Lybrary can distinguish a reviewed Markdown file from a draft and warn you when the reviewed file changes.

## Write down the rule

In a disposable project with [Core installed](https://lybrary.ai/docs/quickstart/), create `docs/export.md` with the following example.

```markdown
# Export policy
Allow 500 rows per export. Ask for a narrower date range above that limit.
```

Create `docs/proposal.md` with a competing idea.

```markdown
# Export proposal
Raise the limit to 5,000 rows after the load test.
```

The owner has reviewed only the 500-row limit. A newer date or a larger number does not change that decision.

## Preview the source map

From the project root, list candidate documents and preview their roles.

```sh
node ./lybrary map
node ./lybrary map export:approved:docs/export.md proposal:draft:docs/proposal.md --dry-run
```

**Saving a map replaces all assignments.** Use this exact example only in the disposable project. In an existing project retain every source you still need. After reviewing both files and the preview, save the assignments.

```sh
node ./lybrary map export:approved:docs/export.md proposal:draft:docs/proposal.md
```

## Ask for a briefing

```sh
node ./lybrary verify export
node ./lybrary brief "export policy" --json
```

Look for `docs/export.md` and the 500-row rule in the selected sources. The proposal should stay out of the briefing. Lybrary uses the roles you assigned. It cannot decide which business rule is correct.

## Catch a stale approval

Change 500 to 800 in the example policy without rebuilding the map. Run both commands again. Inspect the verification status and briefing warnings even if the commands exit successfully. The changed file should lose its place as a verified source.

Restore the original bytes or ask the owner to review the new policy before rebuilding the complete map. A matching digest confirms the file matches the saved snapshot. It cannot identify who approved it.

Read [project briefings](https://lybrary.ai/docs/brief/) for budget limits, conflicting approvals and skipped sources.
