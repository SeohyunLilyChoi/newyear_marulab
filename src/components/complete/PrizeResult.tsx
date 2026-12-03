import cashImg from '../../assets/prizes/cash.png'
import contentImg from '../../assets/prizes/content.png'
import giftsetImg from '../../assets/prizes/giftset.png'
import hariboImg from '../../assets/prizes/haribo.png'
import tumblerImg from '../../assets/prizes/tumbler.png'
import type { DrawResult } from '../../lib/draw'
import styles from './PrizeResult.module.css'

/** 상품 이미지 (140px 영역에 맞춤). 이미지가 없는 상품은 이모지 */
const PRIZE_IMAGE: Record<string, string> = {
  giftset: giftsetImg,
  tumbler: tumblerImg,
  cash: cashImg,
  content: contentImg,
  haribo: hariboImg,
}

const PRIZE_EMOJI: Record<string, string> = {}

/** 대형 상품: 강조 표시 */
export const BIG_PRIZES = new Set(['giftset', 'tumbler'])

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
      <span className={styles.shine} aria-hidden="true" />
      <p className={styles.label}>{big ? '✨ 축하해요! 특별 상품 당첨 ✨' : '당첨 상품'}</p>
      <div className={styles.visual}>
        {/* 후광·반짝이: 특별 상품은 금색, 일반 상품은 블루톤 (.big 여부로 색 전환) */}
        <span className={styles.rays} aria-hidden="true" />
        <span className={`${styles.sparkle} ${styles.s1}`} aria-hidden="true">✦</span>
        <span className={`${styles.sparkle} ${styles.s2}`} aria-hidden="true">✦</span>
        <span className={`${styles.sparkle} ${styles.s3}`} aria-hidden="true">✦</span>
        <span className={`${styles.sparkle} ${styles.s4}`} aria-hidden="true">✦</span>
        {PRIZE_IMAGE[result.prizeId] ? (
          <img
            className={result.prizeId === 'content' ? `${styles.image} ${styles.imageWide}` : styles.image}
            src={PRIZE_IMAGE[result.prizeId]}
            alt=""
            width={140}
            height={140}
          />
        ) : (
          <div className={styles.icon} aria-hidden="true">
            {PRIZE_EMOJI[result.prizeId] ?? '🎉'}
          </div>
        )}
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
