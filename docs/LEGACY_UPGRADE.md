# English Words 3.1 legacy release

The offline generator in tools/legacy-upgrade.mjs targets the unversioned five-table community installation only. Fresh projects keep the original nine migrations. Do not run the ordinary migration push against an unversioned community database.

## Before any change

- Obtain explicit migration approval. Verify the target project, schema, grants, function definitions, migration history and presence of the device check. Stop if they differ from the rehearsed database.
- Pause old client writes, especially ew_sync_profile, throughout the cutover. Take a fresh protected backup after pausing. Verify restoration, identity references and row equality in isolation. The five-table snapshot covers application rows only. It cannot recreate Auth, storage, secrets or platform settings.
- Run `node tools/legacy-upgrade.mjs` offline to review the SQL. The tool only prints SQL. It has no credentials and never connects. Do not pipe directly to a database. Inspect the generated transaction, including the baseline history entries, before use. Require a stop-on-error session. Rehearse on an isolated copy with the final COMMIT replaced by ROLLBACK, then test the full transaction on the copy.
- The first migration already exists in the legacy installation. The transaction applies migrations 2–9 and records the nine versions. It leaves the original tables in place and snapshots the signed sum of the old coin ledger once per account into a private opening balance. Future earnings and purchases use the new economy. Legacy XP remains in the old stats table and is not treated as verified new study-turn XP. Do not run two live reward systems after cutover.
- Check device refusal, explicit account-bound transfer, old device refusal, privacy, opening balances, duplicate purchases, history and Realtime publication before enabling writes. A failed transaction must be rolled back. After commit, do not replay the migration or restore over live writes. Isolate writes and reconcile changes with a verified recovery copy under a separate approved recovery plan.
- Obtain separate approvals for merging main and deploying. Check automatic deployments before merging. Set the production public URL and publishable key separately. Never promote a build configured for staging.
