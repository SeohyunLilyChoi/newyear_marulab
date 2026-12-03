-- =====================================================================
-- 특별 상품 '분유포트기' 1개 추가 (이미 draw.sql을 실행한 DB에 한 번 실행)
--  - 상품 등록 + 시간 슬롯 1개를 운영 24시간(12/4~12/6, 10~18시) 중 무작위 시각에 배치
--  - 여러 번 실행해도 슬롯은 1개만 생김
-- =====================================================================

insert into public.prizes (id, name, kind, weight)
values ('pot', '분유포트기', 'scheduled', 0)
on conflict (id) do update set name = excluded.name, kind = excluded.kind, weight = excluded.weight;

do $$
declare
  t numeric := random() * 24 * 60;  -- 운영 시간 기준 경과 분
  day_idx int := floor(t / 480)::int; -- 하루 8시간 = 480분
begin
  if exists (select 1 from public.prize_slots where prize_id = 'pot') then
    raise notice '분유포트기 슬롯이 이미 있음';
    return;
  end if;
  insert into public.prize_slots (prize_id, release_at) values (
    'pot',
    ('2026-12-04 10:00:00'::timestamp at time zone 'Asia/Seoul')
      + make_interval(days => day_idx)
      + make_interval(secs => ((t - day_idx * 480) * 60)::double precision)
  );
end $$;

-- 확인: 분유포트기 공개 시각
select p.name, s.release_at at time zone 'Asia/Seoul' as 공개시각
  from public.prize_slots s join public.prizes p on p.id = s.prize_id
 where s.prize_id = 'pot';
