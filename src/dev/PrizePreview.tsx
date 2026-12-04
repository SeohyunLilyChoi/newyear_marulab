import { useEffect, useState } from 'react'
import ParticipationGift from '../components/complete/ParticipationGift'
import PrizeResult from '../components/complete/PrizeResult'
import StaffClaim from '../components/complete/StaffClaim'
import { APP_PRIZES, BIG_PRIZES } from '../constants/prizes'
import MobileScreen from '../components/layout/MobileScreen'
import { celebrate } from '../lib/celebrate'
import { WrongStaffCodeError } from '../lib/draw'

/**
 * 개발 전용: 결과 카드 미리보기 (http://localhost:5173/?preview=giftset)
 * import.meta.env.DEV 일 때만 App에서 렌더 → 배포 빌드에는 포함되지 않음
 * (배포 사이트에서 가짜 당첨 화면을 띄울 수 없게)
 */
const PRIZES: [string, string][] = [
  ['giftset', '릴리키위 프리미엄 4종 선물세트'],
  ['tumbler', '스마트 UVC LED 살균 텀블러'],
  ['pot', '분유포트기'],
  ['calendar', '2027년 탁상달력'],
  ['content', '강의 열람권 5개'],
  ['haribo', '달콤한 젤리'],
]

const PREVIEW_TIME = new Date().toISOString()

function PrizePreview({ initial }: { initial: string }) {
  const [id, setId] = useState(PRIZES.some(([p]) => p === initial) ? initial : 'giftset')
  const [run, setRun] = useState(0)
  const [claimed, setClaimed] = useState(false)
  const [giftClaimed, setGiftClaimed] = useState(false)
  const name = PRIZES.find(([p]) => p === id)?.[1] ?? ''

  useEffect(() => {
    celebrate(BIG_PRIZES.has(id))
  }, [id, run])

  return (
    <MobileScreen close="none">
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '16px 0' }}>
        {PRIZES.map(([p, label]) => (
          <button
            key={p}
            type="button"
            onClick={() => (p === id ? setRun(run + 1) : setId(p))}
            style={{
              padding: '6px 10px',
              borderRadius: 8,
              background: p === id ? '#009bff' : '#eef1f4',
              color: p === id ? '#fff' : '#333',
              fontSize: 12,
            }}
          >
            {label.split(' ')[0]}
          </button>
        ))}
      </div>
      <label style={{ display: 'flex', gap: 6, alignItems: 'center', fontSize: 12, marginBottom: 10 }}>
        <input type="checkbox" checked={claimed} onChange={(e) => {
            setClaimed(e.target.checked)
            setGiftClaimed(e.target.checked)
          }} />
        수령 완료 상태로 보기
      </label>
      <PrizeResult
        key={`${id}-${run}-${claimed}`}
        result={{ drawNo: 0, prizeId: id, prizeName: name, drawnAt: PREVIEW_TIME, claimedAt: claimed ? PREVIEW_TIME : null, giftClaimedAt: null }}
      />
      {!claimed && (
        <div style={{ marginTop: 16, display: 'flex', flexDirection: 'column' }}>
          <StaffClaim
            key={id}
            inApp={APP_PRIZES.has(id)}
            onClaim={async (code) => {
              // 미리보기: 직원 코드 '0000'만 통과
              if (!APP_PRIZES.has(id) && code !== '0000') throw new WrongStaffCodeError('wrong_code')
              return new Date().toISOString()
            }}
            onClaimed={() => setClaimed(true)}
          />
        </div>
      )}
      <div style={{ marginTop: 16 }}>
        <ParticipationGift
          claimedAt={giftClaimed ? PREVIEW_TIME : null}
          onClaim={async () => new Date().toISOString()}
          onClaimed={() => setGiftClaimed(true)}
        />
      </div>
      <p style={{ margin: '12px 0', color: '#7e8e99', fontSize: 12, textAlign: 'center' }}>
        개발용 미리보기 · 같은 버튼을 다시 누르면 효과 재생
      </p>
    </MobileScreen>
  )
}

export default PrizePreview
