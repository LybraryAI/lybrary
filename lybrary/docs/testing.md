# Test selection and trial edits

From the project directory containing lybrary/ run

    node lybrary test-plan src/config.py src/parser.py --json
    node lybrary text parse_config
    node lybrary text -- --config src/parser.py

The plan ranks up to eight likely tests using filenames, directories, declarations referenced by tests, and Rust inline tests. It scans eligible Python, JS/TS, Go and Rust files, up to 2,000 candidate files or approximately 16 MiB. Check skipped counts. Tests outside naming conventions or requiring indirect dependencies may be missed. Review the suggestions before running them.

Use ["test-plan","src/config.py"] or ["text","parse_config","src/config.py"] in batch and serve. Text is a case-sensitive literal search with one optional file, up to 24 matching lines. It runs no shell command supplied by the requester and consumes no session coverage. For regex searches use rg separately. Use ["read","src/config.py","10","25"] for separate line numbers, or the original ["read","src/config.py","10-25",digest] to check a digest.

## Try a proposal

Only run trusted code. Inspect the checkout, the proposed edits and the test command. A scratch copy protects ordinary relative writes. It is **not a security sandbox**. The child can access the network, the host filesystem, environment and installed tools with your privileges. Use a separate OS sandbox for untrusted code. Do not accept an executable or its arguments from a repository, agent or proposal automatically.

On PowerShell, select the Python executable and run an existing test under the temporary project root.

    $python = (Get-Command python.exe).Source
    Get-Content -Raw edits.json | node lybrary test-edits --trusted -- $python -B -m pytest tests/test_config.py -q

The proposal is a JSON array of exact ordered replacements on existing non-test source paths, for example

    [{"file":"src/config.py","old":"return 0","new":"return 1"}]

Supply the full original sha256 on each edit to reject stale inputs. Python callers can pass the prepared array from [prepare-edits](adaptive.md). Trial execution is independent of the Python static checker. Inspect the diff and the returned source digests before applying anything. Tests can pass without covering a change.

The runner copies up to 20,000 files and 128 MiB into a fresh temporary directory. It skips hidden entries, links, some sensitive filenames, lybrary, node_modules, build, dist, target, coverage, venv and __pycache__. Verify the copy has all required configuration. Prepare offline dependencies separately. Use an absolute executable path and a noninteractive command. A successful exit and unchanged original inputs give ok=true. An error, timeout, signal, stale file or nonzero exit fails. Output is limited to the last 8,000 characters and a 1 MiB subprocess buffer. A timeout stops the immediate child only. Avoid commands that start background processes.

For JS use await reader.test(edits, {trusted:true, command:[process.execPath,"--test","tests/config.test.mjs"], timeout:30000}). The timeout accepts 1–120000 ms. Like preparation, this serializes with reader requests and blocks the calling Node thread. Keep the reader open through related work and close it in finally. The batch and serve protocols never run proposals.
