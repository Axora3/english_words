# 3.1 · DEVICE VERIFICATION PENDING

Windows дээр 375×820 хэмжээтэй 10 шилжилтийн туршилт хийсэн. Chrome 159, Edge 159, Chromium 159, Firefox 159, Playwright WebKit 27.2 бүгд offline restart, хувилбар солих, хуучин cache цэвэрлэх, 1 сурсан үгийг хадгалах шалгалт тэнцсэн. WebKit эхний navigation timeout дараа 2 удаа тэнцсэн. Нотолгоо нь audit31 хавтасны chrome-final.log, edge-final.log, chromium.log, firefox.log, webkit-final.log, webkit-rerun.log. Update тестэд SW хувилбарын тэмдэглэгээг localhost дээр өөрчилсөн. Windows WebKit нь iPhone Safari биш.

## Утсан дээр шалгах алхам

Туршилтын HTTPS хаяг болон хувийн мэдээлэл агуулаагүй хоёр тест бүртгэл хэрэгтэй. Утасны localhost нь компьютерийг заахгүй. Шинэ deployment-д тусдаа зөвшөөрөл шаардлагатай.

1. iPhone дээр Safari-аар туршилтын хаяг нээнэ. Share → Add to Home Screen сонгож үндсэн дэлгэцэд нэмнэ. Android дээр Chrome-оор нээж ⋮ → Install app эсвэл Add to Home screen сонгоно.
2. Эхлээд browser tab, дараа нь шинээр нэмсэн дүрсээс тус тус нээж доорх бүх алхмыг давтана.
3. Босоо болон хэвтээ горимд дээд хэсэг, доод цэс, камерын хонхор, дарах талбайг шалга. Том фонт дээр тэмдэглэл бичиж, keyboard нээгдэхэд хадгалах товчид хүрч байгаа эсэхийг хар.
4. Нэг шинэ үг сонгож энгийн, удаан, дахин тоглуулах, зогсоох товчийг дар. Бодит дуу сонсогдох ёстой. Микрофоныг эхлээд хориглож бичгээр хариулаад, дараа нь зөвшөөрч яриа танилтыг шалга. Дуудлага таслах, background → foreground-ийг давт.
5. Нэг удаа бүрэн ачаалсны дараа онгоцны горим асаа. Үг сурч тэмдэглээд хааж дахин нээ. Үг хадгалагдсан, battle offline гэж харагдах ёстой. Сүлжээ сэргээж хоёр дахь төхөөрөмжөөс sync хий. Давхар XP үүсэх ёсгүй.
6. Мэдэгдэл хэрэглэгчийн үйлдлээр зөвшөөрч, хаасан үед алдаа гарахгүйг шалга. Дараагийн туршилтын хувилбарыг нээж update зөвшөөрсний дараа өмнөх үг хэвээр байгааг шалга.
7. Туршилтын найзтай өрөө үүсгэ. Хоёр утас бэлэн болж хариулсны дараа нэгийг түр түгжиж дахин нэвтэр. Дүн, Elo, газар нэг удаа өөрчлөгдсөн эсэхийг тулга.
8. iPhone дээр Scriptable widget-г тусад нь шалга. Утас, OS, browser, build, алхам ба үр дүнг бүртгэ. Зурагт хувийн мэдээлэл байвал халхал.

---

## 3.0 архив

# DEVICE VERIFICATION PENDING

Хэмжилт хийсэн нь Windows Edge headless. Дэлгэцийн өргөн өөрчлөх нь биет төхөөрөмжийн туршилтыг орлохгүй. Дараах мөр бүрд төхөөрөмж, OS, browser version, build ID, огноо, бодит дүн, зураг болон доголдлыг тэмдэглэнэ.

- [ ] iPhone Safari болон Home Screen standalone. Safe area, portrait/landscape, zoom, virtual keyboard, Монгол текст ба IPA, VoiceOver, Scriptable жижиг/дунд хэмжээ шалгах.
- [ ] Android Chrome бага санах ойтой утас. Install, TalkBack, буцах үйлдэл, сэрэх, notification, touch, keyboard, update, offline reload турших.
- [ ] Windows Edge, Chrome, Firefox, macOS Safari. Tab, focus, Escape, dialog, reduced motion, 200%, олон tab ба audio stop шалгах.
- [ ] Англи voice байгаа болон байхгүй нөхцөл. Энгийн, удаан, давтан дуудлага, яриа таслах, output бодитоор сонсогдох, mic allow/deny/revoke, device unavailable, interruption, transcript, typed fallback.
- [ ] Learn → offline → restart → reconnect → sync → хоёр дахь device нэвтрэх. Review, XP, local note, widget, эд зүйлсийн хадгалалтыг бүтээгдэхүүний амлалттай тулгах.
- [ ] Тусдаа staging хэрэглэгчээр friend → battle → disconnect → reconnect → ownership, protected territory, clock drift, lock screen, background турших.
