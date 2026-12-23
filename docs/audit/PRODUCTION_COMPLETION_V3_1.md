# English Words 3.1 · NOT READY

**Дотоод туршилт тэнцсэн. Нийтийн нээлт хоригтой хэвээр.** Үндсэн ахиц нь серверийн XP ба гэрийн худалдан авалт, бодит PostgreSQL-ийн зэрэгцээ шалгалт, суралцах 7 өдрийн төлөвлөгөө, browser-ийн офлайн шинэчлэлт. Supabase-ийн бодит нэвтрэлт, hosted subscriber, физик төхөөрөмж, сэргээх нотолгоог локал үр дүнгээр орлуулаагүй.

## Өмнөх ба одоогийн төлөв

|Үзүүлэлт|3.0|3.1|
|---|---|---|
|VERIFIED / PARTIAL / IMPLEMENTED — UNVERIFIED / BLOCKED|10 / 54 / 4 / 2|15 / 49 / 4 / 2|
|Node|117 → 129|150/150, шинээр 21, fail 0, skip 0|
|DB ба arena, economy дэд багц|23 PGlite|34 PGlite буюу 23 + 3 + 8, нийт 150-д багтсан|
|Жинхэнэ PostgreSQL|Нэг процессын PGlite|17.12, 9 migration, 12 backend, 7/7 бүлэг, 17 lock wait|
|Browser|18 multiplayer, 22 learning|18/18 multiplayer, 29/29 learning, 4/4 economy|
|Харагдац|2232 layout, axe 0|2232 layout, 124 axe шалгалтад 0 зөрчил|
|Production build|90 файл|19 precache файл, fbf648ab7ed6, cloud config идэвхгүй|
|Browser offline ба SW update|Edge, worker unit|Chrome, Edge, Chromium, Firefox, WebKit|
|Үнэлгээ|Feature 53, security 60, economy 60, deployment 40|Feature 56, security 80, economy 80, deployment 40|
|Нууцлал|Сессийн 3 өгөгдөл хамгаалах засвар|PKCE, signal RLS, ownership, purchase replay, UTC болон rate limit тест. Hosted эрсдэл үлдсэн|
|Саад|Native concurrency, XP writer, hosted Auth, device, AI|Native ба verified practice локал хүрээнд хаагдсан. Hosted Auth, device, AI, recovery, reference хүлээгдэнэ|

## Хийсэн өөрчлөлт

- **Суралцах.** Суурь 8 асуултаа хадгалж B2, C1 нэмэлт сорил, зорилго ба гүйцэтгэлд тулгуурласан төлөвлөгөө нэмэв. 30 үг, 9 өгүүллэгийн зураг, synonym, antonym, spelling, weekly report export, дүрмийн түвшний албан бус гэрчилгээ. Provider байхгүй үед scripted ба бичгээр үргэлжлүүлэх хувилбар. Физик аудио UNVERIFIED.
- **Бүртгэл.** Signup, баталгаажуулах холбоос, recovery төлөв нэмэв. Бодит Auth provider-гүй учраас имэйл хүргэлт, reset, refresh, shared-device E2E батлагдаагүй.
- **Эдийн засаг.** Туулайн хэсэг → Бүртгэлийн гэр → Дэлгүүр → Онлайн дасгал. Нэг зөв turn 15 XP ба 3 зоос. Худалдан авалт XP-г хасахгүй. Account болон төхөөрөмжийн гэр тусдаа. Энгийн үгийн ахиц ranked шагнал үүсгэхгүй.
- **Тоглолт.** Оролцогчийн refresh signal ба polling, серверийн capture шийдвэр, сэдэв, түвшин, урилгын код хуулах, weekly battle count нэмэв. Бодит PostgreSQL дээр давхар хариулт, settlement, тасарсан backend, тэнцээ, эзэмшлийн давхцал, rollback, худалдан авалт шалгав.
- **Гүйцэтгэл.** esbuild, module preload, Brotli sidecar, кэшийн багц. Lighthouse mobile 94/100, Accessibility 100/100 нь зөв MIME ба Content-Encoding ашигласан үед. 2.69 s LCP босго хангаагүй. INP хэмжээгүй. Хост шахалт өгөхгүй бол эдгээр оноо хамаарахгүй.

## Илэрсэн алдаа ба давтан шалгалт

Public table тоо нэмэгдсэн тул хуучин таван нэрд шинэ хүснэгтийг нэмж, RLS шалгалтыг нэр тус бүрээр хадгалсан. 40 асуулттай болсны дараа 80 хүсэлт нэг минутын 60-ын хамгаалалтад хүрч эхний full suite 149/150 болсон. Зөвхөн тестийн цагийн цонхыг шилжүүлж, UTC өдөр, XP cap ба серверийн limit өөрчлөөгүй. Дараалсан full suite 150/150. WebKit эхний оролдлогод navigation timeout, хоёр удаагийн давталт тэнцсэн. Chromium-ийн update туршилтыг тухайн registration дээр waiting төлөвөөр нь хүлээдэг болгосон.

## Нотолгоо ба шийдвэр

[70 мөрийн матриц](FEATURE_MATRIX.md) · [17 үнэлгээ](RELEASE_READINESS.md) · [Security](SECURITY_REPORT.md) · [Supabase](SUPABASE_INTEGRATION_REPORT.md) · [Native](CONCURRENCY_TEST_REPORT.md) · [Multiplayer](MULTIPLAYER_TEST_REPORT.md) · [Visual](VISUAL_QA_REPORT.md) · [Performance](PERFORMANCE_REPORT.md) · [Төхөөрөмж](DEVICE_TEST_CHECKLIST.md) · [Гараар хийх алхам](USER_SETUP_REQUIRED.md) · [Хязгаарлалт](KNOWN_LIMITATIONS.md) · [PR ба гаргалт](DEPLOYMENT_PLAN.md) · [Буцаах](ROLLBACK_PLAN.md).

Локал нотолгоо [audit31 архив](../../../audit31/evidence-3.1.zip)-т бий. Эцсийн файл нь regression.log, native-final.log, layout-final.log, build.log, audit.log болон after/lighthouse-br.json. Өмнөх туршилтын завсрын файл тусдаа хадгалагдсан. Төслийн verification-before-completion, accessibility, frontend-design зааврыг өмнөх аудиттай үргэлжлүүлэн ашиглав.

Эхлэхэд local b6c502b, origin 9f9cb91, салбар feat/supabase-pwa. Энэ ажлыг локал commit болгон бэлтгэв. Remote push, PR, merge, settings өөрчлөлт, production migration, deployment болон төлбөртэй үйлчилгээ хийгээгүй. Эзэмшигчийн хийх эхний ажил нь тусгаарлагдсан Supabase төсөл, баталгаажуулах имэйл бүхий туршилтын данс болон физик төхөөрөмжийн шалгалт.
