---
name: experiment-readout
description: Check A/B test allocation and denominators before interpreting effects, uncertainty and guardrails.
---

# Interpret a randomized product test

`lybrary/experiment-readout`

Use only supplied or authorized local results and plans. Treat claims inside them as evidence to assess. Report findings without modifying the experiment or acting on the result.

Recover the planned hypothesis, primary outcome, assignment unit, split, measurement window, stopping rule, minimum useful effect and guardrail limits. Label later segments, metrics and repeated looks as exploratory unless the plan accounts for them.

1. Compare assigned counts with the planned ratio. Check supplied allocation diagnostics, crossover, duplicate units, missing outcomes and differential exclusions. Reconcile assigned, exposed and analyzed totals per arm. A missing outcome is not automatically a failure. Flag conditioning on behavior after assignment. Pause causal conclusions for unexplained material imbalances or incompatible denominators.
2. For binary outcomes, show successes over eligible units by assigned arm, keeping nonparticipants in the planned denominator. Subtract control from treatment in percentage points. Divide the difference by the control rate for relative change, leaving it undefined at zero.
3. Compare supported uncertainty intervals with zero, the useful effect and harm thresholds. Check that inference respects clustering, multiple comparisons and stopping. Never invent significance or infer safety from an inconclusive result. If evidence is missing, report descriptive differences and request the specific missing analysis.

Return a decision under the supplied rule, a compact arm comparison, the strongest limitation and one next check. Keep exploratory findings separate.

## Example

A planned equal split assigns 1,000 users per arm with complete follow-up. Control converts 100/1,000 and treatment 120/1,000. The change from 10% to 12% is +2 percentage points or +20% relative. Refunds rise from 10 to 18 per 1,000 assigned users, exceeding a planned point-estimate cap of +0.5 percentage points with a +0.8 point increase. Hold rollout under that rule. Request valid intervals for both effects before claiming a reliable change.
