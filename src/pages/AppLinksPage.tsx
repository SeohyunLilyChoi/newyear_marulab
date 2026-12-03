import { useEffect, useState } from 'react'
import AppLinkCards from '../components/common/AppLinkCards'
import BottomButton from '../components/common/BottomButton'
import MobileScreen from '../components/layout/MobileScreen'
import styles from './AppLinksPage.module.css'

interface Props {
  onNext: () => void
}

/** 시작 화면과 1번 문제 사이: 마루랩 / 마루랩 월드 가입 안내 */
/** 진입 후 버튼을 잠가 두는 시간 (가입 없이 바로 넘기는 것 방지) */
const LOCK_MS = 3000

function AppLinksPage({ onNext }: Props) {
  const [locked, setLocked] = useState(true)

  useEffect(() => {
    const timer = window.setTimeout(() => setLocked(false), LOCK_MS)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <MobileScreen
      className={styles.enter}
      footer={<BottomButton label="가입 완료 했어요" onClick={onNext} disabled={locked} />}
    >
      <div className={styles.body}>
        <h1 className={styles.title}>
          <span className={styles.highlight}>마루랩 가입</span>하고 퀴즈 풀면
          <br />
          랜덤 선물 드려요
        </h1>
        <AppLinkCards />
      </div>
    </MobileScreen>
  )
}

export default AppLinksPage
