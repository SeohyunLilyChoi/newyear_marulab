-- =====================================================================
-- 12/5~12/6 남은 수량 조정: 텀블러 13개, 탁상달력 14개 (SQL Editor에서 이 파일 전체를 한 번 Run)
--  - 두 상품의 '아직 안 나간' 슬롯(당첨자 없는 것)을 모두 지우고, 위 개수만큼 새로 배치
--    · 이미 당첨된 슬롯(12/4 기록)은 그대로
--    · 12/4에 시각이 지났는데 아무도 못 가져간 슬롯도 지우고 새로 계산한 개수에 포함
--  - 배치 범위: Run 하는 시각(12/5 10시 이전이면 10시)부터 12/6 18:00까지의 운영 시간
--    (12/5 10:00~18:00, 12/6 10:00~18:00)
--    · 남은 운영 시간을 개수만큼 고르게 나눠 칸마다 무작위 시각 1개 (몰림 방지)
--  - 선물세트·분유포트기는 그대로
--  - 다시 Run 하면 아직 안 나간 슬롯을 다시 위 개수로 맞춤 (그때부터 남은 시간에 새로 배치)
-- =====================================================================

do $$
declare
  -- 운영 시간 두 구간, Run 시각 이후로 자름
  s1 timestamptz := greatest(now(), '2026-12-05 10:00+09');
  e1 timestamptz := '2026-12-05 18:00+09';
  s2 timestamptz := greatest(now(), '2026-12-06 10:00+09');
  e2 timestamptz := '2026-12-06 18:00+09';
  m1 numeric;  -- 남은 운영 시간(분): 12/5
  m2 numeric;  --                  12/6
  total numeric;
  r record;
  t numeric;
  i int;
begin
  m1 := greatest(extract(epoch from e1 - s1) / 60, 0);
  m2 := greatest(extract(epoch from e2 - s2) / 60, 0);
  total := m1 + m2;
  if total <= 0 then
    raise exception '남은 운영 시간이 없어요';
  end if;

  for r in select * from (values ('tumbler', 13), ('calendar', 14)) as v(prize_id, n) loop
    delete from public.prize_slots
     where prize_id = r.prize_id and draw_id is null;

    for i in 0 .. r.n - 1 loop
      t := (i + random()) * total / r.n;  -- 남은 운영 시간 기준 경과 분
      insert into public.prize_slots (prize_id, release_at) values (
        r.prize_id,
        case when t < m1
             then s1 + make_interval(secs => (t * 60)::double precision)
             else s2 + make_interval(secs => ((t - m1) * 60)::double precision)
        end
      );
    end loop;
  end loop;
end $$;

-- 확인 1: 상품별 남은 수량 (텀블러 13, 탁상달력 14가 나와야 함)
select p.name as 상품,
       count(*) filter (where s.draw_id is null) as 남은수량,
       count(s.draw_id) as 이미나감
  from public.prize_slots s join public.prizes p on p.id = s.prize_id
 group by p.name
 order by p.name;

-- 확인 2: 남은 텀블러·달력 공개 시각
select p.name as 상품, s.release_at at time zone 'Asia/Seoul' as 공개시각
  from public.prize_slots s join public.prizes p on p.id = s.prize_id
 where s.prize_id in ('tumbler', 'calendar') and s.draw_id is null
 order by s.release_at;
