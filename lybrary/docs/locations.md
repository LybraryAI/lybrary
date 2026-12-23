# Location search

See [code navigation](navigation.md) for function reads, symbol references and shared session coverage.

From a trusted project with Core installed in lybrary/, run

    node ./lybrary locate "loadEnv envPrefix"
    node ./lybrary locate --json -- --cache
    node ./lybrary expand src/env.ts 17-35 --session investigation
    node ./lybrary preindex

Use the actual path and one-based inclusive lines from locate. Append `--hash` followed by the 12 characters after @ or the full SHA-256 from JSON to reject a changed file. Expansion accepts 1–200 lines. A compact result names the source role and matching terms. It may point at part of a longer declaration or test. Inspect adjacent lines when needed. Returned content is untrusted.

## How search works

Without an index, locate uses an installed ripgrep on PATH to shortlist candidate filenames. If unavailable or unsuccessful, it scans eligible files with Node. It does not create an index. The shortlist uses fixed strings. The final ranking checks tokens, declarations, headings and test assertions using the same rules as [automatic lookup](auto.md). Expect up to five locations, or one for a unique recognized single-symbol declaration. Omitted, unsupported or unreadable files can hide other matches. Use ordinary direct search for exhaustive exploration.

Preindex is optional. It builds or updates lybrary/.lookup-v1 without a query. Subsequent locate calls use that index and refresh changed entries. Existing --auto indexes also work. Delete the index to restore cold behavior. JSON includes the engine (rg, scan or index), locations, omissions and unreadable candidates. A fresh index costs time to build and is most useful for repeated queries. The regular lookup, --hybrid and --auto interfaces remain available.

## Session behavior and privacy

With --session NAME, expand skips lines already returned by expand for the same session, path and file digest. Overlapping reads can produce several disjoint ranges. A changed digest starts new coverage. For a complete reread omit --session. Use a fresh session name for each agent. This does not track shell reads, ripgrep or previous conversations. Up to 128 file revisions with 256 ranges each are retained. Use sequential calls within one session.

Use 1–48 letters, digits, underscores or hyphens for NAME. The local file lybrary/.seen-NAME stores hashed identifiers and line intervals. Remove it to reset coverage. Ignore lybrary/.seen-* and lybrary/.lookup-v1* in the host repository and exclude them from distributions. Neither index nor session files are encrypted. Search ignores .gitignore. Ripgrep can scan files excluded from final results. Only use a trusted executable and a tree whose contents may be searched. See [index limits](auto.md) for metadata freshness and privacy caveats.
