# Гаргалтын төлөвлөгөө

## PR төсөл

**Title** — Fix English Words 3.0 sync isolation, arena integrity and offline learning regressions

**Source** — feat/supabase-pwa → **Target** — main

**Description**

Protect account transitions and recovery copies, narrow cache and development server scope, preserve placement and personal learning edits, validate inventory, restore multiplayer room state and improve keyboard and small-screen layouts. Apply the additive integrity migration before enabling updated room clients. The local suite passes with PGlite and simulated identities. Hosted concurrency, authentication, live audio, device coverage and recovery drills remain release blockers.

## Гүйцэтгэх дараалал

- [ ] GitHub эрх бүхий эзэмшигч main ruleset, review, CI, force push хоригийг батална. Нээлттэй API protected=false. gh нэвтрээгүй. Тусдаа зөвшөөрөл ирсний дараа энгийн push, PR нээнэ.
- [ ] Тусгаарлагдсан staging-д production хэрэглэгчийн мэдээлэлгүй fixture ашиглана. Одоогийн asset, config, функц, grants, schema, ownership ба receipt-ийн snapshot авч, сэргээж туршина.
- [ ] Шинэ болон өмнөх хувилбараас шилжих замыг туршина. supabase/migrations дарааллаар, сүүлд 20261222000100_english_words_integrity.sql. SQL өөрчлөлтийг transaction дотор шалгана.
- [ ] Staging-д зөвхөн public config ашиглана. npm ci, npm test, npm run build, audit, secret scan, diff --check хийнэ. Одоогийн локал dist нь cloud идэвхгүй тул шууд нийтлэхгүй.
- [ ] Auth, signout, role, хоёр данс, зэрэгцээ transfer ба purchase, receipt давталт, offline merge, backup restore, PWA update, device checklist, алдааны хяналт тэнцэнэ.
- [ ] Reviewer үлдсэн scope, privacy, original reference, feature flag, rollback owner-ийг батална. Merge ба production deployment-д тус тус зөвшөөрөл авна.
- [ ] Хязгаарлагдсан гаргалтаас эхэлж, login, sync failure, duplicate settlement, latency, client crash, хуучин SW хэрэглэгчийг хянана. Хувийн тайлбар, journal, token логлохгүй. Доголдолд [буцаана](ROLLBACK_PLAN.md).

Энэ файл PR үүсгээгүй. Remote өөрчлөлт хийгээгүй.
