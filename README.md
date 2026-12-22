# Lybrary Core

**Portable Markdown memory and skills for AI agents.** Version 0.6.0 · [MIT](LICENSE)

Lybrary keeps a project handoff, reusable instructions and reference material in a folder you can read and edit. An assistant with file access starts at [lybrary.md](lybrary/lybrary.md), checks the [index](lybrary/index.md) and opens the files relevant to the task. You decide when to save a checkpoint.

## Try a handoff

1. [Download the repository](https://github.com/LybraryAI/lybrary/archive/refs/heads/main.zip) or clone it. Copy just the `lybrary/` folder into a project. If a folder already exists, back it up before [upgrading](lybrary/docs/hub.md).
2. Open that project in an assistant that can read and write local files. Give it this prompt.

   > Read lybrary/lybrary.md. Save a handoff for this project. We chose Markdown so the guide works offline. Next, propose two titles for the guide.

3. Inspect `lybrary/memory/handoff.md`. Start a fresh session in the same project and ask:

   > Read lybrary/lybrary.md and resume the last handoff.

The assistant should recover the decision and suggest two titles. The files provide context. Each assistant decides how to use it. See [agent setup](lybrary/docs/integrations.md) for optional project instructions.

**Keep personal memory private.** The starter includes an empty, tracked checkpoint. Use a separate project copy for real work. Inspect changes before sharing any project or committing a populated handoff.

## Included packages

| Package | Example request |
| --- | --- |
| [Handoff](lybrary/packages/handoff/SKILL.md) | Save the current decision, checks and next step for another session. |
| [Decision Review](lybrary/packages/decision-review/SKILL.md) | Does a new proposal for cloud sync conflict with our offline requirement? |
| [Evidence Labels](lybrary/packages/evidence-labels/reference.md) | Which release claims came from direct tests and which came from simulations? |

## Ask your agent

With Node.js 22+ and an assistant that can run commands, try this from your project:

> Read lybrary/lybrary.md. Find a skill to write a changelog and show me its instructions before installing anything.

> Install Release Notes, review the installed files and enable it for this project.

The assistant interprets your request. The CLI searches keywords, checks archive integrity and reports whether the skill is active. See the [agent workflow](lybrary/docs/agent.md) and [short CLI guide](lybrary/docs/quickstart.md).

## Optional CLI

The Markdown works offline on its own. For package management, use Node.js 22 or newer. There are no npm dependencies. From the repository root:

```sh
cd lybrary
node . search changelog
node . info release-notes
node . install release-notes --dry-run
node . install release-notes
node . enable release-notes
node . check
```

Short commands apply changes immediately. Use `--dry-run` for previews. Installation leaves the package inactive until you enable it. Add `--offline` to use the included catalog or `--json` for structured output. The older `node tools/lybrary.mjs` interface still previews managed changes unless you pass `--apply`.

### Build and query a local catalog

Run these commands from inside `lybrary/`. The output folder must be new.

```sh
node tools/lybrary.mjs publish packages/decision-review packages/handoff --out ../my-catalog
node tools/lybrary.mjs hub search decision --dir ../my-catalog
node tools/lybrary.mjs hub check --dir ../my-catalog
```

Publishing writes ZIPs and a catalog to disk. Without `--dir`, hub commands use the [public catalog](https://lybrary.ai/#packages). Try `node tools/lybrary.mjs hub search release`. Update checks compare package versions only. Core upgrades are manual.

## Guides

- [Manage packages](lybrary/docs/management.md) — preview changes, enable skills and roll back the last operation.
- [Author a skill](lybrary/docs/authoring.md) — add Markdown and describe when to use it.
- [Publish a catalog](lybrary/docs/publishing.md) — create a release folder and review its contents.
- [Use the public or offline catalog](lybrary/docs/hub.md) — search, check and install packages.

Review imported instructions before enabling them. A matching checksum confirms that the archive matches the catalog. It cannot establish the publisher’s identity.

## Development

Run `node tests/run.mjs` from a clean checkout. The publishing suite also needs a ZIP-capable `tar` such as bsdtar. Tests use temporary copies and simulated workflows. They do not call AI services.

The [previous experimental layout](https://github.com/LybraryAI/lybrary/tree/6a987498805034c297140b4c140104a44dfd3253) remains available in Git history. If migrating from that version, start fresh and move reviewed materials over individually. Keep raw session transcripts outside the active index.
