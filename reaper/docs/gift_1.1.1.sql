-- 1.1.1 업데이트 선물: 우편(혼 2시간 · 옥 100 · 소환권 5, 7일) + 혼불 미끼 5 + 금빛 미끼 5
-- 미끼는 실행할 때 계정이 있는 사람만. 한 번만 실행.

-- 1) 우편
select send_mail('🎁 1.1.1 업데이트 선물', 'all', p_jade => 100, p_tickets => 5, p_hours => 2, p_days => 7, p_body => '1.1.1 업데이트와 함께 낚시 경쟁이 열렸어요! 작은 선물을 준비했어요. 혼불 미끼 5개와 금빛 미끼 5개는 낚시터에 바로 넣어 드렸어요. 오늘 밤 22시 전설 출몰에서 만나요!');

-- 2) 혼불 미끼: 오늘 하루치 5개를 먼저 채운 뒤 +5
update fish_bait set h = (case when h_day is distinct from fish_kday() then greatest(h, least(h + 5, 15)) else h end) + 5, h_day = fish_kday(), updated_at = now();
insert into fish_bait (user_id, h, h_day) select user_id, 10, fish_kday() from saves on conflict (user_id) do nothing;

-- 3) 금빛 미끼: 선물 칸(결제 기록과 따로) + 남은 수 계산에 더함
create table if not exists public.fish_y_gift (user_id uuid primary key references auth.users (id) on delete cascade, n int not null default 0, updated_at timestamptz not null default now());
alter table public.fish_y_gift enable row level security;
revoke all on public.fish_y_gift from anon, authenticated;
create or replace function public.fish_y_left(p_uid uuid, p_dev text) returns int
language sql stable security definer set search_path = public as $$
  select greatest(0,
      coalesce((select sum(case product when 'fish_bait_10' then 10 when 'fish_bait_33' then 33 when 'fish_bait_75' then 75 when 'fish_king_pass' then 10 else 0 end) from fish_receipts(p_uid, p_dev)), 0)
    + 5 * (select count(*) from fish_pass_claims c where c.user_id = p_uid)
    + coalesce((select g.n from fish_y_gift g where g.user_id = p_uid), 0)
    - (select count(*) from fish_catch k where k.user_id = p_uid and k.bait = 'y'))::int
$$;
insert into fish_y_gift (user_id, n) select user_id, 5 from saves on conflict (user_id) do update set n = fish_y_gift.n + 5, updated_at = now();

-- 확인
select (select count(*) from fish_bait where h_day = fish_kday() and h >= 10) as 혼불받은계정, (select count(*) from fish_y_gift where n >= 5) as 금빛받은계정;
