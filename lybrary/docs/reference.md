# Commands and settings

From the project root prefix commands with `node ./lybrary`. See `help` for syntax. Use `--json` where supported. No background indexing, sync or automatic package execution runs on startup.

| Task | Commands | Notes |
| --- | --- | --- |
| Get started | `start`, `checkpoint` | [First-run commands](#first-run-commands) and initial handoff. |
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

The bundled catalog contains 52 entries and three installed starters. The [schema v1 profile](authoring.md) supports Markdown skills and knowledge packages with declared files and licenses. Plain local SKILL.md folders have no automatic version upgrade. Compare only numeric package versions of the same identity. Use [local export](publishing.md) to build a catalog from reviewed package folders. Keep archives and their catalog together. Never export an installed project as a clean distribution.

## First-run commands

The downloadable launcher accepts `[init] [PROJECT | --project PATH] [--target codex|claude|gemini|manual] [--upgrade] [--dry-run|--apply] [--json]`. Without PROJECT the current working directory is the destination. In a terminal the default is interactive. Outside a terminal or with `--json`, preview is the default and the target defaults to manual. Only explicit confirmation or `--apply` writes changes. Use `demo` for a temporary sample and `--help` for syntax.

Supply a positional folder or `--project "PATH"`, never both. Relative paths start at the terminal working directory. Quote paths containing spaces. Setup refuses home and drive roots and a nested installation inside Core.

A successful apply includes `verification.ok`, version, Node version, package count and offline status in JSON. Setup checks package integrity, the bundled catalog, source metadata and configured routes using the same diagnostics as `doctor`. It reads back managed instructions and a newly saved checkpoint. A failed step returns a nonzero exit status. If Core is already present, preserve the folder, run `node ./lybrary doctor` and review the error before retrying.

From a clean extracted release, use `node ./lybrary start "PROJECT"` with the same options. After installation, running `node ./lybrary start` from the project root uses the existing installation. A matching version is reused. A different version requires an explicit upgrade from a clean newer release. Existing `init` in the Core CLI remains the legacy instruction writer. The launcher’s optional `init` alias starts the wizard.

The installer looks only for known project markers and instruction filenames to suggest a client. It reads the project settings and checks applicable instructions, Core files and handoff state before applying changes. It does not scan your code, map sources, enable extra packages or contact a service. Review the path and proposed edits. If an agent file changes during setup, inspect the installed state and retry setup separately. It is possible for Core to be installed before the agent step fails.

### First checkpoint

```sh
node ./lybrary checkpoint --decision "Use Markdown for offline access" --next "Draft the guide"
```

Add `--apply` to save after reviewing the preview. You can also include these two flags with `start` or the launcher. Use both values, each a single line up to 500 characters. This initial save refuses to replace an existing checkpoint. Run `resume` to review it instead. Memory must be enabled, and the checkpoint must fit the configured context budget. Keep sensitive text out of command history and JSON output. Terminal prompts avoid putting your answers in command arguments.

