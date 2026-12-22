# Lybrary 0.6 • short commands

Extract the lybrary folder into your project. Use an assistant with workspace and terminal access and Node 22 or newer. Start a new conversation with this request:

> Read lybrary/lybrary.md. Find me a skill for writing changelogs. Show me what it does before installing anything.

Then try:

> Install Release Notes, check its instructions and enable it for this project.

> Use it to draft release notes for a new dark mode. We tested Chrome on Windows. Mobile testing is pending.

For ongoing use, append the following to your project’s agent instructions if appropriate:

> For requests about finding, installing or managing Lybrary skills, read lybrary/docs/agent.md and use the project’s bundled CLI.

This setup relies on your agent translating requests into commands. The CLI uses keyword matching and a few aliases. It does not run a language model.

## Short commands

From inside lybrary, Windows PowerShell supports `.\lybrary.cmd list`. For the bare command in this PowerShell session only:

```powershell
Set-Alias -Name lybrary -Value (Resolve-Path .\lybrary.cmd).Path
lybrary search changelog
lybrary info release-notes
lybrary install release-notes --dry-run
lybrary install release-notes
lybrary enable release-notes
lybrary list
lybrary check
```

The alias points to this specific library. Reset it when switching projects. In a POSIX shell, use `sh ./lybrary list`. On any platform replace lybrary with `node .` from this directory or `node ./lybrary/tools/cli.mjs` from your project root. No global installation required.

## What changes

Short forms install, enable, disable, rollback, index and update NAME apply immediately. Append --dry-run to preview. Install leaves packages inactive. An update preserves activation. Plain update without a name only checks versions. Legacy commands under tools/lybrary.mjs keep their original preview and --apply rules.

Catalog commands query https://lybrary.ai/catalog/ by default. Add --offline to use the four-package snapshot bundled with this release. Installed skills work without a network connection. To compare with a newer offline export append --dir PATH to the command. Use the folder with catalog.json and ZIPs. This snapshot does not automatically receive new releases. Package checks never update Core.

Add --json for machine-readable output. Errors exit nonzero. Keep project memory and history private. See [agent guidance](agent.md) and [management](management.md).
