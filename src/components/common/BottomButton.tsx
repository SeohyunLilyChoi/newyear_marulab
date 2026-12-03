import { useEffect, useRef } from 'react'
import styles from './BottomButton.module.css'

/**
 * 버튼 문구가 바뀐 직후 클릭을 무시하는 시간.
 * iOS에서 한 번 탭이 두 번 처리되면 '정답 확인' → '다음 문제'가 연달아 눌려
 * 해설을 못 보고 다음 문제로 넘어가는 문제 방지
 */
const GUARD_MS = 400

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
  const readyAt = useRef(0)

  useEffect(() => {
    readyAt.current = performance.now() + GUARD_MS
  }, [label])

  const handleClick = () => {
    if (performance.now() < readyAt.current) return
    // 같은 문구에서 연타해도 한 번만 처리
    readyAt.current = performance.now() + GUARD_MS
    onClick()
  }

  return (
    <div className={barClass}>
      {/* key={label}: 문구가 바뀌면 새 버튼으로 교체 → iOS Safari에서 sticky 안 글자가 안 바뀌어 보이는 문제 방지 */}
      <button key={label} type="button" className={styles.button} onClick={handleClick} disabled={disabled}>
        {label}
      </button>
    </div>
  )
}

export default BottomButton
