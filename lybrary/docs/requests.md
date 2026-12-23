# Persistent retrieval and selective batches

[Find relevant tests and try edits in a temporary copy](testing.md).

[Use adaptive retrieval and prepare checked edits](adaptive.md) in Core 1.1.1.

[Review imports and check Python edits](repairs.md) before applying a repair.

[Investigate a code question](investigate.md) using one request for source, tests and a follow-up read.

Use one local reader per agent investigation. Import the client from the trusted project's own installation. It owns a child process with private standard streams and launches no network listener. The first query includes process startup. Always close the reader when finished.

    import {openReader} from './lybrary/tools/client.mjs'
    const reader = openReader({session: 'review', budget: 7600})
    try {
      const locations = await reader.query([['locate', 'parseOptions']])
      console.log(locations.results[0].text)
      const details = await reader.query([
        ['function','src/config.ts','parseOptions'],
        ['related','parseOptions']
      ])
      for (const item of details.results) console.log(item.text ?? item.error)
    } finally {
      await reader.close()
    }

Requests run in order. The timeout defaults to 30,000 ms for each active request. On transport failure discard the client and reopen with a new session if you need to reread text. Omit session for stateless reads. The pid property identifies the underlying process. Both successful and failed items can be present in one response. Inspect each before continuing.

## Selecting context

Put the highest priority reads first. The client defaults to 7,600 UTF-8 bytes of formatted batch text. For direct CLI use, opt in with --budget BYTES on batch or serve. The range is 512 to 65,536. This covers the numbered plain-text rendering including separators, excluding the final output newline, JSON structure and duplicate structured data. It does not cap computation or model tokens. The server reserves space for outstanding statuses. If an item cannot fit it returns ok=false, deferred=true without updating session coverage for that item. Smaller later items can still succeed. Retry deferred items in a smaller batch, narrow their line ranges or raise the budget. Without this flag the CLI retains its original batch policy.

Function reads through batch and serve include up to five possible calls detected in the visible source. Use related on a promising name for cross-file locations. Check these hints before relying on them.

## Dependency hints

Use a trusted project root with the library in lybrary/. Start with `node ./lybrary related parseOptions`. This shows likely definitions, imports and callers, plus identifiers called inside up to two matching functions. Candidate callees are matched by name, not resolved by a type checker. Treat them as suggestions. Anonymous functions, overloads, shadowing, aliases, macros, type syntax and language-specific string literals can mislead the scanner.

The location, function and reference tools now include .go and .rs files. For example, try `node ./lybrary function semver/semver.go Canonical`. Function extraction uses heuristics for identifiers, receivers and brace boundaries. Verify the paths and ranges before relying on them.

## Single batch

Send an array of 1 to 12 operations on standard input to `node ./lybrary batch --json --session review`.

    [["locate","parseOptions"],["related","parseOptions"],["function","src/config.ts","parseOptions"],["read","src/config.ts","1-12"]]

An operation is an array of strings. Use investigate or locate plus one query, refs or related plus one identifier, or function, read or expand plus a file and selector. A fourth word may supply a digest on file operations. Function takes a name or NAME@LINE, read takes START or START-END and expand takes START-END. Each request has a 64 KiB UTF-8 limit. Mixed success returns ordered item results and a nonzero batch exit status. Successful reads still count for session coverage. Without --json the response contains numbered text.

## Persistent local process

Start `node ./lybrary serve --session review` as a child process in the project directory. Send one batch per line on stdin. Read one JSON response per line from stdout. Keep the process open across queries, flush each input line and close stdin to exit. Empty or malformed requests return an error and the next line can still be processed. Responses include structured data and a text rendering. Forward only one representation to the agent. For example, a Python client can use

    import json, subprocess
    with subprocess.Popen(["node", "./lybrary", "serve", "--session", "review"],
                          stdin=subprocess.PIPE, stdout=subprocess.PIPE,
                          text=True, encoding="utf-8") as proc:
        for jobs in [[["refs", "parseOptions"]], [["read", "src/config.ts", "1-30"]]]:
            proc.stdin.write(json.dumps(jobs) + "\n")
            proc.stdin.flush()
            print(json.loads(proc.stdout.readline()))
        proc.stdin.close()

The process accepts retrieval commands only. It opens no network port and starts no background service. File contents are read again for new operations. Session state uses the same per-file digests and storage as [navigation](navigation.md). Use a different session per investigation or omit --session for stateless reads. Batch requests execute in order. They are not transactional. Use trusted local clients and bounded input. Do not expose this interface over a network.
