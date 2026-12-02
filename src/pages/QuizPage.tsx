import { useState } from 'react'
import QuizProgress from '../components/quiz/QuizProgress'
import QuizQuestion from '../components/quiz/QuizQuestion'
import ChoiceOption, { type ChoiceState } from '../components/quiz/ChoiceOption'
import OxOptions from '../components/quiz/OxOptions'
import QuizFeedback from '../components/quiz/QuizFeedback'
import BottomButton from '../components/common/BottomButton'
import MobileScreen from '../components/layout/MobileScreen'
import type { OxAnswer, QuizResult, QuizSet } from '../types/quiz'
import styles from './QuizPage.module.css'

type Phase = 'answering' | 'correct' | 'wrong'

interface Props {
  quizSet: QuizSet
  /** 마지막 문제까지 맞힌 뒤 버튼 */
  onFinish: (result: QuizResult) => void
}

function QuizPage({ quizSet, onFinish }: Props) {
  const { quizzes } = quizSet
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | OxAnswer | null>(null)
  const [phase, setPhase] = useState<Phase>('answering')
  // 한 번이라도 틀린 문제 id
  const [missedIds, setMissedIds] = useState<Set<string>>(() => new Set())

  const quiz = quizzes[index]
  const isLast = index === quizzes.length - 1
  const solvedCount = index + (phase === 'correct' ? 1 : 0)
  const percent = Math.round((solvedCount / quizzes.length) * 100)
  const locked = phase !== 'answering'

  const handleCheck = () => {
    if (selected === null) return
    if (selected === quiz.answer) {
      setPhase('correct')
    } else {
      setPhase('wrong')
      setMissedIds((prev) => new Set(prev).add(quiz.id))
    }
  }

  const handleRetry = () => {
    setSelected(null)
    setPhase('answering')
  }

  const handleNext = () => {
    if (isLast) {
      onFinish({ total: quizzes.length, firstTryCorrect: quizzes.length - missedIds.size })
      return
    }
    setIndex(index + 1)
    setSelected(null)
    setPhase('answering')
  }

  const choiceState = (i: number): ChoiceState => {
    if (selected !== i) return 'default'
    if (phase === 'correct') return 'correct'
    if (phase === 'wrong') return 'wrong'
    return 'selected'
  }

  // 사지선다·OX 모두 정답 확인 후 해설 표시
  const showFeedback = phase !== 'answering'

  let button
  if (phase === 'answering') {
    button = <BottomButton label="정답 확인" onClick={handleCheck} disabled={selected === null} />
  } else if (phase === 'wrong') {
    button = <BottomButton label="다시 풀기" onClick={handleRetry} />
  } else {
    button = <BottomButton label={isLast ? quizSet.finishLabel : '다음 문제'} onClick={handleNext} />
  }

  // 해설은 하단 버튼과 함께 화면 아래에 고정 → 화면이 작아도 스크롤 없이 버튼 바로 위(보기 앞)에 보임
  const footer = (
    <div className={styles.footer}>
      {showFeedback && (
        <div className={styles.feedback}>
          <QuizFeedback
            result={phase === 'correct' ? 'correct' : 'wrong'}
            message={phase === 'correct' ? quiz.correctFeedback : quiz.wrongFeedback}
          />
        </div>
      )}
      {button}
    </div>
  )

  return (
    <MobileScreen footer={footer}>
      <QuizProgress badge={quizSet.badge} percent={percent} />

      <div className={styles.question}>
        <QuizQuestion number={index + 1} text={quiz.question} />
      </div>

      <div className={styles.answers}>
        {quiz.type === 'choice' ? (
          <div className={styles.choices}>
            {quiz.choices.map((label, i) => (
              <ChoiceOption
                key={label}
                number={i + 1}
                label={label}
                state={choiceState(i)}
                disabled={locked}
                onSelect={() => setSelected(i)}
              />
            ))}
          </div>
        ) : (
          <OxOptions
            selected={selected as OxAnswer | null}
            correct={phase === 'correct'}
            disabled={locked}
            onSelect={setSelected}
          />
        )}
      </div>
    </MobileScreen>
  )
}

export default QuizPage
