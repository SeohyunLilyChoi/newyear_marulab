import styles from './BottomButton.module.css'

interface Props {
  label: string
  onClick: () => void
  disabled?: boolean
  /** 배경 이미지 위에 올릴 때: 흰 그라데이션 없이 투명 */
  transparent?: boolean
  /** 바 영역 스타일 덮어쓰기 */
  className?: string
}

function BottomButton({ label, onClick, disabled, transparent, className }: Props) {
  const barClass = [styles.bar, transparent && styles.transparent, className].filter(Boolean).join(' ')
  return (
    <div className={barClass}>
      <button type="button" className={styles.button} onClick={onClick} disabled={disabled}>
        {label}
      </button>
    </div>
  )
}

export default BottomButton
