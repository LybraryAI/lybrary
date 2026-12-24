# Where project memory helps

**Core 1.1.1 · GPT-6.1 Sol · 174 timed trials.** Lybrary’s strongest result was recovering a decision in a fresh session. All three methods got every handoff right. Core returned less text than directed ripgrep. Native exploration was fastest on handoffs and passed one more repair.

[Open the dashboard](https://lybrary.ai/benchmarks/Benchmark.html?view=handoff) · [Methodology](https://lybrary.ai/benchmarks/Protocol.md) · [Machine-readable results](https://lybrary.ai/benchmarks/summary.json)

## Handoffs

Three writers saved a checkpoint on a Go, Rust or TypeScript project. Readers had to recover the decision, reject changed or conflicting policies, do the arithmetic and cite a declaration in the source. Every method received the same material.

| Method | Correct | Median time | Reader calls | Reader tokens |
| --- | ---: | ---: | ---: | ---: |
| Core 1.1.1 | 12/12 | 17.64 s | 40 | 6,201 |
| Directed ripgrep | 12/12 | 23.74 s | 113 | 23,242 |
| Native exploration | 12/12 | 16.05 s | — | — |

For these handoffs, Core returned **73.3% fewer reader tokens** in **64.6% fewer calls** than directed ripgrep. Reader tokens count text returned by instrumented tools. Native output and full model usage were unmetered. These percentages cannot establish savings on a model bill. The handoffs used real sessions with staged policies and excluded writing and setup.

## What changed since 1.0.0?

Each row compares fresh runs of the same workload. Baselines ran again too. Scores count full passes except for the individual behavior checks.

| Workload | Core | Directed ripgrep | Native |
| --- | ---: | ---: | ---: |
| Handoffs · 1.0.0 | 12/12 | 12/12 | 12/12 |
| **Handoffs · 1.1.1** | 12/12 | 12/12 | 12/12 |
| Strict package tasks · 1.0.0 | 0/4 | 4/4 | 4/4 |
| **Strict package tasks · 1.1.1** | 0/4 | 4/4 | 4/4 |
| Multi-file repairs · 1.0.0 | 22/34 | 24/34 | 27/34 |
| **Multi-file repairs · 1.1.1** | 24/34 | 24/34 | 25/34 |
| Python · 1.0.0 | 18/28 | 21/28 | 24/28 |
| **Python · 1.1.1** | 20/28 | 20/28 | 21/28 |
| TypeScript · 1.0.0 | 2/2 | 1/2 | 1/2 |
| **TypeScript · 1.1.1** | 2/2 | 2/2 | 2/2 |
| Rust · 1.0.0 | 2/2 | 2/2 | 2/2 |
| **Rust · 1.1.1** | 2/2 | 2/2 | 2/2 |
| Go · 1.0.0 | 0/2 | 0/2 | 0/2 |
| **Go · 1.1.1** | 0/2 | 0/2 | 0/2 |
| Behavior checks · 1.0.0 | 222/222 | 220/222 | 221/222 |
| **Behavior checks · 1.1.1** | 221/222 | 222/222 | 221/222 |

In the [archived 1.0.0 run](https://lybrary.ai/benchmarks/1.0.0/), Core returned 6,028 tokens in 37 reader calls versus 27,452 in 114 calls for directed ripgrep. The historical reductions of 78.0% and 67.5% apply only to those handoffs. The 1.1.1 run used the released build. The earlier run used the original lab snapshot labeled 1.0.0. Agent variation, grouped tasks and execution delays prevent attributing differences to a version change.

## Using specialized knowledge

All three methods applied the guidance for evaluating claims, planning a rollback, reviewing an incident and tracing survey sources. Core’s plain-text output showed the package path without the publisher. It missed the full identifier on all four tasks and passed the other 18 fields. Both baselines could inspect package files directly.

If you need a publisher and package name together, request structured output.

```sh
node ./lybrary context "release claims" --json
```

A separate session with the JSON hint passed 4/4. Those answers are excluded from the primary scores. [Inspect field checks](https://lybrary.ai/benchmarks/recall_fields.csv) or [review the package workflow](https://lybrary.ai/docs/discovery/).

## Finding code and fixing bugs

Core and directed ripgrep each passed **24/34** repairs. Native passed **25/34**. Core’s first reply named at least one file touched by the upstream fix on 34/34 attempts, compared with 27/34 for ripgrep. It named every affected implementation path 27 times, compared with 25 for ripgrep. File overlap is a diagnostic. An alternative solution can touch different files.

Core’s ten misses break down as follows.

- **Python packaging, four attempts.** Both wheel patches repeated a platform check. Both requirement parsers started the error underline one character too early.
- **Click, two attempts.** The patch referred to an unimported name. The second attempt retained it despite a warning from the shared checker.
- **attrs and Markdown, one each.** One patch introduced a circular import. Another changed how whitespace and escaped attributes were parsed.
- **Go, two attempts.** The narrow probes passed for all three methods. Hidden tests caught blank lines after directive removal and unsorted tool declarations.

All methods passed both Rust and both TypeScript repairs. Core and native each missed one of 222 behavior checks, an abbreviated Go version with a prerelease suffix. Directed ripgrep passed all 222.

Core could fall back to raw reads or ripgrep and did so on 8 of 42 code trials. Several timed sessions stalled and two native timers overlapped. See the [protocol](https://lybrary.ai/benchmarks/Protocol.md) before interpreting the timings. For general exploration, keep the agent’s usual search tools available and test the patch.

## Can a different client pick up the work?

**Cross-client transfer remains unverified.** This separate client check used a disposable project and fresh CLI processes. Only the Codex-to-Codex control completed. It is excluded from the 174 trials.

Codex CLI saved a decision and a pending task. A new Codex session ignored a stale draft, recovered the nine prior checks, selected 35 eligible records and planned three batches with a cap of 16. The earlier checks did not need repeating. A second reader received a changed policy and correctly stopped without writing. The owner note and original receipt stayed intact.

Gemini CLI requested Code Assist sign-in. The writer and reader timed out without a scored transfer. Claude Code was unavailable. Neither direction between any two of Codex, Gemini CLI and Claude Code was verified. [Client test details](https://lybrary.ai/benchmarks/Protocol.md#independent-clients) · [Try a handoff yourself](https://lybrary.ai/docs/quickstart/#recover-your-handoff)

## Data and methods

[Summary CSV](https://lybrary.ai/benchmarks/summary.csv) · [Trial data](https://lybrary.ai/benchmarks/trials.csv) · [Field checks](https://lybrary.ai/benchmarks/recall_fields.csv) · [First-response coverage](https://lybrary.ai/benchmarks/coverage.csv) · [Fallbacks](https://lybrary.ai/benchmarks/fallback.csv) · [Index setup](https://lybrary.ai/benchmarks/setup.csv) · [Client results](https://lybrary.ai/benchmarks/clients.json) · [1.0.0 archive](https://lybrary.ai/benchmarks/1.0.0/Report.md)
