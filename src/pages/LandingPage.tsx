// 배민 주아체 (OFL). 글자 범위별로 쪼개져 있어 화면에 쓰인 글자 묶음만 내려받아짐
import '@fontsource/jua'
import BottomButton from '../components/common/BottomButton'
import MobileScreen from '../components/layout/MobileScreen'
import type { QuizSet } from '../types/quiz'
import styles from './LandingPage.module.css'

interface Props {
  quizSet: QuizSet
  onStart: () => void
}

/** 시작 화면: 겨울 일러스트(landing-bg.jpg)를 전체 배경으로 사용 */
function LandingPage({ quizSet, onStart }: Props) {
  return (
    <MobileScreen
      className={styles.screen}
      close="overlay"
      closeTone="light"
      footer={<BottomButton label="퀴즈 시작하기" onClick={onStart} transparent />}
    >
      <div className={styles.intro}>
        <h1 className={styles.title}>
          {quizSet.title.split('\n').map((line, i) => (
            <span key={i} className={i === 0 && quizSet.title.includes('\n') ? styles.titleLead : styles.titleLine}>
              {line}
            </span>
          ))}
        </h1>
        <p className={styles.description}>{quizSet.description}</p>
      </div>
    </MobileScreen>
  )
}

export default LandingPage
