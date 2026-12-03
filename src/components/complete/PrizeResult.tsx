import type { DrawResult } from '../../lib/draw'
import styles from './PrizeResult.module.css'

const PRIZE_ICON: Record<string, string> = {
  giftset: '🎁',
  tumbler: '🥤',
  cash: '💰',
  content: '📚',
  haribo: '🍬',
}

/** 대형 상품: 강조 표시 */
const BIG_PRIZES = new Set(['giftset', 'tumbler'])

interface Props {
  result: DrawResult
}

function PrizeResult({ result }: Props) {
  const big = BIG_PRIZES.has(result.prizeId)
  const time = new Date(result.drawnAt).toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Seoul',
  })

  return (
    <section className={big ? `${styles.card} ${styles.big}` : styles.card} aria-live="polite">
      <p className={styles.label}>{big ? '축하해요! 특별 상품 당첨' : '당첨 상품'}</p>
      <div className={styles.icon} aria-hidden="true">
        {PRIZE_ICON[result.prizeId] ?? '🎉'}
      </div>
      <p className={styles.name}>{result.prizeName}</p>
      <p className={styles.meta}>
        당첨번호 <strong>#{result.drawNo}</strong> · {time}
      </p>
      <p className={styles.guide}>부스에서 이 화면을 보여주세요</p>
    </section>
  )
}

export default PrizeResult
