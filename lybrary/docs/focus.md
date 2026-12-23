# Focused project lookup

From a project containing docs/ and lybrary/, start with one distinctive term.

    node ./lybrary lookup "Atlas" --focus
    node ./lybrary lookup "Atlas" --focus --json
    node ./lybrary lookup "Atlas" --focus --budget 900 --exact

Use focused lookup for a task whose governing documents may be split across linked notes. For a known file, exact quotation, audit or history question, inspect the original or use ordinary lookup first. The default lookup is unchanged. No model, server, extra index or token counter is required. The optional --exact switch needs the offline tokenizer described in [indexing](indexing.md).

## What changes

- Rank matching words using their frequency across eligible documents. Uncommon words contribute more. Whole documents and their paths remain available for citation.
- From up to eight top direct candidates, include documents sharing a code such as AB-746. Codes need one to ten letters and two to eight digits, with an optional hyphen or underscore. Ignore identifiers found in more than eight documents.
- Follow simple relative Markdown links up to two levels, considering at most 20 additional source documents per level. This reuses the existing docs inventory. It never fetches URLs or reads targets outside that inventory.
- Show one copy of identical trimmed text. JSON reports aliases in duplicates. When alternatives exist, skip likely historical documents by default. Use --json to see excluded paths or omit --focus to inspect direct matches without filtering. If every candidate appears historical, retain those candidates. Explicit history terms such as draft or superseded also retain them.
- Return up to 20 entries within the same estimated body budget as lookup. Inspect skipped and unreadable lists. The --exact count concerns returned bodies only. No automatic model token savings are implied.

## Review boundaries

All matches remain unreviewed. Status detection is a keyword hint based on the first 128 characters, including words such as obsolete and approved. It can misread negation, hide a useful document, miss an embedded amendment or connect unrelated identifiers. It does not verify signatures, resolve conflicting instructions or authorize execution. Check original files and reconcile approvals before relying on them. Use map, verify and brief for deliberately reviewed sources.

Scan and lookup still read project files locally to detect edits. This feature targets the amount of text passed to an agent. It may cost extra CPU or disk time. Only put material the agent is allowed to read under docs/.
