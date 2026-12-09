-- 1.1.1 업데이트 예정 안내 (게임내 공지 · 업데이트 탭 · 맨 위 고정)
-- 공지는 언어별 칸이 없어서 본문에 한국어 · English · 日本語 · 中文 을 차례로 적음
do $$
declare v_at bigint := floor(extract(epoch from now()) * 1000)::bigint;
begin
  insert into docs (path, col, doc_id, owner, data) values ('notices/n' || v_at, 'notices', 'n' || v_at, null, jsonb_build_object(
    'at', v_at, 'pin', 1, 'cat', 'update',
    'title', '1.1.1 업데이트 예정',
    'body', E'곧 1.1.1 업데이트가 나와요! 지금 스토어 심사 중이고, 업데이트하면 바로 즐길 수 있어요.\n\n[새 콘텐츠] 낚시 경쟁\n· 매일 밤 22:00~22:30 전설 출몰\n· 오늘의 낚시왕 순위 상위 10명 보상\n· 이번 주 현상수배\n\n[윤회]\n· 6환부터 별 표시\n· 5환부터 무간지옥 입장\n\n그 밖에 여러 오류를 고쳤어요.\n\n'
      || E'[English]\nUpdate 1.1.1 is coming soon! It is in store review now.\n· New: Fishing contest\n  - Legend Rising every night 22:00-22:30 (KST)\n  - Today''s Fishing King: top 10 get rewards\n  - This Week''s Bounties\n· Stars shown from Rb.6\n· Avici Hell opens from Rb.5\n· Various bug fixes\n\n'
      || E'[日本語]\nまもなく1.1.1アップデート！現在ストア審査中です。\n・新コンテンツ：釣り大会\n  - 毎晩22:00〜22:30 伝説出現\n  - 今日の釣り王 上位10名に報酬\n  - 今週の手配書\n・6回目の輪廻から星を表示\n・5回目の輪廻から無間地獄に入場\n・不具合を修正\n\n'
      || E'[中文]\n1.1.1 更新即将推出！目前正在商店审核中。\n・新内容：钓鱼竞赛\n  - 每晚 22:00~22:30 传说现身\n  - 今日钓王 前10名获得奖励\n  - 本周悬赏令\n・6转起显示星星\n・5转起开放无间地狱\n・修复多项错误'
  ));
end $$;

-- 확인
select doc_id, data->>'title' as title from docs where col = 'notices' order by at desc limit 3;
