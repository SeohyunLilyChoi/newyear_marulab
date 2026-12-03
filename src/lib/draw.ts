import { supabase } from './supabase'

export interface DrawResult {
  drawNo: number
  prizeId: string
  prizeName: string
  drawnAt: string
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

/** 기기마다 고정된 ID. 새로고침해도 같은 결과가 나오게 함 */
function getDeviceId(): string {
  let id = localStorage.getItem(DEVICE_KEY)
  if (!id) {
    id = randomId()
    localStorage.setItem(DEVICE_KEY, id)
  }
  return id
}

/** 서버(draw_prize 함수)에서 상품을 뽑음. 이미 뽑은 기기는 처음 결과를 돌려받음 */
export async function drawPrize(): Promise<DrawResult> {
  const { data, error } = await supabase.rpc('draw_prize', { p_device_id: getDeviceId() })
  if (error) throw error
  const row = Array.isArray(data) ? data[0] : data
  if (!row) throw new Error('뽑기 결과가 비어 있어요')
  return { drawNo: row.draw_no, prizeId: row.prize_id, prizeName: row.prize_name, drawnAt: row.drawn_at }
}
