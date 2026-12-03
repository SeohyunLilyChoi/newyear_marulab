import { useState } from 'react'
import { claimPrize } from '../../lib/draw'
import styles from './StaffClaim.module.css'

interface Props {
  onClaimed: (claimedAt: string) => void
}

/** 결과 카드 아래: 부스에서 상품을 준 뒤 지급 완료 처리 (실수 방지용 확인 단계 포함) */
function StaffClaim({ onClaimed }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const claim = async () => {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      onClaimed(await claimPrize())
    } catch (e) {
      console.error(e)
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  if (!confirming) {
    return (
      <button type="button" className={styles.open} onClick={() => setConfirming(true)}>
        상품 지급 완료
      </button>
    )
  }

  return (
    <div className={styles.form}>
      <p className={styles.label}>상품을 받으셨나요?</p>
      <p className={styles.desc}>지급 완료로 처리하면 다시 뽑거나 받을 수 없어요.</p>
      <div className={styles.row}>
        <button type="button" className={styles.cancel} onClick={() => setConfirming(false)} disabled={busy}>
          취소
        </button>
        <button type="button" className={styles.submit} onClick={claim} disabled={busy}>
          {busy ? '처리 중…' : '지급 완료'}
        </button>
      </div>
      {error && <p className={styles.error}>처리하지 못했어요. 다시 눌러 주세요.</p>}
    </div>
  )
}

export default StaffClaim
