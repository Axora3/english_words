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
