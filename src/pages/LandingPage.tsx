import character from '../assets/quiz/character-correct.png'
import BottomButton from '../components/common/BottomButton'
import MobileScreen from '../components/layout/MobileScreen'
import type { QuizSet } from '../types/quiz'
import styles from './LandingPage.module.css'

interface Props {
  quizSet: QuizSet
  onStart: () => void
}

function LandingPage({ quizSet, onStart }: Props) {
  const { quizzes } = quizSet
  const choiceCount = quizzes.filter((q) => q.type === 'choice').length
  const oxCount = quizzes.length - choiceCount
  const types = [choiceCount > 0 && `사지선다 ${choiceCount}`, oxCount > 0 && `OX ${oxCount}`]
    .filter(Boolean)
    .join(' · ')

  return (
    <MobileScreen footer={<BottomButton label="퀴즈 시작하기" onClick={onStart} />}>
      <div className={styles.intro}>
        <span className={styles.chip}>총 {quizzes.length}문항</span>
        <h1 className={styles.title}>{quizSet.title}</h1>
        <p className={styles.description}>{quizSet.description}</p>
      </div>

      <img className={styles.character} src={character} alt="" />

      <dl className={styles.info}>
        <div className={styles.row}>
          <dt>문항 수</dt>
          <dd>{quizzes.length}문항</dd>
        </div>
        <div className={styles.row}>
          <dt>문제 유형</dt>
          <dd>{types}</dd>
        </div>
        <div className={styles.row}>
          <dt>틀렸을 때</dt>
          <dd>힌트 보고 다시 풀기</dd>
        </div>
      </dl>
    </MobileScreen>
  )
}

export default LandingPage
