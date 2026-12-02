import oDefault from '../../assets/quiz/ox-o-default.svg'
import oSelected from '../../assets/quiz/ox-o-selected.svg'
import oInactive from '../../assets/quiz/ox-o-inactive.svg'
import oCorrect from '../../assets/quiz/ox-o-correct.svg'
import xDefault from '../../assets/quiz/ox-x-default.svg'
import xSelected from '../../assets/quiz/ox-x-selected.svg'
import xInactive from '../../assets/quiz/ox-x-inactive.svg'
import type { OxAnswer } from '../../types/quiz'
import styles from './OxOptions.module.css'

interface Props {
  selected: OxAnswer | null
  /** 정답 확인 후 맞혔는지 */
  correct: boolean
  disabled?: boolean
  onSelect: (value: OxAnswer) => void
}

function OxOptions({ selected, correct, disabled, onSelect }: Props) {
  let oSrc = oDefault
  if (selected === 'O') oSrc = correct ? oCorrect : oSelected
  else if (selected === 'X') oSrc = oInactive

  let xSrc = xDefault
  if (selected === 'X') xSrc = xSelected
  else if (selected === 'O') xSrc = xInactive

  return (
    <div className={styles.options}>
      {/* O 카드는 테두리까지 포함된 SVG 에셋 */}
      <button
        type="button"
        className={styles.oCard}
        onClick={() => onSelect('O')}
        disabled={disabled}
        aria-pressed={selected === 'O'}
        aria-label="O"
      >
        <img src={oSrc} alt="" width={154} height={154} />
      </button>
      <button
        type="button"
        className={`${styles.xCard} ${selected === 'X' ? styles.xSelected : ''}`}
        onClick={() => onSelect('X')}
        disabled={disabled}
        aria-pressed={selected === 'X'}
        aria-label="X"
      >
        <img src={xSrc} alt="" width={66} height={66} />
      </button>
    </div>
  )
}

export default OxOptions
