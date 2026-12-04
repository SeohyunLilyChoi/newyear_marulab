-- =====================================================================
-- 오프라인 상품 수령 완료에 직원 코드 확인 추가 (claim.sql 실행 후, SQL Editor에서 이 파일 전체를 한 번 Run)
--  - 부스에서 상품을 건넨 뒤 직원이 참가자 화면에 직원 코드를 입력해야 수령 완료 처리됨
--  - 코드는 RLS로 막힌 표에 저장 → 공개 키로는 읽을 수 없고 claim_prize() 안에서만 비교
--  - 강의 열람권을 포함한 모든 뽑기 상품에 직원 코드 필요
--  - 수령 완료 처리 때 참여 선물(모의투자금, gift_claimed_at)도 함께 수령 처리 (gift.sql 실행 후 Run)
--
--  ★ 아래 '0000'을 실제 직원 코드로 바꾼 뒤 Run 하세요. 나중에 바꿀 때:
--      update public.app_secrets set value = '새코드' where key = 'staff_code';
-- =====================================================================

create table if not exists public.app_secrets (
  key   text primary key,
  value text not null
);
alter table public.app_secrets enable row level security;
revoke all on public.app_secrets from anon, authenticated;

insert into public.app_secrets (key, value) values ('staff_code', '0000')
on conflict (key) do update set value = excluded.value;

-- 기존(코드 없는) 함수 제거 후 코드 확인 버전으로 교체
drop function if exists public.claim_prize(uuid);

-- 지급 완료 표시. 이미 완료된 건은 처음 완료 시각 유지
--  오류: no_draw(뽑기 기록 없음), wrong_code(직원 코드 불일치)
create or replace function public.claim_prize(p_device_id uuid, p_code text default null)
returns timestamptz
language plpgsql
security definer
set search_path = public
as $$
#variable_conflict use_column
declare
  v_prize text;
  v_at    timestamptz;
begin
  select prize_id into v_prize from draws where device_id = p_device_id;
  if v_prize is null then
    raise exception 'no_draw';
  end if;

  if coalesce(p_code, '') is distinct from
     (select value from app_secrets where key = 'staff_code') then
    raise exception 'wrong_code';
  end if;

  update draws set claimed_at      = coalesce(claimed_at, now()),
                   gift_claimed_at = coalesce(gift_claimed_at, now())
   where device_id = p_device_id
  returning claimed_at into v_at;
  return v_at;
end;
$$;

revoke all on function public.claim_prize(uuid, text) from public, anon, authenticated;
grant execute on function public.claim_prize(uuid, text) to anon, authenticated;
