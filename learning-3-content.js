// Original short readings and scripted speaking prompts.
export const stories = [
  ['Daily life','A1','Early light','It is six. I open the window. A small bird sings in our tree.','Цаг зургаа болжээ. Би цонхоо нээлээ. Манай модон дээр жижиг шувуу жиргэнэ.','window','цонх','Where is the bird?','In the tree','In the kitchen'],
  ['Travel','A2','The last bus','We miss the last bus. A farmer gives us a ride. We reach the village before dark.','Бид сүүлийн автобуснаас хоцров. Тариачин биднийг хүргэж өглөө. Харанхуй болохоос өмнө тосгонд хүрэв.','village','тосгон','Who helps us?','A farmer','A driver on the bus'],
  ['Friendship','A1','Two cups','Lina has two cups. She gives a blue cup to her friend. They drink tea together.','Лина хоёр аягатай. Найздаа цэнхэр аягаа өгөв. Тэд хамтдаа цай уув.','cup','аяга','What do they drink?','Tea','Milk'],
  ['School','A2','The paper tower','Our class builds a tower from paper. The wind blows it down. We close the door and try again.','Манай анги цаасаар цамхаг босгов. Салхинд нурлаа. Бид хаалгаа хаагаад дахин оролдов.','tower','цамхаг','Why did the tower fall?','The wind','The rain'],
  ['Work','B1','First delivery','Although the address was incomplete, Nara recognised the bakery in the photo. She delivered the flour just in time for lunch.','Хаяг дутуу байсан ч Нара зурган дээрх нарийн боовны газрыг танив. Тэр өдрийн хоолноос өмнө гурилыг амжиж хүргэлээ.','flour','гурил','What helped Nara?','A photo','A map'],
  ['Nature','A2','Tiny roots','A seed falls into a crack in the wall. After a week of rain, two leaves appear.','Хананы завсарт үр унав. Долоо хоног бороо орсны дараа хоёр навч цухуйлаа.','seed','үр','How many leaves appear?','Two','Seven'],
  ['Shopping','A1','A green bag','Dad buys six apples. He puts them in a green bag. I carry the bag home.','Аав зургаан алим авав. Түүнийгээ ногоон уутанд хийв. Би уутаа гэртээ авчирлаа.','apples','алим','What colour is the bag?','Green','Red'],
  ['Adventure','B1','A silver trail','As the sun set, we lost sight of the trail. Moonlight on the river showed us the way back to camp.','Нар жаргахад бид жимээ харахаа болив. Голд туссан сарны гэрэл буудал руу буцах замыг заалаа.','trail','жим','What guided the group?','Moonlight','A torch'],
  ['Rabbit world','A2','The orange scarf','A rabbit hangs his scarf on a branch. A mouse uses it as a bridge to cross the stream.','Туулай ороолтоо мөчир дээр тохов. Хулгана түүнийг гүүр болгон горхийг гаталлаа.','bridge','гүүр','Who crosses the stream?','A mouse','A rabbit']
].map(([category,level,title,text,mn,term,meaning,question,answer,other])=>({category,level,title,text,mn,term,meaning,question,answer,other}));

export const dialogues = [
 ['Introduction','What is your name?','My name is Mia.','I am Mia.','Where are you from?','I am from Mongolia.','I come from Mongolia.'],
 ['Coffee','What can I get you?','A coffee, please.','I would like tea.','For here or to go?','To go, please.','For here.'],
 ['Restaurant','Are you ready to order?','Yes, please.','I am ready.','What would you like?','Soup, please.','I would like rice.'],
 ['Airport','May I see your passport?','Here it is.','Of course.','Any bags to check?','Just one.','No, thanks.'],
 ['Hotel','Do you have a reservation?','Yes, I do.','Yes, under Kim.','How many nights?','Two nights.','Just one.'],
 ['Shopping','Can I help you?','I need a coat.','A jacket, please.','What size?','Medium, please.','Small.'],
 ['Job interview','What are your strengths?','I learn fast.','I am organised.','When can you start?','Next week.','Today.'],
 ['School','What is your favourite subject?','English.','I like music.','When is the next class?','At nine.','Tomorrow.'],
 ['Workplace','Can we meet today?','Yes, we can.','Sure.','Does noon work?','Yes, it does.','How about two?'],
 ['Friends','Are you free tonight?','Yes, I am.','Yes.','Shall we go out?','Sounds good.','Yes, please.'],
 ['Directions','Where is the station?','Turn left.','Go straight.','Is it far?','No, it is close.','Five minutes away.'],
 ['Travel','Where are you going?','To London.','To Seoul.','How will you get there?','By plane.','I will fly.']
];
