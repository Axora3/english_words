# 3.1 · нээлттэй саад

1. **Hosted Auth.** Тусдаа төсөл, бодит email verification, reset, expired session, login → learn → backup → restore, logout, account switching, deletion, JWT эрхийг бүрэн E2E шалгаагүй.
2. **Realtime.** PostgreSQL 17.12 дээр concurrency, 17 lock wait, pgoutput ба RLS шалгагдсан. Hosted subscriber, gateway rate limit, network failure, нэгэн зэрэг олон өрөөний ачаалал, PITR сэргээх туршилт үлдсэн.
3. **Шагнал.** Зөвхөн серверийн turn-ийг account XP, currency-д тооцдог. Төхөөрөмжийн эд зүйл, офлайн XP автоматаар account-д шилжихгүй. Бүх улирлын cross-device reward, team conquest, найзын өрөөний inbox урилга, in-room rematch, league rollover дутуу.
4. **Сургалт.** A1–C1 нь баримжаа. Гэрчилгээ албан ёсны биш. Timed quiz, memory pairs, бүх хэрэглэгчийн импортод тусгай зураг, урт хугацааны төлөвлөлт дутуу.
5. **Гадаад үйлчилгээ.** AI provider байхгүй. Scripted conversation ба текстэн зөвлөмжийг AI гэсэн нэрээр үзүүлээгүй. Бодит яриа ба дуудлага, утас, Scriptable, screen reader хүлээгдэнэ.
6. **Дизайн ба performance.** Гурван нэмэлт reference алга. Lighthouse mobile Brotli LCP 2.69s, INP болон field telemetry батлагдаагүй.
7. **GitHub.** main хамгаалалттай биш. Админ эрх батлагдаагүй. Remote, тохиргоо, production-д өөрчлөлт хийгээгүй.

Өмнөх тайлангийн хаагдсан хязгаарлалтыг доор зөвхөн түүх болгон хадгалсан.

---

## 3.0 архив

# Үлдсэн эрсдэл

Дараах найман бүлэг нь нээлттэй баталгаажуулалт ба боломжийн зөрүү. Илэрсэн найман production алдаа гэсэн утгагүй.

1. **Auth ба privacy.** Staging бүртгэл, login, refresh, token хүчингүй болгох, хэрэглэгч солих, shared browser цэвэрлэх, cloud нөөц сэргээх, profile privacy бүрэн шалгаагүй. Local journal, notebook, rabbit болон widget нь үндсэн cloud backup-тай ижил хүрээгүй. LocalStorage дээр нэг мөчийн бичилт бүрэн атомик биш.
2. **Database.** Нэг PGlite холболт. Жинхэнэ Postgres contention, тусдаа transaction, RLS gateway, global lock ачаалал, expired room purge, PITR болон бие даасан restore хүлээгдэнэ.
3. **Multiplayer.** RPC төлөв уншилттай. Hosted network latency, realtime channel эрх, custom topic, difficulty, өрөө рүү найз урих, team conquest, бүлгийн rematch болон хамгаалалт дуусах үеийн бодит clock туршилт дутуу.
4. **Economy.** 50 XP тутамд түвшин, 5 XP тутамд зоос. Эхний 100 XP босго 20 зоостой тэнцэнэ. Худалдан авалт суралцах XP-г хасахгүй. Байшин, inventory локал. Төхөөрөмжийн өгөгдөлд ranked шагнал олгохгүй. Серверийн Elo ба газар тусдаа. Verified XP writer, нийтлэг reward ledger, currency sink ба улирлын баланс, нэгэн зэрэг худалдан авалтын cross-device баталгаа дутуу.
5. **Сургалт.** A1–B1 баримжаа, бүрэн ахисан placement дутуу. Бүх үг зураггүй, төлөвлөгөө богино хугацааных. AI provider болон production endpoint байхгүй. Дуу таних нь дуудлага үнэлэх оноо биш.
6. **Дизайн ба төхөөрөмж.** Нэмэлт гурван зураг, биет төхөөрөмж, жинхэнэ дуу, screen reader, Safari, Firefox, хэвтээ байрлал, бүх animation болон dialog-ийн гараар хийсэн хяналт үлдсэн.
7. **Чанар ба хурд.** 67 root JS/MJS syntax тэнцсэн, статик харьцангуй from-import графт цикл олдоогүй. Том модулиуд grammar-data, app, i18n, learning-3-ui. Динамик import, dead code, ашиглаагүй зураг, бүх translation, duplicate салаа, listener/timer leak-ийг бүрэн үгүйсгээгүй. Lint/typecheck script, Lighthouse, INP, field metrics, удаан ачааллын тест дутуу.
8. **Release.** main protected=false гэж нээлттэй API харуулсан. Хэрэглэгчийн admin/write эрх ба ruleset бүрэн батлагдаагүй. CI, нөөц, сэргээх давтлага, хүний review, тусдаа зөвшөөрөл шаардлагатай.
