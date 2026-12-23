# Release notes

## Core 1.1.1

The [agent install guide](install.md) is discoverable from the homepage, release metadata and llms.txt. A single request installs Core with project instructions preserved by default. This is included in 1.1.1.

The setup wizard now runs the same offline diagnostics as `doctor`, verifies managed instructions and checks a newly written handoff. It suggests commands based on whether memory is empty, saved or disabled. Use `--project "PATH"` to make the destination explicit. The homepage offers a single command using a private npm archive served by the preview, plus the standalone offline launcher. [Save and recover a first decision](quickstart.md#save-your-first-decision).

## Core 1.1.0

Run one offline launcher to inspect your project folder, choose an agent and review setup. Save your first decision and next step, then try resuming in a fresh session. The disposable demo uses two CLI processes. Existing installations, package versions and the 1.0 commands remain supported. See [your first project](quickstart.md).

## Previous releases

| Milestone | Changes |
| --- | --- |
| 0.9.12 | Adaptive investigation, literal text search, ranked test plans and trusted trial edits. |
| 0.9.13 | Index reuse, clearer ambiguous functions and type-only import checks. |
| 0.9.14 | Project settings, diagnostics, explainable search and separate version checks. |
| 0.9.15 | Reversible client instructions, Gemini support and manual setup. |
| 0.9.16 | Interrupted package recovery, offline legacy catalog defaults and staged Core management. |
| 0.9.17 | Provenance labels and budget reservations for approved sources. |
| 0.9.18 | Consolidated local documentation, task guides and distribution checks. |
| 1.0.0-rc.1 | Feature freeze and clean lifecycle checks. |
| 1.0.0-rc.2 | Aligned document privacy filters, checked metadata and archive integrity in doctor, and repaired malformed scan caches. |
| 1.0.0 | Stable release with project handoffs, approved Markdown sources, code retrieval, agent setup and offline package inspection. |

Use [migration](migration.md) when updating. Local validation covers Windows. Client file checks do not certify live third-party clients.
