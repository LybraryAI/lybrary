# Checking a Python repair

[Use adaptive retrieval and prepare checked edits](adaptive.md) in Core 1.0.0.

Run `node ./lybrary investigate "symbol or terms"` in a trusted project. The result can include relevant Python or JavaScript / TypeScript import lines (including aliases) and up to eight more source paths. These hints are heuristic. Inspect the actual module before adding a new top-level import. A matching path may be unrelated. Hints do not suppress future line reads.

## Check proposed replacements

Use a local Python 3.10+ interpreter on PATH. The optional checker runs the bundled parser in isolated mode. It does not import project modules, execute the patch, install dependencies, or modify the checkout. It is a separate CLI command outside the reader.

Create edits.json with an ordered list of exact replacements, for example

    [
      {"file":"src/format.py","old":"return encode(x)","new":"return codec.encode(x)"}
    ]

On PowerShell run

    Get-Content -Raw edits.json | node ./lybrary check-edits --json

On a POSIX shell run

    node ./lybrary check-edits --json < edits.json

Each old string must identify one occurrence in the file after preceding replacements. Paths must be eligible, relative Python files. CRLF is normalized to LF. Optionally supply the full original sha256 on each edit to reject stale reads. Keep JSON under 1 MiB, up to 128 edits on 32 files totaling at most 4 MiB. Each input file has a 1 MiB limit.

An issue returns exit code 1 and a list of file, line, kind and message entries. A malformed request returns an error. For a newly unresolved global such as codec, check the import binding and whether the file already uses an alias. For a cycle, inspect the modules' initialization order. An import inside a function has different timing. Recheck the revised proposal before applying it.

## Limits

Exit code 0 means no new findings in this analysis. Run targeted tests in a trusted environment before accepting the change. The checker compares global name sets and direct module-level imports among submitted files only. It can miss existing unresolved names reused in new scopes, missing attributes, conditional imports, name shadowing, and cycles via unchanged files. Dynamic imports, wildcard exports and importable cycles can produce warnings. Locations are approximate. Python syntax support depends on the interpreter.

Core checks for new runtime uses of globals imported only under conventional top-level TYPE_CHECKING or typing.TYPE_CHECKING guards. It ignores type annotations for this check. Renamed guards and dynamic import behavior can still evade detection.
