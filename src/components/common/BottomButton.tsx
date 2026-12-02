import styles from './BottomButton.module.css'

interface Props {
  label: string
  onClick: () => void
  disabled?: boolean
}

function BottomButton({ label, onClick, disabled }: Props) {
  return (
    <div className={styles.bar}>
      <button type="button" className={styles.button} onClick={onClick} disabled={disabled}>
        {label}
      </button>
    </div>
  )
}

export default BottomButton
