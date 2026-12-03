import { useEffect, useState } from 'react'
import robot from '../assets/quiz/character-robot.png'
import gacha from '../assets/quiz/gacha-machine.png'
import gachaGif from '../assets/quiz/gacha-machine.gif'
import BottomButton from '../components/common/BottomButton'
import ParticipationGift from '../components/complete/ParticipationGift'
import PrizeInGlass from '../components/complete/PrizeInGlass'
import PrizeResult from '../components/complete/PrizeResult'
import StaffClaim from '../components/complete/StaffClaim'
import { APP_PRIZES, BIG_PRIZES } from '../constants/prizes'
import MobileScreen from '../components/layout/MobileScreen'
import { celebrate } from '../lib/celebrate'
import { claimGift, drawPrize, getMyDraw, type DrawResult } from '../lib/draw'
import type { QuizResult } from '../types/quiz'
import styles from './CompletePage.module.css'

interface Props {
  result: QuizResult
}

const DRAW_MIN_MS = 1800

/** Figma '랜덤 상품 뽑기'(8:135) / '랜덤 상품 뽑기_뽑는 중'(13:125) 프레임 */
function CompletePage({ result }: Props) {
  const percent = Math.round((result.firstTryCorrect / result.total) * 100)
  const [draw, setDraw] = useState<DrawResult | null>(null)
  const [drawing, setDrawing] = useState(false)
  const [error, setError] = useState(false)
  // 들어오자마자 이 기기가 이미 상품을 받았는지 확인 (확인 전에는 뽑기 버튼 숨김)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let alive = true
    getMyDraw()
      .then((mine) => {
        // 지급 완료된 기기는 퀴즈를 다시 풀어도 뽑기 없이 완료 카드만
        if (alive && mine?.claimedAt) setDraw(mine)
      })
      .catch((e) => console.error(e)) // 조회 실패 시 그냥 뽑기 버튼 표시 (뽑기 자체가 기존 결과를 돌려줌)
      .finally(() => alive && setChecking(false))
    return () => {
      alive = false
    }
  }, [])

  const showDrawButton = !checking && !draw && !drawing

  const handleDraw = async () => {
    setDrawing(true)
    setError(false)
    try {
      // 뽑기 GIF(0.9초 반복)가 두 번 돌 만큼은 보여 줌
      const [res] = await Promise.all([drawPrize(), new Promise((r) => setTimeout(r, DRAW_MIN_MS))])
      setDraw(res)
      if (!res.claimedAt) celebrate(BIG_PRIZES.has(res.prizeId))
    } catch (e) {
      console.error(e)
      setError(true)
    } finally {
      setDrawing(false)
    }
  }

  return (
    <MobileScreen
      className={`${styles.enter} ${styles.scrollLayout}`}
      footer={
        !showDrawButton ? undefined : (
          <BottomButton label="랜덤 상품 뽑기" onClick={handleDraw} className={styles.drawBar} />
        )
      }
    >
      <div className={showDrawButton ? `${styles.body} ${styles.withBar}` : styles.body}>
        <section className={styles.hero}>
          <div className={styles.robot}>
            <div className={styles.robotCrop}>
              <img src={robot} alt="" />
            </div>
          </div>

          <div className={styles.heading}>
            <h1 className={styles.title}>퀴즈를 마쳤어요!</h1>
            <p className={styles.subtitle}>랜덤 상품을 받아보세요.</p>
          </div>

          <div className={styles.progressCard}>
            <div className={styles.progressHead}>
              <span>한 번에 맞힌 문제</span>
              <strong>
                {result.firstTryCorrect}/{result.total}개
              </strong>
            </div>
            <div
              className={styles.progressTrack}
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              <div className={styles.progressFill} style={{ width: `${percent}%` }} />
            </div>
          </div>
        </section>

        {draw ? (
          <>
            <PrizeResult result={draw} />
            {!draw.claimedAt && <StaffClaim inApp={APP_PRIZES.has(draw.prizeId)} onClaimed={(claimedAt) => setDraw({ ...draw, claimedAt })} />}
            <ParticipationGift
              claimedAt={draw.giftClaimedAt}
              onClaim={claimGift}
              onClaimed={(giftClaimedAt) => setDraw({ ...draw, giftClaimedAt })}
            />
          </>
        ) : drawing ? (
          <div className={styles.machineDrawing} role="status" aria-label="상품을 뽑고 있어요">
            <img className={styles.machineStill} src={gacha} alt="" />
            <img className={styles.machineGif} src={gachaGif} alt="" />
          </div>
        ) : (
          <div className={styles.machineIdle}>
            <img src={gacha} alt="" />
            <PrizeInGlass />
          </div>
        )}
        {error && <p className={styles.error}>뽑기에 실패했어요. 잠시 후 다시 눌러 주세요.</p>}
      </div>
    </MobileScreen>
  )
}

export default CompletePage
