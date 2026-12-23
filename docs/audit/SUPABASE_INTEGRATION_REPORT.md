# Supabase 3.1 · интеграцийн хүрээ

**Native PostgreSQL PASS, hosted integration UNVERIFIED.** Docker client байгаа ч daemon хариулаагүй. Supabase CLI, тохируулсан локал үйлчилгээ эсвэл тусдаа staging credential илрээгүй. Ажиллаж буй production сантай холбогдоогүй. PostgreSQL 17.12-г түр хавтсанд зөвхөн локал туршилтаар ашигласан. [Давтан ажиллуулах заавар](CONCURRENCY_TEST_REPORT.md).

## Өгөгдөл ба эрх

|Хүрээ|Хэрэгжилт ба нотолгоо|
|---|---|
|Профайл, үгийн сан, дүрэм, ахиц, achievement|ew_profiles ба ew_learning_states дотор өмнөх document, revision, RLS хэвээр. Нөөц ew_cloud_backups. Хэрэглэгчийн тусгаарлалт, CAS ба merge тест тэнцсэн.|
|Серверийн XP|ew_economy серверээс сонгосон turn, owner, хугацаа, UTC өдөр, сонголтыг шалгана. ew_arena.study_turns болон verified leaderboard event нэг transaction. Офлайн XP-г Elo, account зоос болгон шууд хувиргахгүй.|
|Валют ба эд зүйл|Эерэг XP-ийн бүхэл 5 тутам 1 зоос, ew_arena.purchases баримтын зардал хасна. Хувийн гэрийн мөрийг түгжиж давхар зарлагаас хамгаална. ew_arena.homes-д төлөв, байрлал, өмсгөл хадгална. Төхөөрөмжийн өмнөх эд зүйлийг автоматаар импортлохгүй.|
|Найз, challenge, match, room, газар|Өмнөх private schema ба definer RPC. 9 дэх migration-д ew_room үндсэн логик private schema-д шилжинэ. Нийтийн wrapper нь сэдэв, түвшнийг шалгаад шүүсэн deck сонгоно. 40 асуулт, 4 багц. Хуучин тоглолтын ID хэвээр.|
|Leaderboard, league|Opt-in profile, verified practice events, Elo, улирал ба газар. Улирлын бүрэн шилжилт ба тусдаа шагналын бүртгэл дутуу.|
|Мэдэгдэл|Шинэ ew_arena_refresh хүснэгтэд өөрийн ID, санамсаргүй мөрийн ID ба revision. Бусад хүснэгтийн payload цацахгүй. RLS уншилт, хэрэглэгчийн UPDATE хориг, pgoutput баталсан. WebSocket ирвэл authorized RPC дахин уншина. Нэг дор олон дохио ирэхэд нэгтгэнэ. Polling fallback хэвээр. Ерөнхий push notification төв болон hosted delivery шалгаагүй.|
|Тайлан|ew_weekly_battles зөвхөн өөрийн дууссан тоглолтыг [start,end) хугацаагаар тоолно. 8 өдрөөс урт хугацааг хориглоно.|

## Нэвтрэх ажиллагаа

Шинээр email/password signup, verification redirect, email заавар нэмсэн. PKCE code боловсруулж дуусахаас өмнө URL-ээс арилгахаа больсон, эрт ирсэн recovery-г эзнээр нь ялгасан. Sign out үед recovery, profile, draft email цэвэрлэнэ. Одоогийн login, magic link, password reset, session restoration, deletion замууд хадгалагдсан. UI markup, signup contract, SQL delete cascade, sync үед account солихыг дотоод тестээр шалгасан. Жинхэнэ Auth API, имэйл, хугацаа дууссан token, PostgREST, хэрэглэгчийн JWT, WebSocket, logout ба account deletion-ийг нэгтгэсэн туршилт үлдсэн. [Гараар тохируулах](USER_SETUP_REQUIRED.md).
