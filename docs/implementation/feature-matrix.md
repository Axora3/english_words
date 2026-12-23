# English Words 3.0 · Хэрэгжилтийн бүртгэл

Суурь нь өмнөх кодоор ажиллаж буй боломж, локал нь энэ хувилбарын төхөөрөмжийн хэрэгжилт, SQL нь локал PostgreSQL дээрх хэрэгжилтийг заана. Холболт болон төхөөрөмжийн мөрүүдэд гаднын баталгаажуулалт үлдсэн. Хэсэгчилсэн мөрүүдийн дутуу ажлыг тус бүрд тэмдэглэв. Бүх онлайн боломжид Supabase staging болон production баталгаажуулалт хүлээгдэж байна.

| № | Шаардлага | Төлөв | Бодит хүрээ, үлдсэн ажил |
|---|---|---|---|
| 1 | Full UI/UX redesign | Хэсэгчилсэн | Шинэ дэлгэцүүдийг хуучин бүрхүүлд холбов. Гурван шинэ concept дутуу. |
| 2 | Onest typography | Суурь | fonts.css, WOFF2, IPA fallback, PWA cache |
| 3 | Original branding | Суурь | shell.js дахь SVG үсэг, icon.svg |
| 4 | Custom illustrations | Хэсэгчилсэн | 10 үгийн дүрслэл, бүс нутаг, байшин, өрөө, 14 эд зүйл. Бүх үг тусгай зураггүй. |
| 5 | Living Rabbit Companion | Локал | Мэндчилгээ, нэр, төлөв, идэвхгүй үе, хичээл дэх дүр |
| 6 | Rabbit animation | Хэсэгчилсэн | Аудио, микрофон, амралтын төлөв. Алхах, байшин засах хөдөлгөөн дутуу. |
| 7 | Rabbit customization | Локал | Нэр, ороолт, өмсгөл, төрх, орчин |
| 8 | Rabbit Room | Локал | 5 өрөө, хана, шал, 3 байрлал. Чөлөөтэй чирэх боломж дутуу. |
| 9 | Rabbit Shop | Локал | 14 эд зүйл, урьдчилан харах, батлах, давтан худалдан авалтыг хориглох |
| 10 | Inventory | Локал | Хэрэглэх, тайлах, байрлуулах. Зөвхөн төхөөрөмж дээр. |
| 11 | Learning World A1–C1 | Хэсэгчилсэн | 5 бүс, 100 хичээл, үгийн явц, zoom. Газрын зам, тусгай төгсгөлийн сорил дутуу. |
| 12 | Visual Memory 2.0 | Хэсэгчилсэн | Үг, зураг, дуу, өгүүлбэр, төсөөлөл, сэргээн бичих. Тусгай зурагтай 10 үг. |
| 13 | Smart Review | Локал | learning-3.js дэх smartQueue ба үндсэн reviewWord |
| 14 | Placement Test | Хэсэгчилсэн | 8 асуулт, A1–B1 баримжаа. Ахисан түвшний үнэлгээ дутуу. |
| 15 | Personal Learning Plan | Хэсэгчилсэн | Минут, давтах үг, хичээл, ярианы санал. Зорилго тус бүрийн урт хугацааны төлөвлөгөө дутуу. |
| 16 | Story Mode | Хэсэгчилсэн | 9 эх, утга, асуулт, зөв хариултад нэг удаа 20 XP. Тус бүрийн нүүр зураг дутуу. |
| 17 | Listening Stories | Хэсэгчилсэн | Бүтэн эх, өгүүлбэр, хурд, transcript. Бодит төхөөрөмжийн дууг шалгах шаардлагатай. |
| 18 | Daily Journal | Локал | Огноо, ноорог, сэтгэл санаа, хайлт. Хувийн бичлэг төхөөрөмж дээр. |
| 19 | Word of the Day | Локал | Өдрийн тогтвортой сонголт, дуудлага, дуртай үг |
| 20 | Vocabulary Games | Хэсэгчилсэн | 8 төрөл. Илүү өргөн тоглоомын сан дутуу. |
| 21 | Personal Notebook | Локал | Таг, хайлт, хичээлийн холбоос, засах, устгах |
| 22 | Focus Mode | Локал | Таймер, түр зогсоох, үг сэргээн санах, тойм |
| 23 | Voice Conversation | Хэсэгчилсэн | 12 сэдэв, бичих, дуу таних, нэг удаагийн AI хүсэлт |
| 24 | Speaking | Төхөөрөмж | Браузерийн recognition, текстээр хариулах. Бодит микрофон шалгаагүй. |
| 25 | Listening | Төхөөрөмж | Төхөөрөмжийн voice болон playback event. Сонсголын чанарыг батлаагүй. |
| 26 | AI conversation adapter | Холболт | Dev POST endpoint, зөвшөөрөл, хязгаар. Бодит provider дутуу. |
| 27 | AI feedback adapter | Холболт | Бичгийн зөвлөмжийн adapter, туршилтын provider. Hosted endpoint дутуу. |
| 28 | XP | Локал | Суралцах event, давхардал хамгаалалт, өгүүллэгийн шагнал |
| 29 | Levels | Локал | 50 XP тутамд нэг түвшин |
| 30 | Earned currency | Локал | 5 XP тутам нэг зоос, худалдан авалтын баримт |
| 31 | Rewards | Хэсэгчилсэн | Өдрийн XP, долоо хоног, улирлын тэмдэг. Онлайн шагналын дэвтэр дутуу. |
| 32 | Battle Arena | SQL | #arena, queue, invite, history, score |
| 33 | 1v1 battle | SQL | Хоёр Edge session, таван үе, серверийн оноо. Hosted Auth шалгаагүй. |
| 34 | Choose opponent | SQL | 16 тэмдэгтэй код, зөвшөөрөх, татгалзах, block |
| 35 | Friend challenge | SQL | Найзын жагсаалтаас урих. Дуугүй болгох сонголт дутуу. |
| 36 | Custom competition | Хэсэгчилсэн | Хувийн код, өрөөний нэр, төрөл, 3/5/10, 20/45/90 секунд. Нийтийн өрөө, сэдэв, CEFR дутуу. |
| 37 | Group battle | SQL | Хүн бүрийн оноо, бэлэн төлөв, 6 хүртэл тоглогч |
| 38 | Team battle | SQL | 2v2 болон 3v3 тэнцвэрийн дүрэм. 2v2 туршсан. Багийн нэр, гишүүн сонгох дутуу. |
| 39 | Matchmaking | SQL | Casual, Elo ±200, дахин таарах хязгаар |
| 40 | Ranked and casual mode | SQL | Elo зөвхөн ranked, ижил асуулт, хугацааны хяналт |
| 41 | Permanent home | Локал | Хувийн байшин тусдаа хадгалагдана. |
| 42 | House upgrades | Локал | 5 шат, 0/100/350/750/1500 XP |
| 43 | House customization | Хэсэгчилсэн | Дээвэр, өрөө, орчин. Нарийн фасадын сонголт дутуу. |
| 44 | Competitive house conquest | SQL | 1v1 зөвшөөрөл, revision, эцсийн transaction. Багийн эзлэлт дутуу. |
| 45 | Territory map | Хэсэгчилсэн | 5 дүрслэл, эзэн, найз, хамгаалалт. Том газрын зураг, довтолгооны хөдөлгөөн дутуу. |
| 46 | Territory ownership | SQL | Ялагчийн эзэмшил, хуучирсан хүсэлт болон давхардлын шалгалт |
| 47 | Territory protection | SQL | 24 цагийн хамгаалалт, тэнцээний үед эзэн солигдохгүй |
| 48 | Friends | Хэсэгчилсэн | Зөвшөөрөлтэй код хайлт, хүсэлт, цуцлах, устгах, блок. Урилгын холбоос ба хамтарсан сорил дутуу. |
| 49 | Public profile | Хэсэгчилсэн | Сонгосон нийтийн нэр, дүр, харагдах эсэх. Байшин үзэх ба амжилт сонгох дутуу. |
| 50 | Study Together | Хэсэгчилсэн | Хувийн өрөө, нэгдсэн асуулт, нийлбэр дүн. Хамтын зорилго ба тусгай focus timer дутуу. |
| 51 | Leaderboard | Хэсэгчилсэн | XP хугацааны самбар, Elo, найзууд, улирлын ялалт, нутаг. Суралцах XP батлах live writer дутуу. |
| 52 | Leagues | Хэсэгчилсэн | Elo, 5 босго. Улирлын шилжилт, тусгай шагнал дутуу. |
| 53 | Daily challenges | Суурь | daily-challenge.js дэх бодит үйл явдал, нэг удаагийн шагнал |
| 54 | Weekly challenges | Локал | Даваа гараг, шинэ үг ба давталт, нэг тэмдэг |
| 55 | Seasonal events | Хэсэгчилсэн | 4 улирал ба 9-р сарын баяр. Тусгай газрын зураг дутуу. |
| 56 | Seasonal rewards | Локал | Улирлын тэмдэг, таван өнгийн нөмрөг, өрөөний таван чимэглэл. Төхөөрөмж дээр хадгална. |
| 57 | Weekly Report | Хэсэгчилсэн | Өмнөх долоо хоног, 9 үзүүлэлт, санал. Battle тоо, хуваалцах тойм дутуу. |
| 58 | Certificates | Локал | 5–1000 үгийн босго, нэр, огноо, хэвлэх/PDF. Локал бүртгэл дээр үндэслэнэ. |
| 59 | Personalized Widget | Төхөөрөмж | Scriptable жижиг, дунд, туулайн icon, өдрийн үг, цуврал, давталт. iPhone шалгаагүй. |
| 60 | Existing 100 grammar lessons | Суурь | 100 хичээл, долоо хоногийн түгжээ, дасгал, ахиц |
| 61 | Existing learning functionality | Суурь | Үг, review, тест, grammar, analytics, import, search, collections |
| 62 | Existing cloud sync | Холболт | Sync, revision, merge, offline retry тест. Live төслийг шалгаагүй. |
| 63 | Existing backups | Суурь | Хуучин JSON нөөц, шинэ story timestamps. Тусдаа localStorage өгөгдөл орохгүй. |
| 64 | Existing offline mode | Локал | Edge service worker offline reload, сургалт ба дэлгүүр |
| 65 | PWA | Локал | Precache, update, offline navigation, manifest |
| 66 | Mobile and desktop | Локал | Edge 320–1920, төхөөрөмжийн эмуляц |
| 67 | Light and dark mode | Локал | Хоёр горимын layout шалгалт |
| 68 | Accessibility | Хэсэгчилсэн | Гарын удирдлага, label, reduced motion. Дэлгэц уншигчийн бүрэн шалгалт дутуу. |
| 69 | Security | Хэсэгчилсэн | RLS, хувийн schema, RPC, consent. Олон холболтын ачаалал болон hosted entitlement шалгаагүй. |
| 70 | Automated tests | Локал | Node test, PGlite, Edge. Бодит Supabase ба физик төхөөрөмж тусдаа. |

## Дэд шаардлагын индекс

Доорх жагсаалт нь бүлэг бүрийн шалгах хүрээ. Дээрх хүснэгтийн тухайн мөрөнд дурдсан үр дүнг л баталгаажуулсан. Бусад дэд боломжийг тусад нь баталгаажуулаагүй. 1–6, 60–69 дэх ажлын дараалал, орчны шалгалт болон хүлээлцэх шаардлагыг implementation-plan, test-report, visual-review, blockers болон final-report-д холбосон.

### 7. DESIGN DIRECTION

Матрицын мөр 1–4. Cozy forest adventure · Hand-drawn storybook illustration · Warm paper texture · Organic nature-inspired shapes · Friendly green rabbit · Cream and forest green colors · Restrained gold rewards · Beautiful learning environments · Premium human-designed UI · Generic AI-generated SaaS dashboard · Хэт олон ижил card · Хэт олон pill-shaped component · Хэт том bold heading · Хэрэгцээгүй gradient · Хэт их blur · Glassmorphism · Random illustrations · Emoji-only icon system · Хоосон hero section · Placeholder mascot · Fake statistics · Дарахад ажилладаггүй button.

### 8. TYPOGRAPHY SYSTEM

Матрицын мөр 2. Body: 400 · Navigation: 500 · Button: 600 · Section heading: 600 · Page heading: 700 · Vocabulary display: 600.

### 9. COLOR AND COMPONENT SYSTEM

Матрицын мөр 1–4. Forest Green: #234B32 · Deep Green: #315D25 · Primary Green: #518C24 · Bright Green: #78B82A · Soft Green: #E5F2C8 · Warm Cream: #FAF7EA · Paper Cream: #F5F1E2 · Reward Gold: #F5C84C · Scarf Orange: #E9A338 · Error: #D95C65 · Tactile buttons · Icon buttons · Learning cards · Quiz options · Flashcards · Dialogs · Bottom sheets · Search · Navigation · Progress bars · Progress rings · XP indicators · Streak · Rank badge · League badge · House preview · Character wardrobe · Shop items · Inventory · Battle cards · Matchmaking controls · Audio player · Microphone interface · Charts · Skeleton · Loading · Offline · Error · Empty states.

### 10. CUSTOM ILLUSTRATION SYSTEM

Матрицын мөр 4. Rabbit character · Trees · Plants · Mountains · Rivers · Islands · Houses · Gardens · Libraries · Furniture · Books · Food · Vocabulary objects · Trophy · League shields · Seasonal decorations · Clouds · Snow · Background landscapes · Learning world maps.

### 11. RABBIT COMPANION — Амьд туулай

Матрицын мөр 5–7. Урт ногоон чих · Шаргал inner ears · Cream нүүр · Ногоон бие · Улбар шар ороолт · Эелдэг нүүр · Soft organic proportions · Idle · Welcome · Walking · Reading · Writing · Listening · Speaking · Thinking · Happy · Correct answer · Incorrect answer · Encouraging · Celebrating · Sleeping · Waking up · Battle ready · Victory · Defeat · Shopping · Decorating · Level up · Trophy celebration · Offline · Туулайн нэр өгөх · Нэр өөрчлөх · Хувцас солих · Ороолт солих · Чихэвч зүүх · Малгай өмсгөх · Нүдний шил зүүх · Өрөөг өөрчлөх · Background сонгох · Character pose сонгох.

### 12. RABBIT ANIMATION ENGINE

Матрицын мөр 6. APP_OPENED · LESSON_STARTED · ANSWER_CORRECT · ANSWER_INCORRECT · LESSON_COMPLETED · AUDIO_STARTED · AUDIO_ENDED · MIC_STARTED · MIC_STOPPED · BATTLE_STARTED · BATTLE_WON · BATTLE_LOST · LEVEL_UP · IDLE_TIMEOUT · USER_RETURNED · CSS animation · SVG animation · Web Animations API · Existing stack-compatible animation system.

### 13. LEARNING WORLD

Матрицын мөр 11. Small cottage · Green fields · Beginner words · Basic sentences · Friendly rabbit · Forest · Tree houses · Streams · Bridges · Everyday conversations · Mountains · Hiking trails · Snow · Camps · Intermediate learning challenges · Ocean · Islands · Hidden library · Advanced vocabulary · Complex conversation · Castle · Large library · Academy · Advanced grammar · Final challenges · Interactive lesson nodes · Current location · Completed lessons · Locked lessons · Checkpoints · Milestones · Rewards · Progress · Scroll and zoom.

### 14. PERSONAL LEARNING PLAN

Матрицын мөр 15. Current level · Study goals · Daily schedule · Available study time · Learned words · Weak words · Review due · Grammar progress · Listening performance · Speaking history · Test results · New words · Review · Grammar · Practice · Listening · Speaking · Optional story.

### 15. PLACEMENT TEST

Матрицын мөр 14. Vocabulary · Grammar · Reading · Listening · Basic writing · Suggested learning level · Strengths · Weak areas · Recommended starting world · Personal learning plan.

### 16. VISUAL MEMORY 2.0

Матрицын мөр 12. Үгийг харах. · Illustration харах. · Дуудлага сонсох. · Монгол утгыг ойлгох. · Төсөөллийн тайлбар унших. · Жишээ өгүүлбэр үзэх. · Зураг хараад үгийг санах. · Дуу сонсоод зураг сонгох. · Үг болон зураг холбох. · Өгүүлбэр зохиох. · Тодорхой хугацааны дараа дахин сэргээн санах. · Image to word · Word to image · Audio to image · Image matching · Visual recall · Memory flashcard · Sentence association · Mnemonic practice.

### 17. SMART REVIEW

Матрицын мөр 13. Overdue words · Frequently missed words · Difficult words · Low recall confidence · Recent mistakes · Unreviewed words.

### 18. STORY MODE

Матрицын мөр 16. Daily life · Travel · Friendship · School · Work · Nature · Shopping · Adventure · Rabbit world · CEFR label · Estimated reading time · Illustrated cover · English text · Optional Mongolian translation · Tap-to-translate vocabulary · Sentence pronunciation · New words · Comprehension questions · Story completion reward.

### 19. LISTENING STORIES

Матрицын мөр 17. Play · Pause / stop · Replay · Playback speed · Transcript toggle · Sentence-by-sentence playback · Vocabulary highlights · Comprehension test · Completion tracking.

### 20. DAILY JOURNAL

Матрицын мөр 18. Daily writing prompt · Free writing · Mood optional · Word count · Saved draft · Revision history · Calendar · Search · Private journal entries · Export · Delete.

### 21. WORD OF THE DAY

Матрицын мөр 19. Illustration · Pronunciation · Mongolian meaning · Example sentence · CEFR · Save · Practice · Share optional.

### 22. VOCABULARY GAMES

Матрицын мөр 20. Word matching · Memory pairs · Picture quiz · Audio quiz · Word scramble · Sentence builder · Spelling challenge · Synonym challenge · Antonym challenge · Timed vocabulary quiz · Instructions · Start · Pause боломжтой бол · Progress · Feedback · Results · Retry · Reward.

### 23. PERSONAL NOTEBOOK

Матрицын мөр 21. Notes · Vocabulary notes · Grammar notes · Tags · Search · Favorite notes · Link to word · Link to grammar lesson · Create · Edit · Delete · Export.

### 24. FOCUS MODE

Матрицын мөр 22. Minimal learning layout · Hidden nonessential navigation · Optional study timer · Pause · Continue · Exit · Reduced notifications · Session summary.

### 25. VOICE CONVERSATION

Матрицын мөр 23, 26. Self introduction · Ordering coffee · Restaurant · Airport · Hotel · Shopping · Job interview · School · Workplace · Talking with friends · Asking for directions · Travel · Original dialogue scenarios · Rabbit character · Text-to-speech · User speaking input · Suggested replies · Multiple valid answer patterns · Hints · Retry · Conversation summary · Interactive conversation · Context-aware responses · Learning-level adaptation · Grammar suggestions · Vocabulary suggestions · Conversation summary · Mistake explanations.

### 26. VOICE AND MICROPHONE EXPERIENCE

Матрицын мөр 23–25. Premium microphone button · Listening pulse · Audio player · Playback progress · Normal speed · Slow speed · Replay · Transcript · Recognition result · Permission state · Unsupported state · Error state · Idle · Requesting permission · Ready · Listening · Processing · Result · Error · Cancelled.

### 27. GAME ECONOMY

Матрицын мөр 28–31. Learning XP · Character level · Competitive rating · League rank · Coins эсвэл earned cosmetic currency · House level · Owned items · Territory control · Seasonal points · New word learned: +10 XP · Successful review: +5 XP · Completed grammar lesson: +30 XP · Completed practice: +15 XP · Daily test: +25 XP · Completed story: +20 XP · Daily challenge: configured reward.

### 28. BATTLE ARENA

Матрицын мөр 32–40. Quick match · 1 vs 1 · Friend challenge · Choose opponent · Custom room · Group battle · Team battle · Ranked mode · Casual mode · Practice battle · Match history · Invitations · Current season.

### 29. 1 VS 1 BATTLE

Матрицын мөр 33. Хэрэглэгч Battle Arena руу орно. · Opponent сонгоно эсвэл matchmaking эхлүүлнэ. · Хоёр тал mode, difficulty болон дүрмийг харна. · Хоёр тал ready болно. · Countdown эхэлнэ. · Ижил нөхцөлтэй quiz эхэлнэ. · Answer validation server-authoritative байна. · Live score шинэчлэгдэнэ. · Match дуусна. · Winner тодорхойлогдоно. · Reward болон rating update нэг удаа хийгдэнэ. · Results, rematch болон exit боломж гарна. · Two player avatars · Two rabbit characters · Player names · Score · Question number · Timer · Current streak · Progress indicator · House or territory preview · Question content · Answer options · Audio control шаардлагатай үед · Connection status · Result feedback · Vocabulary battle · Grammar battle · Listening battle · Spelling battle · Sentence builder battle · Visual memory battle · Mixed learning battle · 10 questions · 20 seconds per question for timed mode · Correct answer: base points · Optional limited speed bonus.

### 30. CUSTOM COMPETITION

Матрицын мөр 36. Room name · Invite-only or discoverable · 1v1 · Free-for-all · Team mode · Question count · Difficulty · CEFR · Topic · Vocabulary collection · Grammar · Listening · Time limit · Ranked or casual · Territory stake optional.

### 31. TEAM BATTLE

Матрицын мөр 37–38. 2 vs 2 · 3 vs 3 · Small group battle · Friend team · Custom team room · Name · Members · Ready state · Combined score · Individual contribution · Results.

### 32. HOUSE SYSTEM — Миний байшин

Матрицын мөр 41. Exterior · Interior · Garden · Library · Study room · Bedroom · Living room · Greenhouse · Decorations · Furniture · Trophy display · Rabbit companion.

### 33. HOUSE DEVELOPMENT

Матрицын мөр 42–43. Байшин томорно. · Нэмэлт өрөө нээгдэнэ. · Шинэ тавилга нээгдэнэ. · Цэцэрлэг хөгжүүлнэ. · Номын сан томорно. · Шинэ decoration ашиглах боломжтой болно. · Байшингийн exterior өөрчлөгдөнө. · Small wooden cottage · Basic furniture · Small garden · Comfortable cottage · Extra room · Larger garden · Large learning house · Library · Greenhouse · Trophy room · Premium estate · Multiple rooms · Rare decorations · Large garden · Grand knowledge castle · Large library · Special architecture · Prestige cosmetic rewards.

### 34. HOUSE CONQUEST — Байшин эзлэх тэмцээн

Матрицын мөр 44. Map дээрээс газар сонгох. · Available territory харах. · Current owner харах. · Challenge илгээх. · Тэмцээний дүрэм харах. · 1v1 эсвэл team battle хийх. · Ялсан тохиолдолд territory control авах. · Conquest house хөгжүүлэх. · Өөрийн эзэмшдэг газрыг хамгаалах. · Хэрэглэгчийн хувийн байшин. · Суралцах progress-оор хөгждөг. · Ялагдсанаар устахгүй. · Бусад хэрэглэгч зөвшөөрөлгүй авах боломжгүй. · Conquest-д зориулсан тусдаа виртуал эзэмшил. · Тэмцээний үр дүнгээр owner солигдож болно. · Challenge consent шаардлагатай. · Season болон contest rules үйлчилнэ..

### 35. CONQUEST WORLD MAP

Матрицын мөр 45–47. Own territory · Friend territory · Other player territory · Neutral territory · Available challenge · Protected territory · Active battle · Captured territory · Green valley · Forest village · Mountain settlement · Island village · Knowledge city · Flag transition · House ownership animation · Rabbit celebration · Territory color update · Reward reveal.

### 36. RABBIT ROOM

Матрицын мөр 8. Bedroom · Study room · Library · Garden · Living room · Furniture байрлуулах. · Decoration солих. · Wall color сонгох. · Floor сонгох. · Bookshelf тохижуулах. · Trophy байрлуулах. · Туулайн хувцас солих..

### 37. RABBIT SHOP

Матрицын мөр 9–10. Scarves · Hats · Headphones · Glasses · Clothes · Furniture · Plants · Bookshelves · Lamps · Wall decorations · Garden items · House styles · Seasonal cosmetics · Original illustration · Item name · Description · Price in earned currency · Unlock requirement · Owned status · Preview · Purchase confirmation · Owned items · Equipped items · Available items · Locked items · Seasonal items.

### 38. FRIENDS AND SOCIAL SYSTEM

Матрицын мөр 48–49. Friend search · Friend request · Accept · Decline · Remove friend · Block · Invite code · Friend profile · Invite to battle · Invite to study session · Shared challenge · Visit public house preview · Display name · Avatar · Public level · Public league · Selected achievements · Public house preview · Friendship status.

### 39. STUDY TOGETHER

Матрицын мөр 50. Private study room · Invite friends · Shared study goal · Group progress · Focus timer · Ready state · Group vocabulary practice · Cooperative quizzes · Session summary · Shared challenge completion.

### 40. LEADERBOARD

Матрицын мөр 51. Weekly · Monthly · All-time · Current season · Friends · Global · League · Territory conquest · Top 3 podium · Gold / silver / bronze positions · Rabbit avatars · Player house illustration · Crown · Rank · Score · Current user's position · Promotion indicator · Demotion indicator.

### 41. LEAGUE SYSTEM

Матрицын мөр 52. Bronze · Silver · Gold · Emerald · Diamond · Original badge · House theme · Entry requirement · Current rank · Promotion threshold · Demotion rule · Season duration · Reward.

### 42. DAILY AND WEEKLY CHALLENGES

Матрицын мөр 53–54. Learn five new words. · Review ten words. · Complete a grammar lesson. · Complete listening practice. · Complete a story. · Participate in a battle. · Complete cooperative study. · Customize rabbit room. · Daily reset · Progress · Claim reward · Duplicate claim protection · Weekly period · Multiple tasks · Progress · Completion rewards · Optional friend challenge.

### 43. SEASONAL EVENTS

Матрицын мөр 55–56. Spring forest · Summer adventure · Autumn harvest · Winter village · Special learning festival · Original theme · Limited-time learning challenges · Seasonal cosmetics · Profile badge · House decoration · Rabbit outfit · Seasonal leaderboard · Reward collection.

### 44. WEEKLY REPORT

Матрицын мөр 57. Words learned · Words reviewed · Grammar lessons completed · Study time · Accuracy · Weak words · Listening practice · Speaking practice · Stories completed · Battles played · Personal progress · Next-week recommendations.

### 45. CERTIFICATES

Матрицын мөр 58. Display name · Completed learning milestone · Date · English Words branding · Rabbit mascot · Optional certificate identifier.

### 46. PERSONALIZED WIDGET

Матрицын мөр 59. Rabbit mascot · Word of the Day · Current word · Daily progress · Streak · Review due · Study schedule.

### 47. EXISTING LEARNING FEATURES — Нэгийг ч орхихгүй

Матрицын мөр 60–65. Daily schedule · Vocabulary learning · Word detail · Pronunciation · Visual memory · Spaced repetition · Review session · Daily test · Test results · Favorites · Difficult words · Learning history · Weak words · Grammar lessons · Grammar exercises · Grammar unlock rules · Listening five modes · Speaking · Writing · Spelling four modes · Sentence builder · Synonyms · Antonyms · Phrases · Context learning · Collocations · Phrasal verbs · Word families · Dictionary · Search · CEFR filters · POS filters · Collections · Collection CRUD · Collection quiz · Collection flashcards · Import · Export · Backup · Restore · Calendar · Heatmap · Analytics · Goals · Achievements · Daily challenge · Mistakes · Theme · Language selection · Compact mode · Notifications · Account · Cloud sync · PWA · Offline · Widget · Settings · More / Tools.

### 48. MULTILINGUAL SUPPORT

Матрицын мөр 61. Chinese · Korean · Japanese.

### 49. SUPABASE BACKEND ARCHITECTURE

Матрицын мөр 32–52, 62. Public profiles · Profile visibility · Friendships · Friend requests · Blocked users · Battle invitations · Matchmaking entries · Battle rooms · Battle participants · Battle questions · Battle answers · Match results · Rating history · Leaderboard entries · Seasons · Leagues · Territories · Territory ownership · Territory claims · Permanent homes · House upgrades · Room layouts · Cosmetics catalog · User inventory · Equipped items · Reward events · Currency transactions · Challenges · Challenge progress · Certificates · Study rooms.

### 50. REALTIME MULTIPLAYER

Матрицын мөр 32–40. Lobby created · Waiting for opponent · Invitation pending · Opponent joined · Ready · Countdown · Match active · Answer submitted · Round complete · Match complete · Reconnecting · Disconnected · Cancelled · Forfeit · Error.

### 51. FAIR PLAY AND ANTI-CHEAT

Матрицын мөр 33, 39, 69. Server-side scoring · Answer validation · Server-side deadline · Unique answer per round · Match participant authorization · Reward deduplication · Rating update deduplication · Rate limiting · Matchmaking abuse prevention · Repeat opponent farming protection · Custom room reward limits · Replay protection · Transactional ownership transfer · Concurrent claim protection.

### 52. PRIVACY AND SECURITY

Матрицын мөр 49, 69. Authentication · Row Level Security · Least privilege · Input validation · Output escaping · Secure RPC · Rate limits · Secret management · Transaction safety · Authorization per action · Data minimization.

### 53. LOCAL-FIRST AND OFFLINE

Матрицын мөр 62–65. Vocabulary · Review · Grammar · Practice · Story Mode · Personal Notebook · Daily Journal · Personal learning plan · Local achievements · Rabbit room-ийн боломжтой customization · Local progress · Ranked multiplayer · Real-time friend battles · Live leaderboard · Territory ownership transfer · Online friends · Cloud sync · External AI conversation.

### 54. AI INTEGRATION

Матрицын мөр 26–27. AI conversation · Personalized explanations · Writing feedback · Grammar explanations · Vocabulary suggestions · Adaptive study plan · Provider · Model · Server-side credential · Timeout · Rate limit · Usage limit · Error handling · Privacy disclosure.

### 55. APPLICATION NAVIGATION

Матрицын мөр 1, 32, 66. Нүүр · Сурах · Дасгал · Тэмцээн · Профайл · Collapsible navigation sidebar · Learning area · Battle and social area · House and rabbit area · Library · Account · Learning World · Smart Review · Stories · Journal · Notebook · Voice Conversation · Games · Battle Arena · Matchmaking · Custom Room · Team Battle · Conquest Map · My House · House Upgrade · Rabbit Room · Rabbit Shop · Inventory · Friends · Study Together · Leaderboard · Leagues · Season · Challenges · Weekly Report · Certificates.

### 56. RESPONSIVE DESIGN

Матрицын мөр 66–67. 320px · 375px · 390px · 430px · 768px · 1024px · 1280px · 1440px · 1920px · Native app-like experience · Bottom navigation · Full-screen battle · Thumb-friendly controls · Safe area · Touch interaction · Wide learning workspace · Interactive world map · House customization · Battle interface · Optional contextual sidebar.

### 57. MOTION DESIGN

Матрицын мөр 6, 68. Rabbit idle · Blink · Ear movement · Walking · Sleeping · Wake-up · Reading · Listening · Speaking · Correct answer · Incorrect answer · Flashcard flip · Page transition · Learning world unlock · Battle countdown · Live score change · Match victory · Match defeat · House upgrade · Territory capture · Flag change · Reward reveal · League promotion · Achievement unlock · Shop purchase · Room decoration · Seasonal transition.

### 58. ACCESSIBILITY

Матрицын мөр 68. Color contrast · Keyboard navigation · Screen reader labels · Visible focus · Semantic buttons · Dialog focus trap and return · Touch target · Text scaling · Reduced motion · Accessible forms · Accessible quiz feedback · Non-color-only status · Audio transcript · Microphone alternatives.

### 59. PERFORMANCE AND PWA

Матрицын мөр 65. Lazy-load routes and assets where appropriate · Optimize SVG · Compress illustrations · Font optimization · Responsive images · Reduce DOM complexity · Cleanup listeners · Cleanup realtime subscriptions · Cache public static assets · Avoid caching private traffic · Avoid unnecessary full rerenders · Measure bundle growth · Measure load time · Measure animation smoothness.
