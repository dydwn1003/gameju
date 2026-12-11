-- 1.1.0 기준 매출 집계 (Supabase SQL Editor 에 붙여 넣고 Run · 읽기만 함)
-- 결제 확인 기록(iap_receipts) 기준 · 판매가(원) · 1.1.1 새 상품(낚시 등)은 가격표에 없음 → '가격표 없음'으로 따로 셈
-- 매출에서 빼는 것: 운영자 · 정지 · '갓주' 계정, 애플 샌드박스(TestFlight·심사), 구글 테스트 결제, 환불
with adm as (select user_id from admins where user_id not in (select user_id from saves where data ->> 'name' = '갓주')
        union select user_id from bans),
price(pid, won) as (values ('jade_100',1200),('jade_550',5900),('jade_1200',12000),('starter_pack',1200),('promo_pack',3300),('yeomra_seal_7d',9900),('remove_ads',6900),('monthly_pass',5900),
  ('rank_pack_4',3900),('rank4_pack',3900),('rank_pack_5',5900),('rank5_pack',5900),('rank_pack_6',7900),('rank6_pack',7900),('rank_pack_7',9900),('rank7_pack',9900),
  ('season_pass',14900),('lvpack_1',2900),('lvpack_2',4900),('lvpack_3',7900),('world_pack_1',3900),('world_pack_2',4900),('world_pack_3',5900),('world_pack_4',7900),('world_pack_5',9900),
  ('chair_cc0',1200),('chair_cc1',1900),('chair_cc2',2500),('chair_cc3',3300),('chair_cc4',3900),('chair_cc5',4900),('chair_cc6',5900),('chair_cc7',7900),('chair_cc8',9900)),
r as (select r.store, r.product, p.won,
        case when exists (select 1 from iap_refunds f where f.store = r.store and f.tx_id = r.tx_id) then '환불'
             when r.user_id in (select user_id from adm) then '운영자·정지 계정'
             when coalesce(r.info ->> 'sandbox', 'false') = 'true' then '애플 샌드박스'
             when coalesce(r.info ->> 'test', 'false') = 'true' then '구글 테스트 결제'
             when p.won is null then '가격표 없음'
             else null end as skip
      from iap_receipts r left join price p on p.pid = r.product)
select 1 as ord, '① 총 매출' as 구분, '전체' as 항목, count(*) as 건수, to_char(coalesce(sum(won), 0), 'FM999,999,999') || '원' as 매출 from r where skip is null
union all
select 2, '② 스토어별', store, count(*), to_char(coalesce(sum(won), 0), 'FM999,999,999') || '원' from r where skip is null group by store
union all
select 3, '③ 상품별', store || ' · ' || product, count(*), to_char(coalesce(sum(won), 0), 'FM999,999,999') || '원' from r where skip is null group by store, product
union all
select 4, '④ 빠진 결제(참고)', store || ' · ' || skip, count(*), '-' from r where skip is not null group by store, skip
order by 1, 4 desc, 3;
