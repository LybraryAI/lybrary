# Which events belong to this day?

`lybrary/time-boundaries`

A calendar day is a local date in a named reporting zone. A rolling 24-hour window measures elapsed time. They can cover different events even when they end at the same instant.

## Boundary rules

- For a local day, resolve its start and the next date's start separately in the reporting zone. Compare event instants with the half-open interval `start <= event < end`. Adjacent days then share a boundary without sharing an event.
- A numeric offset locates one instant. It does not define the rules for tomorrow's local midnight. If the source supplies a bare local time during a repeated hour, both occurrences may be possible. A skipped local time may have no matching instant. Require a documented resolution policy for ambiguous or nonexistent boundaries.
- Choose event time or ingestion time explicitly. An event received tomorrow can belong to yesterday. State the cutoff for late arrivals and whether historical totals are restated.
- A date-only field such as a due date may have no time component. Converting it through UTC midnight can move it to a different local date.

## Worked boundary

Suppose the reporting zone moves from UTC+01 to UTC+02 during the day. Local midnight at the start is 23:00 UTC on the preceding date. The next midnight is 22:00 UTC on the reporting date. The window lasts 23 hours.

| UTC instant on the reporting date | Count today? |
| --- | --- |
| 21:59:59.999 | Yes |
| 22:00:00.000 | No |
| 22:30:00.000 | No, even though adding 24 hours would include it |

If the zone or time basis is missing, show which event changes classification under each interpretation. Leave the total unresolved until the reporting rule is known.
