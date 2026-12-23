# Өгөгдлийн сан

Staging орчинд supabase/migrations доторх SQL-ийг нэрийн дарааллаар хэрэглэнэ.

1. 20261117000100 нь ew_profiles, ew_learning_states, ew_cloud_backups болон хувийн RPC.
2. 20261209000100 нь зөвшөөрөлтэй нийтийн нэр, серверийн event, XP самбар.
3. 20261209000200 нь ew_arena schema, players, blocks, questions, matches, answers.
4. 20261209000400 нь friends, land, stakes, зөвшөөрөл, онооны төрөл, бүсийн trigger, ew_community. Шууд action RPC-ийн эрхийг хаана.
5. 20261209000500 нь rooms, members, ew_room.

Шинэ гурван migration-ийг завсар нь клиент нээхгүйгээр нэг staging rollout-д хэрэглэнэ. RLS идэвхтэй, ew_arena-г PostgREST-д ил гаргахгүй. Гол өгөгдлийн эзэмшигч ew_profiles устахад холбоотой тоглогч, түүний оролцсон тоглолт, урилга, найзууд, гишүүнчлэл cascade-аар цэвэрлэгдэнэ. Газрын эзэн null болно. Хувийн санд нэмэлт үйлчилгээний түлхүүр орохгүй.
