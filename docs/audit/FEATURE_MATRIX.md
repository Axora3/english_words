# English Words 3.1 · 70 боломжийн өөрчлөлт

Хүснэгтэд гол саадыг нэг кодоор ангиллаа. I — дутуу хэрэгжилт, B — эвдэрсэн хэрэгжилт, T — тестийн хамрах хүрээ, E — гадаад холболт, P — биет төхөөрөмж, D — эх зураг. B ангилалд үлдсэн батлагдсан эвдрэл илрээгүй. U нь бие даасан DB баталгаа тооцоогүй. VERIFIED зөвхөн нэрлэсэн локал хүрээнд хүчинтэй. Өмнөх статус, 13 тэнхлэг, бүх дэд шаардлагыг дор эхээр хадгалсан. Шинэ дүнг энэ эхний хүснэгтээс харна.

Тестийн нэр нь tests/*.test.mjs багц эсвэл audit31/ доторх шалгалт. Browser баганад after/layout-mn.json болон layout-en.json дахь route, L нь learning/results.json, M нь battle/report.json ба connections.json, E нь economy31/report.json, F нь flow.log ба chromium.log. Route дангаараа зөвхөн харагдацын шалгалт. PG нь native-final.log болон тус тусын SQL тестийн хамтарсан нотолгоо, feature бүрийг hosted орчинд шалгасан гэсэн үг биш. Ангиллын код болон үлдсэн ажлыг хамтад нь уншина.

|ID|Нэр|3.0|3.1|Шалтгаан|Өмнөх асуудал ба хүрээ|Өөрчлөлт|Тест|Browser|Database|Үлдсэн ажил|
|---|---|---|---|---|---|---|---|---|---|---|
|1|Full UI/UX redesign|PARTIAL|PARTIAL|D|Шинэ дэлгэцүүдийг хуучин бүрхүүлд холбов. Гурван шинэ concept дутуу.|Шинэ зураг, үйлдвэрлэлийн багц, 62 дэлгэцийн давталт||dashboard|U|3 concept ба гар харьцуулалт|
|2|Onest typography|VERIFIED|VERIFIED|-|fonts.css, WOFF2, IPA fallback, PWA cache|Onest WOFF2, IPA ба CSP хэвээр|pwa|dashboard|U|—|
|3|Original branding|VERIFIED|VERIFIED|-|shell.js дахь SVG үсэг, icon.svg|SVG лого хэвээр||dashboard|U|—|
|4|Custom illustrations|PARTIAL|PARTIAL|D|10 үгийн дүрслэл, бүс нутаг, байшин, өрөө, 14 эд зүйл. Бүх үг тусгай зураггүй.|30 үг, 9 өгүүллэгт тусгай дүрслэл||details/1|U|Шинэ дэлхийн reference|
|5|Living Rabbit Companion|PARTIAL|PARTIAL|T|Мэндчилгээ, нэр, төлөв, идэвхгүй үе, хичээл дэх дүр|Achievement үед баярлах үйлдэл холбов|rabbit-world|rabbit + L|U|Бүх бодит үйлдлийн зураглал|
|6|Rabbit animation|PARTIAL|PARTIAL|D|Аудио, микрофон, амралтын төлөв. Алхах, байшин засах хөдөлгөөн дутуу.|Баталгаатай capture, буруу draw reaction засав|rabbit-world|rabbit|U|Бүх pose, хөдөлгөөний харааны хяналт|
|7|Rabbit customization|PARTIAL|PARTIAL|E|Нэр, ороолт, өмсгөл, төрх, орчин|Account home өмсгөл, төхөөрөмжийн хувилбарыг салгав|rabbit-world, economy|rabbit + E|PG economy|Hosted login солих|
|8|Rabbit Room|PARTIAL|PARTIAL|E|5 өрөө, хана, шал, 3 байрлал. Чөлөөтэй чирэх боломж дутуу.|Хана, шал, өрөөний байрлалыг эзэмшлээр шалгана|rabbit-world, economy|rabbit-room + E|PG economy|Hosted дахин нэвтрэлт|
|9|Rabbit Shop|PARTIAL|PARTIAL|E|14 эд зүйл, урьдчилан харах, батлах, давтан худалдан авалтыг хориглох|Сервер үнэ, үлдэгдэл, давхардал шалгана|rabbit-world, economy|rabbit-shop + L|PG economy|Hosted checkout|
|10|Inventory|PARTIAL|PARTIAL|E|Хэрэглэх, тайлах, байрлуулах. Зөвхөн төхөөрөмж дээр.|Receipt, wear, байрлал ба устгалын хамгаалалт|rabbit-world, economy|inventory + L|PG economy|Хоёр бодит төхөөрөмж|
|11|Learning World A1–C1|PARTIAL|PARTIAL|I|5 бүс, 100 хичээл, үгийн явц, zoom. Газрын зам, тусгай төгсгөлийн сорил дутуу.|Таван бүсийн regression, шинэ үгийн зураг|rabbit-world|world|U|Газрын зам, бүсийн төгсгөлийн сорил|
|12|Visual Memory 2.0|PARTIAL|VERIFIED|-|Үг, зураг, дуу, өгүүлбэр, төсөөлөл, сэргээн бичих. Тусгай зурагтай 10 үг.|Бүх 30 үг зурагтай, сэргээх дасгалын локал шалгалт|learning-3|details/1|U|—|
|13|Smart Review|PARTIAL|PARTIAL|T|learning-3.js дэх smartQueue ба үндсэн reviewWord|Ахицад суурилсан дарааллыг 7 хоногийн төлөвлөгөөнд ашиглав|learning-3|learning3/smart|U|Урт хугацааны review чанар|
|14|Placement Test|PARTIAL|VERIFIED|-|8 асуулт, A1–B1 баримжаа. Ахисан түвшний үнэлгээ дутуу.|Суурь 8 асуулт, сонголттой B2–C1 сунгалт, сэргээх|learning-3|learning3/placement + L|U|—|
|15|Personal Learning Plan|PARTIAL|PARTIAL|I|Минут, давтах үг, хичээл, ярианы санал. Зорилго тус бүрийн урт хугацааны төлөвлөгөө дутуу.|Ахицад суурилсан 7 өдрийн хуваарь|learning-3|learning3/plan + L|U|Урт хугацааны зорилго|
|16|Story Mode|PARTIAL|VERIFIED|-|9 эх, утга, асуулт, зөв хариултад нэг удаа 20 XP. Тус бүрийн нүүр зураг дутуу.|9 өгүүллэгийн зураг, нэг удаагийн XP, давтан шалгалт|learning-3|learning3/stories + L|U|—|
|17|Listening Stories|IMPLEMENTED — UNVERIFIED|IMPLEMENTED — UNVERIFIED|P|Бүтэн эх, өгүүлбэр, хурд, transcript. Бодит төхөөрөмжийн дууг шалгах шаардлагатай.|Сонсголын хэсэг, transcript хэвээр|learning-3|learning3/stories|U|Биет аудио|
|18|Daily Journal|VERIFIED|VERIFIED|-|Огноо, ноорог, сэтгэл санаа, хайлт. Хувийн бичлэг төхөөрөмж дээр.|Хувилбарын зөрчил, нооргийн regression|learning-3|learning3/journal + L|U|—|
|19|Word of the Day|VERIFIED|VERIFIED|-|Өдрийн тогтвортой сонголт, дуудлага, дуртай үг|Дуртай үг, өдрийн сонголт давтав|learning-3|learning3/wotd + L|U|—|
|20|Vocabulary Games|PARTIAL|PARTIAL|I|8 төрөл. Илүү өргөн тоглоомын сан дутуу.|Synonym, antonym, spelling нэмсэн|learning-3|learning3/games + L|U|Хослол, хугацаатай хувилбар|
|21|Personal Notebook|VERIFIED|VERIFIED|-|Таг, хайлт, хичээлийн холбоос, засах, устгах|Засах, устгах, экспорт давтав|learning-3|learning3/notebook + L|U|—|
|22|Focus Mode|VERIFIED|VERIFIED|-|Таймер, түр зогсоох, үг сэргээн санах, тойм|Pause, үргэлжлүүлэх, дуусгах давтав|learning-3|learning3/focus + L|U|—|
|23|Voice Conversation|PARTIAL|PARTIAL|P|12 сэдэв, бичих, дуу таних, нэг удаагийн AI хүсэлт|Provider байхгүйг мэдээлж бичгээр үргэлжлүүлнэ|learning-3|learning3/dialogue + L|U|Бодит микрофон ба recognition|
|24|Speaking|IMPLEMENTED — UNVERIFIED|IMPLEMENTED — UNVERIFIED|P|Браузерийн recognition, текстээр хариулах. Бодит микрофон шалгаагүй.|Mic denied, бичгээр 2/2|speech, playback|speaking + L|U|Бодит танилт|
|25|Listening|IMPLEMENTED — UNVERIFIED|IMPLEMENTED — UNVERIFIED|P|Төхөөрөмжийн voice болон playback event. Сонсголын чанарыг батлаагүй.|Дуу эхлэх callback, тоглуулах зөвшөөрөл|speech, playback|practice|U|Физик гаралт|
|26|AI conversation adapter|BLOCKED|BLOCKED|E|Dev POST endpoint, зөвшөөрөл, хязгаар. Бодит provider дутуу.|Тохиргоогүй үеийн төлөв ба scripted fallback|learning-3|learning3/dialogue + L|U|Зөвшөөрөгдсөн AI provider|
|27|AI feedback adapter|BLOCKED|BLOCKED|E|Бичгийн зөвлөмжийн adapter, туршилтын provider. Hosted endpoint дутуу.|Дотоод зөвлөмж, зөвшөөрөл ба API тусгаарлалт|learning-3|writing|U|Provider болон hosted endpoint|
|28|XP|PARTIAL|PARTIAL|E|Суралцах event, давхардал хамгаалалт, өгүүллэгийн шагнал|Серверийн 5 минутын turn, зөв хариултад 15 XP|gamification, rabbit-world, economy|dashboard|PG economy|Зөвхөн баталгаатай practice, бүх offline XP биш|
|29|Levels|VERIFIED|VERIFIED|-|50 XP тутамд нэг түвшин|Өмнөх хувийн XP шатлалыг хадгалав|gamification, rabbit-world|profile|U|—|
|30|Earned currency|PARTIAL|PARTIAL|E|5 XP тутам нэг зоос, худалдан авалтын баримт|Баталгаатай XP-ээс зоос, зарлагыг баримтаар тооцно|gamification, rabbit-world, economy|rabbit-shop|PG economy|Hosted хэрэглэгч ба баланс|
|31|Rewards|PARTIAL|PARTIAL|I|Өдрийн XP, долоо хоног, улирлын тэмдэг. Онлайн шагналын дэвтэр дутуу.|Давхар claim, Elo, газрын шийдвэр тусдаа|gamification, rabbit-world, economy|challenges|PG economy|Бүх улирлын нэгдсэн ledger|
|32|Battle Arena|PARTIAL|PARTIAL|E|#arena, queue, invite, history, score|Realtime дохио ба RPC fallback|arena, database|arena + M|PG arena|Бодит WebSocket|
|33|1v1 battle|PARTIAL|PARTIAL|E|Хоёр Edge session, таван үе, серверийн оноо. Hosted Auth шалгаагүй.|Давхар хариулт, тасралт, тэнцээ, forfeit|arena, database|arena + M|PG arena|Hosted тоглолт|
|34|Choose opponent|PARTIAL|PARTIAL|E|16 тэмдэгтэй код, зөвшөөрөх, татгалзах, block|Opt-in кодын regression|arena, database|friends + M|PG arena|Hosted сесс|
|35|Friend challenge|PARTIAL|PARTIAL|I|Найзын жагсаалтаас урих. Дуугүй болгох сонголт дутуу.|Блок болон дахин урихыг шалгав|arena, database|friends + M|PG arena|Дуугүй болгох сонголт|
|36|Custom competition|PARTIAL|PARTIAL|I|Хувийн код, өрөөний нэр, төрөл, 3/5/10, 20/45/90 секунд. Нийтийн өрөө, сэдэв, CEFR дутуу.|Сэдэв, түвшин, 40 асуулт, урилгын код хуулах|arena, database|rooms + M|PG arena|Шууд invite ба in-room rematch|
|37|Group battle|PARTIAL|PARTIAL|E|Хүн бүрийн оноо, бэлэн төлөв, 6 хүртэл тоглогч|3 хүний FFA, refresh болон дохио|arena, database|rooms + M|PG arena|Hosted network|
|38|Team battle|PARTIAL|PARTIAL|I|2v2 болон 3v3 тэнцвэрийн дүрэм. хоёуланг туршсан. Багийн нэр, гишүүн сонгох дутуу.|2v2, 3v3 ба багийн бэлэн төлөв|arena, database|rooms + M|PG arena|Багийн нэр, гишүүн сонгох|
|39|Matchmaking|PARTIAL|PARTIAL|E|Casual, Elo ±200, дахин таарах хязгаар|Хоёр холболтын ranked queue|arena, database|arena|PG arena|Олон зэрэгцээ тоглогчийн ачаалал|
|40|Ranked and casual mode|PARTIAL|PARTIAL|E|Elo зөвхөн ranked, ижил асуулт, хугацааны хяналт|Elo settlement, casual draw, disconnect|arena, database|arena + M|PG arena|Жинхэнэ JWT|
|41|Permanent home|PARTIAL|PARTIAL|E|Хувийн байшин тусдаа хадгалагдана.|Хувийн home, газар болон device тусдаа|rabbit-world, economy|house|PG home|Account хоорондын hosted шалгалт|
|42|House upgrades|PARTIAL|PARTIAL|E|5 шат, 0/100/350/750/1500 XP|Серверийн XP босго ба tier шалгалт|rabbit-world, economy|house-upgrade|PG home|Hosted refresh|
|43|House customization|PARTIAL|PARTIAL|I|Дээвэр, өрөө, орчин. Нарийн фасадын сонголт дутуу.|DB тохиргоо, буруу байрлал хориглов|rabbit-world, economy|house|PG home|Нарийн фасад|
|44|Competitive house conquest|PARTIAL|PARTIAL|I|1v1 зөвшөөрөл, revision, эцсийн transaction. Багийн эзлэлт дутуу.|Зэрэгцээ шилжүүлэг, rollback, зөвхөн батлагдсан animation|arena, database|conquest + M|PG arena|Багийн эзлэлт, hosted|
|45|Territory map|PARTIAL|PARTIAL|D|5 дүрслэл, эзэн, найз, хамгаалалт. Том газрын зураг, довтолгооны хөдөлгөөн дутуу.|Төлөв, хамгаалалт, эзэмшлийн түүх|arena, database|conquest + M|PG arena|Тусдаа concept дутуу|
|46|Territory ownership|PARTIAL|PARTIAL|E|Ялагчийн эзэмшил, хуучирсан хүсэлт болон давхардлын шалгалт|Нэг revision дээр нэг шилжүүлэг|arena, database|conquest + M|PG arena|Hosted сесс|
|47|Territory protection|PARTIAL|PARTIAL|E|24 цагийн хамгаалалт, тэнцээний үед эзэн солигдохгүй|Хуучин owner, superseded receipt, түгжээ|arena, database|conquest + M|PG arena|Бодит хугацаа дуусах|
|48|Friends|PARTIAL|PARTIAL|I|Зөвшөөрөлтэй код хайлт, хүсэлт, цуцлах, устгах, блок. Урилгын холбоос ба хамтарсан сорил дутуу.|Request, reject, remove, block, refresh signal|arena, database|friends + M|PG arena|Урилгын холбоос|
|49|Public profile|PARTIAL|PARTIAL|I|Сонгосон нийтийн нэр, дүр, харагдах эсэх. Байшин үзэх ба амжилт сонгох дутуу.|Нэр, avatar зөвшөөрөлтэй, хувийн мэдээлэл тусдаа|arena, database|profile|PG arena|Сонгосон амжилт, зочлох|
|50|Study Together|PARTIAL|PARTIAL|I|Хувийн өрөө, нэгдсэн асуулт, нийлбэр дүн. Хамтын зорилго ба тусгай focus timer дутуу.|Сэдэв, түвшин, хамтын дүн, код хуваалцах|arena, database|study + M|PG arena|Focus timer, багийн зорилт|
|51|Leaderboard|PARTIAL|PARTIAL|E|XP хугацааны самбар, Elo, найзууд, улирлын ялалт, нутаг. Суралцах XP батлах live writer дутуу.|Verified practice writer ба leaderboard ACL|arena, database|leaderboard|PG arena|Hosted opt-in|
|52|Leagues|PARTIAL|PARTIAL|I|Elo, 5 босго. Улирлын шилжилт, тусгай шагнал дутуу.|Elo босго, 4 самбар дахин шалгав|arena, database|leagues + M|PG arena|Улирлын шилжилт|
|53|Daily challenges|VERIFIED|VERIFIED|-|daily-challenge.js дэх бодит үйл явдал, нэг удаагийн шагнал|Өдрийн нэг удаагийн claim regression|phase4, rabbit-world|challenges|U|—|
|54|Weekly challenges|PARTIAL|PARTIAL|T|Даваа гараг, шинэ үг ба давталт, нэг тэмдэг|Долоо хоногийн бодит тайлан, сорилын regression|phase4, rabbit-world|weekly|U|Олон долоо хоногийн rollover|
|55|Seasonal events|PARTIAL|PARTIAL|I|4 улирал ба 9-р сарын баяр. Тусгай газрын зураг дутуу.|Улирлын өмнөх төлөв ба дэлгэц хадгалав|phase4, rabbit-world|season|U|Тусгай газрын зураг|
|56|Seasonal rewards|PARTIAL|PARTIAL|I|Улирлын тэмдэг, таван өнгийн нөмрөг, өрөөний таван чимэглэл. Төхөөрөмж дээр хадгална.|Давтан шагналын тест, төхөөрөмж дээр хадгална|phase4, rabbit-world|season|U|Улирлын cloud claim|
|57|Weekly Report|PARTIAL|PARTIAL|E|Өмнөх долоо хоног, 9 үзүүлэлт, санал. Battle тоо, хуваалцах тойм дутуу.|Battle count RPC, экспорт, дараагийн санал|weekly|weekly + L|PG weekly|Hosted тайлан|
|58|Certificates|PARTIAL|VERIFIED|-|5–1000 үгийн босго, нэр, огноо, хэвлэх/PDF. Локал бүртгэл дээр үндэслэнэ.|Дууссан дүрмийн түвшний milestone, албан бус|weekly|certificates|U|—|
|59|Personalized Widget|IMPLEMENTED — UNVERIFIED|IMPLEMENTED — UNVERIFIED|P|Scriptable жижиг, дунд, туулайн icon, өдрийн үг, цуврал, давталт. iPhone шалгаагүй.|Scriptable harness, build тусгаарлалт|widget|widget|U|iPhone widget|
|60|Existing 100 grammar lessons|VERIFIED|VERIFIED|-|100 хичээл, долоо хоногийн түгжээ, дасгал, ахиц|100 хичээл, A1 дасгалын давталт|grammar|grammar + F|U|—|
|61|Existing learning functionality|PARTIAL|PARTIAL|T|Үг, review, тест, grammar, analytics, import, search, collections|Offline learn → review → test, grammar, импорт|core, phase1–4|learn + F|U|Бүх дэд дасгалын browser E2E|
|62|Existing cloud sync|PARTIAL|PARTIAL|E|Sync, revision, merge, offline retry тест. Live төслийг шалгаагүй.|Signup, PKCE recovery, signout, CAS|sync, merge|account|PG RLS|Имэйл, reset, refresh, staging|
|63|Existing backups|PARTIAL|PARTIAL|E|Хуучин JSON нөөц, шинэ story timestamps. Тусдаа localStorage өгөгдөл орохгүй.|Өмнөх import, merge, quota ба DB RLS давтав|backup|account|PG RLS|Hosted restore, тусдаа local өгөгдөл|
|64|Existing offline mode|PARTIAL|VERIFIED|-|Edge service worker offline reload, сургалт ба дэлгүүр|Chromium offline сурах, дахин эхлэх, update|pwa|learn + F|U|—|
|65|PWA|PARTIAL|PARTIAL|P|Precache, update, offline navigation, manifest|19 файлтай shell, version солих, хуучин cache цэвэрлэх|pwa|settings + F|U|Бодит install, notification|
|66|Mobile and desktop|PARTIAL|PARTIAL|P|Edge 320–1920, төхөөрөмжийн эмуляц|9 өргөн, 2 хэл, 2 горим|layout.mjs|dashboard|U|iPhone, Android|
|67|Light and dark mode|VERIFIED|VERIFIED|-|Хоёр горимын layout шалгалт|Хоёр theme production layout|layout.mjs|settings|U|—|
|68|Accessibility|PARTIAL|PARTIAL|P|Гарын удирдлага, label, reduced motion. Дэлгэц уншигчийн бүрэн шалгалт дутуу.|Axe ба Lighthouse давталт|layout.mjs|calendar|U|Screen reader, гарын бүх зам|
|69|Security|PARTIAL|PARTIAL|E|RLS, хувийн schema, RPC, consent. Олон холболтын ачаалал болон hosted entitlement шалгаагүй.|RLS, owner, signal ACL, replay, scan|database, pwa, sync|account|PG RLS|Hosted identity ба эрх|
|70|Automated tests|PARTIAL|PARTIAL|T|Node test, PGlite, Edge. Бодит Supabase ба физик төхөөрөмж тусдаа.|Node, native PostgreSQL, browser, Lighthouse нэмэв|npm test|dashboard|PG RLS|Hosted E2E ба төхөөрөмж|

## 3.0 суурь хувилбар · өмнөх 70 шаардлагын нотолгоо

VERIFIED нь зөвхөн мөрөнд тодорхойлсон локал хүрээнд хамаарна. PARTIAL нь боломж, баталгаа эсвэл хоёулаа дутуу. BLOCKED нь гадаад үйлчилгээ шаардана. Өмнөх тайлангийн тайлбарыг хүрээ тогтооход ашиглаж, шинэ нотолгоог тусад нь тэмдэглэв.

Шалгалтын дараалал нь UI / үйлдэл / логик / хадгалалт / DB / эрх / алдаа / ачаалалт / хоосон төлөв / офлайн / responsive / автомат / browser. **V** нь тухайн тэнхлэгт локал нотолгоотой, **U** нь шалгаагүй эсвэл хангалтгүй, **–** нь зөвхөн харагдах бүрэлдэхүүнд хамаарахгүй. U нь тэнцсэнд тооцогдохгүй. Эхний болон сүүлийн V нь дэлгэц нээгдсэн гэдгийг заана. Зочны дэлгэц нь нэвтэрсэн төлөвийг батлахгүй. Туршилтын багцын дүнг дэд боломж бүрд шилжүүлж тооцоогүй.

Нотолгооны зам нь ../audit-evidence/after/layout-mn.json, layout-en.json дахь route, tests/<нэр>.test.mjs болон full-test.log. L нь learning/results.json, M нь battle/report.json, connections.json, F нь flow.log, P нь perf.log. Засварын дугаарыг [бүртгэлээс](REMEDIATION_LOG.md) харна уу.

|ID|Feature|Төлөв|Шалгалт|Нотолгоо|Үр дүн|Хүрээ ба асуудал|Засвар|Үлдсэн саад|
|---|---|---|---|---|---|---|---|---|
|1|Full UI/UX redesign|PARTIAL|V – – – – – – – – U V V V|dashboard ·  |Edge layout ✓|Шинэ дэлгэцүүдийг хуучин бүрхүүлд холбов. Гурван шинэ concept дутуу.|A1–A5|3 reference|
|2|Onest typography|VERIFIED|V – – – – – – – – U V V V|dashboard · pwa |Edge layout ✓|fonts.css, WOFF2, IPA fallback, PWA cache|—|Локал хүрээнд үгүй|
|3|Original branding|VERIFIED|V – – – – – – – – U V V V|dashboard ·  |Edge layout ✓|shell.js дахь SVG үсэг, icon.svg|—|Локал хүрээнд үгүй|
|4|Custom illustrations|PARTIAL|V – – – – – – – – U V V V|details/1 ·  |Edge layout ✓|10 үгийн дүрслэл, бүс нутаг, байшин, өрөө, 14 эд зүйл. Бүх үг тусгай зураггүй.|—|Тайлбар дахь дутуу хүрээ, U|
|5|Living Rabbit Companion|PARTIAL|V V V U U U U U U U V V V|rabbit · rabbit-world L|Edge flow ✓|Мэндчилгээ, нэр, төлөв, идэвхгүй үе, хичээл дэх дүр|L1|U тэнхлэгүүд|
|6|Rabbit animation|PARTIAL|V V V U U U U U U U V V V|rabbit · rabbit-world L|Edge flow ✓|Аудио, микрофон, амралтын төлөв. Алхах, байшин засах хөдөлгөөн дутуу.|L1|Тайлбар дахь дутуу хүрээ, U|
|7|Rabbit customization|PARTIAL|V U V U U U U U U U V V V|rabbit · rabbit-world |Edge layout ✓|Нэр, ороолт, өмсгөл, төрх, орчин|L5|U тэнхлэгүүд|
|8|Rabbit Room|PARTIAL|V U V U U U U U U U V V V|rabbit-room · rabbit-world |Edge layout ✓|5 өрөө, хана, шал, 3 байрлал. Чөлөөтэй чирэх боломж дутуу.|L5|U тэнхлэгүүд|
|9|Rabbit Shop|PARTIAL|V V V V U U V U U U V V V|rabbit-shop · rabbit-world L|Edge flow ✓|14 эд зүйл, урьдчилан харах, батлах, давтан худалдан авалтыг хориглох|L5|U тэнхлэгүүд|
|10|Inventory|PARTIAL|V V V V U U U U U U V V V|inventory · rabbit-world L|Edge flow ✓|Хэрэглэх, тайлах, байрлуулах. Зөвхөн төхөөрөмж дээр.|L5|U тэнхлэгүүд|
|11|Learning World A1–C1|PARTIAL|V U V U U U U U U U V V V|world · rabbit-world |Edge layout ✓|5 бүс, 100 хичээл, үгийн явц, zoom. Газрын зам, тусгай төгсгөлийн сорил дутуу.|—|Тайлбар дахь дутуу хүрээ, U|
|12|Visual Memory 2.0|PARTIAL|V U V U U U U U U U V V V|details/1 · learning-3 |Edge layout ✓|Үг, зураг, дуу, өгүүлбэр, төсөөлөл, сэргээн бичих. Тусгай зурагтай 10 үг.|—|Тайлбар дахь дутуу хүрээ, U|
|13|Smart Review|PARTIAL|V U V U U U U U U U V V V|learning3/smart · learning-3 |Edge layout ✓|learning-3.js дэх smartQueue ба үндсэн reviewWord|—|U тэнхлэгүүд|
|14|Placement Test|PARTIAL|V V V V U U V U U U V V V|learning3/placement · learning-3 L|Edge flow ✓|8 асуулт, A1–B1 баримжаа. Ахисан түвшний үнэлгээ дутуу.|L2|Тайлбар дахь дутуу хүрээ, U|
|15|Personal Learning Plan|PARTIAL|V U V U U U U U U U V V V|learning3/plan · learning-3 |Edge layout ✓|Минут, давтах үг, хичээл, ярианы санал. Зорилго тус бүрийн урт хугацааны төлөвлөгөө дутуу.|—|Тайлбар дахь дутуу хүрээ, U|
|16|Story Mode|PARTIAL|V V V V U U U U U U V V V|learning3/stories · learning-3 L|Edge flow ✓|9 эх, утга, асуулт, зөв хариултад нэг удаа 20 XP. Тус бүрийн нүүр зураг дутуу.|L1|Тайлбар дахь дутуу хүрээ, U|
|17|Listening Stories|IMPLEMENTED — UNVERIFIED|V U V U U U U U U U V V V|learning3/stories · learning-3 |Edge layout ✓|Бүтэн эх, өгүүлбэр, хурд, transcript. Бодит төхөөрөмжийн дууг шалгах шаардлагатай.|—|Төхөөрөмж, дуу|
|18|Daily Journal|VERIFIED|V V V V U U V U U U V V V|learning3/journal · learning-3 L|Edge flow ✓|Огноо, ноорог, сэтгэл санаа, хайлт. Хувийн бичлэг төхөөрөмж дээр.|L3|Локал хүрээнд үгүй|
|19|Word of the Day|VERIFIED|V V V U U U U U U U V V V|learning3/wotd · learning-3 L|Edge flow ✓|Өдрийн тогтвортой сонголт, дуудлага, дуртай үг|—|Локал хүрээнд үгүй|
|20|Vocabulary Games|PARTIAL|V V V U U U U U U U V V V|learning3/games · learning-3 L|Edge flow ✓|8 төрөл. Илүү өргөн тоглоомын сан дутуу.|L4|Тайлбар дахь дутуу хүрээ, U|
|21|Personal Notebook|VERIFIED|V V V V U U V U U U V V V|learning3/notebook · learning-3 L|Edge flow ✓|Таг, хайлт, хичээлийн холбоос, засах, устгах|L3|Локал хүрээнд үгүй|
|22|Focus Mode|VERIFIED|V V V U U U U U U U V V V|learning3/focus · learning-3 L|Edge flow ✓|Таймер, түр зогсоох, үг сэргээн санах, тойм|—|Локал хүрээнд үгүй|
|23|Voice Conversation|PARTIAL|V V V U U U V U U U V V V|learning3/dialogue · learning-3 L|Edge flow ✓|12 сэдэв, бичих, дуу таних, нэг удаагийн AI хүсэлт|—|Төхөөрөмж, дуу|
|24|Speaking|IMPLEMENTED — UNVERIFIED|V U V U U U V U U U V V V|speaking · speech, playback |Edge layout ✓|Браузерийн recognition, текстээр хариулах. Бодит микрофон шалгаагүй.|—|Төхөөрөмж, дуу|
|25|Listening|IMPLEMENTED — UNVERIFIED|V U V U U U U U U U V V V|practice · speech, playback |Edge layout ✓|Төхөөрөмжийн voice болон playback event. Сонсголын чанарыг батлаагүй.|—|Төхөөрөмж, дуу|
|26|AI conversation adapter|BLOCKED|V U V U U U U U U U V V V|learning3/dialogue · learning-3 |Edge layout ✓|Dev POST endpoint, зөвшөөрөл, хязгаар. Бодит provider дутуу.|—|Provider, hosted API|
|27|AI feedback adapter|BLOCKED|V U V U U U U U U U V V V|writing · learning-3 |Edge layout ✓|Бичгийн зөвлөмжийн adapter, туршилтын provider. Hosted endpoint дутуу.|—|Provider, hosted API|
|28|XP|PARTIAL|V U V V U U U U U U V V V|dashboard · gamification, rabbit-world |Edge layout ✓|Суралцах event, давхардал хамгаалалт, өгүүллэгийн шагнал|L4|U тэнхлэгүүд|
|29|Levels|VERIFIED|V U V U U U U U U U V V V|profile · gamification, rabbit-world |Edge layout ✓|50 XP тутамд нэг түвшин|—|Локал хүрээнд үгүй|
|30|Earned currency|PARTIAL|V U V U U U U U U U V V V|rabbit-shop · gamification, rabbit-world |Edge layout ✓|5 XP тутам нэг зоос, худалдан авалтын баримт|L5|U тэнхлэгүүд|
|31|Rewards|PARTIAL|V U V U U U U U U U V V V|challenges · gamification, rabbit-world |Edge layout ✓|Өдрийн XP, долоо хоног, улирлын тэмдэг. Онлайн шагналын дэвтэр дутуу.|L5|Тайлбар дахь дутуу хүрээ, U|
|32|Battle Arena|PARTIAL|V V V U V V U U U U V V V|arena · arena, database M|RPC + Edge ✓|#arena, queue, invite, history, score|M1|Hosted Auth, зэрэгцээ DB|
|33|1v1 battle|PARTIAL|V V V V V V V U U U V V V|arena · arena, database M|RPC + Edge ✓|Хоёр Edge session, таван үе, серверийн оноо. Hosted Auth шалгаагүй.|—|Hosted Auth, зэрэгцээ DB|
|34|Choose opponent|PARTIAL|V V V U V V U U U U V V V|friends · arena, database M|RPC + Edge ✓|16 тэмдэгтэй код, зөвшөөрөх, татгалзах, block|—|Hosted Auth, зэрэгцээ DB|
|35|Friend challenge|PARTIAL|V V V U V V U U U U V V V|friends · arena, database M|RPC + Edge ✓|Найзын жагсаалтаас урих. Дуугүй болгох сонголт дутуу.|—|Hosted Auth, зэрэгцээ DB|
|36|Custom competition|PARTIAL|V V V U V V U U U U V V V|rooms · arena, database M|RPC + Edge ✓|Хувийн код, өрөөний нэр, төрөл, 3/5/10, 20/45/90 секунд. Нийтийн өрөө, сэдэв, CEFR дутуу.|M1|Hosted Auth, зэрэгцээ DB|
|37|Group battle|PARTIAL|V V V U V V U U U U V V V|rooms · arena, database M|RPC + Edge ✓|Хүн бүрийн оноо, бэлэн төлөв, 6 хүртэл тоглогч|M2|Hosted Auth, зэрэгцээ DB|
|38|Team battle|PARTIAL|V V V U V V U U U U V V V|rooms · arena, database M|RPC + Edge ✓|2v2 болон 3v3 тэнцвэрийн дүрэм. хоёуланг туршсан. Багийн нэр, гишүүн сонгох дутуу.|M2|Hosted Auth, зэрэгцээ DB|
|39|Matchmaking|PARTIAL|V U V U V V U U U U V V V|arena · arena, database |Edge layout ✓|Casual, Elo ±200, дахин таарах хязгаар|—|Hosted Auth, зэрэгцээ DB|
|40|Ranked and casual mode|PARTIAL|V V V V V V U U U U V V V|arena · arena, database M|RPC + Edge ✓|Elo зөвхөн ranked, ижил асуулт, хугацааны хяналт|—|Hosted Auth, зэрэгцээ DB|
|41|Permanent home|PARTIAL|V U V U U U U U U U V V V|house · rabbit-world |Edge layout ✓|Хувийн байшин тусдаа хадгалагдана.|—|U тэнхлэгүүд|
|42|House upgrades|PARTIAL|V U V V U U U U U U V V V|house-upgrade · rabbit-world |Edge layout ✓|5 шат, 0/100/350/750/1500 XP|—|U тэнхлэгүүд|
|43|House customization|PARTIAL|V U V U U U U U U U V V V|house · rabbit-world |Edge layout ✓|Дээвэр, өрөө, орчин. Нарийн фасадын сонголт дутуу.|—|Тайлбар дахь дутуу хүрээ, U|
|44|Competitive house conquest|PARTIAL|V V V U V V V U U U V V V|conquest · arena, database M|RPC + Edge ✓|1v1 зөвшөөрөл, revision, эцсийн transaction. Багийн эзлэлт дутуу.|M3|Hosted Auth, зэрэгцээ DB|
|45|Territory map|PARTIAL|V V V U V V U U U U V V V|conquest · arena, database M|RPC + Edge ✓|5 дүрслэл, эзэн, найз, хамгаалалт. Том газрын зураг, довтолгооны хөдөлгөөн дутуу.|—|Hosted Auth, зэрэгцээ DB|
|46|Territory ownership|PARTIAL|V V V V V V U U U U V V V|conquest · arena, database M|RPC + Edge ✓|Ялагчийн эзэмшил, хуучирсан хүсэлт болон давхардлын шалгалт|M4|Hosted Auth, зэрэгцээ DB|
|47|Territory protection|PARTIAL|V V V U V V U U U U V V V|conquest · arena, database M|RPC + Edge ✓|24 цагийн хамгаалалт, тэнцээний үед эзэн солигдохгүй|M4|Hosted Auth, зэрэгцээ DB|
|48|Friends|PARTIAL|V V V U V V V U U U V V V|friends · arena, database M|RPC + Edge ✓|Зөвшөөрөлтэй код хайлт, хүсэлт, цуцлах, устгах, блок. Урилгын холбоос ба хамтарсан сорил дутуу.|M5|Hosted Auth, зэрэгцээ DB|
|49|Public profile|PARTIAL|V U V U V V U U U U V V V|profile · arena, database |Edge layout ✓|Сонгосон нийтийн нэр, дүр, харагдах эсэх. Байшин үзэх ба амжилт сонгох дутуу.|—|Hosted Auth, зэрэгцээ DB|
|50|Study Together|PARTIAL|V V V U V V U U U U V V V|study · arena, database M|RPC + Edge ✓|Хувийн өрөө, нэгдсэн асуулт, нийлбэр дүн. Хамтын зорилго ба тусгай focus timer дутуу.|M1|Hosted Auth, зэрэгцээ DB|
|51|Leaderboard|PARTIAL|V U V U V V U U U U V V V|leaderboard · arena, database |Edge layout ✓|XP хугацааны самбар, Elo, найзууд, улирлын ялалт, нутаг. Суралцах XP батлах live writer дутуу.|—|Hosted Auth, зэрэгцээ DB|
|52|Leagues|PARTIAL|V V V U V V U U U U V V V|leagues · arena, database M|RPC + Edge ✓|Elo, 5 босго. Улирлын шилжилт, тусгай шагнал дутуу.|—|Hosted Auth, зэрэгцээ DB|
|53|Daily challenges|VERIFIED|V U V U U U U U U U V V V|challenges · phase4, rabbit-world |Edge layout ✓|daily-challenge.js дэх бодит үйл явдал, нэг удаагийн шагнал|—|Локал хүрээнд үгүй|
|54|Weekly challenges|PARTIAL|V U V V U U U U U U V V V|weekly · phase4, rabbit-world |Edge layout ✓|Даваа гараг, шинэ үг ба давталт, нэг тэмдэг|—|U тэнхлэгүүд|
|55|Seasonal events|PARTIAL|V U V U U U U U U U V V V|season · phase4, rabbit-world |Edge layout ✓|4 улирал ба 9-р сарын баяр. Тусгай газрын зураг дутуу.|—|Тайлбар дахь дутуу хүрээ, U|
|56|Seasonal rewards|PARTIAL|V U V V U U U U U U V V V|season · phase4, rabbit-world |Edge layout ✓|Улирлын тэмдэг, таван өнгийн нөмрөг, өрөөний таван чимэглэл. Төхөөрөмж дээр хадгална.|—|U тэнхлэгүүд|
|57|Weekly Report|PARTIAL|V V V U U U U U U U V V V|weekly · weekly L|Edge flow ✓|Өмнөх долоо хоног, 9 үзүүлэлт, санал. Battle тоо, хуваалцах тойм дутуу.|L6|Тайлбар дахь дутуу хүрээ, U|
|58|Certificates|PARTIAL|V U V U U U U U U U V V V|certificates · weekly |Edge layout ✓|5–1000 үгийн босго, нэр, огноо, хэвлэх/PDF. Локал бүртгэл дээр үндэслэнэ.|—|U тэнхлэгүүд|
|59|Personalized Widget|IMPLEMENTED — UNVERIFIED|V U V U U U U U U U V V V|widget · widget |Edge layout ✓|Scriptable жижиг, дунд, туулайн icon, өдрийн үг, цуврал, давталт. iPhone шалгаагүй.|—|iPhone|
|60|Existing 100 grammar lessons|VERIFIED|V V V V U U U U U U V V V|grammar · grammar F|Edge flow ✓|100 хичээл, долоо хоногийн түгжээ, дасгал, ахиц|—|Локал хүрээнд үгүй|
|61|Existing learning functionality|PARTIAL|V V V V U U U U U V V V V|learn · core, phase1–4 F|Edge flow ✓|Үг, review, тест, grammar, analytics, import, search, collections|—|U тэнхлэгүүд|
|62|Existing cloud sync|PARTIAL|V U V V U U V U U V V V V|account · sync, merge |Edge layout ✓|Sync, revision, merge, offline retry тест. Live төслийг шалгаагүй.|S1–S3|Supabase staging|
|63|Existing backups|PARTIAL|V U V V U U V U U U V V V|account · backup |Edge layout ✓|Хуучин JSON нөөц, шинэ story timestamps. Тусдаа localStorage өгөгдөл орохгүй.|S2–S3|Supabase staging|
|64|Existing offline mode|PARTIAL|V V V V U U U U U V V V V|learn · pwa F|Edge flow ✓|Edge service worker offline reload, сургалт ба дэлгүүр|S4|U тэнхлэгүүд|
|65|PWA|PARTIAL|V U V U U U U U U V V V V|settings · pwa P|Офлайн reload ✓|Precache, update, offline navigation, manifest|S4|U тэнхлэгүүд|
|66|Mobile and desktop|PARTIAL|V U U U U U U U U U V V V|dashboard · layout.mjs |Edge layout ✓|Edge 320–1920, төхөөрөмжийн эмуляц|A5|U тэнхлэгүүд|
|67|Light and dark mode|VERIFIED|V – – – – – – – – U V V V|settings · layout.mjs |Edge layout ✓|Хоёр горимын layout шалгалт|—|Локал хүрээнд үгүй|
|68|Accessibility|PARTIAL|V U U U U U U U U U V V V|calendar · layout.mjs |Edge layout ✓|Гарын удирдлага, label, reduced motion. Дэлгэц уншигчийн бүрэн шалгалт дутуу.|A1–A5|Тайлбар дахь дутуу хүрээ, U|
|69|Security|PARTIAL|V U V U U U V U U U V V V|account · database, pwa, sync |Edge layout ✓|RLS, хувийн schema, RPC, consent. Олон холболтын ачаалал болон hosted entitlement шалгаагүй.|S1–S5|Тайлбар дахь дутуу хүрээ, U|
|70|Automated tests|PARTIAL|V U V U U U U U U U V V V|dashboard · npm test |Edge layout ✓|Node test, PGlite, Edge. Бодит Supabase ба физик төхөөрөмж тусдаа.|B1|U тэнхлэгүүд|

## Дэд шаардлагын бүртгэл

Өмнөх матрицын 7–59 бүлгийн дэлгэрэнгүй хүрээ. Дээрх мөрийн нотолгоо болон тусгай тайланд тусгайлан нэрлээгүй заалт бүр U буюу UNVERIFIED хэвээр. Сөрөг жишээнүүдийг зайлсхийх зүйл гэж уншина.

### 7. DESIGN DIRECTION

Матрицын мөр 1–4.

- Cozy forest adventure
- Hand-drawn storybook illustration
- Warm paper texture
- Organic nature-inspired shapes
- Friendly green rabbit
- Cream and forest green colors
- Restrained gold rewards
- Beautiful learning environments
- Premium human-designed UI
- Generic AI-generated SaaS dashboard
- Хэт олон ижил card
- Хэт олон pill-shaped component
- Хэт том bold heading
- Хэрэгцээгүй gradient
- Хэт их blur
- Glassmorphism
- Random illustrations
- Emoji-only icon system
- Хоосон hero section
- Placeholder mascot
- Fake statistics
- Дарахад ажилладаггүй button.

### 8. TYPOGRAPHY SYSTEM

Матрицын мөр 2.

- Body: 400
- Navigation: 500
- Button: 600
- Section heading: 600
- Page heading: 700
- Vocabulary display: 600.

### 9. COLOR AND COMPONENT SYSTEM

Матрицын мөр 1–4.

- Forest Green: #234B32
- Deep Green: #315D25
- Primary Green: #518C24
- Bright Green: #78B82A
- Soft Green: #E5F2C8
- Warm Cream: #FAF7EA
- Paper Cream: #F5F1E2
- Reward Gold: #F5C84C
- Scarf Orange: #E9A338
- Error: #D95C65
- Tactile buttons
- Icon buttons
- Learning cards
- Quiz options
- Flashcards
- Dialogs
- Bottom sheets
- Search
- Navigation
- Progress bars
- Progress rings
- XP indicators
- Streak
- Rank badge
- League badge
- House preview
- Character wardrobe
- Shop items
- Inventory
- Battle cards
- Matchmaking controls
- Audio player
- Microphone interface
- Charts
- Skeleton
- Loading
- Offline
- Error
- Empty states.

### 10. CUSTOM ILLUSTRATION SYSTEM

Матрицын мөр 4.

- Rabbit character
- Trees
- Plants
- Mountains
- Rivers
- Islands
- Houses
- Gardens
- Libraries
- Furniture
- Books
- Food
- Vocabulary objects
- Trophy
- League shields
- Seasonal decorations
- Clouds
- Snow
- Background landscapes
- Learning world maps.

### 11. RABBIT COMPANION — Амьд туулай

Матрицын мөр 5–7.

- Урт ногоон чих
- Шаргал inner ears
- Cream нүүр
- Ногоон бие
- Улбар шар ороолт
- Эелдэг нүүр
- Soft organic proportions
- Idle
- Welcome
- Walking
- Reading
- Writing
- Listening
- Speaking
- Thinking
- Happy
- Correct answer
- Incorrect answer
- Encouraging
- Celebrating
- Sleeping
- Waking up
- Battle ready
- Victory
- Defeat
- Shopping
- Decorating
- Level up
- Trophy celebration
- Offline
- Туулайн нэр өгөх
- Нэр өөрчлөх
- Хувцас солих
- Ороолт солих
- Чихэвч зүүх
- Малгай өмсгөх
- Нүдний шил зүүх
- Өрөөг өөрчлөх
- Background сонгох
- Character pose сонгох.

### 12. RABBIT ANIMATION ENGINE

Матрицын мөр 6.

- APP_OPENED
- LESSON_STARTED
- ANSWER_CORRECT
- ANSWER_INCORRECT
- LESSON_COMPLETED
- AUDIO_STARTED
- AUDIO_ENDED
- MIC_STARTED
- MIC_STOPPED
- BATTLE_STARTED
- BATTLE_WON
- BATTLE_LOST
- LEVEL_UP
- IDLE_TIMEOUT
- USER_RETURNED
- CSS animation
- SVG animation
- Web Animations API
- Existing stack-compatible animation system.

### 13. LEARNING WORLD

Матрицын мөр 11.

- Small cottage
- Green fields
- Beginner words
- Basic sentences
- Friendly rabbit
- Forest
- Tree houses
- Streams
- Bridges
- Everyday conversations
- Mountains
- Hiking trails
- Snow
- Camps
- Intermediate learning challenges
- Ocean
- Islands
- Hidden library
- Advanced vocabulary
- Complex conversation
- Castle
- Large library
- Academy
- Advanced grammar
- Final challenges
- Interactive lesson nodes
- Current location
- Completed lessons
- Locked lessons
- Checkpoints
- Milestones
- Rewards
- Progress
- Scroll and zoom.

### 14. PERSONAL LEARNING PLAN

Матрицын мөр 15.

- Current level
- Study goals
- Daily schedule
- Available study time
- Learned words
- Weak words
- Review due
- Grammar progress
- Listening performance
- Speaking history
- Test results
- New words
- Review
- Grammar
- Practice
- Listening
- Speaking
- Optional story.

### 15. PLACEMENT TEST

Матрицын мөр 14.

- Vocabulary
- Grammar
- Reading
- Listening
- Basic writing
- Suggested learning level
- Strengths
- Weak areas
- Recommended starting world
- Personal learning plan.

### 16. VISUAL MEMORY 2.0

Матрицын мөр 12.

- Үгийг харах.
- Illustration харах.
- Дуудлага сонсох.
- Монгол утгыг ойлгох.
- Төсөөллийн тайлбар унших.
- Жишээ өгүүлбэр үзэх.
- Зураг хараад үгийг санах.
- Дуу сонсоод зураг сонгох.
- Үг болон зураг холбох.
- Өгүүлбэр зохиох.
- Тодорхой хугацааны дараа дахин сэргээн санах.
- Image to word
- Word to image
- Audio to image
- Image matching
- Visual recall
- Memory flashcard
- Sentence association
- Mnemonic practice.

### 17. SMART REVIEW

Матрицын мөр 13.

- Overdue words
- Frequently missed words
- Difficult words
- Low recall confidence
- Recent mistakes
- Unreviewed words.

### 18. STORY MODE

Матрицын мөр 16.

- Daily life
- Travel
- Friendship
- School
- Work
- Nature
- Shopping
- Adventure
- Rabbit world
- CEFR label
- Estimated reading time
- Illustrated cover
- English text
- Optional Mongolian translation
- Tap-to-translate vocabulary
- Sentence pronunciation
- New words
- Comprehension questions
- Story completion reward.

### 19. LISTENING STORIES

Матрицын мөр 17.

- Play
- Pause / stop
- Replay
- Playback speed
- Transcript toggle
- Sentence-by-sentence playback
- Vocabulary highlights
- Comprehension test
- Completion tracking.

### 20. DAILY JOURNAL

Матрицын мөр 18.

- Daily writing prompt
- Free writing
- Mood optional
- Word count
- Saved draft
- Revision history
- Calendar
- Search
- Private journal entries
- Export
- Delete.

### 21. WORD OF THE DAY

Матрицын мөр 19.

- Illustration
- Pronunciation
- Mongolian meaning
- Example sentence
- CEFR
- Save
- Practice
- Share optional.

### 22. VOCABULARY GAMES

Матрицын мөр 20.

- Word matching
- Memory pairs
- Picture quiz
- Audio quiz
- Word scramble
- Sentence builder
- Spelling challenge
- Synonym challenge
- Antonym challenge
- Timed vocabulary quiz
- Instructions
- Start
- Pause боломжтой бол
- Progress
- Feedback
- Results
- Retry
- Reward.

### 23. PERSONAL NOTEBOOK

Матрицын мөр 21.

- Notes
- Vocabulary notes
- Grammar notes
- Tags
- Search
- Favorite notes
- Link to word
- Link to grammar lesson
- Create
- Edit
- Delete
- Export.

### 24. FOCUS MODE

Матрицын мөр 22.

- Minimal learning layout
- Hidden nonessential navigation
- Optional study timer
- Pause
- Continue
- Exit
- Reduced notifications
- Session summary.

### 25. VOICE CONVERSATION

Матрицын мөр 23, 26.

- Self introduction
- Ordering coffee
- Restaurant
- Airport
- Hotel
- Shopping
- Job interview
- School
- Workplace
- Talking with friends
- Asking for directions
- Travel
- Original dialogue scenarios
- Rabbit character
- Text-to-speech
- User speaking input
- Suggested replies
- Multiple valid answer patterns
- Hints
- Retry
- Conversation summary
- Interactive conversation
- Context-aware responses
- Learning-level adaptation
- Grammar suggestions
- Vocabulary suggestions
- Conversation summary
- Mistake explanations.

### 26. VOICE AND MICROPHONE EXPERIENCE

Матрицын мөр 23–25.

- Premium microphone button
- Listening pulse
- Audio player
- Playback progress
- Normal speed
- Slow speed
- Replay
- Transcript
- Recognition result
- Permission state
- Unsupported state
- Error state
- Idle
- Requesting permission
- Ready
- Listening
- Processing
- Result
- Error
- Cancelled.

### 27. GAME ECONOMY

Матрицын мөр 28–31.

- Learning XP
- Character level
- Competitive rating
- League rank
- Coins эсвэл earned cosmetic currency
- House level
- Owned items
- Territory control
- Seasonal points
- New word learned: +10 XP
- Successful review: +5 XP
- Completed grammar lesson: +30 XP
- Completed practice: +15 XP
- Daily test: +25 XP
- Completed story: +20 XP
- Daily challenge: configured reward.

### 28. BATTLE ARENA

Матрицын мөр 32–40.

- Quick match
- 1 vs 1
- Friend challenge
- Choose opponent
- Custom room
- Group battle
- Team battle
- Ranked mode
- Casual mode
- Practice battle
- Match history
- Invitations
- Current season.

### 29. 1 VS 1 BATTLE

Матрицын мөр 33.

- Хэрэглэгч Battle Arena руу орно.
- Opponent сонгоно эсвэл matchmaking эхлүүлнэ.
- Хоёр тал mode, difficulty болон дүрмийг харна.
- Хоёр тал ready болно.
- Countdown эхэлнэ.
- Ижил нөхцөлтэй quiz эхэлнэ.
- Answer validation server-authoritative байна.
- Live score шинэчлэгдэнэ.
- Match дуусна.
- Winner тодорхойлогдоно.
- Reward болон rating update нэг удаа хийгдэнэ.
- Results, rematch болон exit боломж гарна.
- Two player avatars
- Two rabbit characters
- Player names
- Score
- Question number
- Timer
- Current streak
- Progress indicator
- House or territory preview
- Question content
- Answer options
- Audio control шаардлагатай үед
- Connection status
- Result feedback
- Vocabulary battle
- Grammar battle
- Listening battle
- Spelling battle
- Sentence builder battle
- Visual memory battle
- Mixed learning battle
- 10 questions
- 20 seconds per question for timed mode
- Correct answer: base points
- Optional limited speed bonus.

### 30. CUSTOM COMPETITION

Матрицын мөр 36.

- Room name
- Invite-only or discoverable
- 1v1
- Free-for-all
- Team mode
- Question count
- Difficulty
- CEFR
- Topic
- Vocabulary collection
- Grammar
- Listening
- Time limit
- Ranked or casual
- Territory stake optional.

### 31. TEAM BATTLE

Матрицын мөр 37–38.

- 2 vs 2
- 3 vs 3
- Small group battle
- Friend team
- Custom team room
- Name
- Members
- Ready state
- Combined score
- Individual contribution
- Results.

### 32. HOUSE SYSTEM — Миний байшин

Матрицын мөр 41.

- Exterior
- Interior
- Garden
- Library
- Study room
- Bedroom
- Living room
- Greenhouse
- Decorations
- Furniture
- Trophy display
- Rabbit companion.

### 33. HOUSE DEVELOPMENT

Матрицын мөр 42–43.

- Байшин томорно.
- Нэмэлт өрөө нээгдэнэ.
- Шинэ тавилга нээгдэнэ.
- Цэцэрлэг хөгжүүлнэ.
- Номын сан томорно.
- Шинэ decoration ашиглах боломжтой болно.
- Байшингийн exterior өөрчлөгдөнө.
- Small wooden cottage
- Basic furniture
- Small garden
- Comfortable cottage
- Extra room
- Larger garden
- Large learning house
- Library
- Greenhouse
- Trophy room
- Premium estate
- Multiple rooms
- Rare decorations
- Large garden
- Grand knowledge castle
- Large library
- Special architecture
- Prestige cosmetic rewards.

### 34. HOUSE CONQUEST — Байшин эзлэх тэмцээн

Матрицын мөр 44.

- Map дээрээс газар сонгох.
- Available territory харах.
- Current owner харах.
- Challenge илгээх.
- Тэмцээний дүрэм харах.
- 1v1 эсвэл team battle хийх.
- Ялсан тохиолдолд territory control авах.
- Conquest house хөгжүүлэх.
- Өөрийн эзэмшдэг газрыг хамгаалах.
- Хэрэглэгчийн хувийн байшин.
- Суралцах progress-оор хөгждөг.
- Ялагдсанаар устахгүй.
- Бусад хэрэглэгч зөвшөөрөлгүй авах боломжгүй.
- Conquest-д зориулсан тусдаа виртуал эзэмшил.
- Тэмцээний үр дүнгээр owner солигдож болно.
- Challenge consent шаардлагатай.
- Season болон contest rules үйлчилнэ..

### 35. CONQUEST WORLD MAP

Матрицын мөр 45–47.

- Own territory
- Friend territory
- Other player territory
- Neutral territory
- Available challenge
- Protected territory
- Active battle
- Captured territory
- Green valley
- Forest village
- Mountain settlement
- Island village
- Knowledge city
- Flag transition
- House ownership animation
- Rabbit celebration
- Territory color update
- Reward reveal.

### 36. RABBIT ROOM

Матрицын мөр 8.

- Bedroom
- Study room
- Library
- Garden
- Living room
- Furniture байрлуулах.
- Decoration солих.
- Wall color сонгох.
- Floor сонгох.
- Bookshelf тохижуулах.
- Trophy байрлуулах.
- Туулайн хувцас солих..

### 37. RABBIT SHOP

Матрицын мөр 9–10.

- Scarves
- Hats
- Headphones
- Glasses
- Clothes
- Furniture
- Plants
- Bookshelves
- Lamps
- Wall decorations
- Garden items
- House styles
- Seasonal cosmetics
- Original illustration
- Item name
- Description
- Price in earned currency
- Unlock requirement
- Owned status
- Preview
- Purchase confirmation
- Owned items
- Equipped items
- Available items
- Locked items
- Seasonal items.

### 38. FRIENDS AND SOCIAL SYSTEM

Матрицын мөр 48–49.

- Friend search
- Friend request
- Accept
- Decline
- Remove friend
- Block
- Invite code
- Friend profile
- Invite to battle
- Invite to study session
- Shared challenge
- Visit public house preview
- Display name
- Avatar
- Public level
- Public league
- Selected achievements
- Public house preview
- Friendship status.

### 39. STUDY TOGETHER

Матрицын мөр 50.

- Private study room
- Invite friends
- Shared study goal
- Group progress
- Focus timer
- Ready state
- Group vocabulary practice
- Cooperative quizzes
- Session summary
- Shared challenge completion.

### 40. LEADERBOARD

Матрицын мөр 51.

- Weekly
- Monthly
- All-time
- Current season
- Friends
- Global
- League
- Territory conquest
- Top 3 podium
- Gold / silver / bronze positions
- Rabbit avatars
- Player house illustration
- Crown
- Rank
- Score
- Current user's position
- Promotion indicator
- Demotion indicator.

### 41. LEAGUE SYSTEM

Матрицын мөр 52.

- Bronze
- Silver
- Gold
- Emerald
- Diamond
- Original badge
- House theme
- Entry requirement
- Current rank
- Promotion threshold
- Demotion rule
- Season duration
- Reward.

### 42. DAILY AND WEEKLY CHALLENGES

Матрицын мөр 53–54.

- Learn five new words.
- Review ten words.
- Complete a grammar lesson.
- Complete listening practice.
- Complete a story.
- Participate in a battle.
- Complete cooperative study.
- Customize rabbit room.
- Daily reset
- Progress
- Claim reward
- Duplicate claim protection
- Weekly period
- Multiple tasks
- Progress
- Completion rewards
- Optional friend challenge.

### 43. SEASONAL EVENTS

Матрицын мөр 55–56.

- Spring forest
- Summer adventure
- Autumn harvest
- Winter village
- Special learning festival
- Original theme
- Limited-time learning challenges
- Seasonal cosmetics
- Profile badge
- House decoration
- Rabbit outfit
- Seasonal leaderboard
- Reward collection.

### 44. WEEKLY REPORT

Матрицын мөр 57.

- Words learned
- Words reviewed
- Grammar lessons completed
- Study time
- Accuracy
- Weak words
- Listening practice
- Speaking practice
- Stories completed
- Battles played
- Personal progress
- Next-week recommendations.

### 45. CERTIFICATES

Матрицын мөр 58.

- Display name
- Completed learning milestone
- Date
- English Words branding
- Rabbit mascot
- Optional certificate identifier.

### 46. PERSONALIZED WIDGET

Матрицын мөр 59.

- Rabbit mascot
- Word of the Day
- Current word
- Daily progress
- Streak
- Review due
- Study schedule.

### 47. EXISTING LEARNING FEATURES — Нэгийг ч орхихгүй

Матрицын мөр 60–65.

- Daily schedule
- Vocabulary learning
- Word detail
- Pronunciation
- Visual memory
- Spaced repetition
- Review session
- Daily test
- Test results
- Favorites
- Difficult words
- Learning history
- Weak words
- Grammar lessons
- Grammar exercises
- Grammar unlock rules
- Listening five modes
- Speaking
- Writing
- Spelling four modes
- Sentence builder
- Synonyms
- Antonyms
- Phrases
- Context learning
- Collocations
- Phrasal verbs
- Word families
- Dictionary
- Search
- CEFR filters
- POS filters
- Collections
- Collection CRUD
- Collection quiz
- Collection flashcards
- Import
- Export
- Backup
- Restore
- Calendar
- Heatmap
- Analytics
- Goals
- Achievements
- Daily challenge
- Mistakes
- Theme
- Language selection
- Compact mode
- Notifications
- Account
- Cloud sync
- PWA
- Offline
- Widget
- Settings
- More / Tools.

### 48. MULTILINGUAL SUPPORT

Матрицын мөр 61.

- Chinese
- Korean
- Japanese.

### 49. SUPABASE BACKEND ARCHITECTURE

Матрицын мөр 32–52, 62.

- Public profiles
- Profile visibility
- Friendships
- Friend requests
- Blocked users
- Battle invitations
- Matchmaking entries
- Battle rooms
- Battle participants
- Battle questions
- Battle answers
- Match results
- Rating history
- Leaderboard entries
- Seasons
- Leagues
- Territories
- Territory ownership
- Territory claims
- Permanent homes
- House upgrades
- Room layouts
- Cosmetics catalog
- User inventory
- Equipped items
- Reward events
- Currency transactions
- Challenges
- Challenge progress
- Certificates
- Study rooms.

### 50. REALTIME MULTIPLAYER

Матрицын мөр 32–40.

- Lobby created
- Waiting for opponent
- Invitation pending
- Opponent joined
- Ready
- Countdown
- Match active
- Answer submitted
- Round complete
- Match complete
- Reconnecting
- Disconnected
- Cancelled
- Forfeit
- Error.

### 51. FAIR PLAY AND ANTI-CHEAT

Матрицын мөр 33, 39, 69.

- Server-side scoring
- Answer validation
- Server-side deadline
- Unique answer per round
- Match participant authorization
- Reward deduplication
- Rating update deduplication
- Rate limiting
- Matchmaking abuse prevention
- Repeat opponent farming protection
- Custom room reward limits
- Replay protection
- Transactional ownership transfer
- Concurrent claim protection.

### 52. PRIVACY AND SECURITY

Матрицын мөр 49, 69.

- Authentication
- Row Level Security
- Least privilege
- Input validation
- Output escaping
- Secure RPC
- Rate limits
- Secret management
- Transaction safety
- Authorization per action
- Data minimization.

### 53. LOCAL-FIRST AND OFFLINE

Матрицын мөр 62–65.

- Vocabulary
- Review
- Grammar
- Practice
- Story Mode
- Personal Notebook
- Daily Journal
- Personal learning plan
- Local achievements
- Rabbit room-ийн боломжтой customization
- Local progress
- Ranked multiplayer
- Real-time friend battles
- Live leaderboard
- Territory ownership transfer
- Online friends
- Cloud sync
- External AI conversation.

### 54. AI INTEGRATION

Матрицын мөр 26–27.

- AI conversation
- Personalized explanations
- Writing feedback
- Grammar explanations
- Vocabulary suggestions
- Adaptive study plan
- Provider
- Model
- Server-side credential
- Timeout
- Rate limit
- Usage limit
- Error handling
- Privacy disclosure.

### 55. APPLICATION NAVIGATION

Матрицын мөр 1, 32, 66.

- Нүүр
- Сурах
- Дасгал
- Тэмцээн
- Профайл
- Collapsible navigation sidebar
- Learning area
- Battle and social area
- House and rabbit area
- Library
- Account
- Learning World
- Smart Review
- Stories
- Journal
- Notebook
- Voice Conversation
- Games
- Battle Arena
- Matchmaking
- Custom Room
- Team Battle
- Conquest Map
- My House
- House Upgrade
- Rabbit Room
- Rabbit Shop
- Inventory
- Friends
- Study Together
- Leaderboard
- Leagues
- Season
- Challenges
- Weekly Report
- Certificates.

### 56. RESPONSIVE DESIGN

Матрицын мөр 66–67.

- 320px
- 375px
- 390px
- 430px
- 768px
- 1024px
- 1280px
- 1440px
- 1920px
- Native app-like experience
- Bottom navigation
- Full-screen battle
- Thumb-friendly controls
- Safe area
- Touch interaction
- Wide learning workspace
- Interactive world map
- House customization
- Battle interface
- Optional contextual sidebar.

### 57. MOTION DESIGN

Матрицын мөр 6, 68.

- Rabbit idle
- Blink
- Ear movement
- Walking
- Sleeping
- Wake-up
- Reading
- Listening
- Speaking
- Correct answer
- Incorrect answer
- Flashcard flip
- Page transition
- Learning world unlock
- Battle countdown
- Live score change
- Match victory
- Match defeat
- House upgrade
- Territory capture
- Flag change
- Reward reveal
- League promotion
- Achievement unlock
- Shop purchase
- Room decoration
- Seasonal transition.

### 58. ACCESSIBILITY

Матрицын мөр 68.

- Color contrast
- Keyboard navigation
- Screen reader labels
- Visible focus
- Semantic buttons
- Dialog focus trap and return
- Touch target
- Text scaling
- Reduced motion
- Accessible forms
- Accessible quiz feedback
- Non-color-only status
- Audio transcript
- Microphone alternatives.

### 59. PERFORMANCE AND PWA

Матрицын мөр 65.

- Lazy-load routes and assets where appropriate
- Optimize SVG
- Compress illustrations
- Font optimization
- Responsive images
- Reduce DOM complexity
- Cleanup listeners
- Cleanup realtime subscriptions
- Cache public static assets
- Avoid caching private traffic
- Avoid unnecessary full rerenders
- Measure bundle growth
- Measure load time
- Measure animation smoothness.
