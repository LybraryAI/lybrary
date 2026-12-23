# Upgrade, recovery and troubleshooting

Use a clean, trusted ZIP extracted away from the project. Keep an independent backup. Stop other writers. Replace PROJECT with the path to the project containing lybrary. The project must already exist.

```sh
node ./lybrary manage upgrade "PROJECT"
node ./lybrary manage upgrade "PROJECT" --apply
```

The preview reports the current version and the planned version. To compare without staging an upgrade, run `node ./lybrary core-check "EXTRACTED/lybrary/package.json"` from the existing project, replacing EXTRACTED with the path to the fresh release. After applying, switch to the project and run `node ./lybrary doctor`, `node ./lybrary list` and `node ./lybrary resume`. Check your approved sources and client instructions.

## Upgrade with the launcher

To move from 1.0.0 or 1.1.0 to 1.1.1, keep a separate backup and stop other writers. From your project folder, run the new launcher with `--upgrade --dry-run`. For example, in PowerShell run `node "$HOME\Downloads\lybrary-start.cjs" --upgrade --dry-run`. Check the current and planned versions. Replace `--dry-run` with `--apply` to keep instructions untouched or add an explicit `--target` to configure a client as well. Rerunning the same version reuses the installation. Downgrades are refused. After applying, check the automatic doctor result and run `node ./lybrary resume` in your project.

If the installer finds an unrelated lybrary directory, stop and check the project path. If it flags a pending transaction, use `node ./lybrary recover` from a trusted installation and review the plan first. After a partial setup, run `node ./lybrary doctor`, then preview `setup` again. A saved checkpoint is preserved. Backups can contain confidential project data.

## What is preserved

Upgrade accepts an older compatible Core with a valid index and handoff. It copies the existing installation, refreshes distributed runtime files, documentation and catalog, and keeps memory, index, installed packages, versions, sources and local additions. Changes to distributed tools or documentation remain in the backup. Settings and client instructions live outside this folder. Invalid, linked or unsupported installations need manual review. For older layouts migrate in a separate copy and verify before switching.

## Remove or restore

From the project preview `node ./lybrary setup --target codex --remove` and repeat with `--apply` for each configured target. From the extracted release run `node ./lybrary manage uninstall "PROJECT"`, then repeat with `--apply`. Uninstall moves the whole installation into a private `.lybrary-backup-...` sibling. It leaves project settings and backups intact.

To restore a Core backup, close writers and move any current lybrary folder to a separate private location. Rename the chosen intact backup to lybrary. Run doctor and inspect memory. After an interrupted swap check both the backup and any `.lybrary-stage-...` folder before proceeding. Never merge partial folders blindly. Keep backups, indexes, memory and transaction folders out of shared archives and version control.

## When something goes wrong

- **Interrupted package change**. From the project run `node ./lybrary recover`. If the plan is correct, append `--apply`. A live writer, altered backup or unexpected edit blocks recovery. Keep all files for manual comparison. For a completed change preview `rollback --dry-run`, then use `rollback` only if the current state still matches its receipt.
- **Invalid state**. Check Node 22+, your configuration, memory boundaries, active routes and package versions. Restore damaged files from a known backup. Never overwrite owner notes to pass validation.
- **Missing results**. Check exclusions, supported paths, skipped files and budgets. Use `preindex` to rebuild the code index. Run `scan` to replace an invalid document cache after reviewing your exclusions. Doctor checks package contents against versions.json, bundled ZIP hashes and source-map structure. Run verify separately to check document freshness. Check `resolve` for conflicting approvals. Review changed sources before replacing the complete map.
- **Edited agent block**. Review manually. Use `setup --manual` for the current text. Avoid duplicate markers.
- **Offline catalog**. The bundled snapshot does not refresh itself. Use an approved catalog folder with `--dir PATH`. An unavailable optional tokenizer does not prevent normal search.
- **Trial execution**. A temporary copy is no sandbox. Use a trusted, absolute executable only after reviewing the code and dependencies. Prefer a separate isolated environment for unknown projects.
