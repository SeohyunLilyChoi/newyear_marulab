import type { ReactNode } from 'react'
import styles from './MobileScreen.module.css'

interface Props {
  children: ReactNode
  /** 하단 고정 버튼 영역 */
  footer?: ReactNode
  /** 화면 배경 등 덮어쓸 클래스 */
  className?: string
}

/** 모바일 화면 틀: 본문(좌우 20px) + 하단 버튼 */
function MobileScreen({ children, footer, className }: Props) {
  return (
    <div className={className ? `${styles.screen} ${className}` : styles.screen}>
      <main className={styles.body}>{children}</main>
      {footer}
    </div>
  )
}

export default MobileScreen
