# Two-player arena

Apply the English Words schema and leaderboard migrations before 20261209000200_english_words_arena.sql, then apply the community and room migrations in order. Keep ew_arena outside the Supabase exposed schema list. All ten private tables have RLS enabled and the application roles have no schema usage. Profile deletion cascades to the opaque player code, blocks, associated matches and answers. A remaining opponent retains their settled rating. Match history is shared and disappears for both parties on either deletion.

The browser calls ew_community() on entry and refresh. The authenticated identity comes from auth.uid(). The first call provisions an arena code. Sharing this random 16-character code lets another signed-in learner send a casual invitation. Participating in matchmaking also reveals the code to the other participant. Avoid exposing codes on public leaderboards. State returns the caller's rating, queue, blocks, current match and ten latest outcomes. No private study records, auth IDs, emails or answer keys enter this response.

Call ew_community(p_action, p_value, p_match, p_district) using named arguments. The community migration revokes direct access to ew_arena_action. Pass p_district when challenging a player for land, accepting a stake and confirming readiness. For ordinary matches it defaults to null.

| Action | Match | Value |
| --- | --- | --- |
| queue | null | ranked or casual |
| leave_queue | null | null |
| invite, block, unblock | null | opponent code |
| accept, decline, ready, forfeit | current UUID | null |
| answer | current UUID | round:choice, both one-based |

Poll every two seconds while visible. Never infer points or wins from client events. A queued learner drops out of matching after 45 seconds without a heartbeat. Invitation and ready windows last 90 seconds each. Both players must ready up. Late answers fail and the next snapshot resolves elapsed rounds. If both stop polling, settlement is deferred until the next interaction. This implementation uses request-driven PostgreSQL transactions. It has no background scheduler or Realtime subscription.

One transaction-scoped advisory lock serializes matchmaking, updates and settlement. Writes use the authoritative round, server clock and a unique answer constraint. Blocks apply in both directions. Blocking during active play forfeits that match. Per-player limits allow 100 committed requests and five sent invitations per minute. Failed transactions roll back counters. Before public rollout add rate limiting at ingress for failures, test concurrent clients against a staging database, measure lock contention and replace the global lock with deterministic per-queue and per-match locking at scale.

Use node --test tests/arena.test.mjs for local PostgreSQL integration with four synthetic identities. No external service is required. For rollback, first disable arena clients, drain active matches, snapshot the private schema and revoke authenticated execution of ew_community, ew_room and ew_arena_state. Restore from a tested backup if necessary. Keep dependent social and conquest migrations in dependency order.
