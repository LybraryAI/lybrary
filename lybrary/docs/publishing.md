# Publish locally • Core 0.5.1

Use Node 22+ from the lybrary folder. No credentials, registry or internet connection are required. The command creates files on your computer. It never uploads them.

## Create a package
Run `node tools/lybrary.mjs create ../release-notes` to preview a new skill. Append `--apply` to create it in an unused folder. Replace the draft instructions and edit lybrary.json. Set id to your lowercase publisher slug and the folder name separated by a slash. Set publisher to a display name, version to three numbers, description to the use case and license to your chosen terms. Supply the corresponding LICENSE text. Review your rights to all included material.

## Preview and export
Try the bundled package first.

```sh
node tools/lybrary.mjs publish packages/decision-review
node tools/lybrary.mjs publish packages/decision-review --out ../release-one
```

To build one catalog with several packages, pass all selected paths together.

```sh
node tools/lybrary.mjs publish packages/handoff packages/evidence-labels packages/decision-review --out ../release-two
```

Use a new output folder under an existing parent outside the library. Export is explicit, even for inactive packages. Read the file list and contents before sharing. Each ZIP has a single folder containing the manifest and declared files. The catalog records publisher (defaults to the ID namespace), license, version, description, type, entry, file list, archive filename, byte size and SHA-256. A checksum detects differences from a trusted catalog. It does not verify ownership.

## Check before sharing
The exporter checks package structure, license presence, single-line metadata, ordinary inline Markdown links and reserved paths. Markdown-only payload, maximum 16 MiB per package. This is not a full Markdown parser, secret scanner or license review. Keep private information out of the files themselves. The exporter never reads sibling project memory for inclusion.

## Try a clean install
Extract a ZIP and inspect it. In another Core workspace run `node tools/lybrary.mjs install ../release-notes --apply` with the path to the extracted folder. Run `node tools/lybrary.mjs enable release-notes --apply` after review. The three starter packages are already installed. Use update only for a higher version. The handoff workflow needs Core's current memory row.

For a 0.3 project, back up the folder first. Copy the new tools, docs and lybrary.md into a separate working copy. Keep your project index, packages, versions.json and memory together. Validate before switching.
