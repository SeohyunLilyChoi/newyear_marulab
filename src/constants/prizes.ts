import calendarImg from '../assets/prizes/calendar.png'
import cashImg from '../assets/prizes/cash.png'
import contentImg from '../assets/prizes/content.png'
import giftsetImg from '../assets/prizes/giftset.png'
import hariboImg from '../assets/prizes/haribo.png'
import potImg from '../assets/prizes/pot.png'
import tumblerImg from '../assets/prizes/tumbler.png'

/** 상품 이미지 (140px 영역에 맞춤). 이미지가 없는 상품은 이모지 */
export const PRIZE_IMAGE: Record<string, string> = {
  giftset: giftsetImg,
  tumbler: tumblerImg,
  pot: potImg,
  calendar: calendarImg,
  cash: cashImg,
  content: contentImg,
  haribo: hariboImg,
}

/** 앱 안에서 지급하는 뽑기 상품: 부스 확인 없이 참가자가 '상품 수령하기'로 직접 수령 처리
 *  (모의투자금은 뽑기에서 빠지고 전원에게 주는 참여 선물로 따로 표시 → ParticipationGift) */
export const APP_PRIZES = new Set(['content'])

/** 대형 상품: 강조 표시 */
export const BIG_PRIZES = new Set(['giftset', 'tumbler', 'pot', 'calendar'])
