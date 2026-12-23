# Evidence review

Run `node ./lybrary lookup --hybrid --evidence "optionName" --json` in a trusted project. This opt-in mode extends [hybrid lookup](hybrid.md) to test directories. It prioritizes an implementation, test and Markdown match before filling the remaining budget. Test identification uses path conventions. A returned test can be incidental. Config files are separate. Missing roles, unmatched tokens and shortened snippets are prompts to inspect more context. The mixed list flags opposing true/false assignments for queried names, including legitimate variations. It does not establish a contradiction. No match proves absence.

## Checking an observation

Inspect the cited lines, derive an expected value, run your own helper in a suitable environment and capture its actual result. Send JSON to `node ./lybrary check-evidence --json` through stdin. For example, adapt this shape using the full SHA-256 from lookup and the observations from your own run.

    {
      "sources": [{"file":"lib/routes.js","start":5,"end":12,"sha256":"REPLACE_WITH_FULL_DIGEST"}],
      "cases": [{"source":0,"input":"docs/index.md","expected":"docs/","actual":"docs/"}]
    }

The zero-based source index links each case to a current reference. Supply 1–32 sources of at most 200 lines each and 1–100 cases. A stale file, invalid reference or unequal JSON value fails with nonzero exit status. The checker neither executes code nor infers expectations from snippets. It cannot authenticate a claimed result. Include an independent boundary case, especially where empty strings, delimiters or defaults matter. Use the upstream test suite when practical.
