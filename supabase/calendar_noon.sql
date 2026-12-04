-- =====================================================================
-- 12/4(금) 당일 조정 (SQL Editor에서 이 파일 전체를 한 번 Run)
--  1) 오늘 10:00~12:00에 잡혀 있던 탁상달력 중 아직 안 나간 것을 오늘 12:00~18:00 사이로 옮김
--     · 옮길 개수만큼 6시간을 고르게 나눠 칸마다 무작위 시각 1개 (몰림 방지)
--     · 이미 당첨된 달력, 12/5·12/6 달력은 그대로
--     · 여러 번 Run 해도 12시 이전 달력이 없으면 아무것도 안 바뀜
--  2) 젤리 시간 제한(morning_content.sql) 해제: 뽑기 함수를 원래대로 (열람권 2 : 젤리 1)
-- =====================================================================

-- 1) 탁상달력 오늘 12시 이후로
with moved as (
  select s.id,
         row_number() over (order by s.release_at) - 1 as i,
         count(*) over () as n
    from public.prize_slots s
   where s.prize_id = 'calendar'
     and s.draw_id is null
     and s.release_at >= '2026-12-04 10:00+09'
     and s.release_at <  '2026-12-04 12:00+09'
)
update public.prize_slots s
   set release_at = '2026-12-04 12:00+09'::timestamptz
                    + make_interval(secs => ((m.i + random()) * 360 / m.n * 60)::double precision)
  from moved m
 where s.id = m.id;

-- 2) 뽑기 함수 원래대로 (draw.sql과 같은 내용)
create or replace function public.draw_prize(p_device_id uuid)
returns table (draw_no bigint, prize_id text, prize_name text, drawn_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_draw  draws%rowtype;
  v_slot  prize_slots%rowtype;
  v_prize text;
  v_id    bigint;
begin
  -- 이미 뽑은 기기면 기존 결과
  select * into v_draw from draws d where d.device_id = p_device_id;
  if found then
    return query select v_draw.id, p.id, p.name, v_draw.created_at from prizes p where p.id = v_draw.prize_id;
    return;
  end if;

  -- 시각이 지난 대형 상품 중 가장 오래된 것 (동시 요청은 서로 다른 슬롯을 가져감)
  select * into v_slot from prize_slots s
   where s.draw_id is null and s.release_at <= now()
   order by s.release_at
   limit 1
   for update skip locked;

  if found then
    v_prize := v_slot.prize_id;
  else
    -- 일반 상품: weight 비율대로 무작위
    select p.id into v_prize from prizes p
     where p.kind = 'common' and p.weight > 0
     order by -ln(1 - random()) / p.weight
     limit 1;
  end if;

  insert into draws (device_id, prize_id, slot_id)
  values (p_device_id, v_prize, v_slot.id)
  on conflict (device_id) do nothing
  returning id into v_id;

  if v_id is null then
    -- 같은 기기의 동시 요청: 먼저 저장된 결과를 돌려줌 (슬롯은 그대로 남음)
    return query select d.id, p.id, p.name, d.created_at
      from draws d join prizes p on p.id = d.prize_id where d.device_id = p_device_id;
    return;
  end if;

  if v_slot.id is not null then
    update prize_slots set draw_id = v_id where id = v_slot.id;
  end if;

  return query select v_id, p.id, p.name, now() from prizes p where p.id = v_prize;
end;
$$;

revoke all on function public.draw_prize(uuid) from public, anon, authenticated;
grant execute on function public.draw_prize(uuid) to anon, authenticated;

-- 확인: 오늘 탁상달력 공개 시각 (12시 이전 줄은 이미 당첨된 것만 남아야 함)
select s.id, s.release_at at time zone 'Asia/Seoul' as 공개시각, s.draw_id as 당첨번호
  from public.prize_slots s
 where s.prize_id = 'calendar'
   and s.release_at <  '2026-12-05 00:00+09'
 order by s.release_at;
