import character from '../assets/quiz/character-correct.png'
import BottomButton from '../components/common/BottomButton'
import MobileScreen from '../components/layout/MobileScreen'
import type { QuizResult, QuizSet } from '../types/quiz'
import styles from './CompletePage.module.css'

interface Props {
  quizSet: QuizSet
  result: QuizResult
  onRestart: () => void
}

function resultMessage({ total, firstTryCorrect }: QuizResult) {
  if (firstTryCorrect === total) return '완벽해요! 모든 문제를 한 번에 맞혔어요.'
  if (firstTryCorrect * 2 >= total) return '잘했어요! 헷갈렸던 개념만 한 번 더 확인해 보세요.'
  return '다시 풀어 보면서 개념을 익혀 보세요.'
}

function CompletePage({ quizSet, result, onRestart }: Props) {
  const percent = Math.round((result.firstTryCorrect / result.total) * 100)

  return (
    <MobileScreen footer={<BottomButton label="처음으로" onClick={onRestart} />}>
      <div className={styles.hero}>
        <img className={styles.character} src={character} alt="" />
        <h1 className={styles.title}>퀴즈 완료!</h1>
        <p className={styles.subtitle}>
          {quizSet.title} {result.total}문항을 모두 풀었어요
        </p>
      </div>

      <section className={styles.card} aria-label="퀴즈 결과">
        <p className={styles.cardLabel}>한 번에 맞힌 문제</p>
        <p className={styles.score}>
          <strong>{result.firstTryCorrect}</strong> / {result.total}
        </p>
        <div
          className={styles.track}
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className={styles.fill} style={{ width: `${percent}%` }} />
        </div>
        <p className={styles.message}>{resultMessage(result)}</p>
      </section>
    </MobileScreen>
  )
}

export default CompletePage
