import logo from '../../assets/marulab-logo.svg'
import styles from './AppHeader.module.css'

function AppHeader() {
  return (
    <header className={styles.header}>
      <img className={styles.logo} src={logo} alt="maruLab" />
    </header>
  )
}

export default AppHeader
