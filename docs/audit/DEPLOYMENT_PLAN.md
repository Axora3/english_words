# 3.1 · гаргалтыг түр хойшлуулсан

**PR draft** — Complete verified practice, account inventory, arena updates and learning flows

feat/supabase-pwa → main. Extend the existing application with server-validated practice, private purchases and equipment, participant refresh signals and configurable room decks. Improve registration and recovery, learning plans, illustrated stories and offline production delivery. Native PostgreSQL and browser regressions pass locally. Hosted identity, subscriber authorization, real devices and recovery drills remain required.

- [ ] Public GitHub API-д Axora3/english_words нь public, main protected=false, main-д үйлчлэх branch rules 0. GitHub CLI-д эрх батлагдаагүй. [GitHub-ийн тайлбар](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches)-аар public repository-д Free дээр хамгаалалт боломжтой. Бодит plan ба хэрэглэгчийн admin эрх UNVERIFIED. PR, required review, шаардлагатай CI, force push ба deletion хоригийг эзэмшигч тохируулна.
- [ ] Шинэ staging, тусгаарлагдсан өгөгдөл, snapshot ба restore. Өмнөх 6 migration дээр 20261223000100_economy, 20261223000200_arena_refresh, 20261223000300_room_topics гэсэн дарааллаар нэмнэ. Өмнөх client-ийн RPC дуудагдаж буйг шалгана.
- [ ] npm ci, npm test, node tests/native-postgres.mjs (тусдаа dependency-г [энд](CONCURRENCY_TEST_REPORT.md) үзнэ), npm run build, npm audit, нууцын scan. dist-ийг дангаар нь ашиглана. Үйлдвэрлэлийн runtime нь Node dev серверээс тусдаа. Хост .br дэмжвэл Accept-Encoding шалгаж Content-Encoding: br, Vary: Accept-Encoding, эх файлын MIME-ийг тааруулна. Энгийн client-д шахаагүй файлыг өгнө.
- [ ] Hosted Auth, хэрэглэгч тусгаарлалт, Realtime, сэргээх дасгал, хоёр төхөөрөмж, принтер/гэрчилгээ, notification, AI consent шалгана. Дутуу scope-ийг эзэмшигчтэй шийднэ.
- [ ] Тусдаа зөвшөөрөл хүртэл push, PR, main merge, deployment хийхгүй. Одоогийн build cloud тохируулгагүй.

---

## 3.0 архив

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
