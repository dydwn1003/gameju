# 지역 사람 이름 · 한마디 번역을 i18n_data.js 에 넣는다 (이미 있으면 건너뜀). 사용: python3 i18n_npc.py reaper/js/i18n_data.js
import json, sys
T = {
 '엿장수': ('飴売り', '卖糖人', 'Taffy Seller'),
 '「엿 사려~ 저승 엿은 한 번 물면 이승 일이 싹 잊힌다네!」': ('「飴はいかが~ あの世の飴をひと噛みすれば、この世のことはきれいに忘れるよ!」', '「卖糖咯~ 阴间的糖咬一口,阳间的事全都忘光光!」', '"Taffy here~ One bite of afterlife taffy and you forget the living world!"'),
 '꼬마 도깨비': ('子どもトッケビ', '小鬼怪', 'Little Dokkaebi'),
 '「방망이 한 번 두드리면 금 나와라 뚝딱! …아직 연습 중이야.」': ('「棍棒をひと振り、金よ出ろ、トントン! …まだ練習中なんだ。」', '「棒子一敲,金子出来,咚咚! …我还在练习呢。」', '"One tap of my club and gold pops out! …Still practicing."'),
 '떡장수 할멈': ('餅売りのおばあさん', '卖糕婆婆', 'Rice Cake Granny'),
 '「저 큰 가마솥 국은 도깨비들 몫이여. 떡이나 하나 보고 가.」': ('「あの大釜の汁はトッケビたちの分さ。餅でも見ていきな。」', '「那口大锅里的汤是鬼怪们的。来看看年糕吧。」', '"That big pot of stew is for the dokkaebi. Have a look at my rice cakes."'),
 '구름재 도사': ('雲峠の道士', '云岭道士', 'Cloud Pass Sage'),
 '「구름 위에 앉으면 이승도 저승도 한눈에 보이지. 허허.」': ('「雲の上に座れば、この世もあの世もひと目で見えるのじゃ。ほっほ。」', '「坐在云上,阳间阴间一览无余。呵呵。」', '"Sit upon the clouds and you see both worlds at once. Ho ho."'),
 '두루미': ('鶴', '仙鹤', 'Crane'),
 '「끼룩- (두루미가 한쪽 다리로 서서 차사를 가만히 바라본다)」': ('「クルル- (鶴が片足で立ち、使者をじっと見つめている)」', '「咕噜- (仙鹤单脚站着,静静地望着使者)」', '"Kroo- (The crane stands on one leg, quietly watching you)"'),
 '약초꾼': ('薬草採り', '采药人', 'Herb Gatherer'),
 '「이 고개 약초는 망자 한숨을 먹고 자라서 맛이 쓰다오.」': ('「この峠の薬草は亡者のため息で育つから、苦いんだよ。」', '「这山岭的草药靠亡者的叹息长大,所以很苦。」', '"Herbs on this pass grow on the sighs of the dead. That\'s why they\'re bitter."'),
 '선녀': ('天女', '仙女', 'Fairy'),
 '「날개옷을 연못에 빠뜨렸어요… 큰 연꽃이 피면 찾을 수 있을까요?」': ('「羽衣を池に落としてしまったの… 大きな蓮が咲けば見つかるかしら?」', '「我的羽衣掉进池塘了… 大莲花开了就能找到吗?」', '"I dropped my feather robe in the pond… Will I find it when the great lotus blooms?"'),
 '피리 부는 소년': ('笛吹きの少年', '吹笛少年', 'Flute Boy'),
 '「대숲 바람에 맞춰 불면 길 잃은 혼이 돌아온대요.」': ('「竹林の風に合わせて吹くと、迷った魂が帰ってくるんだって。」', '「听说跟着竹林的风吹笛,迷路的魂就会回来。」', '"They say if you play with the bamboo wind, lost souls find their way back."'),
 '망자': ('亡者', '亡者', 'Departed Soul'),
 '「뱃삯은 엽전 한 닢이랍니다… 차례를 기다리고 있지요.」': ('「渡し賃は銭一枚だそうで… 順番を待っているんです。」', '「船费是一枚铜钱… 我在排队等着呢。」', '"The fare is one coin… I\'m waiting my turn."'),
 '등불 아이': ('灯籠の子', '提灯孩子', 'Lantern Child'),
 '「등불을 강에 띄우면 그리운 사람한테 닿는대요.」': ('「灯籠を川に流すと、会いたい人に届くんだって。」', '「听说把灯放进河里,就能漂到思念的人身边。」', '"If you float a lantern down the river, it reaches someone you miss."'),
 '허수아비': ('かかし', '稻草人', 'Scarecrow'),
 '「…까마귀도 안 오는 들판에서 누굴 지키고 서 있는지 잊었어.」': ('「…カラスも来ない野原で、誰を守っていたのか忘れてしまった。」', '「…在连乌鸦都不来的原野上,我忘了自己在守护谁。」', '"…In a field even crows avoid, I forgot who I\'m guarding."'),
 '나그네': ('旅人', '旅人', 'Wanderer'),
 '「비가 그치질 않는군. 이 억새밭에선 이름부터 잊힌다오.」': ('「雨がやまないな。このススキ野原では、まず名前から忘れるのさ。」', '「雨一直不停啊。在这芒草原上,最先忘掉的是名字。」', '"The rain never stops. In this reed field, your name is the first thing to go."'),
 '이름 잃은 망자': ('名を失った亡者', '失名的亡者', 'Nameless Soul'),
 '「제 이름이… 뭐였더라. 차사님은 아시나요?」': ('「わたしの名前は… なんだったっけ。使者さまはご存じですか?」', '「我的名字是… 什么来着。使者大人知道吗?」', '"My name was… what was it? Do you know, Reaper?"'),
 '문지기 장수': ('門番の将軍', '守门将军', 'Gate General'),
 '「귀문관은 아무나 지나지 못한다! …아, 차사 나리셨군.」': ('「鬼門関は誰でも通れるわけではない! …おっと、使者殿でしたか。」', '「鬼门关不是谁都能过的! …啊,原来是使者大人。」', '"None may pass the Ghost Gate! …Oh, it\'s you, Reaper."'),
 '수문 귀졸': ('門番の鬼卒', '守门鬼卒', 'Gate Guard'),
 '「밤이면 문 너머에서 우는 소리가 나요. 무서워서 창을 꼭 쥐고 있어요.」': ('「夜になると門の向こうで泣き声がするんです。怖くて槍を握りしめてます。」', '「一到晚上,门那边就有哭声。我怕得紧紧握着长枪。」', '"At night I hear crying beyond the gate. I hold my spear tight."'),
 '옥졸 대장': ('獄卒の頭', '狱卒头领', 'Head Jailer'),
 '「가마솥 불이 꺼지면 큰일 나오! 장작 더 넣어라!」': ('「釜の火が消えたら一大事だ! 薪をもっとくべろ!」', '「大锅的火要是灭了可不得了! 再添柴!」', '"If the cauldron fire goes out, we\'re done for! More firewood!"'),
 '풀무 도깨비': ('ふいごのトッケビ', '风箱鬼怪', 'Bellows Dokkaebi'),
 '「풀무질 하루에 천 번! 내 팔뚝 좀 보라고.」': ('「ふいごを一日千回! この腕を見てくれよ。」', '「一天拉风箱一千次! 看看我的胳膊。」', '"A thousand pumps a day! Look at these arms."'),
 '죄인': ('罪人', '罪人', 'Sinner'),
 '「억울하오! …아니, 사실 지은 죄가 조금은 있소.」': ('「無実だ! …いや、実は少しは罪があるかも。」', '「冤枉啊! …不,其实我是犯了点罪。」', '"I\'m innocent! …Well, maybe a little guilty."'),
 '사관': ('史官', '史官', 'Royal Scribe'),
 '「차사님의 공적은 이 명부에 한 줄도 빠짐없이 적히고 있습니다.」': ('「使者さまの功績は、この名簿に一行残らず記されております。」', '「使者大人的功绩,一行不漏地记在这本名册上。」', '"Every deed of yours is written in this register, Reaper. Not a line missed."'),
 '궁녀': ('宮女', '宫女', 'Court Lady'),
 '「업경대에 비친 모습은 거짓말을 못 한답니다. 조심하셔요.」': ('「業鏡台に映る姿は嘘をつけないそうですよ。お気をつけて。」', '「业镜台照出的样子可不会说谎。请小心哦。」', '"The Karma Mirror never lies about what it shows. Do be careful."'),
}
p = sys.argv[1]; s = open(p, encoding='utf-8').read()
for li, lang in enumerate(['ja', 'zh', 'en']):
    head = '"%s":{' % lang; i = s.index(head) + len(head)
    add = ''.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v[li], ensure_ascii=False) + ',' for k, v in T.items() if (json.dumps(k, ensure_ascii=False) + ':') not in s[i:i + 10**7].split('"' + ['zh', 'en', '~'][li] + '":{')[0])
    s = s[:i] + add + s[i:]
open(p, 'w', encoding='utf-8').write(s)
print('ok', len(T))
