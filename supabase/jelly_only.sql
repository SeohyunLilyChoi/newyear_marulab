-- =====================================================================
-- 일반 상품을 모두 젤리로 (SQL Editor에서 이 파일 전체를 한 번 Run)
--  - 강의 열람권은 뽑기에서 빠짐 (weight 0). 특별 상품이 없을 때는 항상 '달콤한 젤리'
--  - 특별 상품(선물세트·텀블러·분유포트기·탁상달력) 슬롯은 그대로
--  - 이미 열람권이 나온 기록은 그대로 (당첨 결과를 바꾸지 않음)
--  - 되돌리기: update public.prizes set weight = 2 where id = 'content';
-- =====================================================================

update public.prizes set weight = 0 where id = 'content';
update public.prizes set weight = 1 where id = 'haribo';

-- 확인: 일반 상품 비율 (content 0, haribo 1 이어야 함)
select id, name, kind, weight from public.prizes where kind = 'common' order by weight desc;
