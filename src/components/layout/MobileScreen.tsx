import type { ReactNode } from 'react'
import { closeApp } from '../../lib/closeApp'
import styles from './MobileScreen.module.css'

interface Props {
  children: ReactNode
  /** 하단 고정 버튼 영역 */
  footer?: ReactNode
  /** 화면 배경 등 덮어쓸 클래스 */
  className?: string
  /**
   * 우측 상단 X(닫기) 버튼 표시 방식
   * - 'bar'(기본): 화면 위 52px 줄에 X. 본문은 그 아래부터 시작
   * - 'overlay': 본문 위에 겹쳐서 X (배경 이미지·가운데 정렬 화면)
   * - 'none': 표시 안 함
   */
  close?: 'bar' | 'overlay' | 'none'
  /** X 색: 어두운 배경이면 'light' */
  closeTone?: 'dark' | 'light'
}

/** 모바일 화면 틀: 우측 상단 닫기 + 본문(좌우 20px) + 하단 버튼 */
function MobileScreen({ children, footer, className, close = 'bar', closeTone = 'dark' }: Props) {
  const closeButton = (
    <button
      type="button"
      className={closeTone === 'light' ? `${styles.close} ${styles.closeLight}` : styles.close}
      onClick={closeApp}
      aria-label="닫기"
    >
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    </button>
  )

  return (
    <div className={className ? `${styles.screen} ${className}` : styles.screen}>
      {close === 'bar' && <header className={styles.topBar}>{closeButton}</header>}
      {close === 'overlay' && <div className={styles.topOverlay}>{closeButton}</div>}
      <main className={styles.body}>{children}</main>
      {footer}
    </div>
  )
}

export default MobileScreen
