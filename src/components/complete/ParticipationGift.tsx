import { useState } from 'react'
import { PRIZE_IMAGE } from '../../constants/prizes'
import styles from './ParticipationGift.module.css'

interface Props {
  /** 수령 처리한 시각 (없으면 null) */
  claimedAt: string | null
  /** 수령 처리. 성공하면 수령 시각 */
  onClaim: () => Promise<string>
  onClaimed: (claimedAt: string) => void
}

/** 뽑기 결과 아래: 참여자 전원에게 주는 참여 선물(모의투자금 300만원) */
function ParticipationGift({ claimedAt, onClaim, onClaimed }: Props) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const claim = async () => {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      // TODO(개발팀): 수령 처리 후 앱 내 모의투자금 지급 연동
      onClaimed(await onClaim())
    } catch (e) {
      console.error(e)
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className={claimedAt ? `${styles.card} ${styles.claimed}` : styles.card}>
      <img className={styles.image} src={PRIZE_IMAGE.cash} alt="" width={56} height={56} />
      <div className={styles.text}>
        <p className={styles.badge}>🎁 참여 선물</p>
        <p className={styles.name}>모의투자금 300만원</p>
        {error && <p className={styles.error}>처리하지 못했어요. 다시 눌러 주세요.</p>}
      </div>
      {claimedAt ? (
        <span className={styles.done}>수령 완료</span>
      ) : (
        <button type="button" className={styles.button} onClick={claim} disabled={busy}>
          {busy ? '처리 중…' : '받기'}
        </button>
      )}
    </section>
  )
}

export default ParticipationGift
