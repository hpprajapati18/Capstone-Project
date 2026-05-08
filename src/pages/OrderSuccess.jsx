import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { CheckCircle, MapPin, Clock, Bike } from 'lucide-react'
import styles from './OrderSuccess.module.css'

const STAGES = [
  { icon: '✅', label: 'Order Confirmed', done: true },
  { icon: '👨‍🍳', label: 'Preparing your food', done: false },
  { icon: '🛵', label: 'Out for delivery', done: false },
  { icon: '🏠', label: 'Delivered', done: false },
]

export default function OrderSuccess() {
  const { state } = useLocation()
  const addr = state?.addr || {}
  const payMethod = state?.payMethod || 'cod'
  const total = state?.total || 0
  const [stage, setStage] = useState(0)
  const [eta, setEta] = useState(35)

  useEffect(() => {
    const timers = [
      setTimeout(() => setStage(1), 1500),
      setTimeout(() => { setStage(2); setEta(20) }, 4000),
    ]
    const etaTimer = setInterval(() => setEta(e => Math.max(1, e - 1)), 60000)
    return () => { timers.forEach(clearTimeout); clearInterval(etaTimer) }
  }, [])

  const orderId = `SAV${Date.now().toString().slice(-6)}`

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        {/* Success icon */}
        <div className={styles.iconWrap}>
          <div className={styles.successRing} />
          <CheckCircle size={56} className={styles.checkIcon} />
        </div>

        <h1 className={styles.heading}>Order Placed! 🎉</h1>
        <p className={styles.sub}>Your delicious food is being prepared with love.</p>
        <p className={styles.orderId}>Order ID: <strong>{orderId}</strong></p>

        {/* Progress tracker */}
        <div className={styles.tracker}>
          {STAGES.map((s, i) => (
            <div key={i} className={`${styles.trackStep} ${i <= stage ? styles.trackDone : ''}`}>
              <div className={styles.trackIconWrap}>
                <span className={styles.trackIcon}>{s.icon}</span>
                {i <= stage && <div className={styles.trackPulse} />}
              </div>
              <p className={styles.trackLabel}>{s.label}</p>
              {i < STAGES.length - 1 && <div className={`${styles.trackLine} ${i < stage ? styles.trackLineDone : ''}`} />}
            </div>
          ))}
        </div>

        {/* ETA card */}
        <div className={styles.etaCard}>
          <div className={styles.etaItem}>
            <Clock size={20} className={styles.etaIcon} />
            <div>
              <strong>Estimated Arrival</strong>
              <p>{eta} minutes</p>
            </div>
          </div>
          <div className={styles.etaDivider} />
          <div className={styles.etaItem}>
            <MapPin size={20} className={styles.etaIcon} />
            <div>
              <strong>Delivering to</strong>
              <p>{addr.city || 'Your location'}{addr.type ? ` · ${addr.type}` : ''}</p>
            </div>
          </div>
          <div className={styles.etaDivider} />
          <div className={styles.etaItem}>
            <span style={{ fontSize: '1.3rem' }}>{payMethod === 'cod' ? '💵' : '💳'}</span>
            <div>
              <strong>Payment</strong>
              <p>{payMethod === 'cod' ? `COD · $${total.toFixed(2)}` : `Card · $${total.toFixed(2)}`}</p>
            </div>
          </div>
        </div>

        {/* Rider animation */}
        <div className={styles.riderAnim}>
          <span className={styles.rider}>🛵</span>
          <div className={styles.road} />
        </div>

        <div className={styles.actions}>
          <Link to="/" className={styles.homeBtn}>Browse More Food</Link>
        </div>

        <p className={styles.helpNote}>Need help? Contact support at <strong>support@savora.com</strong></p>
      </div>
    </div>
  )
}
