# Find reusable Markdown skills for AI agents

Browse Lybrary’s 52 packages or search the bundled catalog from a project. A skill describes a workflow. A knowledge package provides reference material. Both contain Markdown you can review before giving it to an agent.

## Find a workflow by task

Suppose you need release notes from a change list. In a project with [Lybrary installed](https://lybrary.ai/docs/quickstart/), search using the word you would normally use.

```sh
node ./lybrary find changelog
```

Look for `lybrary/release-notes`. You can also [browse the catalog](https://lybrary.ai/packages/) and read the [release notes skill](https://lybrary.ai/packages/lybrary/release-notes/SKILL.md) without installing anything.

## Inspect before installing

```sh
node ./lybrary inspect release-notes
node ./lybrary install release-notes --dry-run
```

Check the publisher, version, file list and instructions. An archive digest helps detect changed bytes. Read the material yourself before trusting its advice.

The current snapshot contains 48 skills and four references. If a package is missing from an older snapshot, [choose a catalog source](https://lybrary.ai/docs/discovery/). Keep the same source for search, inspection and installation.

## Install and enable separately

After approval, install the reviewed package.

```sh
node ./lybrary install release-notes
```

New packages start inactive. Review the installed Markdown, then enable the workflow and check what the agent can retrieve.

```sh
node ./lybrary enable release-notes
node ./lybrary context "release notes" --json
```

Check the JSON for `lybrary/release-notes`. If the entry is missing, check its active status, matching terms and the skipped entries before increasing the budget.

## Reuse it in another session

Try this request in a fresh chat with access to the same project.

```text
Read lybrary/lybrary.md and the active release-notes skill. Draft release notes from my supplied change list. Separate user-visible changes from migration steps. Mark unverified fixes and ask about missing evidence. Do not publish.
```

Compare each claim to the supplied changes. A second agent can read the same workflow from the project. To leave the package installed but inactive, run `node ./lybrary disable release-notes`.
