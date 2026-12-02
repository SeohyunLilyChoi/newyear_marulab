import correctIcon from '../../assets/quiz/icon-correct.svg'
import wrongIcon from '../../assets/quiz/icon-wrong.svg'
import styles from './ChoiceOption.module.css'

export type ChoiceState = 'default' | 'selected' | 'correct' | 'wrong'

interface Props {
  number: number
  label: string
  state: ChoiceState
  disabled?: boolean
  onSelect: () => void
}

function ChoiceOption({ number, label, state, disabled, onSelect }: Props) {
  return (
    <button
      type="button"
      className={`${styles.option} ${styles[state]}`}
      onClick={onSelect}
      disabled={disabled}
      aria-pressed={state !== 'default'}
    >
      <span className={styles.content}>
        <span className={styles.number}>{number}</span>
        <span className={styles.label}>{label}</span>
      </span>
      {state === 'correct' && <img src={correctIcon} alt="정답" width={20} height={20} />}
      {state === 'wrong' && <img src={wrongIcon} alt="오답" width={20} height={20} />}
    </button>
  )
}

export default ChoiceOption
