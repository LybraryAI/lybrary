# Why stale data comes back

`lybrary/cache-invalidation`

A correct cache key separates responses that may differ. A freshness rule limits how long a once-correct response can survive. Fixing one does not fix the other.

| Symptom | Candidate cause | Distinguishing evidence |
| --- | --- | --- |
| One locale shows another locale's text | A varying input is absent from the key | Compare keys for the same object under both locales. |
| A detail page updates while a list stays stale | Only the object entry was evicted | Check list membership, sort order, counts and derived summaries. |
| A fresh read is followed by an old value | An in-flight fill or lagging replica supplied an older revision | Order reads, commits and cache writes by revision and layer. |
| Refresh works in one client only | Several layers hold independent copies | Compare response versions at the origin, shared cache and client. |

## A stale fill after eviction

1. Reader A misses the cache and reads product revision 7.
2. Writer B commits revision 8 and evicts the product.
3. A finishes late and stores revision 7 in the empty slot.
4. Reader C hits revision 7 despite a successful eviction.

A version check against an empty slot has no revision to compare. One possible design retains a generation marker across eviction and accepts a fill only if the marker is unchanged in the same atomic operation. That still assumes the source read is fresh enough. A lagging replica can violate that assumption.

A useful regression fixture pauses A before it fills, completes B, then resumes A. Define whether C must see revision 8 immediately or within a stated delay. Without that contract, report the observed staleness and leave its acceptability open. Keep the investigation read-only.
