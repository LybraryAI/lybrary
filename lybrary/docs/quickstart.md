# Your first project

Use **Node.js 22 or newer**. Open a terminal in the folder where you want Lybrary. Check the folder with `pwd`. Choose **Get started** on [lybrary.ai](https://lybrary.ai/) for one command using npx, or download the [standalone launcher](https://lybrary.ai/lybrary-start.cjs). Both run the same setup.

## Start in one command

Choose the command for your download location. The examples assume the default Downloads folder. Review the displayed project path and agent instructions before pressing **y**. Press Enter to cancel. Choose manual to leave agent files untouched.

**Windows PowerShell**

```powershell
node "$HOME\Downloads\lybrary-start.cjs"
```

**macOS or Linux**

```sh
node "$HOME/Downloads/lybrary-start.cjs"
```

If you download from PowerShell, use an absolute destination outside the project. For example, set `$file = Join-Path $env:TEMP ("lybrary-" + [guid]::NewGuid() + ".cjs")` and use `-OutFile $file` with the launcher link. Run `node "$file" --project "."` from the project root. If you are elsewhere, replace the dot with the quoted path to an existing folder.

Setup runs offline diagnostics before reporting success. You can save your first decision and next step during setup. If 1.0 or 1.1.0 is already installed, [preview the upgrade](migration.md) first.

## Save your first decision

If you saved during setup, skip to recovery. Otherwise replace the two examples below with your own text. Remove `--apply` to preview. This only fills an empty checkpoint. Keep secrets out of shell history.

```sh
node ./lybrary checkpoint --decision "Keep the guide offline." --next "Draft two titles." --apply
```

## Recover your handoff

Run this in a new terminal from the same project. Check that both the decision and the next step match.

```sh
node ./lybrary resume
```

Or open a fresh agent chat in the project and ask it to pick up the work.

> Read lybrary/lybrary.md. Resume my last handoff. Tell me the decision and next step before editing anything.

## Let an agent install it

Open a chat with web and terminal access in your project.

> Install Lybrary from lybrary.ai

If the agent needs a direct link, share [https://lybrary.ai/install.md](https://lybrary.ai/install.md). It needs permission to access the web and run commands in the project.

The [agent installation guide](install.md) explains how to verify the download, preview the destination and confirm success. The short prompt installs Core in the current project. Manual mode leaves existing client instructions untouched. For an integration, ask for Codex, Claude Code or Gemini CLI explicitly and review the file changes.

If your agent cannot fetch files, download the launcher yourself and give it the absolute file path. If it cannot run commands, use the terminal steps above.

You can supply both `--decision "…"` and `--next "…"` to the launcher if you have approval to save an initial handoff. Use the same arguments for preview and apply. Use `node ./lybrary resume` in a separate process to check the result.

## Try a handoff first

Append `demo` to the launcher command for a temporary project. One CLI process saves a sample decision and another reads it back. The demo removes the temporary project.

## Check the installation

```sh
node ./lybrary doctor
node ./lybrary find changelog
```

A fresh install has three active packages and a catalog of 25. Outside an interactive terminal or with `--json`, setup only previews unless you use `--apply`. If memory is disabled, respect the project setting. Review any existing handoff with `resume` before editing it.

## Give your agent instructions

Run `node ./lybrary setup --target codex` to preview setup later. Append `--apply` after review. See [agent setup](integrations.md) for other clients and removal.

## Use reviewed knowledge

Review your own docs/design.md. On a new project run `node ./lybrary map design:approved:docs/design.md --dry-run`. The full map replaces earlier assignments. Remove `--dry-run` after review. Run `node ./lybrary verify design` to check whether the document has changed.

## Find a package

Use `node ./lybrary inspect release-notes` and preview with `node ./lybrary install release-notes --dry-run`. Install only after review. Newly installed packages start inactive. See [package discovery](discovery.md).

Keep memory, local logs, indexes and backups out of public commits. The launcher does not edit Git settings. See [troubleshooting](migration.md) for recovery.
