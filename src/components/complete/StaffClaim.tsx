import { useState } from 'react'
import { claimPrize } from '../../lib/draw'
import styles from './StaffClaim.module.css'

interface Props {
  /** 앱 안에서 지급하는 상품(모의투자금·열람권): 확인 단계 없이 '상품 수령하기' 한 번에 처리 */
  inApp?: boolean
  onClaimed: (claimedAt: string) => void
  /** 수령 처리 (기본: 서버 claim_prize). 미리보기에서는 서버 호출 없이 가짜 처리 */
  onClaim?: () => Promise<string>
}

/** 결과 카드 아래: 부스에서 상품을 준 뒤 수령 완료 처리 (실수 방지용 확인 단계 포함) */
function StaffClaim({ inApp = false, onClaimed, onClaim = claimPrize }: Props) {
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)

  const claim = async () => {
    if (busy) return
    setBusy(true)
    setError(false)
    try {
      onClaimed(await onClaim())
    } catch (e) {
      console.error(e)
      setError(true)
    } finally {
      setBusy(false)
    }
  }

  if (inApp) {
    // TODO(개발팀): 수령 처리 후 앱 내 지급 페이지 이동 등 실제 지급 연동
    return (
      <>
        <button type="button" className={styles.open} onClick={claim} disabled={busy}>
          {busy ? '처리 중…' : '상품 수령하기'}
        </button>
        {error && <p className={styles.error}>처리하지 못했어요. 다시 눌러 주세요.</p>}
      </>
    )
  }

  if (!confirming) {
    return (
      <button type="button" className={styles.open} onClick={() => setConfirming(true)}>
        상품 수령 완료
      </button>
    )
  }

  return (
    <div className={styles.form}>
      <p className={styles.label}>상품을 받으셨나요?</p>
      <p className={styles.desc}>수령 완료로 처리하면 다시 뽑거나 받을 수 없어요.</p>
      <div className={styles.row}>
        <button type="button" className={styles.cancel} onClick={() => setConfirming(false)} disabled={busy}>
          취소
        </button>
        <button type="button" className={styles.submit} onClick={claim} disabled={busy}>
          {busy ? '처리 중…' : '수령 완료'}
        </button>
      </div>
      {error && <p className={styles.error}>처리하지 못했어요. 다시 눌러 주세요.</p>}
    </div>
  )
}

export default StaffClaim
