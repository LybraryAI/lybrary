# First project

Extract the Core ZIP into its own directory outside your project. With Node 22+ run `node ./lybrary manage install "PROJECT"` there, using the path of an existing project folder. Read the plan, then repeat with `--apply`. For an existing installation follow [migration](migration.md).

Switch to your project directory. Run `node ./lybrary doctor`. Try `node ./lybrary find changelog` to see the bundled catalog. No API key or package manager is required.

## Give your agent instructions

Run `node ./lybrary setup --target codex` to preview the proposed instructions. Append `--apply` once reviewed. See [other clients](integrations.md). Start a fresh conversation in this project.

> Save a handoff for this project. We chose Markdown so the guide works offline. Next, propose two titles for the guide.

Run `node ./lybrary resume`. Check the decision and next step. In another session ask the agent to resume from the handoff. Saving is done by the agent or a person with write access.

## Use reviewed knowledge

If your project has docs/design.md, review it. On a new project run `node ./lybrary map design:approved:docs/design.md --dry-run`. The full map replaces any earlier map. Remove `--dry-run` to record your selection. Use `node ./lybrary brief design` and `node ./lybrary verify design`. Changed documents require another review.

## Find a package

Ask the agent to find a changelog skill and inspect its instructions. Preview with `node ./lybrary install release-notes --dry-run`. Only if you approve, run `node ./lybrary install release-notes`, inspect the installed files, then `node ./lybrary enable release-notes`. Confirm with `node ./lybrary list`.

See [reference](reference.md) for defaults and [troubleshooting](migration.md) for recovery.
