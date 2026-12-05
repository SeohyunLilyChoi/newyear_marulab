import { useEffect, useState } from 'react'
import robot from '../assets/quiz/character-robot.png'
import gacha from '../assets/quiz/gacha-machine.png'
import ParticipationGift from '../components/complete/ParticipationGift'
import PrizeResult from '../components/complete/PrizeResult'
import StaffClaim from '../components/complete/StaffClaim'
import MobileScreen from '../components/layout/MobileScreen'
import { getMyDraw, type DrawResult } from '../lib/draw'
import type { QuizResult } from '../types/quiz'
import styles from './CompletePage.module.css'

interface Props {
  result: QuizResult
}

/** Figma '학습 완료' 기반. 뽑기는 부스 공용 태블릿(?mode=draw, DrawStationPage)에서 진행
 *  이 화면은 퀴즈 완료 확인용: 부스 직원에게 보여 주고 태블릿에서 뽑음
 *  (12/4까지 폰에서 이미 뽑은 기기는 기존 결과·수령 버튼을 그대로 보여 줌) */
function CompletePage({ result }: Props) {
  const percent = Math.round((result.firstTryCorrect / result.total) * 100)
  const [draw, setDraw] = useState<DrawResult | null>(null)

  useEffect(() => {
    let alive = true
    getMyDraw()
      .then((mine) => {
        if (alive && mine) setDraw(mine)
      })
      .catch((e) => console.error(e)) // 조회 실패 시 그냥 부스 안내 표시
    return () => {
      alive = false
    }
  }, [])

  return (
    <MobileScreen className={`${styles.enter} ${styles.scrollLayout}`}>
      <div className={styles.body}>
        <section className={styles.hero}>
          <div className={styles.robot}>
            <div className={styles.robotCrop}>
              <img src={robot} alt="" />
            </div>
          </div>

          <div className={styles.heading}>
            <h1 className={styles.title}>퀴즈를 마쳤어요!</h1>
            <p className={styles.subtitle}>부스에서 랜덤 상품을 뽑아 보세요.</p>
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
            {!draw.claimedAt && <StaffClaim onClaimed={(claimedAt) => setDraw({ ...draw, claimedAt })} />}
            <ParticipationGift claimed={draw.claimedAt !== null} />
          </>
        ) : (
          <section className={styles.boothGuide}>
            <img src={gacha} alt="" />
            <p className={styles.boothTitle}>이 화면을 부스 직원에게 보여 주세요</p>
            <p className={styles.boothDesc}>
              킨텍스 제2전시장 6홀 마루랩 부스의
              <br />
              태블릿에서 랜덤 상품을 뽑을 수 있어요.
            </p>
          </section>
        )}
      </div>
    </MobileScreen>
  )
}

export default CompletePage
