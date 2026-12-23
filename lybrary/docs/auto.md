# Automatic lookup

Choose this mode only for a trusted tree you can share with the consuming agent. From the project root run

    node ./lybrary lookup --auto parseOptions
    node ./lybrary lookup --auto --json "parseOptions invalid input"
    node ./lybrary lookup --auto --budget 700 -- --verbose
    node ./lybrary lookup --auto --refresh "parseOptions"

A single search term with exactly one recognized source declaration gets a direct excerpt (480 estimated tokens). Add related terms or use `--hybrid --evidence` for broader coverage. Other automatic searches request source, test and Markdown evidence with up to five passages. The estimated body budget is 900 for one or two useful terms, 1200 for three to five and 1500 above five. Explicit budgets override these estimates. As in [hybrid lookup](hybrid.md), labels and JSON cost extra. Use `--exact` with the optional tokenizer to measure joined bodies after selection.

A nearby assert, expect or similar test expression increases a passage's rank. JSON can include a one-based assertionLine. These matches are lexical and can include comments. Review surrounding context and run tests before accepting a change. See [evidence review](evidence.md).

## Index lifecycle

Automatic lookup walks eligible files including tests, respecting the hybrid size and path filters. It does not honor .gitignore. First use builds lybrary/.lookup-v1. This private file contains relative names, file metadata and 32-bit word fingerprints. Fingerprints can reveal terms by guessing. Do not share it. Add lybrary/.lookup-v1* to the host project's ignore rules. Delete the cache when transferring a library. Ordinary and hybrid lookups do not create it.

Subsequent calls check file identity, size, modification and change times. They rebuild entries for additions and detected changes and drop deleted paths. Files with matching fingerprints are reopened for current text, digest and line numbers. Collisions can add reads. Metadata-preserving edits or a manipulated index could hide hits. Run with --refresh after a restore or when in doubt. The checksum detects accidental corruption only. No process locking is provided. Avoid simultaneous edits and queries.

The cache is limited to 32 MiB. If unavailable or too large, results can still be returned without saving updates. JSON index fields include reused entries, indexed files, opened files and persistence status. Reused entries can still require a read. Use a direct file search for unsupported paths or when exhaustive coverage matters.
