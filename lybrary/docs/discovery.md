# Discovery

Use Node.js 22+ from inside the extracted lybrary folder. The short CLI reads the bundled catalog by default. All steps here work without a network connection.

## Connect a project

    node . init --dry-run
    node . init --target agents
    node . init --target agents --remove --dry-run

Choose agents or codex (AGENTS.md), claude (CLAUDE.md), gemini (GEMINI.md), cursor (.cursor/rules/lybrary.mdc), copilot (.github/copilot-instructions.md) or generic (LYBRARY-AGENT.md). Without a target, init looks for existing instructions or configuration folders, defaults to agents and asks you to choose if multiple targets exist. A generic file needs to be referenced manually. Check that your client loads the selected file and has terminal access. Start a fresh session after changes.

The managed block is project-wide. Repeating init leaves it alone. Remove --dry-run from the third command to remove it. Removal preserves surrounding text and deletes a file containing only the generated template. Resolve edited markers manually. Preview first if a file is shared.

## Discover and review

    node . find "check keyboard navigation in a dialog"
    node . inspect accessibility
    node . info accessibility
    node . install accessibility --dry-run

Find returns up to five positive matches. Each distinct English term earns its highest applicable weight from name (6), alias or keyword (4), use case (3) or description (2). Exclusion terms subtract 3 when otherwise unmatched. Common words and simple plurals are normalized. Ties use package ID. Scores measure keyword overlap. They have no probabilistic meaning. Search remains available for strict keyword filtering.

Inspect verifies the archive against the catalog and checks the Markdown-only package format. It lists file and line hints for overrides, credential references, external links and commands. A changedFiles list compares incoming files to installed bytes. Null means no installed copy. Read the full package and check removed files separately. A matching digest cannot authenticate an author. Pattern checks can miss harmful instructions or flag ordinary prose. No package is executed.

## Activate and retrieve

After approval and source review, run the following.

    node . install accessibility
    node . enable accessibility
    node . context "keyboard focus" --budget 1000 --json

Only active matching package entries are returned. The default budget is 1,500 estimated tokens. Each Markdown body costs its UTF-8 bytes divided by four, rounded up. Headers and JSON overhead are excluded. Actual tokenizer counts vary. Whole entries that do not fit are skipped. Check skipped and increase the budget if needed. The command never includes project memory. Disable with node . disable accessibility.

## Catalog sources

The 52 packages include three active starters and 49 optional packages. Use --offline for an explicit snapshot, --dir PATH for a local export, or --online to request the public catalog. The online catalog can change independently of your bundled snapshot. Keep the same source across discovery, review and installation. The legacy hub uses the bundled catalog unless given --dir or explicit --online. Package checks do not update Core.

## From 0.6 or 0.7

Test in a separate project copy. Keep your old folder as a backup. Use the new tools, docs, catalog, package.json, launchers and lybrary.md together. Transfer your packages, memory, index.md and versions.json as a set. Preserve any custom referenced project files. Run node . validate and node . list before switching. Review project instructions before using init.

## Get new packages on an existing project

Older snapshots of Core 1.1.1 include 25 packages. Use the public catalog from the project root to get a newer package without upgrading Core. This requires network access. Keep the same source for all three steps.

    node ./lybrary find "make my landing page less generic" --online
    node ./lybrary inspect anti-slop --online
    node ./lybrary install anti-slop --online --dry-run

Read the [package Markdown](https://lybrary.ai/packages/lybrary/anti-slop/) and confirm the publisher, version and files. After approval, omit `--dry-run` to install. Review the installed copy, then enable it with `node ./lybrary enable anti-slop`. For offline use, extract the [catalog ZIP](https://lybrary.ai/Lybrary-Catalog-52.zip) and replace `--online` with `--dir PATH` pointing to its catalog folder.

Anti-Slop and Design Director together cost 1,758 estimated tokens. Retrieve them separately or use `node ./lybrary context "anti slop design director" --budget 2000 --json` when both are active.
