# 맵 대개편 4차(대사 전체 점검 · 첫 만남 안내) 번역을 i18n_data.js 에 넣는다 — 이미 있는 키도 덮어씀 (고친 번역이 이김)
# 사용: python3 tools/maps/i18n_dlg.py   (nq_data.py 를 돌린 뒤에)
# - 고친 한국어 문장: 옛 키 지우고 새 키
# - 지역 사람 말투별 정해진 대사 틀 (ui.js TONE_L) · 지역 안내 문구 (ui.js MTIP)
# - 영어 원귀 · 혼 줄 '×개수' (Defeat Spider Bride ×2 — 복수형이 이름마다 달라서)
# - 이제 안 쓰는 옛 이어지는 부탁 문장 지우기
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(ROOT, 'reaper/js/i18n_data.js')
L = open(P, encoding='utf-8').read().split('\n')
head = L[1][:L[1].index('=') + 1] + ' '
D = json.loads(L[1][L[1].index('=') + 1:].strip().rstrip(';'))
LANGS = ['ja', 'zh', 'en']

# ---------- 고친 한국어 문장 (옛 → 새) ----------
REN = [
 ('「얼음각시가 낚시 구멍을 다 얼려 버렸네. 두 번만 쫓아 주게.」', '「얼음각시가 낚시 구멍을 다 얼려 버렸네. 두 마리만 쫓아 주게.」',
  '「氷の花嫁が釣り穴をみんな凍らせてしもうた。二体だけ追い払ってくれ。」', '「冰新娘把钓鱼洞全冻住了。帮我赶走两只吧。」', '"The Ice Brides froze all my fishing holes. Chase off two of them for me."'),
 ('「뱃사공 망령이 피안교를 막고 있소. 두 번만 물리쳐 주시오.」', '「뱃사공 망령이 피안교를 막고 있소. 두 마리만 물리쳐 주시오.」',
  '「渡し守の亡霊が彼岸橋をふさいでおる。二体だけ退治してくだされ。」', '「船夫亡灵堵住了彼岸桥。请帮我击退两只。」', '"Ferryman Wraiths are blocking the Far Shore Bridge. Please drive off two of them."'),
 ('「거, 거미각시가 또 온다! 두 번만 쫓아 주시오. 그사이 줄을 끊고 도망가겠소!」', '「거, 거미각시가 또 온다! 두 마리만 쫓아 주시오. 그사이 줄을 끊고 도망가겠소!」',
  '「く、蜘蛛の花嫁がまた来る! 二体だけ追い払ってくれ。その隙に糸を切って逃げる!」', '「蜘、蜘蛛新娘又来了!帮我赶走两只吧。我趁机扯断丝逃走!」', '"Th-the Spider Brides are coming again! Drive off two of them. I\'ll cut loose and run!"'),
 ('「여우님 흉내를 내는 못된 것이 있어요. 두 번만 혼내 주세요.」', '「여우님 흉내를 내는 못된 것들이 있어요. 두 마리만 혼내 주세요.」',
  '「狐さまの真似をする悪い者たちがいます。二体だけ懲らしめてください。」', '「有些坏东西在冒充狐大人。请教训其中两只吧。」', '"Wicked things are imitating Lady Fox. Please teach two of them a lesson."'),
 ('「어흥. 구미호가 성역을 넘보고 있다. 두 번만 쫓아내 다오.」', '「어흥. 구미호가 성역을 넘보고 있다. 두 마리만 쫓아내 다오.」',
  '「ガオー。九尾狐が聖域を狙っている。二体だけ追い払ってくれ。」', '「嗷呜。九尾狐在觊觎圣域。帮我赶走两只吧。」', '"Roar. Gumiho covet the sanctuary. Drive off two of them for me."'),
 ('「뱃삯은 엽전 한 닢이랍니다… 차례를 기다리고 있지요.」', '「배는 언제 오려나… 이승에 두고 온 이름들을 하나씩 떠올리며 기다리고 있지요.」',
  '「舟はいつ来るのやら… この世に残した名前を一つずつ思い出しながら待っているんです。」', '「船什么时候来呢… 我一边想着留在阳间的名字,一边等着。」', '"When will the boat come… I wait, recalling the names I left behind, one by one."'),
 (None, '「앞사람 등만 보고 선 지 사흘째예요. 그래도 줄은 조금씩 줄고 있어요.」',
  '「前の人の背中ばかり見て三日目です。それでも列は少しずつ進んでいます。」', '「盯着前面人的背影站了三天了。不过队伍还是在一点点变短。」', '"Three days of staring at the back in front of me. Still, the line is getting shorter."'),
 (None, '「건너가면 다 잊는대요. 그래서 지금 실컷 떠올려 두는 중이에요.」',
  '「渡ったら全部忘れるそうです。だから今のうちに思い出せるだけ思い出しているんです。」', '「听说过了河就什么都忘了。所以我趁现在好好回想一番。」', '"They say you forget everything once you cross. So I\'m remembering all I can now."'),
 ('「가마솥 불이 꺼지면 큰일 나오! 장작 더 넣어라!」', '「가마솥 불이 꺼지면 큰일이오! 장작 더 넣어라!」', None, None, None),
 ('「달빛 혼을 스무 개만 직접 떠 주시게. 달 아래서 차를 우리려 하네.」', '「달빛 혼을 스무 개만 직접 떠 주시오. 달 아래서 차를 우리려 하오.」',
  '「月光の魂を二十個だけ、自分ですくってくだされ。月の下で茶を淹れたいのです。」', None, None),
 ('「별빛 혼 스무 개를 직접 건져 주게. 떨어진 별자리를 다시 걸어야 하네.」', '「별빛 혼을 스무 개만 직접 건져 주시오. 떨어진 별자리를 다시 걸어야 하오.」',
  '「星明かりの魂を二十個だけ、自分ですくってくだされ。落ちた星座を掛け直さねばならんのです。」', None, None),
 ('지역마다 가끔 작은 사건이 생겨요. 하루 {0}번까지 함께하면 혼 {1}치와 옥 {2}을 받아요.', '지역마다 가끔 작은 사건이 생겨요. 하루 {0}번까지 함께할 수 있어요. 보상: 혼 {1}치 · 옥 {2}',
  '地域ごとに時々小さな出来事が起こります。1日{0}回まで参加できます。報酬: 魂{1}分 · 玉 {2}', '每个地区偶尔会发生小事件。每天最多可参与{0}次。奖励: {1}的魂 · 玉 {2}', 'Little events happen in each region now and then. Join up to {0} a day. Reward: {1} of souls · Jade {2}'),
 ('지역 사람에게 말을 걸고, 원귀를 퇴치하고, 큰 랜드마크를 누르면 지역 도감에 올라요. 한 지역을 다 모으면 옥 {0}과 혼 {1}치를 한 번 받아요.',
  '지역 사람에게 말을 걸고, 원귀를 퇴치하고, 큰 랜드마크를 누르면 지역 도감에 올라요. 한 지역을 다 모으면 한 번 보상을 받아요 (옥 {0} · 혼 {1}치).',
  '地域の人に話しかけ、怨鬼を退治し、大きなランドマークをタップすると地域図鑑に載ります。一つの地域をすべて集めると一度だけ報酬がもらえます(玉 {0} · 魂{1}分)。',
  '与地区居民交谈、击退冤鬼、点击大地标,就会登记到地区图鉴。集齐一个地区可领取一次奖励(玉 {0} · {1}的魂)。',
  'Talk to locals, defeat wraiths and tap big landmarks to fill the Local Codex. Complete a region for a one-time reward (Jade {0} · {1} of souls).'),
 ('세계마다 지역 순서대로 이어지는 부탁이에요. 지역 첫 사람에게 그 지역 특산물을 모아 가면 다음 지역으로 이어지고, 끝까지 마치면 옥 {0}과 소환권 {1}장을 한 번 받아요.',
  '세계마다 지역 순서대로 이어지는 부탁이에요. 지역 첫 사람에게 그 지역 특산물을 모아 가면 다음 지역으로 이어지고, 끝까지 마치면 한 번 보상을 받아요 (옥 {0} · 소환권 {1}장).',
  '世界ごとに地域の順番でつながるお願いです。地域の最初の人にその地域の特産品を集めて持っていくと次の地域へつながり、最後まで終えると一度だけ報酬がもらえます(玉 {0} · 召喚券{1}枚)。',
  '每个世界按地区顺序接力的请求。把该地区的特产交给地区的第一个人就会接到下一个地区,全部完成可领取一次奖励(玉 {0} · 召唤券{1}张)。',
  'A chain of requests through each world, region by region. Bring the first local of each region their specialty to move on. Finish it for a one-time reward (Jade {0} · {1} tickets).'),
]

# ---------- 덮어쓰기 · 새 문구 ----------
SET = {}
def tone(id, ko, ja, zh, en):
    for k, t in enumerate(['yo', 'hao', 'hage', 'ban']): SET[ko[k]] = (ja[k], zh[k], en[k])
tone('dayAsk', ['「오늘도 작은 부탁 하나 들어줄래요?」', '「오늘도 작은 부탁 하나 들어주시겠소?」', '「오늘도 작은 부탁 하나 들어주겠나?」', '「오늘도 작은 부탁 하나 들어줄래?」'],
 ['「今日もちょっとしたお願い、聞いてくれますか?」', '「今日もちょっとした頼みを聞いてくださらんか?」', '「今日もちょっとした頼み、聞いてくれんかね?」', '「今日もちょっとお願い、聞いてくれる?」'],
 ['「今天也能帮我一个小忙吗?」', '「今天也能劳烦你帮个小忙吗?」', '「今天也帮我个小忙,好吗?」', '「今天也帮我个小忙吧?」'],
 ['"Could you do me a small favor today, too?"', '"Might I ask a small favor of you today, too?"', '"Could you do me a small favor today, eh?"', '"Do me a small favor today, too?"'])
tone('dayFull', ['「오늘은 부탁할 게 없어요. 내일 또 와 주세요!」', '「오늘은 부탁할 게 없소. 내일 또 들러 주시오.」', '「오늘은 부탁할 게 없네. 내일 또 들르게나.」', '「오늘은 부탁할 게 없어. 내일 또 와!」'],
 ['「今日はもうお願いはありません。また明日来てくださいね!」', '「今日はもう頼みはない。また明日寄ってくだされ。」', '「今日はもう頼みはないよ。また明日寄っておくれ。」', '「今日はもうお願いはないよ。また明日ね!」'],
 ['「今天没有要拜托的了。明天再来吧!」', '「今天没什么要拜托的了。明日请再来。」', '「今天没什么事了。明天再来坐坐吧。」', '「今天没事啦。明天再来!」'],
 ['"Nothing to ask today. Come again tomorrow!"', '"I have nothing to ask today. Do drop by tomorrow."', '"Nothing more today. Drop by tomorrow, eh?"', '"Nothing today. Come back tomorrow!"'])
tone('dayThx', ['「오늘도 고마워요! 내일 또 봐요.」', '「오늘도 고맙소. 내일 또 봅시다.」', '「오늘도 고맙네. 내일 또 보세.」', '「오늘도 고마워! 내일 또 봐.」'],
 ['「今日もありがとうございます! また明日。」', '「今日もかたじけない。また明日会おう。」', '「今日もありがとうよ。また明日な。」', '「今日もありがと! また明日!」'],
 ['「今天也谢谢你!明天见。」', '「今天也多谢了。明日再会。」', '「今天也谢谢啦。明天见。」', '「今天也谢啦!明天见!」'],
 ['"Thanks again today! See you tomorrow."', '"My thanks again today. Until tomorrow."', '"Thanks again. See you tomorrow, then."', '"Thanks again! See ya tomorrow."'])
tone('recv', ['「{0}, 잘 받았어요. 고마워요!」', '「{0}, 잘 받았소. 고맙소.」', '「{0}, 잘 받았네. 고맙네.」', '「{0}, 잘 받았어. 고마워!」'],
 ['「{0}、確かに受け取りました。ありがとう!」', '「{0}、確かに受け取った。かたじけない。」', '「{0}、確かに受け取ったよ。ありがとうよ。」', '「{0}、受け取ったよ。ありがと!」'],
 ['「{0}收到了。谢谢!」', '「{0}收到了。多谢。」', '「{0}收到了。谢谢啦。」', '「{0}收到啦。谢谢!」'],
 ['"Got the {0}. Thank you!"', '"I have received the {0}. My thanks."', '"Got the {0}. Thank you kindly."', '"Got the {0}. Thanks!"'])
tone('chAsk', ['「{0}{~} {1}개만 구해 주세요. {2}에 있는 {3}에게 보내려고요.」', '「{0}{~} {1}개만 구해 주시오. {2}에 있는 {3}에게 보내려 하오.」', '「{0}{~} {1}개만 구해 주게. {2}에 있는 {3}에게 보내려고 하네.」', '「{0}{~} {1}개만 구해 줘. {2}에 있는 {3}에게 보내려고.」'],
 ['「{0}を{1}個だけ集めてください。{2}にいる{3}に送りたいんです。」', '「{0}を{1}個だけ集めてくだされ。{2}にいる{3}に送りたいのだ。」', '「{0}を{1}個だけ集めてくれんかね。{2}にいる{3}に送りたいんだ。」', '「{0}を{1}個だけ集めて。{2}にいる{3}に送りたいんだ。」'],
 ['「请帮我找{1}个{0}。我想送给{2}的{3}。」', '「劳烦帮我找{1}个{0}。我想送给{2}的{3}。」', '「帮我找{1}个{0}好吗?我想送给{2}的{3}。」', '「帮我找{1}个{0}吧。我想送给{2}的{3}。」'],
 ['"Could you find me {0} ×{1}? I\'d like to send them to {3} in {2}."', '"Would you find me {0} ×{1}? I mean to send them to {3} in {2}."', '"Find me {0} ×{1}, would you? I want to send them to {3} in {2}."', '"Find me {0} ×{1}? I wanna send them to {3} in {2}."'])
tone('chLast', ['「마지막으로 {0}{~} {1}개만 구해 주세요. 그러면 『{2}』 이야기도 끝이에요.」', '「마지막으로 {0}{~} {1}개만 구해 주시오. 그러면 『{2}』 이야기도 끝이오.」', '「마지막으로 {0}{~} {1}개만 구해 주게. 그러면 『{2}』 이야기도 끝이라네.」', '「마지막으로 {0}{~} {1}개만 구해 줘. 그러면 『{2}』 이야기도 끝이야.」'],
 ['「最後に{0}を{1}個だけ集めてください。それで『{2}』のお話もおしまいです。」', '「最後に{0}を{1}個だけ集めてくだされ。それで『{2}』の話も終わりだ。」', '「最後に{0}を{1}個だけ集めてくれんかね。それで『{2}』の話もおしまいさ。」', '「最後に{0}を{1}個だけ集めて。それで『{2}』のお話もおしまい!」'],
 ['「最后请帮我找{1}个{0}。这样《{2}》的故事就圆满了。」', '「最后劳烦再找{1}个{0}。这样《{2}》的故事就结束了。」', '「最后帮我找{1}个{0}。这样《{2}》的故事就结束了。」', '「最后帮我找{1}个{0}吧。这样《{2}》的故事就结束啦。」'],
 ['"One last thing: could you find me {0} ×{1}? That will finish \'{2}\'."', '"One last task: find me {0} ×{1}, and \'{2}\' will be complete."', '"Last of all, find me {0} ×{1}. Then \'{2}\' is done."', '"Last one! Find me {0} ×{1} and \'{2}\' is done."'])
tone('chThx', ['「잘 받았어요! {0}에게 전할게요.」', '「잘 받았소! {0}에게 전하리다.」', '「잘 받았네! {0}에게 전해 주지.」', '「잘 받았어! {0}에게 전해 줄게.」'],
 ['「確かに受け取りました! {0}に届けますね。」', '「確かに受け取った! {0}に届けよう。」', '「確かに受け取ったよ! {0}に届けておこう。」', '「受け取ったよ! {0}に届けるね。」'],
 ['「收到了!我会转交给{0}的。」', '「收到了!我这就转交给{0}。」', '「收到啦!我会转交给{0}。」', '「收到啦!我去交给{0}!」'],
 ['"Got them! I\'ll pass them on to {0}."', '"Received! I shall pass them on to {0}."', '"Got them! I\'ll see they reach {0}."', '"Got \'em! I\'ll pass them to {0}."'])
tone('chFin', ['「덕분에 『{0}』 이야기가 끝났어요. 정말 고마워요!」', '「덕분에 『{0}』 이야기가 끝났소. 참으로 고맙소.」', '「덕분에 『{0}』 이야기가 끝났네. 정말 고맙네.」', '「덕분에 『{0}』 이야기가 끝났어. 정말 고마워!」'],
 ['「おかげで『{0}』のお話が終わりました。本当にありがとう!」', '「おかげで『{0}』の話が終わった。まことにかたじけない。」', '「おかげで『{0}』の話が終わったよ。本当にありがとうよ。」', '「おかげで『{0}』のお話が終わったよ。本当にありがと!」'],
 ['「多亏了你,《{0}》的故事圆满结束了。真的谢谢你!」', '「多亏了你,《{0}》的故事结束了。万分感谢。」', '「多亏了你,《{0}》的故事结束了。真是多谢啦。」', '「多亏你,《{0}》的故事结束啦。太谢谢了!」'],
 ['"Thanks to you, \'{0}\' is complete. Thank you so much!"', '"Thanks to you, \'{0}\' is complete. You have my deepest thanks."', '"Thanks to you, \'{0}\' is done. Many thanks."', '"Thanks to you, \'{0}\' is done. Thanks a ton!"'])
# 지역 안내 (ui.js MTIP · 안내 상자는 태그를 뺀 글로 번역)
SET.update({
 '지역 안내': ('地域ガイド', '地区指南', 'Region Guide'),
 '알겠어요': ('わかりました', '知道了', 'Got it'),
 '지역 이름표를 누르면 지나온 지역으로 다시 갈 수 있어요. 남은 지역 도감과 부탁도 마저 해 보세요!': (
   '地域名を押すと通ってきた地域にまた行けます。残りの地域図鑑やお願いも片付けましょう!', '点击地区名牌就能回到走过的地区。把没做完的地区图鉴和请求也完成吧!', 'Tap the region name to revisit past regions. Finish their Local Codex and requests, too!'),
 '머리 위에 !가 뜬 사람은 부탁이 있어요. ?가 뜨면 다 한 부탁을 알리러 가면 돼요. 눌러서 말을 걸어 보세요.': (
   '頭の上に!が出ている人はお願いがあります。?が出たら、終わったお願いを知らせに行きましょう。タップして話しかけてみましょう。', '头上有!的人有请求。出现?时,就去告诉对方请求完成了。点一下和他们说说话吧。', 'Locals with ! over their heads have a request. A ? means it\'s done—go tell them. Tap to talk.'),
 '지역 도감에 처음 올랐어요! 아래 생활 탭의 도감에서 지역마다 모은 것을 볼 수 있고, 다 모으면 보상도 받아요.': (
   '初めて地域図鑑に載りました! 下の暮らしタブの図鑑で地域ごとに集めたものが見られ、すべて集めると報酬ももらえます。', '第一次登记到地区图鉴了!在下方生活标签的图鉴里能看到各地区收集的内容,集齐还有奖励。', 'Your first Local Codex entry! See each region\'s finds under Life → Codex below. Complete a region for a reward.'),
 '반짝이는 건 이 지역 특산물이에요. 눌러서 주워 두면 지역 첫 사람의 이어지는 부탁에 쓸 수 있어요.': (
   'キラキラしているのはこの地域の特産品です。タップして拾っておくと、地域の最初の人のつながるお願いに使えます。', '闪闪发光的是这个地区的特产。点击捡起来,就能用在地区第一个人的接力请求上。', 'That sparkle is a local specialty. Pick it up for the first local\'s Chain Request.'),
 '지역 이벤트가 생겼어요! 눌러서 함께하면 혼과 옥을 받아요. 잠시 뒤 사라지니 서둘러요.': (
   '地域イベントが起きました! タップして参加すると魂と玉がもらえます。すぐに消えるのでお早めに。', '发生了地区事件!点击参与可获得魂和玉。一会儿就会消失,快点吧。', 'A Local Event appeared! Tap to join for souls and Jade. It won\'t last long—hurry.'),
 '구석에 무언가 반쯤 묻혀 있어요! 지역마다 숨은 장소가 하나씩 있어요. 눌러서 열어 보세요.': (
   '隅に何かが半分埋まっています! 地域ごとに隠れた場所が一つずつあります。タップして開けてみましょう。', '角落里有东西半埋着!每个地区都有一个隐藏地点。点击打开看看吧。', 'Something is half-buried in the corner! Each region has one Hidden Spot. Tap to open it.'),
})
JA_FIX = {'오늘은 다 했어요': '今日はもう終わりました'}
EN_FIX = {'저승 옥사': 'Soul Prison',   # 지역 이름표에 한 단어가 안 들어가 잘리던 것
  '지나온 지역에 다시 가서 지역 도감과 지역 의뢰를 할 수 있어요. 낮은 지역에서는 혼을 그 지역 계급 · 환만큼만 거둬요. 오프라인 수입은 그대로예요.':
  "Revisit past regions to fill their Local Codex and take Local Requests. In lower regions you reap only as much as that region's rank and rebirth allow. Offline income stays the same."}

# ---------- 적용 ----------
n_del = n_set = n_en = 0
for old, new, *tr in REN:
    for li, l in enumerate(LANGS):
        prev = D[l].pop(old, None) if old else None
        v = tr[li] if tr[li] else (prev if prev is not None else D[l].get(new))
        assert v, (l, new); D[l][new] = v; n_set += 1
for ko, tr in SET.items():
    for li, l in enumerate(LANGS): D[l][ko] = tr[li]; n_set += 1
for k, v in JA_FIX.items(): D['ja'][k] = v
for k, v in EN_FIX.items(): D['en'][k] = v
# 이제 안 쓰는 옛 이어지는 부탁 문장 (개수가 박힌 통문장 · 옛 틀)
dead = re.compile(r'^「(마지막으로 )?.+ \d+개만 구해 주세요\. (.+의 .+에게 보낼 선물이에요|이걸로 .+ 이야기가 끝나요)\.」$|^「(마지막으로 )?\{0\} \{1\}개만 구해 주세요\.|^「덕분에 \{0\} 이야기가 끝났어요\. 정말 고마워요!」$')
for l in LANGS:
    for k in [k for k in D[l] if dead.match(k)]: del D[l][k]; n_del += 1
# 영어 원귀 · 혼 줄: '×개수'
TASK = [(re.compile(r'^(.+) (\d+)마리 퇴치하기$'), 'Defeat {0} ×{1}'), (re.compile(r'^(.+) 직접 눌러 (\d+)개 거두기$'), 'Tap to reap {0} ×{1}'), (re.compile(r'^(.+) (\d+)개 거두기$'), 'Reap {0} ×{1}')]
D['en']['{0} {1}마리 퇴치하기'] = 'Defeat {0} ×{1}'; D['en']['{0} 직접 눌러 {1}개 거두기'] = 'Tap to reap {0} ×{1}'; D['en']['{0} {1}개 거두기'] = 'Reap {0} ×{1}'
D['ja']['{0} {1}개 거두기'] = '{0}を{1}個集める'; D['zh']['{0} {1}개 거두기'] = '收集{0} {1}个'
# 혼 · 원귀 영어 이름 고르기: 단수 · 단어 첫 글자 대문자 ('Goblin-fire souls' → 'Goblin-fire Soul', 'Egg ghost' → 'Egg Ghost')
cap = lambda v: ' '.join(w[:1].upper() + w[1:] for w in v.split(' '))
names = set()
for k in D['en']:
    for rx, tpl in TASK:
        m = rx.match(k)
        if m: names.add(m.group(1)); break
for ko in names:
    v = D['en'].get(ko)
    if not v: continue
    if ko.endswith('혼불'): v = re.sub(r'\s*[Ss]oul-fires?$', '', v) + ' Soul-fire'
    elif ko.endswith('혼'): v = re.sub(r'\s*[Ss]ouls?$', '', v) + ' Soul'
    D['en'][ko] = cap(v)
miss = []
for k in list(D['en']):
    if '{' in k: continue
    for rx, tpl in TASK:
        m = rx.match(k)
        if not m: continue
        nm = D['en'].get(m.group(1))
        if nm is None: miss.append(k); break
        D['en'][k] = tpl.format(nm, m.group(2)); n_en += 1; break
L[1] = head + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';'
open(P, 'w', encoding='utf-8').write('\n'.join(L))
print('set', n_set, 'deleted', n_del, 'en tasks', n_en, 'no name', miss[:10])
