import { useEffect } from 'react'
import MobileScreen from '../components/layout/MobileScreen'
import styles from './LoadingPage.module.css'

/** 시작 화면 → 1번 문제 사이에 잠깐 보여 줄 시간 */
const LOADING_MS = 2000

interface Props {
  onDone: () => void
}

/** 퀴즈 시작 전 잠깐 보여 주는 로딩 화면 */
function LoadingPage({ onDone }: Props) {
  useEffect(() => {
    const timer = window.setTimeout(onDone, LOADING_MS)
    return () => window.clearTimeout(timer)
  }, [onDone])

  return (
    <MobileScreen className={styles.screen} close="overlay">
      <div className={styles.center} role="status" aria-live="polite">
        <div className={styles.dots} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        <p className={styles.text}>퀴즈 시작!</p>
      </div>
    </MobileScreen>
  )
}

export default LoadingPage
