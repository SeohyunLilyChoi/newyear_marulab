import { supabase } from './supabase'

export interface DrawResult {
  drawNo: number
  prizeId: string
  prizeName: string
  drawnAt: string
  /** 직원이 지급 완료 처리한 시각 (없으면 null) */
  claimedAt: string | null
  /** 참여 선물(모의투자금)을 수령 처리한 시각 (없으면 null) */
  giftClaimedAt: string | null
}

const DEVICE_KEY = 'marulab-yearend-device-id'

function randomId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  // http(비보안) 환경 대비
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

/** 부스 태블릿용: 뽑을 때마다 새 참가자 ID (같은 기기에서 여러 사람이 뽑음) */
export function newDrawId(): string {
  return randomId()
}

/** 기기마다 고정된 ID. 새로고침해도 같은 결과가 나오게 함 */
function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY)
  if (!id) {
    id = randomId()
    localStorage.setItem(DEVICE_KEY, id)
  }
  return id
}

/** 서버(draw_prize 함수)에서 상품을 뽑음. 이미 뽑은 ID는 처음 결과를 돌려받음
 *  deviceId: 부스 태블릿은 newDrawId()로 사람마다 새 ID */
export async function drawPrize(deviceId: string): Promise<DrawResult> {
  const { data, error } = await supabase.rpc('draw_prize', { p_device_id: deviceId })
  if (error) throw error
  const row = Array.isArray(data) ? data[0] : data
  if (!row) throw new Error('뽑기 결과가 비어 있어요')
  // draw_prize는 지급 여부를 주지 않으므로 이미 뽑은 ID면 조회로 보충
  const mine = await getMyDraw(deviceId).catch(() => null)
  return {
    drawNo: row.draw_no,
    prizeId: row.prize_id,
    prizeName: row.prize_name,
    drawnAt: row.drawn_at,
    claimedAt: mine?.claimedAt ?? null,
    giftClaimedAt: mine?.giftClaimedAt ?? null,
  }
}

/** 뽑기 결과 조회 (새로 뽑지 않음). 아직 안 뽑았으면 null. 기본은 이 기기 */
export async function getMyDraw(deviceId = getDeviceId()): Promise<DrawResult | null> {
  const { data, error } = await supabase.rpc('get_my_draw', { p_device_id: deviceId })
  if (error) throw error
  const row = Array.isArray(data) ? data[0] : data
  if (!row) return null
  return {
    drawNo: row.draw_no,
    prizeId: row.prize_id,
    prizeName: row.prize_name,
    drawnAt: row.drawn_at,
    claimedAt: row.claimed_at,
    giftClaimedAt: row.gift_claimed_at ?? null,
  }
}

/** 직원 코드가 틀렸을 때 claimPrize가 던지는 오류 */
export class WrongStaffCodeError extends Error {}

/** 지급 완료 처리. 직원 코드(staffCode) 필요. 성공하면 완료 시각. 기본은 이 기기의 결과 */
export async function claimPrize(staffCode: string, deviceId = getDeviceId()): Promise<string> {
  const { data, error } = await supabase.rpc('claim_prize', { p_device_id: deviceId, p_code: staffCode })
  if (error) {
    if (error.message?.includes('wrong_code')) throw new WrongStaffCodeError('wrong_code')
    throw error
  }
  return data as string
}
