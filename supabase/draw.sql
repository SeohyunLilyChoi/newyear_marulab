-- =====================================================================
-- 연말정산 퀴즈 랜덤 상품 뽑기 (Supabase SQL Editor에 전체 붙여 넣고 Run)
--
-- 규칙
--  - 이벤트: 2026-12-04 ~ 12-06, 매일 10:00~18:00 (KST), 총 24시간
--  - 대형 상품 18개(선물세트 2, 텀블러 15, 분유포트기 1)는 '시간 슬롯'으로 미리 배치
--    · 24시간을 17칸으로 나누고 칸마다 무작위 시각 1개 (앞쪽 몰림 방지)
--    · 선물세트는 전반부 1개, 후반부 1개
--    · 분유포트기는 24시간 중 무작위 시각 1개 (pot.sql 참고)
--  - 탁상달력 15개도 수량 한정이라 같은 방식(24시간을 15칸으로 나눔)으로 배치, 카드는 특별 상품 스타일 (calendar.sql 참고)
--    · 시각이 지나면 그 뒤 처음 뽑은 사람이 당첨 (못 가져가면 다음 사람에게 이월)
--  - 나머지는 일반 상품을 weight 비율로 무작위 지급, 수량 제한 없음 (열람권 2 : 하리보 1)
--  - 모의투자금은 뽑기에서 빠지고 전원에게 주는 참여 선물 (gift.sql 참고)
--  - 같은 기기(device_id)는 다시 뽑아도 처음 결과를 그대로 돌려줌
--  - 표는 RLS로 막고 draw_prize() 함수로만 접근 → 공개 키로 확률·재고 조작 불가
-- =====================================================================

create table if not exists public.prizes (
  id     text primary key,
  name   text not null,
  kind   text not null check (kind in ('scheduled', 'common')),
  weight int  not null default 0  -- common 상품끼리의 비율
);

create table if not exists public.prize_slots (
  id         serial primary key,
  prize_id   text not null references public.prizes (id),
  release_at timestamptz not null,
  draw_id    bigint unique  -- 당첨된 뽑기 번호 (null = 아직 안 나감)
);

create table if not exists public.draws (
  id         bigserial primary key,  -- 화면에 보이는 당첨 번호
  device_id  uuid not null unique,
  prize_id   text not null references public.prizes (id),
  slot_id    int references public.prize_slots (id),
  created_at timestamptz not null default now()
);

create index if not exists prize_slots_open_idx
  on public.prize_slots (release_at) where draw_id is null;

alter table public.prizes      enable row level security;
alter table public.prize_slots enable row level security;
alter table public.draws       enable row level security;
revoke all on public.prizes, public.prize_slots, public.draws from anon, authenticated;

-- ---------- 상품 ----------
insert into public.prizes (id, name, kind, weight) values
  ('giftset', '릴리키위 프리미엄 4종 선물세트', 'scheduled', 0),
  ('tumbler', '스마트 UVC LED 살균 텀블러',     'scheduled', 0),
  ('pot',     '분유포트기',                     'scheduled', 0),
  ('calendar','2027년 탁상달력',                'scheduled', 0),
  ('cash',    '모의투자금 300만원',             'common',    0),  -- 참여 선물 (뽑기 제외)
  ('content', '강의 열람권 5개',               'common',    0),  -- 12/5부터 뽑기 제외 (jelly_only.sql)
  ('haribo',  '달콤한 젤리',                    'common',    1)
on conflict (id) do update set name = excluded.name, kind = excluded.kind, weight = excluded.weight;

-- ---------- 대형 상품 시간 슬롯 (처음 한 번만 생성) ----------
do $$
declare
  total_min constant numeric := 24 * 60;  -- 운영 시간 합계(분)
  n_slots   constant int     := 17;
  gift_a int := floor(random() * 8)::int;        -- 0~7칸 중 하나 (전반부)
  gift_b int := 9 + floor(random() * 8)::int;    -- 9~16칸 중 하나 (후반부)
  t numeric; day_idx int; i int;
begin
  if exists (select 1 from public.prize_slots) then
    raise notice '슬롯이 이미 있어 새로 만들지 않음';
    return;
  end if;
  for i in 0 .. n_slots - 1 loop
    t := (i + random()) * total_min / n_slots;  -- 운영 시간 기준 경과 분
    day_idx := floor(t / 480)::int;             -- 하루 8시간 = 480분
    insert into public.prize_slots (prize_id, release_at) values (
      case when i in (gift_a, gift_b) then 'giftset' else 'tumbler' end,
      ('2026-12-04 10:00:00'::timestamp at time zone 'Asia/Seoul')
        + make_interval(days => day_idx)
        + make_interval(secs => ((t - day_idx * 480) * 60)::double precision)
    );
  end loop;
  -- 분유포트기 1개: 운영 24시간 중 무작위 시각
  t := random() * total_min;
  day_idx := floor(t / 480)::int;
  insert into public.prize_slots (prize_id, release_at) values (
    'pot',
    ('2026-12-04 10:00:00'::timestamp at time zone 'Asia/Seoul')
      + make_interval(days => day_idx)
      + make_interval(secs => ((t - day_idx * 480) * 60)::double precision)
  );
  -- 탁상달력 15개: 24시간을 15칸으로 나눠 칸마다 무작위 시각
  for i in 0 .. 14 loop
    t := (i + random()) * total_min / 15;
    day_idx := floor(t / 480)::int;
    insert into public.prize_slots (prize_id, release_at) values (
      'calendar',
      ('2026-12-04 10:00:00'::timestamp at time zone 'Asia/Seoul')
        + make_interval(days => day_idx)
        + make_interval(secs => ((t - day_idx * 480) * 60)::double precision)
    );
  end loop;
end $$;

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

-- ---------- 현장 확인용 (SQL Editor에서 실행) ----------
-- 대형 상품 일정·당첨 현황:
--   select s.id, p.name, s.release_at at time zone 'Asia/Seoul' as 공개시각, s.draw_id as 당첨번호
--     from prize_slots s join prizes p on p.id = s.prize_id order by s.release_at;
-- 상품별 지급 수:
--   select p.name, count(*) from draws d join prizes p on p.id = d.prize_id group by p.name;
-- 당첨 번호로 조회:
--   select d.id, p.name, d.created_at at time zone 'Asia/Seoul' from draws d join prizes p on p.id = d.prize_id where d.id = 123;
--
-- ---------- 테스트 후 초기화 (이벤트 시작 전 꼭 실행) ----------
--   truncate public.draws restart identity;
--   update public.prize_slots set draw_id = null;
--   (claim.sql의 지급 완료 기록도 draws에 있어 함께 지워짐)
