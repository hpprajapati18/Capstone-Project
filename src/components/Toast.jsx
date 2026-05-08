import styles from './Toast.module.css'

export default function Toast({ msg, type = 'success' }) {
  return (
    <div className={`${styles.toast} ${styles[type]}`}>
      <span className={styles.icon}>
        {type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'}
      </span>
      {msg}
    </div>
  )
}
