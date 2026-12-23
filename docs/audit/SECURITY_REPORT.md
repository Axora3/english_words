# 3.1 · хамгаалалтын өөрчлөлт

Локал орчинд өмнөх S1–S5 regression-ийг хадгалсан. Нээлттэй Critical эсвэл High эрсдэл энэ туршилтаар батлагдаагүй. Hosted орчны эрсдэлийг бүрэн хаагаагүй.

- **Бүртгэл.** Шинээр signup, PKCE recovery event-ийн дараалал, redirect-аас code цэвэрлэх, нууц үгийн byte хязгаар нэмэв. Login болон registration UI test ба redirect contract тэнцсэн. Жинхэнэ шуудан, токен сэргэлт, logout ба shared browser cache тусгаарлалт хүлээгдэнэ.
- **Өгөгдөл.** Шинэ гурван private economy table RLS-тэй. Хувийн function execute эрхийг хориглоно. Нийтийн signal table зөвхөн эзэнд SELECT. Өмнөх public table тоолох тестийг яг зургаан нэр болон RLS-ийг тус бүр шалгадаг болгосон. Дотоод schema, grants, search_path, guest, бөглөөд илгээсэн хуурамч item, owner, invalid selection, duplicate settlement ба rollback тест тэнцсэн.
- **Шагнал.** Client score оролт авдаггүй. Сервер turn, participant, зөв хариулт, хугацаа, UTC өдрийн давхардал шалгана. Нэг минутанд 60 хүсэлтийн шалгалт, асуулт тутам өдөрт нэг оролдлого. Алдаатай transaction буцдаг тул энэ тоолуурыг gateway abuse control гэж тооцоогүй. Нэмэлт hosted rate limit шаардлагатай.
- **Realtime.** CSP зөвхөн Supabase-ийн HTTPS болон WSS домэйныг гаднаас зөвшөөрнө. Шинэ subscription owner-оор шүүж, давхардлыг нэгтгэнэ. Хуудас солих ба logout үед салгана. UI-д өгөгдлийг дохионоос авч оноо бодохгүй. DB publication ба RLS туршсан, hosted JWT subscriber үлдсэн.
- **Build.** esbuild-ийг dev dependency-д хувилбараар тогтоосон. npm audit 0. Source, migration, тест, баримт бичгийн нууцын хэв шинжийн scan хийсэн. Энэ нь Git түүх болон үл таних token-ий баталгаа биш. Шахсан assets нь нийтэд нээлттэй CSS/JS/HTML. config.js-д service role key зөвшөөрөхгүй.

[Бодит PostgreSQL туршилт](CONCURRENCY_TEST_REPORT.md) · [Supabase](SUPABASE_INTEGRATION_REPORT.md)

---

## 3.0 архив

# Хамгаалалт ба нууцлал

Зөвхөн төслийн эх, дотоод browser, синтетик өгөгдөл бүхий PGlite, dependency audit ашиглав. Hosted халдлагын туршилт хийгээгүй. Батлагдсан нээлттэй critical/high олдвор энэхүү хүрээнд байхгүй. Бүх эрсдэлийг хаасан баталгаа байхгүй.

|Хяналт|Нотолгоо ба үлдсэн эрсдэл|
|---|---|
|Session, authentication|S1–S3. Хуучин fetch дуусах, эхний upload дундах засвар, нөөцийн эзэн, quota-г fake API дээр туршсан. Эхэлсэн алсын write-ийг session солиход буцааж чадахгүй. Бодит token expiry, refresh, logout болон session солих E2E үлдсэн.|
|Эрх, IDOR, RPC, RLS|database, arena тестээр role ба subject тусгаарлаж, дотоод хүснэгт, функц, search_path, invitation, block, буруу оролцогч, хариултын төлөвийг шалгав. JWT gateway болон production ACL, Realtime channel UNVERIFIED.|
|SQL, XSS, оролт|RPC параметр, хадгалсан нэр escape хийх, import preview, merge, backup validation, эвдэрсэн note болон receipt-ийн тест бий. Бүх HTML sink, SQL салаа болон дурын файлд бүрэн баталгаа өгөөгүй.|
|CSP, CORS, client key|CSP script self, Supabase HTTPS connect, dev assistant origin ба provider шалгалт, S5. Live response headers, public ingress rate limit, hosted CORS үлдсэн. Нийтийн config-д service role, secret эсвэл URL credential хэрэглэхгүй.|
|Давталт ба зэрэгцээ үйлдэл|Revision, давтан хариулт, stale round, forfeit, settlement, шагналын давхардлын тест тэнцсэн. PostgreSQL-ийн тусдаа холболт, идэвхтэй тоглолтын үеийн block, өндөр ачаалал үлдсэн.|
|Хадгалалт|S4. SW нь статик shell хадгална. Browser storage нь origin-д нээлттэй, шифрлэсэн сейф биш. Төхөөрөмж дээр үлдээх сонголт, guest progress, хуучин presync, хувийн тэмдэглэл, auth client-ийн session хадгалалт ба устгах бодлогыг shared-device туршилтаар батална.|
|Нийтийн өгөгдөл|Fixture-ийн auth ID, хариултын түлхүүрийг browser response-д шалгасан. Имэйл, journal, raw history, consent, блоклосон хэрэглэгчийн харагдацын бүх hosted төлөвийг давтана.|
|Dependency ба secret|npm audit --audit-level=high анхны lockfile дээр 0, dependency өөрчлөгдөөгүй. review.mjs нь файлын нэр, key, token, JWT, GitHub URL, private key хэлбэр хайна. Утгыг хэвлэхгүй. Энэ нь бүх түүх, орчны хувьсагч, үл мэдэгдэх нууцад баталгаа өгөхгүй.|

Дэлгэрэнгүйг [SQL](DATABASE_AUDIT.md), [засвар](REMEDIATION_LOG.md), [хязгаарлалт](KNOWN_LIMITATIONS.md)-аас үзнэ үү. Тусдаа эрхтэй staging identity ашиглан өгөгдөл солигдохгүйг давтан батлахаас өмнө нийтийн нээлтийг хойшлуулна.
