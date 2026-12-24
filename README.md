# Lybrary Core 1.1.1

**Change agents. Keep your project.** Lybrary Core is an open-source tool for local Markdown project memory and reusable coding agent skills. Save decisions and handoffs in your repo, resume work in Codex, Claude Code or Gemini CLI, and trace code when needed. Requires Node.js 22 or newer. No account, registry or API key is required.

## Install with an agent

[lybrary.ai](https://lybrary.ai/) and [LybraryAI/lybrary](https://github.com/LybraryAI/lybrary) are the official sources. The similarly named Python package on PyPI is unrelated. Use the verified Node.js launcher described in the installation guide.

> Install Lybrary from lybrary.ai

Paste this into a project chat with web and terminal access. Your agent can read [install.md](https://lybrary.ai/install.md) to get started.

The [installation guide](lybrary/docs/install.md) describes the download, checksum, preview and verification steps. The default installation leaves agent instructions and existing memory untouched. Request a specific agent integration separately if needed.

## Practical guides

Read the Markdown here or open the web version for copyable examples.

| Guide | What you can try |
| --- | --- |
| [Share project memory between Codex and Claude Code](guides/share-memory-between-codex-and-claude.md) | Save a decision in Codex. Ask Claude Code to recover it from local Markdown and spot a conflicting proposal. [Web guide](https://lybrary.ai/share-memory-between-codex-and-claude/) |
| [Hand off work to a fresh AI agent](guides/ai-agent-handoff.md) | Save progress, flag an untested assumption and check what changed before resuming in Codex, Claude Code or Gemini CLI. [Web guide](https://lybrary.ai/ai-agent-handoff/) |
| [Use Markdown memory for AI coding agents](guides/markdown-memory-for-ai-agents.md) | Build a project memory from Markdown, separate approved decisions from drafts and catch a changed source before an agent uses it. [Web guide](https://lybrary.ai/markdown-memory-for-ai-agents/) |
| [Prevent AI website slop with Anti-Slop](guides/prevent-ai-website-slop.md) | Use Lybrary’s Anti-Slop skill to turn a generic landing page brief into a design built around the real product. [Web guide](https://lybrary.ai/prevent-ai-website-slop/) |
| [Keep AI agent memory local to your project](guides/local-ai-agent-memory.md) | Save and recover an AI coding agent’s next step in your repo without a cloud account or vector database. Check what Git tracks. [Web guide](https://lybrary.ai/local-ai-agent-memory/) |
| [Find reusable Markdown skills for AI agents](guides/reusable-agent-skills.md) | Search 52 Markdown packages for coding agents, inspect a release notes skill and choose when to enable it in your project. [Web guide](https://lybrary.ai/reusable-agent-skills/) |

## From download to first handoff

On [lybrary.ai](https://lybrary.ai/) choose **Install via terminal** for a one-command npx setup. To work offline, [download the standalone launcher](https://lybrary.ai/lybrary-start.cjs) and check it against the [release metadata](https://lybrary.ai/release.json).

Run the downloaded **lybrary-start.cjs** from your project folder. Choose one command based on your download location.

**Windows PowerShell**

```powershell
node "$HOME\Downloads\lybrary-start.cjs"
```

**macOS or Linux**

```sh
node "$HOME/Downloads/lybrary-start.cjs"
```

Append `demo` to try a disposable project. In the guided flow, check the destination, choose an agent, then confirm. Save your first decision and next step if you want to test continuity. In a fresh chat ask your agent to read `lybrary/lybrary.md` and resume. Review the result with `node ./lybrary resume`.

Already have Core? [Preview the upgrade](lybrary/docs/migration.md) with `--upgrade --dry-run`. Non-interactive runs preview by default. The [first project guide](lybrary/docs/quickstart.md) includes an agent prompt, manual setup and troubleshooting.

## Using this ZIP or source tree

Extract it outside your project. From this directory, substitute your actual project path.

```sh
node ./lybrary start "PROJECT"
```

Use a clean distribution for installation. For a direct two-step preview, use `node ./lybrary manage install "PROJECT"` and add `--apply` only after review. Always keep project memory and upgrade backups private.

## Save and recover your first decision

Setup runs offline diagnostics automatically. From the project root, replace both examples and run the first command only if your handoff is empty. Omit `--apply` to preview. If you saved during setup, run only the second command.

```sh
node ./lybrary checkpoint --decision "Keep the guide offline." --next "Draft two titles." --apply
node ./lybrary resume
```

Use `--project "PATH"` with the launcher for an explicit destination. If using PowerShell to download, pass an absolute path to `-OutFile` and reuse that path when running Node. Keep the launcher outside your project.

## Try a handoff with an agent

Ask an agent that can edit files in the project to save a checkpoint.

> Read lybrary/lybrary.md. Save a handoff. We chose Markdown so the guide works offline. Next, propose two titles for the guide.

Open `lybrary/memory/handoff.md` and review the result. In a fresh session, ask the same agent or a different one to resume.

> Read lybrary/lybrary.md and resume the last handoff. What did we decide and what should we do next?

Use `node ./lybrary resume` to see what Core returns. Saving is explicit. Check that a prior decision still applies before relying on it.

## Everyday commands

| Task | Try it from your project |
| --- | --- |
| Recover a decision | [Approve a source and detect edits](lybrary/docs/brief.md), then run `node ./lybrary brief "rollout plan"`. |
| Find a reusable skill | Run `node ./lybrary find changelog`, then `node ./lybrary inspect release-notes`. [Review and enable a package](lybrary/docs/discovery.md). |
| Trace a behavior | Run `node ./lybrary ask "your symbol" --explain`. [Inspect matching code](lybrary/docs/investigate.md) and [plan a test](lybrary/docs/testing.md). |
| Check the installation | Use `node ./lybrary doctor` and [review the configuration](lybrary/docs/reference.md). |
| Check for updates | `package-check` compares installed packages with a catalog. `core-check` compares Core with a supplied local package.json. [See the command reference](lybrary/docs/reference.md). |

## Explore the 52 packages

Try [Anti-Slop](https://lybrary.ai/packages/lybrary/anti-slop/) to rework a generic interface, [Checkpoint Audit](https://lybrary.ai/packages/lybrary/checkpoint-audit/) to check a handoff against the working tree, or [Parallel Work](https://lybrary.ai/packages/lybrary/parallel-work/) to split a feature across agents. [Browse all 52 packages](https://lybrary.ai/packages/) or read the [27 additions in this repository](catalog-src/).

This snapshot includes 48 skills and four knowledge references. Handoff, Decision Review, and Evidence Labels are installed and active. Catalog commands use the bundled snapshot by default. Use `--online` to explicitly request the public catalog. Newly installed packages start inactive.

If your existing Core 1.1.1 installation lists 25 packages, keep your project as it is. Pass `--online` to find, inspect and install from the current catalog. For example, preview with `node ./lybrary install anti-slop --online --dry-run`. See [discovery](lybrary/docs/discovery.md) for activation and offline options.

**Keep project memory private.** The starter includes an empty, tracked checkpoint. Review files before sharing a project. Keep personal handoffs, backups, and generated indexes out of public repositories. Read the [security guide](lybrary/docs/security.md) before trusting third-party instructions or running trial tests.

## Evidence and development

[Core 1.1.1 results](BENCHMARKS.md) · [Interactive comparison](https://lybrary.ai/benchmarks/Benchmark.html?view=handoff) · [1.0.0 archive](https://lybrary.ai/benchmarks/1.0.0/)

All methods passed 12/12 handoffs. Core returned 6,201 reader tokens in 40 calls versus 23,242 in 113 calls for directed ripgrep. Native exploration was fastest and passed 25/34 repairs, compared with 24/34 for each alternative. These reader counts cover handoffs only and exclude total model usage. Separate Codex sessions completed a handoff. Cross-client transfer remains unverified.

Use `node ./lybrary context "release claims" --json` for the full package ID. Plain text omitted the publisher on four strict tasks (0/4). The separate JSON follow-up passed 4/4.

From a clean source checkout, run `node tests/run.mjs`. Run `node scripts/pack.mjs` to reproduce the installer under dist/. The optional npm tarball can be built with `npm pack ./dist --ignore-scripts --offline`. The package is served from lybrary.ai and is not published to the npm registry. To use an already downloaded archive from your project with npm installed, replace the path in this example. PowerShell users can use `npx.cmd`.

```sh
npx --offline --yes --ignore-scripts --package="/absolute/path/lybrary-start-1.1.1.tgz" -- lybrary-start
```

Some development checks use Python tooling. The [agent entry point](lybrary/lybrary.md), [package authoring guide](lybrary/docs/authoring.md), and [catalog format](lybrary/docs/http.md) are included in the repository.
