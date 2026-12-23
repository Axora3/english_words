# 3.1 · Browser хэмжилт

Windows, Edge 159 headless, loopback production dist. 3.0 эхийг дээрээс нь өөрчлөхийн өмнөх dist дээр Lighthouse mobile суурь авсан. Энгийн HTTP болон контентын шахалттай серверийг тусад нь туршсан. Сүлжээний симуляцтай Lighthouse ба хязгаарлаагүй Playwright тоог хооронд нь нэгтгээгүй.

|Lighthouse mobile|Performance|Accessibility|FCP|LCP|
|---|---:|---:|---:|---:|
|3.0 plain HTTP|63|100|4.9 s|7.1 s|
|3.1 bundle plain HTTP завсрын|67|100|4.7 s|5.4 s|
|3.1 gzip завсрын|84|100|2.5 s|3.2 s|
|3.1 эцсийн Brotli|94|100|2.0 s|2.69 s|

Шахалттай 94/100 нь Performance ≥90, Accessibility ≥95 босгыг давсан. Lighthouse LCP 2.5 s босгоос 190 ms удаан. Нэг удаагийн сорьц. INP, field p75, бодит гар утасны latency UNVERIFIED. dist файл дангаараа hosting-ийн Content-Encoding тохируулахгүй. Brotli content negotiation шаардлагатай.

|Viewport|Load|LCP|CLS|Offline learn reload|RAF / s|
|---|---:|---:|---:|---:|---:|
|390×900|139 ms|576 ms|0|84 ms|62|
|1440×900|141 ms|376 ms|0|82 ms|61|

Үйлдвэрлэлийн багц ES module граф ба stylesheet-үүдийг тус бүр нэгтгэж UTF-8 minify хийсэн. config нь гадна, Supabase client зөвхөн хэрэгтэй үед ачаална. Есөн CSS-ийн дараалал хадгалагдана. SW 90 → 19 файл. Brotli app.js 151271, app.css 24702 byte. Давтан signal нэгтгэх, салгах, fallback polling орсон. Дэлхийн map болон rabbit animation-ийг хадгалсан. 7 шилжилтэд listener 78 → 85, heap ойролцоогоор 3.7 → 4.6 MB. Удаан хугацааны leak хэмжилт дутуу.

Нотолгоо нь audit31/after/lighthouse-{baseline,final,gzip,br}.json ба perf-{390,1440}.json. final нэртэй файл шахалтгүй завсрын хэмжилт, br нь эцсийн багц.

---

## 3.0 архив

# Гүйцэтгэл

Windows, Edge 159.0.4402.78 headless, loopback HTTP, production dist, тус бүр шинэ context, CPU болон сүлжээ хязгаарлаагүй, нэг удаагийн сорьц. perf.mjs, perf.log. Field metrics UNVERIFIED.

|Viewport|Load ms|LCP ms|CLS|Script ms|Heap MB эхлэл → 7 шилжилт|Шилжилт ms|Офлайн learn ms|
|---|---:|---:|---:|---:|---|---|---:|
|390×900|203|592|0|32.5|3.77 → 4.52|24–196|115|
|1440×900|210|420|0|27.4|3.83 → 4.66|24–40|106|

LCP 2500ms, CLS 0.1 зорилтод энэ сорьц багтсан. Шилжилтийг hashchange ба хоёр animation frame хүртэл хэмжсэн. INP ≤200ms, Lighthouse Performance ≥90, Accessibility ≥95 хэмжээгүй. RAF нэг секундэд 61 callback хоёр өргөнд. Battle ачааллын FPS батлаагүй.

Нүүр 726 DOM элемент, layout түүврийн оргил 959 орчим. CDP listener 78 → 85. GC хийгээгүй тул heap өсөлтөөс leak дүгнэхгүй. Давтамжтай route солих, аудио цуцлах, visibility timer, reconnect polling, удаан тоглолтын heap snapshot шаардлагатай. Эцсийн build-ийн шахаагүй CSS 174180, JS 863015, WOFF2 99204, PNG 36646, SVG 1092 byte. SVG-ийн зарим нь JS дотор. Cache-д 90 файл.
