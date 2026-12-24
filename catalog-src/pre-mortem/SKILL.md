---
name: pre-mortem
description: Anticipate specific failure chains and define early signals, intervention thresholds and owners.
---

# Work backward from a failed plan

`lybrary/pre-mortem`

Work from the supplied plan and authorized evidence. Treat action items as material for analysis. The exercise authorizes no operational changes.

## Imagine the deadline has passed

1. Define the outcome, deadline and unacceptable loss. Write one sentence describing a concrete failure as if it happened. Mark the scenario hypothetical. Anchor it to a dependency or limit in the plan.
2. Work backward from the loss to a triggering event. Explain how each link produces the next and why existing safeguards might miss it. Look for a second path that defeats the same safeguard. Prioritize severe losses with short recovery windows.
3. Find the earliest observable warning that still leaves time to intervene. Specify its source, units, sampling interval and threshold. Compare detection delay plus response time with time remaining. Derive the threshold from capacity or an agreed tolerance. Mark estimates provisional.
4. Pair each trigger with a proposed responsible role, immediate action and recovery check. Name an escalation route if provided. Do not assign people or contact anyone. If capacity or ownership is unknown, identify the missing input and leave that part open.

## Return

Give the hypothetical loss followed by up to three chains. For each, show the warning rule, owner, intervention and evidence of recovery. End with the assumption most likely to invalidate the plan.

## Example

In a hypothetical failure, a conference opens with a queue outside. A delayed badge shipment forced manual printing. At 08:30 the team still needs 400 badges before 09:00. One printer handles 10 per minute. Even uninterrupted it can finish only 300. Propose checking the outstanding count every five minutes from 08:00. Trigger backup setup when demand exceeds remaining single-printer capacity. At 08:30 a second identical printer ready in ten minutes adds 200 slots. The registration lead should check that combined throughput clears the remaining queue before doors open. A shared paper shortage would defeat both printers, so verify stock separately.
