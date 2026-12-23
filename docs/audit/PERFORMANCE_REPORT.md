# Гүйцэтгэл

Windows, Edge 159.0.4402.78 headless, loopback HTTP, production dist, тус бүр шинэ context, CPU болон сүлжээ хязгаарлаагүй, нэг удаагийн сорьц. perf.mjs, perf.log. Field metrics UNVERIFIED.

|Viewport|Load ms|LCP ms|CLS|Script ms|Heap MB эхлэл → 7 шилжилт|Шилжилт ms|Офлайн learn ms|
|---|---:|---:|---:|---:|---|---|---:|
|390×900|203|592|0|32.5|3.77 → 4.52|24–196|115|
|1440×900|210|420|0|27.4|3.83 → 4.66|24–40|106|

LCP 2500ms, CLS 0.1 зорилтод энэ сорьц багтсан. Шилжилтийг hashchange ба хоёр animation frame хүртэл хэмжсэн. INP ≤200ms, Lighthouse Performance ≥90, Accessibility ≥95 хэмжээгүй. RAF нэг секундэд 61 callback хоёр өргөнд. Battle ачааллын FPS батлаагүй.

Нүүр 726 DOM элемент, layout түүврийн оргил 959 орчим. CDP listener 78 → 85. GC хийгээгүй тул heap өсөлтөөс leak дүгнэхгүй. Давтамжтай route солих, аудио цуцлах, visibility timer, reconnect polling, удаан тоглолтын heap snapshot шаардлагатай. Эцсийн build-ийн шахаагүй CSS 174180, JS 863015, WOFF2 99204, PNG 36646, SVG 1092 byte. SVG-ийн зарим нь JS дотор. Cache-д 90 файл.
