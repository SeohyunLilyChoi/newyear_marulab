import type { DrawResult } from '../../lib/draw'
import { BIG_PRIZES, PRIZE_IMAGE } from '../../constants/prizes'
import styles from './PrizeResult.module.css'

const PRIZE_EMOJI: Record<string, string> = {}

interface Props {
  result: DrawResult
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleString('ko-KR', {
    month: 'numeric',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Seoul',
  })
}

function PrizeResult({ result }: Props) {
  const big = BIG_PRIZES.has(result.prizeId)
  const claimed = result.claimedAt !== null
  const time = formatTime(result.drawnAt)

  return (
    <section
      className={[styles.card, big && styles.big, claimed && styles.claimed].filter(Boolean).join(' ')}
      aria-live="polite"
    >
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
      {claimed ? (
        <p className={styles.guideDone}>{formatTime(result.claimedAt!)} 수령 완료</p>
      ) : (
        <p className={styles.guide}>
          새해준비상점 전용 이벤트 상품입니다.
          <br />
          킨텍스 제2전시장 6홀에서 마루랩 부스를 찾아 상품을 수령하세요!
        </p>
      )}

      {claimed && (
        <div className={styles.stamps} aria-label="수령 완료, 이미 참여했어요">
          <span className={styles.stampMain}>수령 완료</span>
          <span className={styles.stampSub}>이미 참여했어요</span>
        </div>
      )}
    </section>
  )
}

export default PrizeResult
