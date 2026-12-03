import robot from '../assets/quiz/character-robot.png'
import MobileScreen from '../components/layout/MobileScreen'
import type { QuizResult } from '../types/quiz'
import styles from './CompletePage.module.css'

interface Props {
  result: QuizResult
}

/** Figma '학습 완료' 프레임 (8:135) */
function CompletePage({ result }: Props) {
  const percent = Math.round((result.firstTryCorrect / result.total) * 100)

  return (
    <MobileScreen className={styles.enter}>
      <div className={styles.body}>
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
      </div>
    </MobileScreen>
  )
}

export default CompletePage
