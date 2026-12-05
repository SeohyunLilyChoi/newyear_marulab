-- =====================================================================
-- 모의투자금 → 참여 선물로 변경 (claim.sql 실행 후, SQL Editor에서 이 파일 전체를 한 번 Run)
--  - 모의투자금은 뽑기에서 빠지고, 뽑은 사람 전원에게 '참여 선물'로 따로 표시
--  - 뽑기 일반 상품 비율: 강의 열람권 2 : 달콤한 젤리 1 (열람권 약 67%, 젤리 약 33%)
--  - draws.gift_claimed_at: 참여 선물 '받기'를 누른 시각 (뽑기 상품 수령과 따로 기록)
--  - 함수 반환 칸이 바뀌어 get_my_draw를 지우고 다시 만듦 (데이터는 지워지지 않음)
-- =====================================================================

update public.prizes set weight = 0 where id = 'cash';     -- 뽑기에서 제외 (기존 기록 때문에 행은 남김)
update public.prizes set weight = 2, name = '강의 열람권 5개' where id = 'content';  -- ※ 12/5부터는 0 (jelly_only.sql). 이 파일을 다시 Run 했다면 jelly_only.sql도 다시 Run
update public.prizes set weight = 1 where id = 'haribo';

alter table public.draws add column if not exists gift_claimed_at timestamptz;

drop function if exists public.get_my_draw(uuid);
create function public.get_my_draw(p_device_id uuid)
returns table (draw_no bigint, prize_id text, prize_name text, drawn_at timestamptz,
               claimed_at timestamptz, gift_claimed_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select d.id, p.id, p.name, d.created_at, d.claimed_at, d.gift_claimed_at
    from draws d join prizes p on p.id = d.prize_id
   where d.device_id = p_device_id;
$$;

-- 참여 선물 수령 표시. 이미 수령한 건은 처음 시각 유지. 뽑기 전이면 오류
create or replace function public.claim_gift(p_device_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_at timestamptz;
begin
  update draws set gift_claimed_at = coalesce(gift_claimed_at, now())
   where device_id = p_device_id
  returning gift_claimed_at into v_at;

  if v_at is null then
    raise exception 'no_draw';
  end if;
  return v_at;
end;
$$;

revoke all on function public.get_my_draw(uuid) from public, anon, authenticated;
revoke all on function public.claim_gift(uuid) from public, anon, authenticated;
grant execute on function public.get_my_draw(uuid) to anon, authenticated;
grant execute on function public.claim_gift(uuid) to anon, authenticated;

-- 확인: 일반 상품 비율
select id, name, kind, weight from public.prizes order by kind, weight desc;

-- ---------- 참여 선물 수령 현황 ----------
--   select count(*) as 참여자, count(gift_claimed_at) as 참여선물_수령 from draws;
