# English Words 3.0 · Хөгжүүлэлтийн тайлан

## Үр дүн

Суурь 93 тесттэй, 100 дүрмийн хичээл, 18 амжилт, 30 үндсэн үгтэй PWA дээр шинэ боломжуудыг нэгтгэлээ. Одоо 117 автомат тест тэнцсэн. [70 шаардлагын матриц](feature-matrix.md) нь хэрэгжсэн болон үлдсэн ажлыг бүлэг бүрээр харуулна.

- app.js, shell.js, home.js, profile.js, index.html, universe.js, universe.css нь хуучин hash route-ууд болон шинэ ертөнц, сургалт, тэмцээн, тайланг холбодог. [Дэлгэцийн хяналт](visual-review.md)
- learning-3*.js болон learning-3.css нь төлөвлөгөө, түвшний баримжаа, ухаалаг давтлага, 9 өгүүллэг, 12 ярианы сэдэв, өдөр тутмын үг, зурагт дасгал, дэвтэр, тэмдэглэл, төвлөрөх горимтой. tools/learning-3*.mjs болон server.mjs нь зөвшөөрөлтэй AI хүсэлтийн локал холболттой. [AI тохиргоо](../architecture/ai-provider.md)
- rabbit-world*.js, rabbit-world.css нь таван бүс, таван шаттай хувийн гэр, 14 дэлгүүрийн эд зүйл, улирлын 10 шагнал, дүрийн үйлдэл болон өрөөний заслыг удирдана. weekly.js нь тайлан, улирал, батламж гаргана. [Эдийн засаг](../game-design/xp-and-economy.md)
- advanced-state.js, merge.js, gamification.js-д өгүүллэгийн анхны амжилтыг нэгтгэнэ. widget-model.js, widget-runtime.js болон widgets/English Words.js нь Scriptable мэдээллийг өргөтгөсөн. [Хадгалалтын хүрээ](../architecture/offline-and-sync.md)
- community.js болон гурван шинэ SQL migration нь урилга, найз, хувийн өрөө, Elo, 1v1, багийн болон хамтын асуулт, газар эзэмших transaction-ийг хэрэгжүүлсэн. Түр хугацаат хамгаалалт хувийн байшинд нөлөөлөхгүй. [Архитектур](../architecture/multiplayer.md), [нууцлал](../architecture/privacy.md), [аюулгүй байдал](../architecture/security.md)
- tests/arena, gamification, learning-3, rabbit-world, weekly тест болон өмнөх regression suite-ийг ажиллуулсан. [Шалгалтын тайлан](test-report.md)

## Ажиллуулах

package.json байгаа english_words дэд хавтсанд npm ci, дараа нь npm run dev ажиллуулж терминалд гарсан localhost хаягийг нээнэ. Локал синкгүй горим шууд ажиллана. Онлайн тоглолтод тусдаа staging Supabase дээр migration-уудыг дарааллаар хэрэглэж .env.local-д SUPABASE_URL ба SUPABASE_ANON_KEY тохируулна. Нийтийн нэр, дүрээ самбарт харуулах эсэхээ өөрөө сонгоно.

frontend-design болон verification-before-completion skill, тусдаа суралцах, туулай, multiplayer ажлын агентууд, Node, PGlite, Edge, Playwright хэрэглэв. Нэмэлт npm хамаарал шаардсангүй. Production deploy, migration, төлбөртэй үйлчилгээ, хэрэглэгчийн өгөгдөл дамжуулах үйлдэл хийгээгүй.

Шинэ зураг, live Supabase, AI provider, бодит төхөөрөмжийн шалгалт, тусгай хөдөлгөөн ба өргөтгөсөн multiplayer боломжууд үлдсэн. [Гаргалтын шалгах хуудас, эрсдэл, буцаах төлөвлөгөө](blockers.md)
