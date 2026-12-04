-- =====================================================================
-- 상품 지급 완료 처리 (draw.sql 실행 후, SQL Editor에서 이 파일 전체를 한 번 Run)
--  - draws.claimed_at: 부스에서 지급 완료 처리한 시각
--  - get_my_draw(): 이 기기의 뽑기 결과·지급 여부 조회 (뽑지 않음)
--  - claim_prize(): 이 기기의 결과를 지급 완료로 표시
-- =====================================================================

alter table public.draws add column if not exists claimed_at timestamptz;

-- 이 기기의 결과 조회 (없으면 빈 결과)
create or replace function public.get_my_draw(p_device_id uuid)
returns table (draw_no bigint, prize_id text, prize_name text, drawn_at timestamptz, claimed_at timestamptz)
language sql
security definer
set search_path = public
as $$
  select d.id, p.id, p.name, d.created_at, d.claimed_at
    from draws d join prizes p on p.id = d.prize_id
   where d.device_id = p_device_id;
$$;

-- 이전 버전(PIN 확인) 함수가 있으면 제거 (※ 이 파일을 다시 Run 했다면 staff_code.sql도 다시 Run)
drop function if exists public.claim_prize(uuid, text);

-- 지급 완료 표시. 이미 완료된 건은 처음 완료 시각 유지
create or replace function public.claim_prize(p_device_id uuid)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_at timestamptz;
begin
  update draws set claimed_at = coalesce(claimed_at, now())
   where device_id = p_device_id
  returning claimed_at into v_at;

  if v_at is null then
    raise exception 'no_draw';
  end if;
  return v_at;
end;
$$;

revoke all on function public.get_my_draw(uuid) from public, anon, authenticated;
revoke all on function public.claim_prize(uuid) from public, anon, authenticated;
grant execute on function public.get_my_draw(uuid) to anon, authenticated;
grant execute on function public.claim_prize(uuid) to anon, authenticated;

-- ---------- 지급 현황 ----------
--   select p.name, count(*) as 뽑힘, count(d.claimed_at) as 지급완료
--     from draws d join prizes p on p.id = d.prize_id group by p.name;
