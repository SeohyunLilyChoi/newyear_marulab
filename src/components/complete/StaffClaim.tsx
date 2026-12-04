import { useState, type FormEvent } from 'react'
import { claimPrize, WrongStaffCodeError } from '../../lib/draw'
import styles from './StaffClaim.module.css'

interface Props {
  /** 앱 안에서 지급하는 상품(열람권): 직원 코드 없이 '상품 수령하기' 한 번에 처리 */
  inApp?: boolean
  onClaimed: (claimedAt: string) => void
  /** 수령 처리 (기본: 서버 claim_prize). 오프라인 상품은 직원 코드를 받음. 미리보기에서는 서버 호출 없이 가짜 처리 */
  onClaim?: (staffCode?: string) => Promise<string>
}

/** 결과 카드 아래: 부스에서 상품을 준 뒤 직원이 코드를 입력해 수령 완료 처리 */
function StaffClaim({ inApp = false, onClaimed, onClaim = claimPrize }: Props) {
  const [open, setOpen] = useState(false)
  const [code, setCode] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const claim = async (staffCode?: string) => {
    if (busy) return
    setBusy(true)
    setError(null)
    try {
      onClaimed(await onClaim(staffCode))
    } catch (e) {
      console.error(e)
      if (e instanceof WrongStaffCodeError) {
        setError('직원 코드가 맞지 않아요.')
        setCode('')
      } else {
        setError('처리하지 못했어요. 다시 눌러 주세요.')
      }
    } finally {
      setBusy(false)
    }
  }

  if (inApp) {
    // TODO(개발팀): 수령 처리 후 앱 내 지급 페이지 이동 등 실제 지급 연동
    return (
      <>
        <button type="button" className={styles.open} onClick={() => claim()} disabled={busy}>
          {busy ? '처리 중…' : '상품 수령하기'}
        </button>
        {error && <p className={styles.error}>{error}</p>}
      </>
    )
  }

  if (!open) {
    return (
      <button type="button" className={styles.open} onClick={() => setOpen(true)}>
        상품 수령 완료
      </button>
    )
  }

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (code.trim()) claim(code.trim())
  }

  const cancel = () => {
    setOpen(false)
    setCode('')
    setError(null)
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <p className={styles.label}>직원 확인</p>
      <p className={styles.desc}>부스 직원이 상품을 드린 뒤 직원 코드를 입력해요. 수령 완료 후에는 다시 받을 수 없어요.</p>
      <input
        className={styles.input}
        type="password"
        inputMode="numeric"
        autoComplete="off"
        autoFocus
        placeholder="직원 코드"
        value={code}
        onChange={(e) => setCode(e.target.value)}
        disabled={busy}
        aria-label="직원 코드"
      />
      <div className={styles.row}>
        <button type="button" className={styles.cancel} onClick={cancel} disabled={busy}>
          취소
        </button>
        <button type="submit" className={styles.submit} disabled={busy || !code.trim()}>
          {busy ? '처리 중…' : '수령 완료'}
        </button>
      </div>
      {error && <p className={styles.error}>{error}</p>}
    </form>
  )
}

export default StaffClaim
