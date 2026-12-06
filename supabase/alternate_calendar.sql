-- =====================================================================
-- 탁상달력 번갈아 지급: 지금부터 '달력 → 젤리 → 달력 → 젤리 …' 순서로 달력 4개
--  (SQL Editor에서 이 파일 전체를 한 번 Run)
--
--  - Run 직후 첫 뽑기가 달력, 그다음 일반 상품(젤리), 다시 달력 … 달력 4개가 나가면 자동으로 원래대로
--  - 번갈아 모드 동안에는 시간 슬롯(텀블러·선물세트 등)이 나가지 않고 기다림 → 끝나면 다시 시각 순서대로 나감
--  - 아직 안 나간 기존 탁상달력 슬롯은 지움 → 남은 달력은 번갈아 모드의 4개뿐
--    (기존 달력도 남기고 싶으면 아래 delete 줄을 지우고 Run)
--  - 뽑기 함수를 번갈아 모드가 들어간 버전으로 바꿈 (draw.sql과 같은 내용)
--
--  중간에 멈추기:      update public.alt_queue set remaining = 0 where id = 1;
--  다시 켜기(예: 3개): update public.alt_queue set remaining = 3, next_is_prize = true where id = 1;
-- =====================================================================

-- ---------- 번갈아 모드 (alternate_calendar.sql 참고) ----------
-- remaining > 0 이면 '특별 상품 → 일반 상품 → 특별 상품 …' 순서로 번갈아 지급, 시간 슬롯보다 우선
create table if not exists public.alt_queue (
  id            int primary key default 1 check (id = 1),  -- 한 줄만
  prize_id      text not null references public.prizes (id),
  remaining     int  not null default 0,                    -- 남은 특별 상품 수 (0이면 꺼짐)
  next_is_prize boolean not null default true               -- 다음 뽑기가 특별 상품 차례인지
);
alter table public.alt_queue enable row level security;
revoke all on public.alt_queue from anon, authenticated;

-- ---------- 뽑기 함수 ----------
create or replace function public.draw_prize(p_device_id uuid)
returns table (draw_no bigint, prize_id text, prize_name text, drawn_at timestamptz)
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_draw      draws%rowtype;
  v_slot      prize_slots%rowtype;
  v_alt       alt_queue%rowtype;
  v_alt_mode  boolean := false;  -- 번갈아 모드로 뽑는지
  v_alt_prize boolean := false;  -- 번갈아 모드에서 특별 상품 차례인지
  v_prize     text;
  v_id        bigint;
  v_new_slot  int;
begin
  -- 이미 뽑은 기기면 기존 결과
  select * into v_draw from draws d where d.device_id = p_device_id;
  if found then
    return query select v_draw.id, p.id, p.name, v_draw.created_at from prizes p where p.id = v_draw.prize_id;
    return;
  end if;

  -- 번갈아 모드: 켜져 있으면 줄을 잠가 동시 뽑기도 차례대로 처리
  select * into v_alt from alt_queue a where a.id = 1 for update;
  if found and v_alt.remaining > 0 then
    v_alt_mode  := true;
    v_alt_prize := v_alt.next_is_prize;
  end if;

  if v_alt_mode then
    if v_alt_prize then
      v_prize := v_alt.prize_id;
    else
      -- 일반 상품 차례: 시간 슬롯은 건너뛰고 일반 상품만 (번갈아 모드가 끝나면 다시 나감)
      select p.id into v_prize from prizes p
       where p.kind = 'common' and p.weight > 0
       order by -ln(1 - random()) / p.weight
       limit 1;
    end if;
  else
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
  end if;

  insert into draws (device_id, prize_id, slot_id)
  values (p_device_id, v_prize, v_slot.id)
  on conflict (device_id) do nothing
  returning id into v_id;

  if v_id is null then
    -- 같은 기기의 동시 요청: 먼저 저장된 결과를 돌려줌 (슬롯·번갈아 차례는 그대로)
    return query select d.id, p.id, p.name, d.created_at
      from draws d join prizes p on p.id = d.prize_id where d.device_id = p_device_id;
    return;
  end if;

  if v_alt_mode then
    if v_alt_prize then
      -- 특별 상품 지급 기록을 슬롯 표에도 남김 (남은 수량·당첨 현황 조회와 맞춤)
      insert into prize_slots (prize_id, release_at, draw_id)
      values (v_prize, now(), v_id)
      returning id into v_new_slot;
      update draws set slot_id = v_new_slot where id = v_id;
      update alt_queue set remaining = remaining - 1, next_is_prize = false where id = 1;
    else
      update alt_queue set next_is_prize = true where id = 1;
    end if;
  elsif v_slot.id is not null then
    update prize_slots set draw_id = v_id where id = v_slot.id;
  end if;

  return query select v_id, p.id, p.name, now() from prizes p where p.id = v_prize;
end;
$$;

revoke all on function public.draw_prize(uuid) from public, anon, authenticated;
grant execute on function public.draw_prize(uuid) to anon, authenticated;


-- ---------- 번갈아 모드 켜기: 달력 4개, 첫 뽑기부터 달력 ----------
delete from public.prize_slots where prize_id = 'calendar' and draw_id is null;

insert into public.alt_queue (id, prize_id, remaining, next_is_prize)
values (1, 'calendar', 4, true)
on conflict (id) do update
  set prize_id = excluded.prize_id, remaining = excluded.remaining, next_is_prize = excluded.next_is_prize;

-- 확인: remaining 4, next_is_prize true 이면 다음 뽑기가 달력
select prize_id, remaining as 남은달력, next_is_prize as 다음이_달력차례 from public.alt_queue;
