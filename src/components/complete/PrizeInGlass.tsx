import { useEffect, useState } from 'react'
import { PRIZE_IMAGE } from '../../constants/prizes'
import styles from './PrizeInGlass.module.css'

/** 표시 순서 (특별 상품이 사이사이 나오도록) */
const ORDER = ['giftset', 'cash', 'tumbler', 'content', 'pot', 'calendar', 'haribo']
/** 다음 상품이 들어오는 간격. 애니메이션(3.6초)의 절반 → 항상 두 상품이 이어서 흘러감 */
const CYCLE_MS = 1800

/** 뽑기 전: 기계 유리 안에서 상품이 오른쪽에서 왼쪽으로 멈춤 없이 흘러감 */
function PrizeInGlass() {
  const items = ORDER.filter((id) => PRIZE_IMAGE[id])
  const [step, setStep] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => setStep((s) => s + 1), CYCLE_MS)
    return () => window.clearInterval(timer)
  }, [])

  // 지금 들어오는 상품 + 방금 전 상품(빠져나가는 중)
  const visible = step === 0 ? [0] : [step - 1, step]

  return (
    <div className={styles.glass} aria-hidden="true">
      {visible.map((s) => {
        const id = items[s % items.length]
        return (
          <div key={s} className={[styles.prize, styles[id]].filter(Boolean).join(' ')}>
            <img src={PRIZE_IMAGE[id]} alt="" width={136} height={136} />
          </div>
        )
      })}
    </div>
  )
}

export default PrizeInGlass
