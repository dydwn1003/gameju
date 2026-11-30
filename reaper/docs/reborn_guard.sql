-- 윤회 저장 검사 (2026-11-30): 서버가 염라대왕(계급 8)이나 명부 필력 최대(1,650)를 본 적 없는데 윤회 횟수가 오른 저장은 받지 않음
-- (되돌린 기록 위에 폰에 남은 윤회 기록이 다시 올라오는 것 · 빈틈으로 만든 윤회를 막음)
-- Supabase SQL Editor 에 통째로 붙여 넣고 Run (여러 번 돌려도 안전)
create or replace function public.reborn_guard() returns trigger
language plpgsql security definer set search_path = public as $$
declare o jsonb := old.data; n jsonb := new.data;
begin
  if auth.uid() is null then return new; end if;                                                  -- 운영자(SQL Editor) 작업은 통과
  if exists (select 1 from admins a where a.user_id = new.user_id) then return new; end if;
  if coalesce((n ->> 'reborn')::int, 0) > coalesce((o ->> 'reborn')::int, 0)
     and coalesce((o ->> 'rank')::int, 0) < 8
     and coalesce((o -> 'upg' ->> 'pen')::numeric, 0) < 1650 then
    insert into anticheat_log (user_id, old_jade, new_jade, allowed, action, kind, note)
      values (new.user_id, (o ->> 'jade')::numeric, (n ->> 'jade')::numeric, null, 'flag', 'reborn_block',
              'rb ' || coalesce(o ->> 'reborn', '0') || '->' || coalesce(n ->> 'reborn', '0') || ' rank ' || coalesce(o ->> 'rank', '0'));
    return old;                                                                                    -- 서버 저장은 예전 그대로
  end if;
  return new;
end $$;

drop trigger if exists saves_rebornguard on public.saves;
create trigger saves_rebornguard before update of data on public.saves
  for each row execute function public.reborn_guard();
