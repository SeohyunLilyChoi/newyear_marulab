import styles from './QuizProgress.module.css'

interface Props {
  badge?: string
  /** 0~100 */
  percent: number
}

function QuizProgress({ badge, percent }: Props) {
  return (
    <div className={styles.progress}>
      <div className={styles.row}>
        {badge && <span className={styles.badge}>{badge}</span>}
        <p className={styles.label}>
          진행률 <span className={styles.percent}>{percent}%</span>
        </p>
      </div>
      <div
        className={styles.track}
        role="progressbar"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={styles.fill} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}

export default QuizProgress
