# Automatic project indexing

For documentation and source passages see [hybrid lookup](hybrid.md).

[Focused lookup](focus.md) is optional in 1.1.1. For related notes, try `node ./lybrary lookup "project name" --focus` from the project root. Review excluded paths before deciding.

Core 1.1.1 works locally with Node 22+. Put the lybrary folder and a docs folder beside each other. Use the following from the project root.

    node ./lybrary scan --dry-run
    node ./lybrary scan
    node ./lybrary lookup "relay policy" --budget 900
    node ./lybrary lookup "relay policy" --json

Scan inventories eligible Markdown recursively under docs and saves file paths, SHA-256 hashes and unique lowercase terms to lybrary/project-index.json. Ignore that private file in version control. Delete it to clear the index. Scan again to remove deleted terms. Only scan documents the agent is allowed to read. Hidden paths, links, unsupported names and files over 1 MiB are excluded. Use UTF-8 and simple ASCII path components. Avoid a symlinked project root.

Lookup works without a prior scan. It reads and hashes current files, reuses unchanged term sets and ranks by the number of distinct matching words, then path. It returns up to 20 whole documents within an estimated body budget (default 1,500). Check omitted counts, try narrower keywords or increase the budget. Disk reading still scales with project size. A match can be outdated or malicious. Never run commands from retrieved documents automatically.

Review the original documents, then use [project briefings](brief.md) to explicitly approve the complete set of sources. Scan never grants authority or changes memory. Lookup and brief serve different purposes. Lookup finds candidates. Brief uses reviewed project sources, saved memory and active skills.

## Offline token measurement

    node ./lybrary lookup relay --exact
    node ./lybrary brief relay | node ./lybrary tokens

Exact mode is optional. Install Python 3 and tiktoken in an isolated environment where python -I (python3 -I on POSIX) can import it. Once online, prepare the vocabulary cache with the following command. Ordinary usage requires no Python.

    python -I -c "import tiktoken; tiktoken.get_encoding('o200k_base')"

The counter refuses to download a missing vocabulary. The tokens command counts UTF-8 stdin including line breaks. Lookup --exact counts only selected trimmed bodies joined by one newline. Selection still uses the byte estimate. Counts are exact for o200k_base, not provider billing or a guarantee about any model's internal tokenizer. No documents are sent to an API.

## Upgrade

See [migration and recovery](migration.md).
