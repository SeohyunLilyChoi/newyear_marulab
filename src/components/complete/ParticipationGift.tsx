import { PRIZE_IMAGE } from '../../constants/prizes'
import styles from './ParticipationGift.module.css'

interface Props {
  /** 뽑기 상품을 수령 완료 처리했는지. 참여 선물도 함께 수령한 것으로 표시 */
  claimed: boolean
}

/** 뽑기 결과 아래: 참여자 전원에게 주는 참여 선물(모의투자금 300만원). 뽑기 상품 수령 처리 때 함께 수령 */
function ParticipationGift({ claimed }: Props) {
  return (
    <section className={claimed ? `${styles.card} ${styles.claimed}` : styles.card}>
      <img className={styles.image} src={PRIZE_IMAGE.cash} alt="" width={56} height={56} />
      <div className={styles.text}>
        <p className={styles.badge}>🎁 참여 선물</p>
        <p className={styles.name}>모의투자금 300만원</p>
      </div>
      {claimed && <span className={styles.done}>수령 완료</span>}
    </section>
  )
}

export default ParticipationGift
