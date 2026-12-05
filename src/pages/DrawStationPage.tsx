import { useRef, useState } from 'react'
import gacha from '../assets/quiz/gacha-machine.png'
import gachaGif from '../assets/quiz/gacha-machine.gif'
import ParticipationGift from '../components/complete/ParticipationGift'
import PrizeInGlass from '../components/complete/PrizeInGlass'
import PrizeResult from '../components/complete/PrizeResult'
import StaffClaim from '../components/complete/StaffClaim'
import { BIG_PRIZES } from '../constants/prizes'
import { celebrate } from '../lib/celebrate'
import { claimPrize, drawPrize, newDrawId, type DrawResult } from '../lib/draw'
import machine from './CompletePage.module.css'
import styles from './DrawStationPage.module.css'

const DRAW_MIN_MS = 1800

interface Props {
  /** 뽑기 (기본: 서버 draw_prize). 미리보기에서는 가짜 결과 */
  onDraw?: (drawId: string) => Promise<DrawResult>
  /** 수령 처리 (기본: 서버 claim_prize). 미리보기에서는 가짜 처리 */
  onClaim?: (staffCode: string, drawId: string) => Promise<string>
}

/**
 * 부스 공용 태블릿용 뽑기 화면 (?mode=draw)
 *  - 참가자 폰에서 퀴즈 완료 화면을 확인한 뒤, 여기서 '랜덤 상품 뽑기'
 *  - 누를 때마다 새 참가자로 뽑음 (서버 draw_prize 규칙 그대로: 특별 상품은 남은 슬롯, 그 외는 일반 상품)
 *  - 결과 → 직원 코드로 수령 완료 → '다음 사람'으로 처음 화면
 *  - 태블릿·데스크톱 브라우저 화면에 맞춘 전용 레이아웃 (MobileScreen 안 씀)
 */
function DrawStationPage({ onDraw = drawPrize, onClaim = claimPrize }: Props) {
  const [drawId, setDrawId] = useState<string | null>(null)
  const [draw, setDraw] = useState<DrawResult | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [error, setError] = useState(false)
  // 빠른 두 번 탭으로 두 사람 몫이 뽑히지 않게
  const busy = useRef(false)

  const handleDraw = async () => {
    if (busy.current) return
    busy.current = true
    // 실패 후 다시 누르면 같은 ID로 재시도 → 서버에 저장됐던 결과가 있으면 그대로 돌려받음 (중복 당첨 방지)
    const id = drawId ?? newDrawId()
    setDrawId(id)
    setDrawing(true)
    setError(false)
    try {
      // 뽑기 GIF(0.9초 반복)가 두 번 돌 만큼은 보여 줌
      const [res] = await Promise.all([onDraw(id), new Promise((r) => setTimeout(r, DRAW_MIN_MS))])
      setDraw(res)
      celebrate(BIG_PRIZES.has(res.prizeId))
    } catch (e) {
      console.error(e)
      setError(true)
    } finally {
      setDrawing(false)
      busy.current = false
    }
  }

  const next = () => {
    setDrawId(null)
    setDraw(null)
    setError(false)
    window.scrollTo(0, 0)
  }

  return (
    <div className={styles.station}>
      <header className={styles.heading}>
        <h1 className={styles.title}>랜덤 상품 뽑기</h1>
        <p className={styles.subtitle}>퀴즈를 마친 분은 버튼을 눌러 상품을 뽑아 보세요.</p>
      </header>

      <main className={styles.stage}>
        {draw && drawId ? (
          <div className={styles.result}>
            <div className={styles.card}>
              <PrizeResult result={draw} />
            </div>
            <div className={styles.side}>
              {!draw.claimedAt && (
                <StaffClaim
                  key={drawId}
                  onClaim={(code) => onClaim(code, drawId)}
                  onClaimed={(claimedAt) => setDraw({ ...draw, claimedAt })}
                />
              )}
              <ParticipationGift claimed={draw.claimedAt !== null} />
              <button type="button" className={styles.primary} onClick={next}>
                다음 사람
              </button>
            </div>
          </div>
        ) : drawing ? (
          <div className={styles.machine}>
            <div className={machine.machineDrawing} role="status" aria-label="상품을 뽑고 있어요">
              <img className={machine.machineStill} src={gacha} alt="" />
              <img className={machine.machineGif} src={gachaGif} alt="" />
            </div>
          </div>
        ) : (
          <>
            <div className={styles.machine}>
              <div className={`${machine.machineIdle} ${styles.idleFull}`}>
                <img src={gacha} alt="" />
                <PrizeInGlass />
              </div>
            </div>
            <button type="button" className={styles.primary} onClick={handleDraw}>
              랜덤 상품 뽑기
            </button>
          </>
        )}
        {error && <p className={styles.error}>뽑기에 실패했어요. 잠시 후 다시 눌러 주세요.</p>}
      </main>
    </div>
  )
}

export default DrawStationPage
