import { useRef, useState } from 'react'
import { WrongStaffCodeError, type DrawResult } from '../lib/draw'
import DrawStationPage from '../pages/DrawStationPage'
import { PRIZES } from './previewPrizes'

/**
 * 개발 전용: 부스 태블릿 뽑기 화면 미리보기 (http://localhost:5173/?preview=draw)
 *  - 서버를 부르지 않고 가짜 결과로 뽑기 → 수령 → 다음 사람까지 그대로 진행
 *  - 왼쪽 위에서 다음 결과를 고를 수 있음 (기본: 무작위)
 *  - 직원 코드는 '0000'만 통과
 *  - import.meta.env.DEV 일 때만 App에서 렌더 → 배포 빌드에는 포함되지 않음
 */
function DrawPreview() {
  const [nextPrize, setNextPrize] = useState('random')
  const drawNo = useRef(0)

  const fakeDraw = async (): Promise<DrawResult> => {
    const pick = nextPrize === 'random' ? PRIZES[Math.floor(Math.random() * PRIZES.length)] : PRIZES.find(([id]) => id === nextPrize)!
    drawNo.current += 1
    return {
      drawNo: drawNo.current,
      prizeId: pick[0],
      prizeName: pick[1],
      drawnAt: new Date().toISOString(),
      claimedAt: null,
      giftClaimedAt: null,
    }
  }

  const fakeClaim = async (code: string): Promise<string> => {
    if (code !== '0000') throw new WrongStaffCodeError('wrong_code')
    return new Date().toISOString()
  }

  return (
    <>
      <label
        style={{
          position: 'fixed',
          top: 8,
          left: 8,
          zIndex: 100,
          display: 'flex',
          gap: 6,
          alignItems: 'center',
          padding: '6px 10px',
          borderRadius: 8,
          background: 'rgba(0,0,0,0.7)',
          color: '#fff',
          fontSize: 12,
        }}
      >
        미리보기 · 다음 결과
        <select value={nextPrize} onChange={(e) => setNextPrize(e.target.value)}>
          <option value="random">무작위</option>
          {PRIZES.map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        · 직원 코드 0000
      </label>
      <DrawStationPage onDraw={fakeDraw} onClaim={fakeClaim} />
    </>
  )
}

export default DrawPreview
