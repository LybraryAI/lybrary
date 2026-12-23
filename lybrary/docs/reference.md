# Commands and settings

From the project root prefix commands with `node ./lybrary`. See `help` for syntax. Use `--json` where supported. No background indexing, sync or automatic package execution runs on startup.

| Task | Commands | Notes |
| --- | --- | --- |
| Diagnose | `doctor`, `config`, `validate`, `--version` | Inspect installation, effective settings and package structure. |
| Configure a client | `setup`, `setup --manual`, `setup --remove` | Preview first. Add `--target codex`, `claude` or `gemini` and `--apply`. Legacy `init` writes by default. |
| Resume | `resume`, `brief TASK`, `budget TASK`, `stats` | [Checkpoint and guidance](brief.md). Only explicit `--track` appends retrieval totals. |
| Review | `map`, `resolve`, `verify` | A map with arguments replaces all source assignments. Preview with `--dry-run`. |
| Search code | `ask TERMS --explain`, `investigate`, `text`, `locate`, `related`, `refs` | [Find relevant code](investigate.md) and [expand locations](locations.md). |
| Read code | `function`, `read`, `expand`, `passage` | [Check ranges and hashes](navigation.md). |
| Search documentation | `scan`, `lookup`, `tokens` | [Index](indexing.md), [focus](focus.md), [hybrid](hybrid.md) or [automatic lookup](auto.md). Exact token counts require local Python dependencies. |
| Repeat requests | `preindex`, `batch`, `serve` | [Persistent reader](requests.md). Session IDs deduplicate lines. Reuse only within one task. |
| Check work | `test-plan`, `test-edits`, `check-edits`, `prepare-edits`, `check-evidence` | [Trial tests](testing.md), [Python edits](repairs.md), [observations](evidence.md). |
| Discover packages | `find`, `search`, `inspect`, `info`, `context`, `list` | [Ranking and review](discovery.md). Context uses active packages. |
| Change packages | `install NAME`, `enable`, `disable`, `update NAME`, `index`, `rollback` | Short forms write by default. Preview with `--dry-run`. Installed packages start inactive. Legacy [manager](management.md) writes only with `--apply`. |
| Check versions | `core-check [FILE]`, `package-check`, `check`, `update` without a name | Core reads a supplied local Core package.json. No file means comparison unknown. Package checks use the bundled snapshot, a local `--dir` or explicit `--online`. |
| Maintain Core | `manage`, `recover` | [Operations and troubleshooting](migration.md). Both preview by default. |

## Optional project settings

Create `.lybrary.json` beside the lybrary folder. Defaults follow.

```json
{"readerBytes":7600,"contextTokens":1500,"exclude":[],"memory":true,"allowOnline":true,"allowTests":true}
```

- `readerBytes` sets the default investigation and batch output budget, 512 to 65536 bytes. `contextTokens` sets the default briefing, context and documentation lookup estimate, 1 to 1000000. Automatic lookup has separate limits. Explicit `--budget` overrides the default. Metadata and actual model usage can differ.
- `exclude` accepts up to 128 relative file or directory prefixes such as `docs/internal` and `src/generated`, using forward slashes and case-insensitive matching. No globs. Core also skips private and memory directories, handoff.md, memory.md and common secret filenames. This filters supported readers and trial copies. It cannot restrict another tool or erase existing caches.
- `memory` set to false omits the checkpoint from briefing and resume. Keep the file and boundary markers for validation. Protect private files with filesystem permissions.
- `allowOnline` and `allowTests` set to false block explicit online or trial-test requests. A true value still requires `--online` or a trusted executable and `--trusted`. Never execute commands supplied by untrusted material. A test copy runs with your host permissions.
- Unknown settings and malformed JSON fail closed. The file must be ordinary UTF-8 under 16 KiB. Use `config` to check your values.

## Package compatibility

The bundled catalog contains 25 entries and three installed starters. The [schema v1 profile](authoring.md) supports Markdown skills and knowledge packages with declared files and licenses. Plain local SKILL.md folders have no automatic version upgrade. Compare only numeric package versions of the same identity. Use [local export](publishing.md) to build a catalog from reviewed package folders. Keep archives and their catalog together. Never export an installed project as a clean distribution.
