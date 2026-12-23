# Code navigation

See [batch retrieval and dependency hints](requests.md) for multiple queries, persistent local use, and Go and Rust navigation.

Use a trusted checkout. These commands read source as text. They never import project modules.

    node ./lybrary locate "parseOptions"
    node ./lybrary refs parseOptions
    node ./lybrary function src/config.ts parseOptions --session repair
    node ./lybrary read src/config.ts 80-160 --session repair
    node ./lybrary function app.py run@42 --session repair

Use the file and symbol from your checkout. Add --json for structured results. The line after @ selects a declaration when a file has more than one function of the same name.

## Choosing what to read

Use refs with a single ASCII identifier to see up to 12 likely definitions, imports, calls and other references. It uses ripgrep when available and an eligible-file scan otherwise, independently of the term index. Names can collide, calls through aliases can be missed and comments or strings can match. Caller labels are hints based on nearby declarations, not a resolved dependency graph.

Function reads estimate Python boundaries from indentation and JS/TS boundaries from declarations and balanced braces. Ordinary functions, methods and some arrows are supported. Multiline decorators, complex type annotations, regex literals, multiline strings and expression bodies can confuse the heuristic. Check the returned lines. If an excerpt is incomplete, read its surroundings. The function command has a 140-line and 6,400-byte page limit. Read accepts START or inclusive START-END with up to 65 lines and 4,000 bytes per page. Limits include an estimated newline per line. If more remains, use the suggested next range with read. For unusually long single lines use passage directly.

## Freshness and coverage

Use --hash with the digest or its first 12 characters on function, read or expand to reject a changed file. Pass the same --session name to all three to skip lines already supplied for that file revision. Results can have gaps. A page can be fully covered and still have a continuation. Omit --session to reread it. Raw shell reads, passage, refs, locate and external search results do not update session history. Use a separate name for each sequential investigation.

See [location search](locations.md) for eligibility, privacy, session storage, optional indexing and the host project's ignore rules. Search does not honor .gitignore. Avoid checkouts with private material you cannot share with the consuming agent.
