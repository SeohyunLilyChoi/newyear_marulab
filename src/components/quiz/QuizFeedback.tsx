import { Fragment } from 'react'
import correctCharacter from '../../assets/quiz/character-correct.png'
import wrongCharacter from '../../assets/quiz/character-wrong.png'
import styles from './QuizFeedback.module.css'

interface Props {
  result: 'correct' | 'wrong'
  /** **굵게**, \n 지원 */
  message: string
}

/** "**굵게**" 와 "\n" 을 렌더링 */
function renderRichText(text: string) {
  return text.split('\n').map((line, lineIndex) => (
    <Fragment key={lineIndex}>
      {lineIndex > 0 && <br />}
      {line.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
        part.startsWith('**') && part.endsWith('**') ? (
          <strong key={i}>{part.slice(2, -2)}</strong>
        ) : (
          <Fragment key={i}>{part}</Fragment>
        ),
      )}
    </Fragment>
  ))
}

const COPY = {
  correct: { title: '맞아요!', subtitle: '정답 해설을 알려드릴게요', image: correctCharacter },
  wrong: { title: '아쉬워요', subtitle: '다시 도전해볼까요?', image: wrongCharacter },
}

function QuizFeedback({ result, message }: Props) {
  const copy = COPY[result]

  return (
    <section className={`${styles.feedback} ${styles[result]}`} aria-live="polite">
      <div className={styles.heading}>
        <div className={styles.character}>
          <img src={copy.image} alt="" />
        </div>
        <div>
          <p className={styles.title}>{copy.title}</p>
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </div>
      <div className={styles.box}>
        <p className={styles.message}>{renderRichText(message)}</p>
      </div>
    </section>
  )
}

export default QuizFeedback
