-- =====================================================================
-- 수량 한정 상품 '2027년 탁상달력' 15개 추가 (이미 draw.sql을 실행한 DB에 한 번 실행)
--  - 운영 24시간(12/4~12/6, 10~18시)을 15칸으로 나눠 칸마다 무작위 시각 1개 → 앞쪽 몰림 방지
--  - 시각이 지난 뒤 처음 뽑은 사람이 당첨 (못 가져가면 다음 사람에게 이월)
--  - 여러 번 실행해도 슬롯은 15개만 생김
-- =====================================================================

insert into public.prizes (id, name, kind, weight)
values ('calendar', '2027년 탁상달력', 'scheduled', 0)
on conflict (id) do update set name = excluded.name, kind = excluded.kind, weight = excluded.weight;

do $$
declare
  total_min constant numeric := 24 * 60;  -- 운영 시간 합계(분)
  t numeric; day_idx int; i int;
begin
  if exists (select 1 from public.prize_slots where prize_id = 'calendar') then
    raise notice '탁상달력 슬롯이 이미 있음';
    return;
  end if;
  for i in 0 .. 14 loop
    t := (i + random()) * total_min / 15;
    day_idx := floor(t / 480)::int;       -- 하루 8시간 = 480분
    insert into public.prize_slots (prize_id, release_at) values (
      'calendar',
      ('2026-12-04 10:00:00'::timestamp at time zone 'Asia/Seoul')
        + make_interval(days => day_idx)
        + make_interval(secs => ((t - day_idx * 480) * 60)::double precision)
    );
  end loop;
end $$;

-- 확인: 탁상달력 공개 시각 (15줄)
select p.name, s.release_at at time zone 'Asia/Seoul' as 공개시각
  from public.prize_slots s join public.prizes p on p.id = s.prize_id
 where s.prize_id = 'calendar'
 order by s.release_at;
