# 지역 사람 부탁 (BAL.mapsOn) 데이터 — 새 지역 사람 53명 + 부탁 + 4개 언어
# python3 tools/maps/nq_data.py  →  reaper/js/npcq.js 의 @@NQ_DATA 구역을 다시 쓰고, i18n_data.js 에 빠진 번역을 넣음
# 줄: key: (who, 이름, 한마디, 부탁 종류, n 또는 to, 물건, 부탁 말, 고맙다는 말) — 글은 (ko, ja, zh, en)
# 부탁 종류: give(같은 지역 사람 to 번에게 물건 전하기) · look(큰 랜드마크 살펴보기) · soul(혼 n개) · tap(직접 눌러 n개) · wraith(원귀 n마리)

NQ = {
 'market': ('qmallet', ('방망이 장인', '棍棒職人', '棒槌匠人', 'Club Maker'),
   ('「도깨비 방망이는 박달나무로 깎아야 금이 잘 나와. 나무 고르는 데만 십 년이야.」', '「鬼の棍棒はカバの木で削らなきゃ金が出ねえ。木を選ぶだけで十年さ。」', '「鬼怪棒槌得用桦木削，才能敲出金子。光挑木头就要十年。」', '"A goblin club must be birch to make gold. Picking the wood alone takes ten years."'),
   'give', 0, ('대팻밥', 'かんなくず', '刨花', 'wood shavings'),
   ('「엿장수가 엿 고을 불쏘시개가 없대. 이 대팻밥 좀 갖다주겠나?」', '「飴屋が火種がないってさ。このかんなくず、届けてくれるか?」', '「卖糖的说没有引火柴了。帮我把这些刨花送去吧?」', '"The taffy seller has no kindling. Could you take him these shavings?"'),
   ('「불이 잘 붙었다지? 덕분에 엿 냄새가 여기까지 나네. 고맙네!」', '「よく燃えたって? おかげで飴の匂いがここまでするよ。ありがとな!」', '「火点着了吧?托你的福，糖香都飘到这儿了。谢啦!」', '"Fire\'s going? I can smell the taffy from here. Thanks!"')),
 'pass': ('qbobjim', ('봇짐장수', '行商人', '货郎', 'Peddler'),
   ('「고개 하나 넘을 때마다 짐이 가벼워져요. 근심을 하나씩 내려놓고 오거든요.」', '「峠を越えるたびに荷が軽くなるんです。心配を一つずつ置いてくるから。」', '「每翻一座山，担子就轻一点。因为烦恼一个个放下了。」', '"Each pass I cross, my pack gets lighter. I leave a worry behind every time."'),
   'look', 0, None,
   ('「서낭나무에 소원 천을 매고 왔는데, 잘 매였는지 좀 봐 주실래요?」', '「城隍の木に願い布を結んできたんですが、ちゃんと結べてるか見てくれます?」', '「我在城隍树上系了许愿布，能帮我看看系牢了没?」', '"I tied a wish cloth on the guardian tree. Could you check it\'s tied well?"'),
   ('「잘 매였다고요? 이제 마음 놓고 고개를 넘겠어요. 고마워요!」', '「ちゃんと結べてた? これで安心して峠を越えられます。ありがとう!」', '「系牢了?那我就放心翻山了。谢谢!」', '"It\'s tied well? Now I can cross with peace of mind. Thank you!"')),
 'bamboo': ('qbasket', ('대바구니 할아범', '竹かご爺さん', '竹篮老爷爷', 'Basket Weaver'),
   ('「대나무는 속이 비어서 곧게 자라지. 사람도 욕심을 비워야 곧아지는 법이야.」', '「竹は中が空だからまっすぐ育つ。人も欲を空にすればまっすぐになるもんじゃ。」', '「竹子心是空的，所以长得直。人也要放下贪心才能正直。」', '"Bamboo grows straight because it\'s hollow. So do people who let go of greed."'),
   'soul', 120, None,
   ('「바구니를 다 짰는데 담을 게 없구먼. 혼 좀 모아다 주겠나?」', '「かごを編み終えたが入れる物がない。魂を集めてくれんか?」', '「篮子编好了却没东西装。帮我收些魂来吧?」', '"The basket\'s done but it\'s empty. Could you gather some souls?"'),
   ('「바구니가 꽉 찼구먼! 이렇게 빛나는 바구니는 처음일세. 고맙네.」', '「かごがいっぱいじゃ! こんなに光るかごは初めてじゃよ。ありがとう。」', '「篮子满了!头一回见这么亮的篮子。谢谢你。」', '"The basket\'s full! Never seen one glow like this. Thank you."')),
 'river': ('qferrykid', ('뱃삯 받는 꼬마', '渡し賃の子', '收船钱的小孩', 'Fare Collector'),
   ('「뱃삯은 엽전 한 닢이에요! 없으면… 재밌는 이야기 하나도 받아요.」', '「渡し賃は銭一枚です! なければ…面白い話一つでもいいですよ。」', '「船钱一枚铜钱!没有的话…讲个有趣的故事也行。」', '"The fare is one coin! No coin? A funny story works too."'),
   'give', 3, ('종이 등불', '紙灯籠', '纸灯笼', 'paper lantern'),
   ('「등불 아이가 새 등불을 기다려요. 이것 좀 전해 주세요!」', '「灯籠の子が新しい灯籠を待ってるんです。これを届けてください!」', '「提灯的孩子在等新灯笼。帮我送过去吧!」', '"The lantern child is waiting for a new lantern. Please take this!"'),
   ('「등불이 밝아져서 나루가 환해졌어요! 고마워요, 차사님!」', '「灯籠が明るくなって渡し場が明るくなりました! ありがとう!」', '「灯笼亮了，渡口也亮堂了!谢谢差使大人!」', '"The ferry is bright with the new lantern! Thank you!"')),
 'field': ('qreedkid', ('억새 꺾는 아이', 'ススキ折りの子', '折芒草的孩子', 'Reed Picker'),
   ('「억새로 빗자루를 만들 거예요. 근데 원귀가 자꾸 와서 무서워요.」', '「ススキでほうきを作るんです。でも怨霊がよく来て怖いの。」', '「我要用芒草做扫帚。可是冤鬼老来，好可怕。」', '"I\'m making a broom from reeds. But wraiths keep coming and scare me."'),
   'wraith', 2, None,
   ('「원귀 두 마리만 쫓아 주세요. 그럼 마음 놓고 억새를 꺾을 수 있어요.」', '「怨霊を二体だけ追い払ってください。そしたら安心して折れるの。」', '「帮我赶走两只冤鬼吧。这样我就能安心折芒草了。」', '"Please chase off two wraiths. Then I can pick reeds in peace."'),
   ('「조용해졌어요! 빗자루 다 만들면 차사님 길부터 쓸어 드릴게요.」', '「静かになった! ほうきができたら、まず差使さまの道を掃きますね。」', '「安静了!扫帚做好了先给差使大人扫路。」', '"It\'s quiet now! When the broom\'s done, I\'ll sweep your path first."')),
 'gate': ('qmason', ('성벽 보수공 귀졸', '城壁修理の鬼卒', '修城墙的鬼卒', 'Wall Mender'),
   ('「성벽에 금이 가면 이승 바람이 새어 들어와. 그럼 망자들이 집 생각에 울거든.」', '「城壁にひびが入ると現世の風が入る。すると亡者が家を想って泣くんだ。」', '「城墙一裂，阳间的风就漏进来。亡者就会想家哭起来。」', '"A crack in the wall lets the living world\'s wind in. Then the dead cry for home."'),
   'look', 0, None,
   ('「귀문 기둥을 새로 메웠는데, 금 간 데 없나 한번 봐 주게.」', '「鬼門の柱を埋め直したんだが、ひびがないか見てくれ。」', '「鬼门柱子刚补好，帮我看看还有没有裂缝。」', '"I just patched the gate pillars. Take a look for any cracks."'),
   ('「멀쩡하다고? 휴, 오늘은 일찍 퇴근하겠군. 고맙네!」', '「無事だって? ふう、今日は早く上がれるな。ありがとう!」', '「没问题?呼，今天能早点收工了。谢啦!」', '"All good? Phew, I can clock out early. Thanks!"')),
 'hell': ('qwoodjol', ('장작 패는 옥졸', '薪割りの獄卒', '劈柴的狱卒', 'Woodcutter Jailer'),
   ('「가마솥 불은 꺼지면 안 돼. 그래서 나는 백 년째 장작만 패고 있지.」', '「釜の火は絶やせねえ。だから俺は百年薪ばかり割ってる。」', '「锅底的火不能灭。所以我劈了一百年柴。」', '"The cauldron fire must never die. I\'ve been chopping wood for a hundred years."'),
   'soul', 150, None,
   ('「장작보다 혼불이 더 오래 타더라고. 혼 좀 모아다 주겠어?」', '「薪より魂火のほうが長く燃えるんだ。魂を集めてくれるか?」', '「魂火比柴烧得久。帮我收些魂来吧?」', '"Soul fire burns longer than wood. Could you gather some souls?"'),
   ('「불이 아주 활활 타는군! 오늘은 도끼 좀 내려놓고 쉬겠어. 고마워!」', '「火がごうごう燃えてる! 今日は斧を置いて休むよ。ありがとな!」', '「火烧得正旺!今天能放下斧头歇会儿了。谢了!」', '"The fire\'s roaring! I can put the axe down today. Thanks!"')),
 'palace': ('qinkboy', ('먹 가는 동자', '墨をする童子', '磨墨童子', 'Ink Boy'),
   ('「먹을 천 번 갈면 명부에 쓴 글씨가 천 년 가요. 팔이 너무 아파요…」', '「墨を千回すれば冥簿の字が千年もつんです。腕が痛い…」', '「墨磨一千下，冥簿上的字能留一千年。胳膊好酸…」', '"Grind ink a thousand times and the ledger lasts a thousand years. My arm hurts..."'),
   'give', 0, ('새로 간 먹', 'すりたての墨', '新磨的墨', 'fresh ink'),
   ('「사관 나리께 새로 간 먹을 갖다드려야 해요. 대신 좀 전해 주세요!」', '「史官さまにすりたての墨を届けなきゃ。代わりにお願いします!」', '「要把新磨的墨送给史官大人。帮我送去吧!」', '"The historian needs fresh ink. Could you deliver it for me?"'),
   ('「사관 나리가 글씨가 반짝인다고 칭찬하셨대요! 고마워요!」', '「史官さまが字が輝くって褒めてくれたって! ありがとう!」', '「史官大人夸字写得发亮呢!谢谢你!」', '"The historian said the writing shines! Thank you!"')),
 'w1delta': ('qcrabboy', ('게 잡는 소년', '蟹とりの少年', '捉螃蟹的少年', 'Crab Boy'),
   ('「강어귀 게는 옆으로 걷다가 가끔 저승 쪽으로 가요. 그럼 못 잡아요.」', '「河口の蟹は横歩きして時々あの世側へ行くんだ。そしたら捕まらない。」', '「河口的螃蟹横着走，有时走到阴间那边，就抓不到了。」', '"Delta crabs walk sideways, sometimes right into the afterlife. Then I can\'t catch them."'),
   'give', 0, ('게 바구니', '蟹かご', '螃蟹篓', 'crab basket'),
   ('「어부 할아범께 오늘 잡은 게를 드리기로 했어요. 좀 전해 주실래요?」', '「漁師の爺さんに今日の蟹をあげる約束なんだ。届けてくれる?」', '「答应把今天抓的螃蟹送给渔夫爷爷。能帮我送去吗?」', '"I promised today\'s crabs to the old fisherman. Could you bring them?"'),
   ('「할아범이 게탕 끓인대요! 나중에 한 그릇 같이 먹어요. 고마워요!」', '「爺さん蟹汁を作るって! 今度一緒に食べよう。ありがとう!」', '「爷爷说要煮螃蟹汤!下次一起喝一碗。谢谢!」', '"He\'s making crab stew! Let\'s share a bowl later. Thanks!"')),
 'w1stones': ('qstonemonk', ('돌 쌓는 스님', '石積みの僧', '叠石的僧人', 'Cairn Monk'),
   ('「돌 하나에 소원 하나. 쌓다 무너지면 그 소원은 이미 이루어진 거라오.」', '「石一つに願い一つ。崩れたらその願いはもう叶ったのです。」', '「一块石头一个愿望。塌了就说明愿望已经实现了。」', '"One stone, one wish. If it falls, that wish has already come true."'),
   'tap', 15, None,
   ('「돌탑 꼭대기에 올릴 혼이 필요하오. 직접 하나하나 거둬 주시겠소?」', '「石塔の頂に載せる魂が要る。一つずつ自ら集めてくれますか?」', '「石塔顶上需要放魂。能亲手一个个收来吗?」', '"I need souls for the top of the cairn. Could you gather them by hand?"'),
   ('「돌탑이 반짝이니 지나는 망자들이 길을 잃지 않겠소. 고맙소.」', '「石塔が輝けば亡者も道に迷わぬでしょう。ありがとう。」', '「石塔发亮，路过的亡者就不会迷路了。谢谢。」', '"With the cairn aglow, no passing soul will lose its way. Thank you."')),
 'w1pier': ('qsailwife', ('돛 깁는 아낙', '帆を繕う女', '补帆的妇人', 'Sail Mender'),
   ('「찢어진 돛은 바람을 못 잡아요. 사람 마음도 기워야 앞으로 가지요.」', '「破れた帆は風をつかめない。人の心も繕わなきゃ進めないの。」', '「破帆兜不住风。人心也要缝补才能往前走。」', '"A torn sail can\'t catch wind. Hearts need mending too, to move on."'),
   'look', 0, None,
   ('「황포돛배 돛을 다 기웠는데, 잘 펴졌나 한번 봐 줄래요?」', '「黄帆船の帆を繕い終えたの。ちゃんと張れてるか見てくれる?」', '「黄帆船的帆补好了，帮我看看张开了没?」', '"I finished mending the yellow sail. Can you check it\'s spread well?"'),
   ('「바람을 잘 받는다고요? 이제 배가 떠나도 걱정 없겠네요. 고마워요!」', '「風をよく受けてる? これで船が出ても安心ね。ありがとう!」', '「兜风很好?那船开了也不用担心了。谢谢!」', '"It catches the wind? Then the boat can sail safely. Thanks!"')),
 'w1lantern': ('qlotusmaker', ('연등 만드는 장인', '蓮灯籠の職人', '做莲灯的匠人', 'Lantern Maker'),
   ('「연등 하나에 망자 하나의 이름을 적어요. 강물이 그 이름을 데려가지요.」', '「蓮灯籠一つに亡者一人の名を書く。川がその名を連れていくんです。」', '「每盏莲灯写一个亡者的名字。河水会把名字带走。」', '"Each lantern bears one soul\'s name. The river carries it away."'),
   'soul', 150, None,
   ('「연등 심지에 넣을 혼불이 모자라요. 혼 좀 모아 주시겠어요?」', '「蓮灯籠の芯に入れる魂火が足りない。魂を集めてくれますか?」', '「莲灯芯里的魂火不够了。能帮我收些魂吗?」', '"I\'m short of soul fire for the wicks. Could you gather some souls?"'),
   ('「연등이 강을 따라 줄지어 가네요. 오늘 밤은 정말 예쁘겠어요. 고마워요!」', '「蓮灯籠が川に並んで流れていく。今夜はきれいね。ありがとう!」', '「莲灯顺着河排成一行。今晚一定很美。谢谢!」', '"The lanterns float in a line downstream. Tonight will be lovely. Thanks!"')),
 'w1falls': ('qwaterlass', ('약수 긷는 처녀', '湧き水汲みの娘', '打泉水的姑娘', 'Spring Maiden'),
   ('「폭포 옆 약수는 한 모금이면 이승 피로가 싹 가신대요.」', '「滝の横の湧き水は一口で現世の疲れが消えるそうです。」', '「瀑布边的泉水喝一口，阳间的疲惫就全消了。」', '"One sip from the falls spring and all worldly fatigue fades."'),
   'give', 0, ('약수 한 동이', '湧き水一桶', '一桶泉水', 'bucket of spring water'),
   ('「물레방아지기 어르신이 목이 마르시대요. 약수 좀 갖다드릴래요?」', '「水車番のおじいさんが喉が渇いたって。湧き水を届けてくれる?」', '「水车老人家说口渴了。能帮我送桶泉水去吗?」', '"The millkeeper is thirsty. Could you take him some spring water?"'),
   ('「어르신이 물레방아가 더 잘 돈다고 웃으셨대요! 고마워요.」', '「おじいさん、水車がよく回るって笑ってたって! ありがとう。」', '「老人家笑着说水车转得更欢了!谢谢。」', '"He laughed that the wheel turns better now! Thank you."')),
 'w1ice': ('qicecarver', ('얼음 조각가', '氷の彫刻家', '冰雕师', 'Ice Carver'),
   ('「얼음 속에 망자의 기억을 새겨요. 녹으면 그 기억도 편히 쉬지요.」', '「氷に亡者の記憶を刻むんです。溶ければその記憶も安らかに。」', '「我在冰里刻下亡者的记忆。化了，记忆也就安息了。」', '"I carve memories into ice. When it melts, they rest in peace."'),
   'wraith', 2, None,
   ('「원귀가 자꾸 조각을 깨뜨려요. 두 마리만 막아 주시겠어요?」', '「怨霊がすぐ彫刻を壊すんです。二体だけ止めてくれますか?」', '「冤鬼老打碎冰雕。能帮我拦住两只吗?」', '"Wraiths keep breaking my carvings. Could you stop two of them?"'),
   ('「조각이 무사해요! 다 만들면 차사님 얼굴도 새겨 드릴게요.」', '「彫刻が無事! 完成したら差使さまの顔も彫りますね。」', '「冰雕没事了!做完了给差使大人也刻一个。」', '"My carving is safe! I\'ll carve your face once I\'m done."')),
 'w1mire': ('qmireherb', ('늪 약초 캐는 노인', '沼の薬草掘り', '沼泽采药老人', 'Bog Herbalist'),
   ('「늪 바닥 약초는 가라앉은 배 그늘에서만 자라지. 귀한 거야.」', '「沼の底の薬草は沈んだ船の陰にしか育たん。貴重じゃよ。」', '「沼底的草药只长在沉船的阴影里。很珍贵。」', '"Bog herbs only grow in the sunken ship\'s shadow. Very rare."'),
   'look', 0, None,
   ('「가라앉은 배 옆에 약초가 돋았나 좀 봐 주게. 내 무릎으론 못 가.」', '「沈んだ船の横に薬草が生えたか見てくれ。わしの膝では行けん。」', '「帮我看看沉船旁长草药没有。我这膝盖去不了。」', '"Check if herbs sprouted by the sunken ship. My knees can\'t make it."'),
   ('「돋았다고? 허허, 올해 약은 걱정 없겠구먼. 고맙네.」', '「生えてた? ほっほ、今年の薬は安心じゃ。ありがとう。」', '「长出来了?呵呵，今年的药不用愁了。谢谢。」', '"They sprouted? Ho ho, no worries for this year\'s medicine. Thanks."')),
 'w1mirror': ('qstarartist', ('별 그리는 화공', '星を描く絵師', '画星的画师', 'Star Painter'),
   ('「호수에 비친 별을 그리면 하늘 별보다 하나 더 그려지더군요.」', '「湖に映る星を描くと、空の星より一つ多くなるんです。」', '「画湖里的星星，总比天上多画出一颗。」', '"When I paint stars in the lake, there\'s always one more than in the sky."'),
   'give', 0, ('별자리 그림', '星座の絵', '星座图', 'star chart'),
   ('「별지기 어르신께 이 별자리 그림을 갖다드려 주시겠어요?」', '「星守りのご老人にこの星座の絵を届けてくれますか?」', '「能把这张星座图送给守星老人吗?」', '"Would you bring this star chart to the Star Keeper?"'),
   ('「별지기 어르신이 그 하나 남는 별을 찾으셨대요! 고마워요.」', '「星守りさまが余りの一つの星を見つけたそうです! ありがとう。」', '「守星老人找到那颗多出来的星星了!谢谢。」', '"The Star Keeper found that extra star! Thank you."')),
 'w1shore': ('qlotuskid', ('연꽃 따는 동자', '蓮摘みの童子', '采莲童子', 'Lotus Boy'),
   ('「연꽃은 진흙에서 피어도 하나도 안 더러워요. 신기하죠?」', '「蓮は泥から咲いてもちっとも汚れないの。不思議でしょ?」', '「莲花从泥里开出来，却一点不脏。神奇吧?」', '"Lotuses bloom in mud but never get dirty. Amazing, right?"'),
   'soul', 200, None,
   ('「연꽃 이슬 대신 혼을 모으면 꽃이 더 크게 핀대요. 도와주세요!」', '「露の代わりに魂を集めると花がもっと大きく咲くって。手伝って!」', '「用魂代替露水，花会开得更大。帮帮我!」', '"If I gather souls instead of dew, the flowers bloom bigger. Help me!"'),
   ('「연꽃이 얼굴만큼 커졌어요! 하나 드릴게요. 고마워요!」', '「蓮が顔くらい大きくなった! 一つあげるね。ありがとう!」', '「莲花有脸那么大了!送你一朵。谢谢!」', '"The lotus is as big as my face! Have one. Thanks!"')),
 'w2lily': ('qseedgirl', ('꽃씨 파는 처녀', '花の種売りの娘', '卖花种的姑娘', 'Seed Seller'),
   ('「저승꽃 씨앗은 한숨을 먹고 자라요. 그래서 아주 잘 자라요.」', '「冥花の種はため息を食べて育つの。だからよく育つのよ。」', '「冥花的种子吃叹息长大。所以长得特别好。」', '"Underworld flower seeds feed on sighs. So they grow very well."'),
   'give', 0, ('저승꽃 씨앗 주머니', '冥花の種袋', '冥花种子袋', 'flower seed pouch'),
   ('「꽃지기 할멈께 씨앗 주머니를 갖다드려야 해요. 부탁해도 될까요?」', '「花守りのおばあさんに種袋を届けなきゃ。お願いしてもいい?」', '「要把种子袋送给守花婆婆。可以拜托你吗?」', '"I need to bring the seed pouch to the Flower Keeper. Could you?"'),
   ('「할멈이 내년 봄엔 숲이 더 붉어지겠대요! 고마워요.」', '「おばあさんが来年の春は森がもっと赤くなるって! ありがとう。」', '「婆婆说明年春天林子会更红!谢谢。」', '"She says the forest will be redder next spring! Thank you."')),
 'w2shroom': ('qshroomcook', ('버섯 요리사', 'キノコ料理人', '蘑菇厨师', 'Mushroom Cook'),
   ('「빛나는 버섯은 국에 넣으면 국물이 반짝여요. 맛은… 비밀이에요.」', '「光るキノコを汁に入れると汁が輝くんです。味は…秘密。」', '「发光蘑菇放进汤里，汤会闪闪发亮。味道嘛…保密。」', '"Glowing mushrooms make the soup sparkle. The taste? A secret."'),
   'tap', 15, None,
   ('「국에 넣을 혼을 손으로 골라 주세요. 기계로 거둔 건 맛이 없어요!」', '「汁に入れる魂を手で選んでください。機械で集めたのは味がないの!」', '「请亲手挑汤里用的魂。机器收的没味道!」', '"Pick the souls for my soup by hand. Machine-reaped ones taste bland!"'),
   ('「완벽한 국이에요! 한 숟갈 드셔 보세요. …반짝이죠? 고마워요!」', '「完璧な汁です! 一口どうぞ。…輝くでしょ? ありがとう!」', '「完美的汤!尝一勺吧。…发亮吧?谢谢!」', '"Perfect soup! Have a spoonful. ...Sparkly, right? Thanks!"')),
 'w2web': ('qwebfixer', ('거미줄 수선공', '蜘蛛の巣修繕師', '修蛛网的人', 'Web Mender'),
   ('「거미줄은 망자의 꿈을 걸러요. 구멍 나면 악몽이 새어 나와요.」', '「蜘蛛の巣は亡者の夢をこすの。穴が開くと悪夢が漏れるのよ。」', '「蛛网过滤亡者的梦。破了洞，噩梦就漏出来了。」', '"The web filters the dreams of the dead. Holes let nightmares through."'),
   'look', 0, None,
   ('「거대 거미줄 구멍을 다 기웠어요. 빠진 데 없나 봐 줄래요?」', '「巨大な巣の穴を全部繕ったの。抜けがないか見てくれる?」', '「巨型蛛网的洞都补好了。帮我看看有没有漏的?」', '"I mended all the holes in the giant web. Can you check for gaps?"'),
   ('「빈틈없다고요? 오늘 밤 망자들은 단꿈만 꾸겠네요. 고마워요!」', '「隙間なし? 今夜の亡者はいい夢ばかりね。ありがとう!」', '「没有漏洞?今晚亡者们只会做美梦了。谢谢!」', '"No gaps? The dead will have sweet dreams tonight. Thanks!"')),
 'w2cave': ('qcrystal', ('수정 세공인', '水晶細工師', '水晶工匠', 'Crystal Cutter'),
   ('「동굴 수정은 혼빛을 받아야 깎이오. 빛 없인 망치도 튕겨 나가오.」', '「洞窟の水晶は魂の光を受けないと削れない。光なしでは槌も弾かれる。」', '「洞里的水晶要照了魂光才能雕。没光锤子都会弹开。」', '"Cave crystal only yields under soul light. Without it, the hammer bounces."'),
   'soul', 150, None,
   ('「혼을 좀 모아다 주시오. 그 빛으로 수정을 깎겠소.」', '「魂を集めてきてくれ。その光で水晶を削る。」', '「帮我收些魂来。我要用那光雕水晶。」', '"Gather some souls for me. I\'ll cut crystal by their light."'),
   ('「보시오, 수정 속에 혼빛이 갇혔소! 이건 차사님 몫이오. 고맙소.」', '「見てくれ、水晶に魂の光が宿った! これは差使さまの分だ。ありがとう。」', '「看，魂光封进水晶里了!这是差使大人的。谢谢。」', '"Look, soul light trapped in crystal! This one\'s for you. Thanks."')),
 'w2fox': ('qfoxmask', ('여우 가면 장수', '狐面売り', '卖狐狸面具的', 'Fox Mask Seller'),
   ('「여우 가면을 쓰면 여우들이 친구로 봐 줘요. 꼬리는 따로 팔아요.」', '「狐面をつけると狐が友だちと思ってくれる。尻尾は別売りだよ。」', '「戴上狐狸面具，狐狸就当你是朋友。尾巴另外卖。」', '"Wear a fox mask and the foxes treat you as a friend. Tails sold separately."'),
   'wraith', 2, None,
   ('「원귀가 가면을 탐내서 자꾸 와요. 두 마리만 쫓아 주실래요?」', '「怨霊が面を欲しがって来るんだ。二体だけ追い払ってくれる?」', '「冤鬼眼馋面具老来。帮我赶走两只好吗?」', '"Wraiths keep coming for my masks. Could you chase off two?"'),
   ('「이제 장사가 되겠네요! 여우들도 안심했대요. 고마워요!」', '「これで商売になる! 狐たちも安心したって。ありがとう!」', '「这下能做生意了!狐狸们也放心了。谢谢!」', '"Now I can do business! The foxes feel safe too. Thanks!"')),
 'w2temple': ('qmoktak', ('목탁 치는 행자', '木魚を叩く行者', '敲木鱼的行者', 'Temple Novice'),
   ('「똑, 똑, 똑. 목탁이 갈라져서 소리가 탁해졌어요.」', '「ぽく、ぽく、ぽく。木魚が割れて音が濁っちゃった。」', '「笃、笃、笃。木鱼裂了，声音都闷了。」', '"Tok, tok, tok. My wooden drum cracked and sounds dull now."'),
   'give', 0, ('새 목탁', '新しい木魚', '新木鱼', 'new wooden drum'),
   ('「노스님께 새 목탁을 갖다드려야 해요. 저는 수행 중이라… 부탁드려요.」', '「老僧さまに新しい木魚を届けなきゃ。僕は修行中で…お願いします。」', '「要给老僧送新木鱼。我在修行走不开…拜托了。」', '"The old monk needs the new drum. I\'m in practice, so... please?"'),
   ('「노스님 목탁 소리가 숲 끝까지 울려요! 고맙습니다.」', '「老僧さまの木魚の音が森の端まで響いてる! ありがとうございます。」', '「老僧的木鱼声传遍了整片林子!谢谢。」', '"His drum echoes to the forest\'s edge! Thank you."')),
 'w2roots': ('qrootmap', ('뿌리 지도꾼', '根の地図描き', '画根图的人', 'Root Mapper'),
   ('「세계수 뿌리는 저승 모든 곳에 닿아 있어요. 지도로 그리면 끝이 없지요.」', '「世界樹の根はあの世の全てに届いてる。地図にすると終わらない。」', '「世界树的根通向阴间各处。画成地图就画不完。」', '"The World Tree\'s roots reach every corner. Mapping them never ends."'),
   'look', 0, None,
   ('「세계수 뿌리 심장이 오늘도 뛰고 있는지 좀 봐 주실래요?」', '「世界樹の根の心臓が今日も脈打ってるか見てくれます?」', '「能帮我看看世界树根的心脏今天还在跳吗?」', '"Could you check the World Tree\'s root heart is still beating?"'),
   ('「쿵, 쿵 뛰고 있다고요? 지도에 오늘 날짜를 적어 둘게요. 고마워요.」', '「どくん、どくんって? 地図に今日の日付を書いておきます。ありがとう。」', '「咚咚地跳?我在地图上记下今天的日子。谢谢。」', '"Thump, thump? I\'ll mark today on the map. Thank you."')),
 'w2ginkgo': ('qleafpost', ('은행잎 편지꾼', '銀杏の葉の配達人', '银杏叶信使', 'Leaf Courier'),
   ('「은행잎에 쓴 편지는 바람이 배달해요. 저는 바람한테 주소를 알려 주는 일을 해요.」', '「銀杏の葉の手紙は風が届けるの。僕は風に住所を教える係。」', '「写在银杏叶上的信由风来送。我负责告诉风地址。」', '"Letters on ginkgo leaves are carried by wind. I tell the wind the address."'),
   'give', 2, ('은행잎 편지', '銀杏の葉の手紙', '银杏叶信', 'ginkgo letter'),
   ('「은행잎 소녀에게 답장이 왔어요! 이 편지 좀 전해 주세요.」', '「銀杏の子に返事が来たよ! この手紙を届けて。」', '「银杏叶女孩收到回信了!帮我把信送去。」', '"A reply came for the ginkgo girl! Please deliver this letter."'),
   ('「소녀가 편지를 안고 펑펑 울었대요. 좋아서요. 고마워요!」', '「あの子、手紙を抱えてわんわん泣いたって。嬉しくて。ありがとう!」', '「女孩抱着信哭得稀里哗啦。是高兴的。谢谢!」', '"She hugged the letter and cried. Happy tears. Thank you!"')),
 'w2sanct': ('qspiritgirl', ('정령 지기 소녀', '精霊守りの少女', '守精灵的少女', 'Spirit Keeper'),
   ('「숲 정령은 손으로 쓰다듬어 줘야 빛나요. 멀리서 부르면 숨어 버려요.」', '「森の精霊は手でなでないと光らないの。遠くから呼ぶと隠れちゃう。」', '「林中精灵要用手摸摸才会发光。远远叫它就会躲起来。」', '"Forest spirits glow only when petted. Call from afar and they hide."'),
   'tap', 15, None,
   ('「정령들한테 줄 혼을 직접 골라 와 주세요. 손길이 닿은 걸 좋아해요.」', '「精霊にあげる魂を自分で選んできて。手で触れたのが好きなの。」', '「请亲手挑些魂给精灵们。它们喜欢被手碰过的。」', '"Pick souls for the spirits by hand. They like a personal touch."'),
   ('「정령들이 차사님 주위를 빙빙 돌아요! 좋아한다는 뜻이에요. 고마워요!」', '「精霊が差使さまの周りをくるくる! 好きって意味よ。ありがとう!」', '「精灵们绕着差使大人转圈!这是喜欢你的意思。谢谢!」', '"The spirits are circling you! That means they like you. Thanks!"')),
 'w3plaza': ('qstamper', ('도장 찍는 서리', '判を押す胥吏', '盖章的胥吏', 'Stamp Clerk'),
   ('「쾅! 쾅! 하루에 도장 만 번. 꿈에서도 찍어요.」', '「ドン! ドン! 一日に判を一万回。夢でも押してます。」', '「啪!啪!一天盖一万次章。梦里也在盖。」', '"Thump! Thump! Ten thousand stamps a day. I stamp in my dreams."'),
   'give', 0, ('접수 도장', '受付の判', '受理章', 'intake stamp'),
   ('「접수 서리가 도장을 두고 갔어요. 줄이 막혔대요! 좀 전해 주세요!」', '「受付の胥吏が判を置いていったんです。列が止まった! 届けて!」', '「受理胥吏把章忘这儿了。队伍堵住了!帮忙送去!」', '"The intake clerk forgot the stamp. The line\'s stuck! Please take it!"'),
   ('「줄이 다시 움직여요! 망자들이 박수를 쳤대요. 고마워요!」', '「列がまた動いた! 亡者たちが拍手したって。ありがとう!」', '「队伍又动起来了!亡者们都鼓掌了。谢谢!」', '"The line\'s moving again! The dead applauded. Thanks!"')),
 'w3archive': ('qduster', ('먼지 터는 동자', 'ほこり払いの童子', '掸灰童子', 'Dusting Boy'),
   ('「명부 서고 먼지는 털어도 털어도 쌓여요. 다 망자들 사연이래요.」', '「冥簿の書庫のほこりは払っても積もるの。全部亡者の話なんだって。」', '「冥簿书库的灰掸了又积。听说全是亡者的故事。」', '"Archive dust piles up no matter what. They say it\'s all the stories of the dead."'),
   'soul', 150, None,
   ('「혼빛이 있으면 먼지 속 글씨가 보여요. 혼 좀 모아다 주세요!」', '「魂の光があればほこりの中の字が見えるの。魂を集めてきて!」', '「有魂光就能看清灰里的字。帮我收些魂来!」', '"With soul light I can read words in the dust. Gather some souls!"'),
   ('「글씨가 다 보여요! 백 년 전 연애편지도 있어요. 쉿, 비밀이에요. 고마워요!」', '「字が全部見える! 百年前の恋文もある。しっ、秘密ね。ありがとう!」', '「字全看清了!还有一百年前的情书。嘘，保密。谢谢!」', '"I can read it all! Even a love letter from a century ago. Shh. Thanks!"')),
 'w3plaque': ('qplaqueold', ('명패 닦는 할멈', '名札を磨く婆', '擦名牌的婆婆', 'Plaque Polisher'),
   ('「명패가 반짝여야 이름 주인이 길을 안 잃어. 그래서 매일 닦지.」', '「名札が光ってれば持ち主が道に迷わない。だから毎日磨くのさ。」', '「名牌亮了，名字的主人就不会迷路。所以天天擦。」', '"A shining plaque keeps its owner from getting lost. So I polish daily."'),
   'look', 0, None,
   ('「천 개의 명패 벽을 오늘 다 닦았어. 흐린 데 없나 봐 주겠어?」', '「千の名札の壁を今日磨き終えたよ。曇りがないか見てくれるかい?」', '「千块名牌墙今天都擦完了。帮我看看有没有模糊的?」', '"I polished the whole wall of plaques today. See any dull ones?"'),
   ('「다 반짝인다고? 허리가 아파도 보람 있구먼. 고마워.」', '「全部光ってる? 腰は痛いが甲斐があったよ。ありがとう。」', '「都亮着?腰酸也值了。谢谢。」', '"All shining? My back aches, but it was worth it. Thanks."')),
 'w3prison': ('qricekid', ('옥사 밥 나르는 아이', '牢屋の飯運びの子', '给牢房送饭的孩子', 'Meal Runner'),
   ('「죄수들도 밥은 먹어야 해요. 배고프면 더 나쁜 생각을 한대요.」', '「囚人もご飯は食べなきゃ。お腹がすくと悪いことを考えるって。」', '「囚犯也要吃饭。饿了就会想坏主意。」', '"Prisoners need meals too. Hunger leads to bad ideas."'),
   'give', 1, ('주먹밥', 'おにぎり', '饭团', 'rice ball'),
   ('「저쪽 죄수 아저씨 주먹밥이에요. 저는 무서워서… 대신 전해 주세요!」', '「あっちの囚人のおじさんのおにぎり。怖くて…代わりに届けて!」', '「那边囚犯大叔的饭团。我害怕…帮我送去吧!」', '"This rice ball is for the prisoner over there. I\'m scared... please take it!"'),
   ('「아저씨가 숟가락을 내려놓고 밥을 먹었대요! 고마워요.」', '「おじさん、スプーンを置いてご飯を食べたって! ありがとう。」', '「大叔放下勺子吃饭了!谢谢。」', '"He put down the spoon and ate! Thank you."')),
 'w3court': ('qwitness', ('증인 망자', '証人の亡者', '证人亡者', 'Witness Spirit'),
   ('「제가 본 걸 말하러 왔는데, 원귀들이 입을 막으려 해요.」', '「見たことを話しに来たのに、怨霊が口を塞ごうとするんです。」', '「我是来作证的，可冤鬼们想堵我的嘴。」', '"I came to testify, but wraiths are trying to silence me."'),
   'wraith', 2, None,
   ('「원귀 두 마리만 물리쳐 주세요. 그래야 증언할 수 있어요.」', '「怨霊を二体だけ退けてください。そうすれば証言できます。」', '「请击退两只冤鬼。这样我才能作证。」', '"Please drive off two wraiths. Then I can give my testimony."'),
   ('「무사히 증언했어요! 억울한 사람 하나가 풀려났대요. 고마워요.」', '「無事に証言できました! 無実の人が一人解放されたそうです。ありがとう。」', '「顺利作证了!一个冤枉的人被放了。谢谢。」', '"I testified! An innocent soul was freed. Thank you."')),
 'w3market': ('qchestnut', ('군밤 장수', '焼き栗売り', '卖烤栗子的', 'Chestnut Vendor'),
   ('「군밤이요, 군밤! 저승 밤은 껍질이 혼처럼 반짝여요.」', '「焼き栗だよ、焼き栗! あの世の栗は皮が魂みたいに光るよ。」', '「烤栗子，烤栗子!阴间的栗子壳像魂一样闪亮。」', '"Roasted chestnuts! Underworld chestnuts shine like souls."'),
   'tap', 15, None,
   ('「밤 굽는 불에 쓸 혼을 손으로 주워 주세요. 손맛이 나야 해요!」', '「栗を焼く火に使う魂を手で拾って。手の味が大事!」', '「请亲手捡些魂来烤栗子。得有手的味道!」', '"Pick souls by hand for the roasting fire. It needs that personal touch!"'),
   ('「노릇노릇 잘 구워졌어요! 한 봉지 덤이에요. 고마워요!」', '「こんがり焼けた! 一袋おまけね。ありがとう!」', '「烤得金黄!送你一袋。谢谢!」', '"Perfectly roasted! Have a bag on the house. Thanks!"')),
 'w3drill': ('qrookie', ('창 닦는 신참', '槍を磨く新米', '擦枪的新兵', 'Rookie Guard'),
   ('「교관님 창을 반짝이게 닦아야 훈련에서 빠질 수 있대요. 진짜일까요?」', '「教官の槍を磨けば訓練を休めるって。本当かな?」', '「把教官的枪擦亮就能不训练。真的吗?」', '"Polish the drill master\'s spear and you can skip training. Is that true?"'),
   'give', 0, ('반짝이는 창', 'ぴかぴかの槍', '亮闪闪的枪', 'polished spear'),
   ('「다 닦았어요! 교관 차사님께 전해 주세요. 저는 무서워서요…」', '「磨き終わった! 教官差使に届けて。僕は怖くて…」', '「擦好了!帮我送给教官差使吧。我不敢…」', '"All polished! Please give it to the drill master. I\'m too scared..."'),
   ('「교관님이 오늘 훈련은 천 번 대신 구백 번이래요! 고마워요!」', '「教官、今日の訓練は千回じゃなく九百回だって! ありがとう!」', '「教官说今天训练从一千下减到九百下!谢谢!」', '"Training is nine hundred reps instead of a thousand today! Thanks!"')),
 'w3scale': ('qfeatherkid', ('깃털 줍는 동자', '羽拾いの童子', '捡羽毛的童子', 'Feather Boy'),
   ('「저울에 올리는 진실의 깃털이 자꾸 날아가요. 저는 그걸 주워요.」', '「天秤に載せる真実の羽がすぐ飛ぶの。僕はそれを拾う係。」', '「放在秤上的真理羽毛老飞走。我负责捡回来。」', '"The feather of truth keeps blowing off the scale. I pick it up."'),
   'soul', 200, None,
   ('「깃털이 날아가지 않게 혼으로 눌러 둘래요. 혼 좀 모아 주세요!」', '「羽が飛ばないように魂で押さえたいの。魂を集めて!」', '「我想用魂压住羽毛别让它飞。帮我收些魂!」', '"I\'ll weigh the feather down with souls. Gather some for me!"'),
   ('「깃털이 꼼짝도 안 해요! 오늘 재판은 공정하겠어요. 고마워요!」', '「羽がびくともしない! 今日の裁判は公正ね。ありがとう!」', '「羽毛一动不动!今天的审判一定公正。谢谢!」', '"The feather won\'t budge! Today\'s judgments will be fair. Thanks!"')),
 'w3throne': ('qthronemaid', ('용상 청소 궁녀', '玉座掃除の女官', '打扫龙椅的宫女', 'Throne Maid'),
   ('「염라대왕님 용상은 먼지 한 톨도 용서 안 돼요. 저만 만질 수 있어요.」', '「閻魔さまの玉座は塵一つ許されないの。触れるのは私だけ。」', '「阎罗王的龙椅一粒灰都不能有。只有我能碰。」', '"Not a speck of dust on King Yeomra\'s throne. Only I may touch it."'),
   'look', 0, None,
   ('「일월 용상을 다 닦았어요. 해와 달이 잘 비치는지 봐 줄래요?」', '「日月の玉座を磨いたの。日と月がよく映るか見てくれる?」', '「日月龙椅擦好了。帮我看看日月照得亮不亮?」', '"I polished the Sun-Moon Throne. Can you check the sun and moon gleam?"'),
   ('「눈부시다고요? 대왕님께 칭찬받겠어요. 고마워요!」', '「まぶしいって? 大王さまに褒められるわ。ありがとう!」', '「晃眼?大王一定会夸我。谢谢!」', '"Dazzling? The King will praise me. Thank you!"')),
 'w4blade': ('qbladeghost', ('칼날 줍는 망자', '刃拾いの亡者', '捡刀刃的亡者', 'Blade Gleaner'),
   ('「떨어진 칼날을 주우면 죗값이 한 칸 줄어요. 벌써 삼천 개째예요.」', '「落ちた刃を拾うと罪が一つ減るんです。もう三千個目。」', '「捡起掉落的刀刃，罪就少一格。已经第三千个了。」', '"Each fallen blade I gather shortens my sentence. That\'s three thousand now."'),
   'give', 0, ('무뎌진 칼날', '鈍った刃', '钝了的刀刃', 'dull blades'),
   ('「무뎌진 칼날을 칼 가는 옥졸께 갖다주셔야 해요. 저는 칼숲을 못 나가서요.」', '「鈍った刃を刃研ぎの獄卒に届けて。僕は刃の森を出られなくて。」', '「请把钝刀刃送给磨刀狱卒。我出不了刀林。」', '"These dull blades go to the blade-sharpening jailer. I can\'t leave the forest."'),
   ('「옥졸이 죗값 한 칸을 더 깎아 줬어요! 고마워요.」', '「獄卒が罪をもう一つ減らしてくれた! ありがとう。」', '「狱卒又给我减了一格罪!谢谢。」', '"The jailer took another notch off my sentence! Thank you."')),
 'w4frost': ('qbootseller', ('털신 장수', '毛皮靴売り', '卖毛靴的', 'Boot Seller'),
   ('「한빙지옥에선 털신 없으면 발가락이 얼음이 돼요. 한 켤레 어때요?」', '「寒氷地獄じゃ毛皮靴がないと指が凍るよ。一足どう?」', '「寒冰地狱没毛靴，脚趾会冻成冰。来一双吗?」', '"Without fur boots in the frost hell, your toes turn to ice. Want a pair?"'),
   'tap', 15, None,
   ('「털신 안에 넣을 따뜻한 혼을 손으로 골라 주세요.」', '「靴に入れる温かい魂を手で選んでください。」', '「请亲手挑些暖和的魂放进毛靴里。」', '"Pick warm souls by hand to line the boots."'),
   ('「이제 진짜 따뜻한 털신이에요! 망자들이 줄을 섰어요. 고마워요!」', '「これで本当に温かい靴! 亡者が行列してる。ありがとう!」', '「这下是真暖和的毛靴了!亡者们都排队了。谢谢!」', '"Now they\'re truly warm! The dead are lining up. Thanks!"')),
 'w4serpent': ('qsnakekid', ('뱀 부리는 아이', '蛇使いの子', '耍蛇的孩子', 'Snake Charmer'),
   ('「제 뱀은 착해요. 원귀만 보면 쉬익 하고 겁먹지만요.」', '「わたしの蛇はいい子なの。怨霊を見るとシャーって怯えるけど。」', '「我的蛇很乖。只是一见冤鬼就嘶嘶地害怕。」', '"My snake is sweet. It just hisses in fear at wraiths."'),
   'wraith', 2, None,
   ('「원귀 두 마리만 쫓아 주세요. 뱀이 계속 제 목에 숨어서 간지러워요.」', '「怨霊を二体だけ追い払って。蛇が首に隠れてくすぐったいの。」', '「帮我赶走两只冤鬼吧。蛇一直缩在我脖子上好痒。」', '"Chase off two wraiths, please. My snake keeps hiding on my neck. It tickles."'),
   ('「뱀이 다시 춤을 춰요! 차사님한테 인사하래요. 고마워요!」', '「蛇がまた踊ってる! 差使さまに挨拶だって。ありがとう!」', '「蛇又跳起舞了!它说要跟差使大人打招呼。谢谢!」', '"My snake is dancing again! It says hello. Thanks!"')),
 'w4saw': ('qoilgob', ('기름 나르는 도깨비', '油運びの鬼', '运油的鬼怪', 'Oil Goblin'),
   ('「톱니는 기름 먹고 돌아. 나는 기름 나르고 엿 먹고 돌아. 헤헤.」', '「歯車は油で回る。俺は油を運んで飴で回る。へへ。」', '「齿轮吃油转。我运油吃糖转。嘿嘿。」', '"Gears run on oil. I run on taffy. Heh heh."'),
   'give', 0, ('기름통', '油桶', '油桶', 'oil can'),
   ('「톱니 기술자 형님한테 기름통 좀 갖다줘. 난 엿 먹으러 가야 해!」', '「歯車技師の兄貴に油桶を届けてくれ。俺は飴を食べに行く!」', '「帮我把油桶送给齿轮匠大哥。我得去吃糖了!」', '"Take this oil can to the gear smith. I\'m off for taffy!"'),
   ('「형님이 물레가 노래하듯 돈대! 고마워, 엿 하나 줄까?」', '「兄貴が水車が歌うみたいに回るって! ありがとな、飴いる?」', '「大哥说水车转得像唱歌!谢啦，来块糖吗?」', '"He says the wheel turns like it\'s singing! Thanks, want some taffy?"')),
 'w4echo': ('qechoscribe', ('메아리 받아 적는 서생', 'こだまを書き取る書生', '记录回声的书生', 'Echo Scribe'),
   ('「큰 입 바위가 내는 메아리는 망자들의 마지막 말이라오. 놓치면 안 되지.」', '「大口岩のこだまは亡者の最後の言葉。聞き逃せません。」', '「大嘴岩的回声是亡者的遗言。不能漏掉。」', '"The Big Mouth Rock echoes the last words of the dead. I mustn\'t miss any."'),
   'look', 0, None,
   ('「큰 입 바위가 오늘은 조용하구려. 무슨 일인지 좀 봐 주시겠소?」', '「大口岩が今日は静かだ。どうしたのか見てくれますか?」', '「大嘴岩今天好安静。帮我看看怎么回事?」', '"The Big Mouth Rock is quiet today. Could you see what\'s wrong?"'),
   ('「차사님 발소리를 따라 다시 말하기 시작했소! 고맙소.」', '「差使さまの足音につられてまた話し出しました! ありがとう。」', '「跟着差使大人的脚步声又开始说话了!谢谢。」', '"It started talking again, echoing your footsteps! Thank you."')),
 'w4forge': ('qbellowkid', ('풀무 아이', 'ふいごの子', '拉风箱的孩子', 'Bellows Kid'),
   ('「풀무를 밟으면 화로가 숨을 쉬어요. 제가 멈추면 화로도 졸아요.」', '「ふいごを踏むと炉が息をするの。僕が止まると炉も居眠りする。」', '「踩风箱，炉子就会呼吸。我一停，炉子也打瞌睡。」', '"Pump the bellows and the forge breathes. Stop, and it dozes off."'),
   'soul', 150, None,
   ('「화로에 혼불을 넣으면 쇠가 더 잘 녹아요. 혼 좀 모아 주세요!」', '「炉に魂火を入れると鉄がよく溶けるの。魂を集めて!」', '「往炉里放魂火，铁化得更快。帮我收些魂!」', '"Soul fire melts iron faster. Gather some souls, please!"'),
   ('「화로가 하얗게 달아올랐어요! 오늘은 풀무 좀 쉬어도 되겠어요. 고마워요!」', '「炉が真っ白に燃えてる! 今日はふいごを休めるね。ありがとう!」', '「炉子烧得发白!今天能歇歇风箱了。谢谢!」', '"The forge is white-hot! I can rest the bellows today. Thanks!"')),
 'w4dark': ('qwickold', ('심지 꼬는 할아범', '灯芯をよる爺さん', '捻灯芯的老爷爷', 'Wick Twister'),
   ('「등잔 심지는 망자 머리카락으로 꼬아야 오래 타. …농담이야, 삼베야.」', '「灯芯は亡者の髪でよると長持ちする。…冗談だ、麻だよ。」', '「灯芯要用亡者头发捻才耐烧。…开玩笑的，是麻。」', '"Wicks last longer twisted from dead men\'s hair. ...Kidding, it\'s hemp."'),
   'give', 0, ('새 심지', '新しい灯芯', '新灯芯', 'new wick'),
   ('「등잔지기 할멈 등잔 심지가 다 탔어. 이 새 심지 좀 갖다주게.」', '「灯守りの婆さんの灯芯が燃え尽きた。この新しいのを届けてくれ。」', '「守灯婆婆的灯芯烧完了。帮我把新灯芯送去。」', '"The lamp keeper\'s wick burned out. Take her this new one."'),
   ('「할멈 등잔이 다시 환해졌다지? 이제 할멈도 좀 자겠구먼. 고맙네.」', '「婆さんの灯がまた明るくなった? これで婆さんも少し眠れるな。ありがとう。」', '「婆婆的灯又亮了?这下她能睡会儿了。谢谢。」', '"Her lamp is bright again? Now she can finally sleep. Thanks."')),
 'w4feast': ('qspoonman', ('숟가락 깎는 장인', '匙を削る職人', '削勺子的匠人', 'Spoon Carver'),
   ('「여기 숟가락은 팔보다 길어서 혼자서는 못 먹소. 서로 떠먹여 줘야 하오.」', '「ここの匙は腕より長くて一人じゃ食べられない。食べさせ合うのさ。」', '「这里的勺子比胳膊还长，自己吃不着。得互相喂。」', '"Spoons here are longer than arms. You can only eat by feeding each other."'),
   'wraith', 2, None,
   ('「원귀들이 숟가락을 훔쳐 가오. 두 마리만 혼내 주시오.」', '「怨霊が匙を盗んでいく。二体だけ懲らしめてくれ。」', '「冤鬼老偷勺子。帮我教训两只吧。」', '"Wraiths keep stealing my spoons. Teach two of them a lesson."'),
   ('「숟가락이 다 돌아왔소! 오늘 잔치는 다들 배부르겠구려. 고맙소.」', '「匙が全部戻った! 今日の宴はみんな満腹だ。ありがとう。」', '「勺子都回来了!今天的宴席大家都能吃饱了。谢谢。」', '"All the spoons are back! Everyone will eat well at the feast. Thanks."')),
 'w4lotus': ('qincense', ('향 피우는 보살', '香を焚く菩薩', '焚香的菩萨', 'Incense Bodhisattva'),
   ('「향 연기는 고통을 위로 데려가요. 손으로 하나씩 피워야 마음이 닿지요.」', '「香の煙は苦しみを天へ運ぶ。一本ずつ手で焚けば心が届くのです。」', '「香烟把痛苦带上天。一根根亲手点，心意才到。」', '"Incense smoke lifts suffering away. Light each by hand and your heart reaches."'),
   'tap', 15, None,
   ('「향에 불을 붙일 혼을 직접 하나하나 거둬 주시겠어요?」', '「香に火をつける魂を、一つずつ自ら集めてくれますか?」', '「能亲手一个个收些魂来点香吗?」', '"Could you gather souls by hand to light the incense?"'),
   ('「향 연기가 연꽃처럼 피어올라요. 많은 망자가 편해졌을 거예요. 고마워요.」', '「香の煙が蓮のように昇っていく。多くの亡者が楽になったでしょう。ありがとう。」', '「香烟像莲花般升起。许多亡者都得到了安慰。谢谢。」', '"The smoke rises like lotuses. Many souls will find ease. Thank you."')),
 'w5beach': ('qshellgirl', ('조개 줍는 소녀', '貝拾いの少女', '捡贝壳的少女', 'Shell Girl'),
   ('「구름 조개를 귀에 대면 이승 파도 소리가 들려요. 들어 볼래요?」', '「雲貝を耳に当てると現世の波の音が聞こえるの。聞いてみる?」', '「把云贝放在耳边，能听见阳间的海浪声。要听听吗?」', '"Hold a cloud shell to your ear and you\'ll hear the living world\'s waves."'),
   'give', 0, ('구름 조개', '雲貝', '云贝', 'cloud shell'),
   ('「해녀 할망께 제일 예쁜 조개를 드리고 싶어요. 대신 전해 주세요!」', '「海女のおばあさんに一番きれいな貝をあげたいの。届けて!」', '「想把最漂亮的贝壳送给海女奶奶。帮我送去!」', '"I want to give the old diver my prettiest shell. Please take it!"'),
   ('「할망이 조개 소리 듣고 고향 바다 생각에 웃으셨대요. 고마워요!」', '「おばあさん、貝の音で故郷の海を思って笑ったって。ありがとう!」', '「奶奶听着贝壳声想起家乡的海笑了。谢谢!」', '"She heard her home sea in it and smiled. Thank you!"')),
 'w5coral': ('qcoralgard', ('산호 정원사', '珊瑚の庭師', '珊瑚园丁', 'Coral Gardener'),
   ('「산호는 백 년에 한 뼘 자라요. 그래서 성질 급한 사람은 이 일 못 해요.」', '「珊瑚は百年で一尺伸びる。せっかちな人にはできない仕事です。」', '「珊瑚一百年长一拃。急性子干不了这活。」', '"Coral grows a hand\'s width per century. No job for the impatient."'),
   'soul', 150, None,
   ('「산호에게 혼빛을 쬐어 주면 조금 빨리 자라요. 혼 좀 모아 주세요.」', '「珊瑚に魂の光を当てると少し早く育つ。魂を集めてください。」', '「给珊瑚照照魂光能长快一点。帮我收些魂。」', '"Soul light makes coral grow a bit faster. Please gather some souls."'),
   ('「산호가 손톱만큼 자랐어요! 이건 정말 큰 일이에요. 고마워요!」', '「珊瑚が爪ほど伸びた! これは大事件です。ありがとう!」', '「珊瑚长了一指甲那么多!这可是大事。谢谢!」', '"The coral grew a fingernail\'s width! That\'s huge. Thank you!"')),
 'w5jelly': ('qjellyherd', ('해파리 목동', 'クラゲの牧童', '水母牧童', 'Jelly Herder'),
   ('「해파리 떼를 몰고 다녀요. 말은 안 듣지만 반짝여서 예뻐요.」', '「クラゲの群れを連れて歩くの。言うことは聞かないけど光ってきれい。」', '「我赶着一群水母。它们不听话，但亮晶晶的很好看。」', '"I herd jellyfish. They never listen, but they sparkle so nicely."'),
   'look', 0, None,
   ('「해파리 여왕님이 오늘 기분이 어떤지 좀 보고 와 주세요.」', '「クラゲの女王さまの今日のご機嫌を見てきてください。」', '「帮我去看看水母女王今天心情怎么样。」', '"Could you go see how the Jellyfish Queen is feeling today?"'),
   ('「여왕님이 밝게 빛났다고요? 오늘은 바다가 잔잔하겠어요. 고마워요!」', '「女王さまが明るく光ってた? 今日の海は穏やかね。ありがとう!」', '「女王亮亮的?今天海面会很平静。谢谢!」', '"She glowed brightly? Then the sea will be calm today. Thanks!"')),
 'w5whale': ('qwhalesing', ('고래 노래꾼', '鯨の歌い手', '鲸歌手', 'Whale Singer'),
   ('「고래 노래를 배우는 중이에요. 한 소절에 사흘이 걸려요.」', '「鯨の歌を習ってるの。一節に三日かかるのよ。」', '「我在学鲸鱼的歌。一小节要唱三天。」', '"I\'m learning whale song. One line takes three days."'),
   'give', 1, ('고래 노래 악보', '鯨の歌の楽譜', '鲸歌乐谱', 'whale song sheet'),
   ('「거북 사자님이 용궁에 이 악보를 전해 준대요. 거북님께 갖다주세요!」', '「亀の使者さまが竜宮にこの楽譜を届けてくれるの。亀さまに渡して!」', '「海龟使者会把乐谱带到龙宫。帮我交给海龟大人!」', '"The turtle envoy will take this to the Dragon Palace. Please give it to him!"'),
   ('「거북님이 천천히, 하지만 꼭 전하겠대요. 고마워요!」', '「亀さま、ゆっくりでも必ず届けるって。ありがとう!」', '「海龟大人说会慢慢地、但一定送到。谢谢!」', '"He says slowly, but surely, he\'ll deliver it. Thank you!"')),
 'w5star': ('qstarold', ('별똥별 줍는 노인', '流れ星拾いの翁', '捡流星的老人', 'Star Gleaner'),
   ('「별똥별은 떨어진 자리에서 소원 하나를 남기지. 나는 그걸 주워 모아.」', '「流れ星は落ちた所に願いを一つ残す。わしはそれを拾い集める。」', '「流星落下的地方会留下一个愿望。我把它们捡起来。」', '"A falling star leaves a wish where it lands. I collect them."'),
   'wraith', 2, None,
   ('「원귀들이 소원을 먹어 치워. 두 마리만 쫓아 주겠나?」', '「怨霊が願いを食べてしまう。二体だけ追い払ってくれんか?」', '「冤鬼会吃掉愿望。帮我赶走两只吧?」', '"Wraiths gobble up the wishes. Could you chase off two?"'),
   ('「소원이 무사하네! 하나는 자네 몫으로 남겨 두지. 고맙네.」', '「願いが無事じゃ! 一つはおぬしの分に取っておこう。ありがとう。」', '「愿望保住了!给你留一个。谢谢。」', '"The wishes are safe! I\'ll save one for you. Thank you."')),
 'w5rainbow': ('qrainbowspin', ('무지개 실 잣는 아낙', '虹の糸を紡ぐ女', '纺彩虹线的妇人', 'Rainbow Spinner'),
   ('「무지개를 실로 자아 망자들 새 옷을 지어요. 다음 생엔 알록달록하게.」', '「虹を糸に紡いで亡者の新しい服を作るの。来世は色とりどりに。」', '「把彩虹纺成线，给亡者做新衣。下辈子穿得五彩缤纷。」', '"I spin rainbows into thread for new clothes. Colorful lives next time."'),
   'tap', 15, None,
   ('「물레에 걸 혼을 손으로 하나씩 골라 주세요. 색이 고와야 해요.」', '「糸車にかける魂を手で一つずつ選んで。色がきれいじゃないと。」', '「请亲手一个个挑些魂挂上纺车。颜色要漂亮。」', '"Hand-pick souls for my spinning wheel. The colors must be lovely."'),
   ('「일곱 빛깔 실이 다 나왔어요! 차사님 갓끈도 하나 지어 드릴게요. 고마워요!」', '「七色の糸が全部できた! 差使さまの笠紐も作るね。ありがとう!」', '「七色线都纺好了!给差使大人也做根帽带。谢谢!」', '"All seven colors are spun! I\'ll make you a hat cord too. Thanks!"')),
 'w5peach': ('qpeachkid', ('복숭아 지키는 동자', '桃を守る童子', '守桃童子', 'Peach Guard'),
   ('「천도복숭아는 하나도 못 먹어요. 지키기만 해요. …냄새는 맡아도 되겠죠?」', '「天桃は一つも食べられない。守るだけ。…匂いはいいよね?」', '「蟠桃一个都不能吃。只能守着。…闻闻总可以吧?」', '"I can\'t eat a single peach. Just guard them. ...Sniffing is okay, right?"'),
   'give', 0, ('복숭아 바구니', '桃かご', '桃篮', 'peach basket'),
   ('「시녀 언니께 복숭아 바구니를 갖다드려 주세요. 저는 침이 나와서요…」', '「女官のお姉さんに桃かごを届けて。僕はよだれが出ちゃって…」', '「帮我把桃篮送给宫女姐姐。我口水要流出来了…」', '"Please take the peach basket to the maid. I\'m drooling too much..."'),
   ('「언니가 상으로 복숭아 냄새를 실컷 맡게 해 줬어요! 고마워요!」', '「お姉さんがご褒美に桃の匂いを好きなだけかがせてくれた! ありがとう!」', '「姐姐奖励我尽情闻桃香!谢谢!」', '"She let me sniff the peaches all I want as a reward! Thanks!"')),
 'w5galaxy': ('qmagpiegirl', ('까치 부르는 소녀', 'カササギを呼ぶ少女', '唤喜鹊的少女', 'Magpie Caller'),
   ('「휘이~ 까치들아! 다리를 지을 시간이야! …오늘은 좀 늦네.」', '「ひゅい~ カササギたち! 橋を作る時間よ! …今日は遅いな。」', '「嘘~喜鹊们!该搭桥啦!…今天来得有点晚。」', '"Whee~ Magpies! Time to build the bridge! ...They\'re late today."'),
   'look', 0, None,
   ('「오작교에 까치들이 다 모였는지 좀 봐 줄래요?」', '「烏鵲橋にカササギがみんな集まったか見てくれる?」', '「帮我看看鹊桥上喜鹊都到齐了没?」', '"Could you check if all the magpies gathered at the bridge?"'),
   ('「다 모였다고요? 오늘 밤 견우님이랑 직녀님이 만나겠네요! 고마워요.」', '「みんな揃った? 今夜、彦星さまと織姫さまが会えるね! ありがとう。」', '「都到齐了?今晚牛郎织女能相会了!谢谢。」', '"All here? The herdsman and weaver will meet tonight! Thank you."')),
 'w5gate': ('qrebirthguide', ('환생 안내인', '転生の案内人', '转生引路人', 'Rebirth Guide'),
   ('「다음 생으로 가실 분은 이쪽으로! 짐은 두고 가셔요. 기억도요.」', '「来世へ行く方はこちらへ! 荷物は置いて。記憶もね。」', '「去下辈子的请往这边!行李留下。记忆也是。」', '"This way to your next life! Leave your luggage. Your memories too."'),
   'soul', 200, None,
   ('「환생 길에 밝힐 혼불이 모자라요. 혼 좀 모아다 주시겠어요?」', '「転生の道を照らす魂火が足りない。魂を集めてくれますか?」', '「转生路上照明的魂火不够了。能帮我收些魂吗?」', '"I\'m short on soul fire to light the path of rebirth. Gather some souls?"'),
   ('「길이 환해졌어요! 오늘은 아무도 길을 잃지 않겠어요. 고마워요.」', '「道が明るくなった! 今日は誰も迷わないでしょう。ありがとう。」', '「路亮了!今天不会有人迷路了。谢谢。」', '"The path is bright! No one will get lost today. Thank you."')),
}

# 화면 글 (ko → ja, zh, en)
UI = {
 '부탁': ('お願い', '请求', 'Request'),
 # 0환 원귀 이름 (부탁 줄에 처음 나옴)
 '도깨비': ('トッケビ', '鬼怪', 'Dokkaebi'),
 '손각시': ('ソンガクシ', '孙阁氏', 'Songaksi'),
 '두억시니': ('トゥオクシニ', '头亿鬼', 'Dueoksini'),
 '어둑시니': ('オドゥクシニ', '暗影鬼', 'Eoduksini'),
 '이웃의 부탁': ('ご近所のお願い', '邻里的请求', 'Neighbor Requests'),
 '한 번뿐인 부탁': ('一度きり', '仅此一次', 'One time'),
 '오늘의 부탁': ('今日のお願い', '今日请求', "Today's request"),
 '오늘 {0}/{1}': ('今日 {0}/{1}', '今日 {0}/{1}', 'Today {0}/{1}'),
 '들어줄게요': ('引き受ける', '答应', 'Accept'),
 '진행 중': ('進行中', '进行中', 'In progress'),
 '완료': ('完了', '完成', 'Done'),
 '{0}에게 {1} 전해 주기': ('{0}に{1}を届ける', '把{1}送给{0}', 'Deliver {1} to {0}'),
 '{0} 살펴보기': ('{0}を調べる', '查看{0}', 'Inspect {0}'),
 '「{0}, 잘 받았어요. 고마워요!」': ('「{0}、確かに受け取りました。ありがとう!」', '「{0}收到了。谢谢!」', '"Got the {0}. Thank you!"'),
 '「오늘도 작은 부탁 하나 들어줄래요?」': ('「今日も小さなお願いを一つ聞いてくれる?」', '「今天也能帮我一个小忙吗?」', '"Could you do me a small favor today too?"'),
 '「오늘도 고마워요! 내일 또 봐요.」': ('「今日もありがとう! また明日ね。」', '「今天也谢谢你!明天见。」', '"Thanks again today! See you tomorrow."'),
 '「오늘은 부탁할 게 없어요. 내일 또 와 주세요!」': ('「今日はもうお願いはないの。また明日来てね!」', '「今天没什么要拜托的了。明天再来吧!」', '"Nothing to ask today. Come again tomorrow!"'),
 '부탁을 받았어요': ('お願いを引き受けました', '接下了请求', 'Request accepted'),
 '전해 줬어요! {0}에게 알려 주세요': ('届けました! {0}に知らせましょう', '送到了!去告诉{0}吧', 'Delivered! Go tell {0}'),
 '부탁 완료! 옥 +{0} · 소환권 +{1}': ('お願い完了! 玉 +{0} · 召喚券 +{1}', '请求完成! 玉 +{0} · 召唤券 +{1}', 'Request done! Jade +{0} · Summon ticket +{1}'),
 '부탁 완료! 옥 +{0}': ('お願い完了! 玉 +{0}', '请求完成! 玉 +{0}', 'Request done! Jade +{0}'),
 '부탁 완료! 혼 +{0}': ('お願い完了! 魂 +{0}', '请求完成! 魂 +{0}', 'Request done! Souls +{0}'),
 '오늘 하루 부탁은 다 들어줬어요. 내일 또 와요': ('今日のお願いは全部聞きました。また明日', '今天的请求都完成了。明天再来', "You've done today's requests. Come back tomorrow"),
 '살펴봤어요! {0}에게 알려 주세요': ('調べました! {0}に知らせましょう', '查看完毕!去告诉{0}吧', 'Inspected! Go tell {0}'),
 '{0}의 부탁': ('{0}のお願い', '{0}的请求', "{0}'s request"),
 '머리 위에 느낌표가 뜬 지역 사람은 부탁이 있어요. 사람마다 이야기 부탁은 한 번, 그 뒤로는 하루 부탁을 하루 {0}번까지 들어줄 수 있어요.': (
   '頭の上にびっくりマークが出ている人はお願いがあります。一人につき物語のお願いは一度、その後は一日のお願いを一日{0}回まで聞けます。',
   '头上有感叹号的地区居民有请求。每人的故事请求只有一次，之后每天最多能完成{0}次日常请求。',
   'Locals with a ! over their head have a request. Each has one story request, then you can do up to {0} daily requests a day.'),
}

# 지역마다 혼 이름 · 원귀 이름 (scene.js 의 sname · Scene.wrName(wv)) — 부탁 줄 글을 통째로 번역해 둠 ('도깨비불 혼 100개 거두기' 처럼 띄어쓰기 있는 이름이 틀에서 잘리지 않게)
NAMES = {"market": ["도깨비불 혼", "도깨비"], "pass": ["구름 혼", "달걀귀신"], "bamboo": ["연꽃 혼불", "처녀귀신"], "river": ["연꽃등 혼", "물귀신"], "field": ["억새 혼", "몽달귀신"], "gate": ["불티 혼", "손각시"], "hell": ["불씨 혼", "두억시니"], "palace": ["꽃잎 혼", "어둑시니"], "w1delta": ["반딧불 혼", "그슨대"], "w1stones": ["단풍 혼", "야광귀"], "w1pier": ["물방울 혼", "뱃사공 망령"], "w1lantern": ["연등 혼", "연꽃귀"], "w1falls": ["달빛 혼", "망량"], "w1ice": ["눈꽃 혼", "얼음각시"], "w1mire": ["거품 혼", "익사 장수"], "w1mirror": ["별빛 혼", "거울귀"], "w1shore": ["피안 연꽃 혼", "뱃사공 망령"], "w2lily": ["저승꽃 혼", "목두기"], "w2shroom": ["버섯 혼", "버섯귀"], "w2web": ["이슬 혼", "거미각시"], "w2cave": ["반딧불 혼", "불가살이"], "w2fox": ["여우불 혼", "구미호"], "w2temple": ["염주 혼", "장산범"], "w2roots": ["뿌리싹 혼", "이매"], "w2ginkgo": ["은행잎 혼", "나무귀신"], "w2sanct": ["정령 혼", "구미호"], "w3plaza": ["번호표 혼", "칼 쓴 죄인"], "w3archive": ["두루마리 혼", "장부귀"], "w3plaque": ["명패 혼", "업보귀"], "w3prison": ["열쇠 혼", "사슬귀"], "w3court": ["판결 도장 혼", "판관 망령"], "w3market": ["엽전 혼", "초롱귀"], "w3drill": ["깃발 혼", "그림자 사자"], "w3scale": ["깃털 혼", "저울귀"], "w3throne": ["일월 혼", "판관 망령"], "w4blade": ["칼날 혼", "야차"], "w4frost": ["서리 혼", "한빙귀"], "w4serpent": ["독방울 혼", "독사귀"], "w4saw": ["톱니 혼", "우두 망령"], "w4echo": ["메아리 혼", "나찰"], "w4forge": ["쇳덩이 혼", "마두 망령"], "w4dark": ["심지 혼", "흑암귀"], "w4feast": ["밥알 혼", "아귀"], "w4lotus": ["여의주 혼", "나찰"], "w5beach": ["조개 혼", "해귀"], "w5coral": ["진주 혼", "수문 망령"], "w5jelly": ["해파리 혼", "해파리귀"], "w5whale": ["지느러미 혼", "인어 망령"], "w5star": ["불가사리 혼", "별귀"], "w5rainbow": ["무지개 혼", "물안개귀"], "w5peach": ["천도 혼", "학귀"], "w5galaxy": ["까치 혼", "꼬마 이무기"], "w5gate": ["윤회 혼", "윤회귀"]}
DAILY = [('soul', 100), ('tap', 10), ('wraith', 1)]   # life.js NQ_DAILY 와 같게
# 바뀐 옛 문장 (번역 사전에서 지움). 원귀 · 혼 줄 틀('{0} {1}마리 퇴치하기' 등)은 i18n.js 가 칸 나누기를 다시 시험하므로 지우지 않음
REMOVE = ['「불이 아주 활활 타는군! 오늘은 도끼 좀 내려놓고 쉬겠어. 고맙다!」', '「별지기 어르신께 이 별자리 그림을 갖다드려 주시겠소?」', '「별지기 어르신이 그 하나 남는 별을 찾으셨대요! 고맙소.」',
  '「동굴 수정은 혼빛을 받아야 깎여요. 빛 없인 망치도 튕겨 나가요.」', '「여기 숟가락은 팔보다 길어서 혼자는 못 먹어. 서로 떠먹여 줘야 하지.」', '「원귀들이 숟가락을 훔쳐 가요. 두 마리만 혼내 주시오.」']
def task_ko(key, t, n):
    sn, wr = NAMES[key]
    return f'{wr} {n}마리 퇴치하기' if t == 'wraith' else f'{sn} 직접 눌러 {n}개 거두기' if t == 'tap' else f'{sn} {n}개 거두기'
def plural(x): return x if x.lower().endswith('s') else x + 's'
def task_tr(lang, key, t, n, look):
    sn, wr = NAMES[key]; s2, w2 = look(sn), look(wr)
    if s2 is None or w2 is None: return None
    if lang == 'ja': return f'{w2}を{n}体退治する' if t == 'wraith' else f'{s2}を自分で{n}個集める' if t == 'tap' else f'{s2}を{n}個集める'
    if lang == 'zh': return f'击退{w2} {n}只' if t == 'wraith' else f'亲手点击收集{s2} {n}个' if t == 'tap' else f'收集{s2} {n}个'
    return f'Defeat {w2} ×{n}' if t == 'wraith' else f'Tap to reap {s2} ×{n}' if t == 'tap' else f'Reap {s2} ×{n}'   # 영어 복수형이 이름마다 달라서 개수는 ×n

import json, re, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

def js(s): return json.dumps(s, ensure_ascii=False)

def gen_js():
    out = ['const NQ_NPC = {']
    for k, v in NQ.items():
        who, name, line, t, n, item, ask, thx = v
        q = {'t': t, 'ask': ask[0], 'thx': thx[0]}
        if t == 'give': q['to'] = n; q['item'] = item[0]
        elif t != 'look': q['n'] = n
        out.append(f"  {k}: [{js(who)}, {js(name[0])}, {js(line[0])}, {js(q)}],")
    out.append('};')
    return '\n'.join(out)

def tr_pairs():
    T = {}
    for k, v in NQ.items():
        who, name, line, t, n, item, ask, thx = v
        for x in (name, line, ask, thx) + ((item,) if item else ()):
            T[x[0]] = x[1:]
    for k, v in UI.items(): T[k] = v
    return T

if __name__ == '__main__':
    p = os.path.join(ROOT, 'reaper/js/npcq.js'); s = open(p, encoding='utf-8').read()
    s = re.sub(r'// @@NQ_DATA\n.*?// @@END', '// @@NQ_DATA\n' + gen_js() + '\n// @@END', s, flags=re.S)
    open(p, 'w', encoding='utf-8').write(s)
    ip = os.path.join(ROOT, 'reaper/js/i18n_data.js'); d = open(ip, encoding='utf-8').read()
    T = tr_pairs(); T2 = {}; added = 0
    for x in REMOVE: d = re.sub(re.escape(js(x)) + r':"(?:[^"\\]|\\.)*",', '', d)
    for li, lang in enumerate(['ja', 'zh', 'en']):
        m = re.search(r'"' + lang + r'":\{', d); assert m, lang
        ins = []
        # 그 언어 구역 안에 이미 있는 키는 건너뜀
        start = m.end(); depth = 1; i = start
        while depth:
            c = d[i]
            if c == '\\': i += 2; continue
            if c == '"':
                j = i + 1
                while d[j] != '"':
                    j += 2 if d[j] == '\\' else 1
                i = j + 1; continue
            if c == '{': depth += 1
            elif c == '}': depth -= 1
            i += 1
        block = d[start:i - 1]
        def look(ko):
            if ko in T: return T[ko][li]
            m2 = re.search(re.escape(js(ko)) + r':("(?:[^"\\]|\\.)*")', block)
            return json.loads(m2.group(1)) if m2 else None
        for rk, v in NQ.items():
            t, n = v[3], v[4]
            jobs = [(t, n)] if t in ('soul', 'tap', 'wraith') else []
            for t2, n2 in jobs + DAILY:
                ko = task_ko(rk, t2, n2); tr = task_tr(lang, rk, t2, n2, look)
                if tr is None: print('no name tr', lang, rk, t2); continue
                if js(ko) + ':' not in block and ko not in T: T2[ko] = T2.get(ko, [None, None, None]); T2[ko][li] = tr
        for ko, vals in list(T.items()) + [(k2, v2) for k2, v2 in T2.items() if v2[li]]:
            key = js(ko)
            if key + ':' in block: continue
            ins.append(key + ':' + js(vals[li])); added += 1
        if ins: d = d[:start] + ','.join(ins) + ',' + d[start:]
    open(ip, 'w', encoding='utf-8').write(d)
    print('npcq.js data', len(NQ), 'i18n added', added)
