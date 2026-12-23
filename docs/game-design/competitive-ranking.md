# Competitive ranking

Every arena player starts at 1000. Ranked matchmaking pairs players within 200 points and excludes repeat ranked opponents for one hour after settlement. The shared five-question deck mixes vocabulary and grammar. A correct answer earns one point. Each round has a 20-second window in ranked play or 90 seconds in casual play. Ties stand. Response speed awards no bonus.

PostgreSQL uses Elo with K = 24. For ratings A and B the expected score of A is 1 / (1 + 10^((B − A)/400)). The actual outcome is 1, 0.5 or 0. The actual score minus the expected score, multiplied by K and then rounded, changes A's rating and the opposite change applies to B. At equal ratings, a win is worth 12 and a tie leaves ratings unchanged. The match stores the signed change and completion time. A disconnect preserves submitted answers and unanswered rounds expire. An active forfeit or block awards the win to the opponent. Cancelling before both players are ready carries no penalty.

Ranked results drive the opt-in rating list returned by ew_community. Local XP and owned items cannot affect Elo. Direct challenges, territory matches and room competitions never change rating. There is no scheduled promotion, demotion payout or seasonal rating reset in this migration. Leaderboard inclusion depends on an enabled leaderboard profile and a completed ranked game.

Before launch, calibrate the initial rating, K and matching window with real match data. The small question pool makes repeated memorization possible and the fixed rating window can lead to long waits for sparse queues.
