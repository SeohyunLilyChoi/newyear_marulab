import styles from './BottomButton.module.css'

interface Props {
  label: string
  onClick: () => void
  disabled?: boolean
  /** 배경 이미지 위에 올릴 때: 흰 그라데이션 없이 투명 */
  transparent?: boolean
}

function BottomButton({ label, onClick, disabled, transparent }: Props) {
  return (
    <div className={transparent ? `${styles.bar} ${styles.transparent}` : styles.bar}>
      <button type="button" className={styles.button} onClick={onClick} disabled={disabled}>
        {label}
      </button>
    </div>
  )
}

export default BottomButton
