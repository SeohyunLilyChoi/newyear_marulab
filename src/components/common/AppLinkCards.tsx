import appleIcon from '../../assets/store/apple.svg'
import androidIcon from '../../assets/store/android.svg'
import { APP_LINK_GROUPS } from '../../constants/links'
import styles from './AppLinkCards.module.css'

/** 마루랩 / 마루랩 월드 앱 다운로드 카드 */
function AppLinkCards() {
  return (
    <>
      {APP_LINK_GROUPS.map((group) => (
        <section
          key={group.logoAlt}
          className={`${styles.appCard} ${styles[group.variant]}`}
          aria-label={`${group.logoAlt} 앱 다운로드`}
        >
          <p className={styles.appTitle}>
            <span className={styles.appIcon} aria-hidden="true">
              {group.icon}
            </span>
            {group.title}
          </p>
          <div className={styles.appLogo}>
            <img src={group.logo} alt={group.logoAlt} />
          </div>
          <div className={styles.storeButtons}>
            <a className={styles.storeButton} href={group.appStore} target="_blank" rel="noopener noreferrer">
              <img src={appleIcon} alt="" width={14} height={16} />
              App Store
            </a>
            <a className={styles.storeButton} href={group.googlePlay} target="_blank" rel="noopener noreferrer">
              <img src={androidIcon} alt="" width={14} height={17} />
              Google Play
            </a>
          </div>
        </section>
      ))}
    </>
  )
}

export default AppLinkCards
