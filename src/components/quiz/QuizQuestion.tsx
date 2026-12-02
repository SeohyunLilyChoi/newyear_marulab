import styles from './QuizQuestion.module.css'

interface Props {
  number: number
  /** 자동 줄바꿈되며, \n으로 강제 줄바꿈 가능 */
  text: string
}

function QuizQuestion({ number, text }: Props) {
  return (
    <div className={styles.question}>
      <p className={styles.number}>Q.{String(number).padStart(2, '0')}</p>
      <h1 className={styles.text}>{text}</h1>
    </div>
  )
}

export default QuizQuestion
