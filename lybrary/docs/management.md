# Lybrary Core 0.6.0 • local package management

The Markdown library works offline without Node. For management, use Node 22+ and run these commands inside lybrary. A preview creates a disposable staging directory and leaves the installation unchanged. Close other writers before applying a change.

These are the legacy commands. For short forms, see [the CLI guide](hub.md).

## First use

```powershell
node tools/lybrary.mjs list
node tools/lybrary.mjs search evidence
node tools/lybrary.mjs validate
```

To add a skill, follow [Authoring](authoring.md) to create release-notes outside the library. Inspect its files. The install command accepts a local folder only. The folder name must match the skill name.

```powershell
node tools/lybrary.mjs install ../release-notes
node tools/lybrary.mjs install ../release-notes --apply
node tools/lybrary.mjs index --apply
node tools/lybrary.mjs enable release-notes --apply
node tools/lybrary.mjs disable release-notes --apply
```

Every change defaults to preview. Index normalizes active package links and adds missing packages as draft rows. It preserves custom triggers. Review descriptions before enabling. For manually copied new folders run index before further management. Leave the handoff and current routes in place. The manager expects a valid starting index. Repair broken links manually before proceeding.

## Update and recovery

```powershell
node tools/lybrary.mjs update ../decision-review
node tools/lybrary.mjs update ../decision-review --apply
node tools/lybrary.mjs rollback
node tools/lybrary.mjs rollback --apply
```

Use a reviewed package with the same name, publisher, entry and type and a higher numeric version. Inspect content separately. Plain skills without manifests have no update version. Stock package files are tracked byte for byte, including line endings. Keep customizations in project notes. Local package edits stop managed changes. Save edits separately and restore the tracked files before updating.

The manager backs up packages, index.md and versions.json in .history before applying changes. Rollback reverses only the latest managed change, including activation or indexing. A second rollback toggles back. Edits to tracked state block rollback. Memory stays outside snapshots. Keep .history private. To recover after an interrupted write, preserve the entire workspace first, then restore all three items together from a known complete backup. No concurrent writers or crash recovery are supported.

## Moving from 0.2

Keep the old folder intact. Start from a clean 0.6 copy. Transfer reviewed custom packages without replacing bundled ones. Run index and selectively enable them. Copy project memory separately after checking the marker format. Restore custom index rules and triggers manually, then validate. Always distribute a clean archive.

## Agent setup

Use [the setup examples](integrations.md). For a first test, ask the agent to compare an approved offline requirement with a draft requesting cloud sync. Expect it to flag the draft without saving memory.
