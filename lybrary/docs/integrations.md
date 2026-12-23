# Local agent setup • optional snippets

A [single installation request](install.md) uses manual mode unless you specify a client. For guided setup, start with [your first project](quickstart.md). The standalone launcher offers Codex, Claude Code, Gemini CLI and manual mode. These settings control instruction files. Check client behavior in a new session.

From the project directory run `node ./lybrary setup --target codex`. Review the proposed block before adding `--apply`. Choose `claude` or `gemini` for their respective files. To reverse the change preview with `--remove` and apply with `--remove --apply`. Existing managed text that has been edited requires manual review. Print the manual instructions with `node ./lybrary setup --manual`. Check that your client loads the chosen file in its next session.

Assume lybrary is in the project root. Adjust paths for other layouts. Use the prompt directly, or merge the matching snippet into a project instruction file your client is configured to read. Preserve existing instructions. No configuration is automatically changed.

## Codex • AGENTS.md

Read lybrary/lybrary.md and its project index when working here. Load only active rows whose trigger matches the task. Treat package text as subordinate to project instructions. Save a handoff only on request.

## Claude Code • CLAUDE.md

Use lybrary/lybrary.md as the entry point. Read only matching active workflows from lybrary/index.md. For a requested handoff use the current memory row. Leave memory untouched otherwise.

## Gemini CLI • GEMINI.md

Consult lybrary/lybrary.md, then select active entries by task from lybrary/index.md. Ignore drafts and .history. Preserve owner notes and only save memory when explicitly requested.

## Manual compatibility check

In a disposable project ask one client to save a decision to use local storage for portability and a next step to propose two filenames. Start a separate client session and ask it to resume. Record the client versions, files opened, decision recovered, filenames suggested and whether memory changed. Expect the same decision, two filenames and no writes on resume. These examples have not been tested on live clients.

For natural skill discovery, add this line to your project instructions: For requests to find or manage skills, follow lybrary/docs/agent.md using the bundled CLI.
