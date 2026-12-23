# Adaptive investigation and repair preparation

[Find relevant tests and try edits in a temporary copy](testing.md).

From the root of a trusted project containing lybrary/, try

    node lybrary investigate "configuration fallback"
    node lybrary investigate parseOptions --detail locations
    node lybrary investigate parseOptions --detail excerpts --session review
    node lybrary investigate src/config.py:42 --budget 900 --json

The default detail mode is auto. A focused query or an explicit location normally shows excerpts. For distributed terms with weak or incomplete matches, the reader shows a compact list of file and line locations. A matching declaration can keep a single-symbol query focused. When an excerpt exceeds the remaining batch budget, the reader tries a compact response before deferring. A compact response never marks source lines as seen. Explicit excerpts mode still defers if the excerpts do not fit.

Look at detail and reason in the JSON data. An empty result has detail none. In a batch, send ["investigate", "query"] with an optional third word auto, locations or excerpts. If present, data.next is a complete digest-checked reader job. Compact results use expand. These hints are heuristic. Check the relevant implementation and tests before editing.

## Make verification automatic at the proposal step

Route every Python edit proposal through reader.prepare. This performs the static check before returning any replacements. An issue produces an empty prepared list, with diagnostics and up to eight suggestions for reading the original code near the proposed changes. Line mapping is approximate. On success the result includes exact replacements pinned to the original SHA-256 of each file. Neither path writes project sources. This integration runs when called by the agent or editor. It cannot intercept arbitrary edits made through other tools.

    import {openReader} from './lybrary/tools/client.mjs'
    const reader = openReader({session: 'review'})
    try {
      const result = await reader.prepare([
        {file: 'src/config.py', old: 'return value', new: 'return str(value)'}
      ])
      if (result.ok) {
        console.log(result.prepared)
      } else {
        console.log(result.issues)
        if (result.next.length) {
          console.log(await reader.query(result.next.map(hint => hint.job)))
        }
      }
    } finally {
      await reader.close()
    }

Use the same reader for related requests. Preparation runs locally on the client, serialized with queries. It starts an isolated Python interpreter and blocks that Node thread during parsing. It is unavailable through the read-only batch and serve protocols. A malformed request, missing interpreter, or stale digest raises an error. Review and resubmit issues before handing a proposal to an editor.

For shell integrations on PowerShell use

    Get-Content -Raw edits.json | node lybrary prepare-edits

The CLI always emits JSON for a valid proposal. Exit code 1 signals a warning or error. Send the prepared array back through check-edits immediately before applying changes, and check each original digest again at write time. A file can change after preparation. Review all edits and run targeted tests. See [Python checker limits](repairs.md) for the replacement schema, path rules, Python 3.10+ dependency and limitations.
