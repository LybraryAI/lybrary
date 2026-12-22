# Package catalog • Core 0.6.0

Run these commands inside the lybrary folder with Node 22+. By default, hub commands fetch the catalog and requested archives over HTTPS from lybrary.ai. It never sends project files, prompts or search terms. No agent needs this connection to use an installed skill.

For the [short CLI](quickstart.md), use `node . search changelog` or `node . search changelog --offline`. The examples below use the legacy interface, which requires --apply to commit an install or update.

## Try the optional Release Notes skill

Release Notes is an optional package in the [public catalog](https://lybrary.ai/#packages).

```sh
node tools/lybrary.mjs hub search release
node tools/lybrary.mjs hub install lybrary/release-notes
node tools/lybrary.mjs hub install lybrary/release-notes --apply
```

The second command previews the verified files. The third installs them inactive. Review packages/release-notes/SKILL.md and its license, then activate it.

```sh
node tools/lybrary.mjs enable release-notes --apply
```

Ask your agent to read lybrary/lybrary.md and draft release notes from a list of changes. Disable with node tools/lybrary.mjs disable release-notes --apply.

## Work offline

Use a release folder from [local publishing](publishing.md), or extract a compatible catalog bundle. Append --dir "../catalog" to any hub command, using the directory containing catalog.json and the package ZIPs. A catalog JSON file alone supplies listings only. For your own catalog, use the publishing guide to create a release folder. Do not serve a project directory.

## Updates

```sh
node tools/lybrary.mjs hub check
node tools/lybrary.mjs hub update lybrary/release-notes
node tools/lybrary.mjs hub update lybrary/release-notes --apply
```

Check compares installed IDs present in this catalog. Update requires a higher version and preserves activation. Preview first. Review changes before using updated instructions. Local edits block replacement. Use rollback --apply to undo the last managed change. The client accepts only ZIPs produced by the Core publisher. Matching a checksum verifies consistency with the catalog, not publisher identity.

For a 0.4 or 0.5.0 project, make a backup and test in a separate copy. Replace tools, docs and lybrary.md with 0.6.0 versions, keeping memory, packages, index.md and versions.json together. Run node tools/lybrary.mjs validate before switching.
