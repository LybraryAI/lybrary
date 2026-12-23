# Lybrary Core 1.0.0

**Project memory for AI agents.** Keep decisions, handoffs, and reusable skills in local Markdown files. Pick up where you left off, even when you switch agents.

[Download Core 1.0.0](https://lybrary.ai/Lybrary-Core-1.0.0.zip) · [Quick start](lybrary/docs/quickstart.md) · [Upgrade from an earlier version](lybrary/docs/migration.md) · [Release notes](lybrary/docs/changes.md) · [MIT license](LICENSE)

## Install in a project

Use **Node.js 22 or newer**. No API key, account, or npm install is required. Extract the download or clone this repository **outside** your project. From the extracted directory or repository root, replace `PROJECT` with the path of an existing project.

```sh
node ./lybrary manage install "PROJECT"
```

Review the plan. For a new installation, run the following command.

```sh
node ./lybrary manage install "PROJECT" --apply
```

Already using Lybrary? Back up your project and [preview an upgrade](lybrary/docs/migration.md) with `node ./lybrary manage upgrade "PROJECT"` instead. Keep the extracted release clean for future maintenance.

Switch to the **project directory**. Check the installation and preview the instructions for your agent.

```sh
node ./lybrary doctor
node ./lybrary setup --target codex
```

Choose `codex`, `claude`, or `gemini`. Review the proposed change before adding `--apply`. For other agents, see [manual setup and removal](lybrary/docs/integrations.md).

## Try a handoff

Ask an agent that can edit files in the project to save a checkpoint.

> Read lybrary/lybrary.md. Save a handoff. We chose Markdown so the guide works offline. Next, propose two titles for the guide.

Open `lybrary/memory/handoff.md` and review the result. In a fresh session, ask the same agent or a different one to resume.

> Read lybrary/lybrary.md and resume the last handoff. What did we decide and what should we do next?

Use `node ./lybrary resume` to see what Core returns. Saving is explicit. Check that a prior decision still applies before relying on it.

## What changed in 1.0

| Task | Try it from your project |
| --- | --- |
| Recover a decision | [Approve a source and detect edits](lybrary/docs/brief.md), then run `node ./lybrary brief "rollout plan"`. |
| Trace a behavior | Run `node ./lybrary ask "your symbol" --explain`. [Inspect matching code](lybrary/docs/investigate.md) and [plan a test](lybrary/docs/testing.md). |
| Find a reusable skill | Run `node ./lybrary find changelog`, then `node ./lybrary inspect release-notes`. [Review and enable a package](lybrary/docs/discovery.md). |
| Check the installation | Use `node ./lybrary doctor` and [review the configuration](lybrary/docs/reference.md). |
| Check for updates | `package-check` compares installed packages with a catalog. `core-check` compares Core with a supplied local package.json. [See the command reference](lybrary/docs/reference.md). |

Core includes 25 catalog entries. Handoff, Decision Review, and Evidence Labels are installed and active. Catalog commands use the bundled snapshot by default. Use `--online` to explicitly request the public catalog. Newly installed packages start inactive.

**Keep project memory private.** The starter includes an empty, tracked checkpoint. Review files before sharing a project. Keep personal handoffs, backups, and generated indexes out of public repositories. Read the [security guide](lybrary/docs/security.md) before trusting third-party instructions or running trial tests.

## Evidence and development

In [the 1.0 evaluation](https://lybrary.ai/benchmarks/), all three methods passed 12 of 12 handoffs. Core returned 6,028 reader tokens versus 27,452 for directed ripgrep. Native exploration was fastest on handoffs and led on multi-file repairs. Reader tokens measure returned context, not total model usage.

From a clean source checkout, run `node tests/run.mjs`. Some development checks use Python tooling. The [agent entry point](lybrary/lybrary.md), [package authoring guide](lybrary/docs/authoring.md), and [catalog format](lybrary/docs/http.md) are included in the repository.
