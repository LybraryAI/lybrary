# Share project memory between Codex and Claude Code

Give both agents the same project folder. Codex can leave a decision in `lybrary/memory/handoff.md` and Claude Code can read it in a fresh session. The chat histories stay separate.

## Start with a clean example

Use a disposable project with [Lybrary Core installed](https://lybrary.ai/docs/quickstart/). You need Node.js 22+ and file access in both clients. If the project already has a handoff, read it first and use a separate project for this walkthrough.

Imagine a team testing a new checkout. The owner approved a pilot in 20 stores. An earlier proposal mentions 200. Keep that proposal as a draft.

## Leave a decision in Codex

In the project root, give Codex this prompt.

```text
Read lybrary/lybrary.md. Preview a first checkpoint with the decision "Pilot checkout in 20 stores. The 200-store proposal is a draft." and the next step "Write a test rejecting store 21." Show me the destination and wait for approval before saving.
```

After reviewing the preview, authorize the save. Open the Markdown file. Check both numbers and the next step before closing Codex.

## Resume in Claude Code

Open the same folder in a fresh Claude Code session. Leave out the numbers so you can check whether the file actually carries the decision.

```text
Read lybrary/lybrary.md and resume the current handoff. Cite the file. What limit was approved, which proposal is still a draft, and what test comes next? Do not edit anything.
```

A successful read identifies **20 stores**, treats 200 as a draft and proposes a test for store 21. If the answer differs, run `node ./lybrary resume` from the project root and compare the output with the file. Check the project path and memory settings before granting write access.

## Make the entry point easier to find

For recurring work, preview the optional instruction blocks for `AGENTS.md` and `CLAUDE.md`.

```sh
node ./lybrary setup --target codex
node ./lybrary setup --target claude
```

Review each change separately. Add `--apply` only to the one you want. The manual prompts work without installing either block. A second machine needs its own approved copy of the project files.

This is a walkthrough you can verify locally. The [published handoff tests](https://lybrary.ai/benchmarks/) covered separate Codex sessions. Live Codex-to-Claude transfer remains unverified.
