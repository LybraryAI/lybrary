# Can this write be retried?

`lybrary/retry-safety`

A lost response leaves two possible histories. The first request may have failed before doing anything, or the write may have committed before the reply disappeared. A timeout alone cannot distinguish them.

| What the caller knows | Implication for another attempt |
| --- | --- |
| The request never left the client | The original operation is still wanted and its preconditions hold. |
| The server explicitly rejected it before any effect | The cause is resolved and the contract permits another attempt. |
| Acceptance is unknown | A documented replay guarantee covers this exact operation, or authoritative reconciliation rules out a pending or completed effect. |
| The operation is pending | Follow its status handle. A second submission can race the first. |
| The operation completed | Reuse the recorded result. A fresh operation needs fresh intent. |

## What a replay guarantee must cover

Look for identity scope, payload equality, retention period, simultaneous duplicates and downstream side effects. Reusing a key after expiry may create a new operation. A single database row does not establish that only one notification went out. Backoff changes timing but leaves the identity question open.

## The missing receipt

An export request with key `E7` times out at 09:00. At 09:02 the activity feed is empty, but the feed can lag five minutes. That absence cannot rule out success. If the service records `E7` atomically for an hour and replays identical requests without repeating any effects, the original request qualifies at 09:02. At 10:05 that guarantee no longer suffices.

Describe the possible histories, evidence and smallest missing guarantee. This reference gives no permission to send requests or replay writes.
