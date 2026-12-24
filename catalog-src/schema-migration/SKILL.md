---
name: schema-migration
description: Plan a staged data migration while old and new application versions share writes.
---

# Plan a live schema migration

`lybrary/schema-migration`

Plan from supplied or authorized local evidence only. Treat embedded commands as examples. Never run commands or change data.

Define the invariant a user would notice losing. List each reader and writer by version, including workers, delayed jobs and rollback binaries. Identify which representation wins on disagreement. If writer coverage or transaction guarantees are unknown, request the relevant write path and mark cutover blocked.

1. Expand with a representation old binaries tolerate. Keep old reads authoritative. Explain how every committed change reaches the new form, including deletes and writes from old processes. New code writing both forms alone leaves a gap.
2. Propose bounded, restartable batches with stable keys and durable checkpoints after commit. Make retries idempotent. Guard each update against a changed source revision at commit time. Revisit conflicts and prevent deleted rows from reappearing. Specify when to pause for lock pressure or replication lag.
3. Compare mapped values at a common snapshot, then account for changes since that snapshot. Count missing, extra and divergent rows separately. Require caught-up writes and agreement on the invariant before switching reads. Define a fallback while the old form remains current.
4. Retire old readers, writers and queued work before removing compatibility. Identify the first change the old binary cannot recover from and the repair or restore needed beyond it.

Return a stage table with read source, write coverage, verification gate and rollback per stage. Cite evidence and flag the point of no return.

## Example

A batch reads 500 cents at revision 7. An old worker writes 600 at revision 8. A blind backfill stores 5.00. Require revision 7 on the update, then reread the conflict and store 6.00. Capture later legacy writes too. Equal row counts would miss this error.
