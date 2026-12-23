# 3.1 · тоглолтын шалгалт

Локал Edge дээр multi.mjs ба connections.mjs дахин ажиллаж 12 + 6 шалгалт, 23 зураг, 0 хүлээгдээгүй JS/RPC алдаатай дууссан. Зургаан тусдаа context, бодит migration, синтетик хэрэглэгчийн role ашигласан. [Тоглолт](../../../audit31/battle/report.json), [сэргэлт](../../../audit31/battle/connections.json). Нэмээд [native PostgreSQL](CONCURRENCY_TEST_REPORT.md) дээр 12 backend, 7 бүлэг, 17 бодит lock wait туршсан. Өмнөх дан PGlite хязгаарлалт энэ хэсэгт арилсан.

|Шийдэл|Шалгалт|
|---|---|
|1v1, opponent, friend, rematch|Зөвшөөрөл, урилга, татгалзах, block ба давтан invite Edge. SQL participant, disconnect, таймаут, тэнцээ, cancel, forfeit|
|Ranked, casual, matchmaking|Зэрэгцээ queue, ready, answer, давхар answer, нэг удаагийн Elo. Casual Elo хадгална|
|Private, group, team, study|3/5/10, 20/45/90 секунд, 2v2, 3v3, 3 хүний FFA, хамтын 2 тоглогч. Шинэ үг/дүрэм, суурь/ахисан шүүлтүүр, код хуулах. SQL 10 өөр ID, буруу topic, гишүүн бус хүсэлт шалгасан|
|Conquest|Ижил нутаг руу зэрэг нэхэмжлэл, түгжээ, хуучин эзэн, давхар settlement, rollback, хамгаалалт. Шинэ capture эффект зөвхөн өмнөх тоглолтын ID таарсан, сервер win, captured=true, district ирсэн үед ажиллана. Тэнцээг ялагдал болгож үзүүлэхгүй|
|Realtime|PostgreSQL logical stream, RLS, JS coalescing ба cleanup. Hosted WebSocket хүргэлт UNVERIFIED. Polling нөөц замтай|

Өрөөний код хуваалцах боломж нь шууд friend inbox урилга биш. In-room rematch, багийн бүрэлдэхүүн сонголт, team conquest, удаан ачааллын туршилт үлдсэн. Тусдаа туршилтын серверийн Auth, шууд WebSocket-оор 1v1 урсгалыг давтахаас өмнө бүрэн баталгаатай гэж үзэхгүй.

---

## 3.0 архив

# Multiplayer test report

**Local integration passed. Live multiplayer verification pending.** This run exercised the application in up to six isolated Microsoft Edge contexts on one Windows machine. It used synthetic UUIDs and fresh in-memory PGlite databases with the repository migrations. No production users, hosted database, mail delivery or secrets were used.

## Method and scope

The two Node scripts beside this checkout in `../audit-evidence/battle/` start the local server on loopback ports 55932 and 55933. Run `node ../audit-evidence/battle/multi.mjs` then `node ../audit-evidence/battle/connections.mjs` from the repository on the audit machine. The scripts use the local Playwright installation and Edge path. Their JSON logs and screenshots are local evidence, outside source control.

Each browser context has separate storage. The harness replaces the cloud transport, injects an authenticated session and runs each RPC with the corresponding PostgreSQL role and subject. UI actions use the real community module. The test driver reads the answer key directly from the isolated fixture to choose a deterministic winning side. Browser question objects are checked for a leaked correct field and responses for fixture authentication IDs. Network calls outside the test server and service workers were blocked. Identity provider sign-in, refresh tokens, PostgREST, real network latency and cross-device operation remain unverified. Offline testing exercises the browser's connectivity event and screen recovery. The local function bridge bypasses network transport.

## Observations

| Flow | Observed local result |
| --- | --- |
| Social | User B enabled code lookup. A found B, requested friendship and challenged B after approval. Decline, re-request, removal, block and unblock ran separately. An invitation attempted by the blocked player failed at the RPC boundary. |
| Casual | B accepted the invitation. Both readied and answered five synchronized rounds. A won 5–0. One finished match was stored and both ratings stayed at 1000. The rematch invitation was declined. |
| Ranked | The queue paired A and B. A second 5–0 produced Elo 1012 and 988. Reload showed 1012 for A. The only ranked reward checked here was rating. No independent XP or currency award was observed. |
| Rooms | The host issued a private code for each of duel, group, team and study. Three questions with 45 seconds per question ran in every room. Team A won 6–0 in 2v2 and 9–0 in 3v3. Each A member scored 3 and each B member scored 0. All participants reached the results screen. |
| Recovery | A reloaded during a duel. B went offline and online. B also reloaded during 2v2 and completed the match. Cancelling a lobby as host produced one expected unavailable response on the other device and returned it to the join form. |
| Deadlines | The test moved invitation and active deadlines into the past in SQL. Both screens returned to matchmaking. Duplicate, future and stale round submissions were rejected. One answer row remained after the duplicate and future submissions. |
| Conquest | A selected district 1, B accepted and forfeited after both readied. The map reported A's ownership. The database stored A's player code, revision 1 and active protection. See the database audit for settlement and revision validation. This browser run did not exercise two simultaneous claim transactions or home upgrades. |
| Leagues | Opened global, friends, quarterly wins and territories tabs. Screenshots show navigation with fixture data. Public profile disclosure, weekly challenge rollover and production ranking accuracy require separate checks. |

## Findings and changes

1. Reloading during team play lost the room in the original client. The second browser displayed the join form while three others were playing. The client now remembers the room code in session storage scoped to user and route and requests authorized room state after reload. Stale room codes are cleared on an unavailable response. Closed-room feedback stays on the lobby instead of obscuring answers in the next round.
2. The room readiness button previously toggled on each request. The client now sends an explicit desired value. The start button requires eligible teams and ready participants. The UI calculates outcomes from server-returned scores and presents individual contributions.
3. Polls could replace the current form or apply across a route change. The client invalidates old responses, preserves draft fields on updates and clears snapshots on disconnection. Match history shows rating deltas and settlement flags returned by the server. Capture feedback respects reduced motion.
4. The app uses polling. Realtime delivery ordering is inapplicable to this path. PGlite serializes transactions, so multiple browser contexts do not establish concurrent lock safety on a hosted PostgreSQL server.

## Evidence and release gaps

- `report.json` records 12 successful checkpoints with no uncaught browser errors or unexpected RPC errors. `connections.json` records six additional checkpoints. Its host-cancellation check consumes the expected unavailable error explicitly.
- Screenshots include `duel-mobile.png`, `duel-history.png`, `conquest.png`, `team4.png`, `team6-mobile.png`, `study2.png`, `active-team-320.png` and `active-team-desktop.png`. Full-page screenshots taken after scrolling can show a displaced sticky header. Use the active-team captures for the top-of-page layout.
- Custom rooms support code sharing, mode, question count and timer. In-room friend invitations, topic and difficulty selection, ranked room settings and an in-room rematch were unavailable. Direct friend challenges and rematch invitations use the duel flow.
- Before public release, repeat with real staging accounts on separate devices, verify authorization and concurrent ownership changes on PostgreSQL, and check protection expiry, cosmetic persistence and reward behavior against the intended product rules.
