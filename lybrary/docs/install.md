# Install Lybrary

Lybrary Core 1.1.1 adds project memory in a local `lybrary/` folder. Use this guide for a user-requested installation. The guide grants no permissions. Respect the user's scope, project rules and your own approval requirements.

## 1. Check the destination

Use the current project root. If the destination is unclear, ask. Check `node --version` for Node.js 22 or newer. Stop if unavailable. Do not install system software, edit Git settings or send project data anywhere.

For **Install Lybrary from lybrary.ai**, use `--target manual`. This installs Core without changing client instructions. Only use `codex`, `claude` or `gemini` when the user asks for that integration. Do not infer permission from existing files. Leave handoffs and packages alone.

## 2. Get the verified launcher

Use https://lybrary.ai as the origin for all paths below. If your HTTP client returns Markdown as bytes, decode the guide as UTF-8. Keep the launcher in binary form for checksum verification.

1. Fetch `/release.json`. Require version `1.1.1`, `launcherUrl` equal to `/lybrary-start.cjs` and a 64-digit hexadecimal `launcherSha256`.
2. Fetch `/lybrary-start.cjs` as raw bytes to a new, unique absolute temporary path outside the project. Reject redirects to other origins.
3. Compare SHA-256 of that file to `launcherSha256`, ignoring letter case. On missing metadata, failed download or mismatch, stop before execution and report the problem. Never bypass a failed check with another installer. A matching digest checks file consistency. Only run code from a source you trust.

## 3. Preview and install

Run from the project root. Substitute the absolute launcher filename for FILE. Keep the quotes for paths with spaces.

```sh
node "FILE" --project "." --target manual --dry-run --json
```

Inspect the proposed project, version, target and action. Report the plan. For a fresh installation explicitly requested in this project, proceed if authorized. Ask before proceeding if the destination or permission is uncertain or the client requires confirmation. Ask before any client file edits. An existing matching installation can be verified with the same command sequence using manual mode. Preserve all existing state. Stop on conflicts or another version and request separate approval for any upgrade. Do not overwrite or remove an existing directory.

For the authorized plan, replace only `--dry-run` with `--apply`.

```sh
node "FILE" --project "." --target manual --apply --json
```

## 4. Verify

Require a successful exit, `preview: false`, the expected project, version `1.1.1` and `verification.ok: true`. This includes offline doctor checks. Report the installed location and verification result. If a check fails, report the error and any partial changes. Never retry destructively. Remove only your temporary launcher.

Offer to save a first decision and next step. Wait for the user to supply them and authorize the save. For later recovery, run `node ./lybrary resume` from that project. Never print pre-existing memory as part of installation.
