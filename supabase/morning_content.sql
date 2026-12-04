-- =====================================================================
-- 12/4(금) 10:00~10:59 (KST)에만 일반 상품을 젤리 대신 강의 열람권으로 (SQL Editor에서 이 파일 전체를 한 번 Run)
--  - 대형 상품·탁상달력 슬롯은 그대로 (시각이 된 슬롯이 있으면 그 상품이 먼저 나감)
--  - 그 외에는 이 시간에는 모두 열람권, 11시부터·다른 날은 원래 비율(열람권 2 : 젤리 1)
--  - draw_prize() 함수만 바꿈. 이미 뽑은 결과·표 데이터는 그대로
--  - draw.sql의 뽑기 함수와 같은 내용 (draw.sql을 다시 Run 해도 유지됨)
-- =====================================================================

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
    --  12/4 10:00~10:59 (KST)에만 젤리 대신 열람권만 (morning_content.sql 참고)
    select p.id into v_prize from prizes p
     where p.kind = 'common' and p.weight > 0
       and not (p.id = 'haribo' and now() >= '2026-12-04 10:00+09' and now() < '2026-12-04 11:00+09')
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
