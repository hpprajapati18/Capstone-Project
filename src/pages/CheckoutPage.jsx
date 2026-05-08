import { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import {
  ArrowLeft, MapPin, CreditCard, Banknote, Check,
  ChevronDown, ChevronUp, Lock, Loader2
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './CheckoutPage.module.css'

const STEPS = ['Address', 'Payment', 'Review']

export default function CheckoutPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { cart, cartSubtotal, clearCart } = useCart()
  const passed = location.state || {}
  const total = passed.total ?? cartSubtotal
  const delivery = passed.delivery ?? 2.99
  const tax = passed.tax ?? cartSubtotal * 0.05
  const discount = passed.discount ?? 0

  const [step, setStep] = useState(0)
  const [placing, setPlacing] = useState(false)
  const [payMethod, setPayMethod] = useState('cod') // 'cod' | 'card'

  const [addr, setAddr] = useState({
    name: '', phone: '', line1: '', line2: '', city: '', state: '', pin: '', type: 'Home'
  })
  const [card, setCard] = useState({ number: '', expiry: '', cvv: '', holder: '' })
  const [errors, setErrors] = useState({})

  const setA = (k, v) => { setAddr(a => ({ ...a, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }
  const setC = (k, v) => { setCard(c => ({ ...c, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  const validateAddr = () => {
    const e = {}
    if (!addr.name.trim())  e.name  = 'Name is required'
    if (!addr.phone.match(/^\d{10}$/)) e.phone = 'Enter valid 10-digit phone'
    if (!addr.line1.trim()) e.line1 = 'Address is required'
    if (!addr.city.trim())  e.city  = 'City is required'
    if (!addr.state.trim()) e.state = 'State is required'
    if (!addr.pin.match(/^\d{5,6}$/)) e.pin = 'Enter valid PIN/ZIP'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateCard = () => {
    if (payMethod === 'cod') return true
    const e = {}
    if (!card.holder.trim())  e.holder = 'Name required'
    if (!card.number.replace(/\s/g,'').match(/^\d{16}$/)) e.number = 'Enter valid 16-digit card number'
    if (!card.expiry.match(/^\d{2}\/\d{2}$/)) e.expiry = 'Format: MM/YY'
    if (!card.cvv.match(/^\d{3,4}$/))  e.cvv = 'Enter valid CVV'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const nextStep = () => {
    if (step === 0 && !validateAddr()) return
    if (step === 1 && !validateCard()) return
    if (step === STEPS.length - 1) { placeOrder(); return }
    setStep(s => s + 1)
  }

  const placeOrder = async () => {
    setPlacing(true)
    await new Promise(r => setTimeout(r, 2200))
    clearCart()
    navigate('/order-success', { state: { addr, payMethod, total } })
  }

  const formatCard = (v) => v.replace(/\D/g,'').slice(0,16).replace(/(.{4})/g,'$1 ').trim()
  const formatExpiry = (v) => {
    const d = v.replace(/\D/g,'').slice(0,4)
    return d.length > 2 ? `${d.slice(0,2)}/${d.slice(2)}` : d
  }

  if (cart.length === 0 && !placing) return (
    <div className={styles.empty}>
      <p>Your cart is empty.</p>
      <Link to="/" className={styles.backLink}>← Browse Menu</Link>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <Link to="/cart" className={styles.back}><ArrowLeft size={16} /> Back to Cart</Link>
        <h1 className={styles.heading}>Checkout</h1>

        {/* Step indicator */}
        <div className={styles.stepper}>
          {STEPS.map((s, i) => (
            <div key={s} className={styles.stepWrap}>
              <div className={`${styles.stepDot} ${i < step ? styles.done : i === step ? styles.current : ''}`}>
                {i < step ? <Check size={14} /> : i + 1}
              </div>
              <span className={`${styles.stepLabel} ${i === step ? styles.stepLabelActive : ''}`}>{s}</span>
              {i < STEPS.length - 1 && <div className={`${styles.stepLine} ${i < step ? styles.lineDone : ''}`} />}
            </div>
          ))}
        </div>

        <div className={styles.layout}>
          {/* Left panel */}
          <div className={styles.panel}>

            {/* ── STEP 0: Address ── */}
            {step === 0 && (
              <div className={styles.section}>
                <div className={styles.sectionHead}>
                  <MapPin size={18} className={styles.sectionIcon} />
                  <h2>Delivery Address</h2>
                </div>

                <div className={styles.addrTypes}>
                  {['Home','Work','Other'].map(t => (
                    <button key={t} className={`${styles.addrType} ${addr.type === t ? styles.addrTypeActive : ''}`} onClick={() => setA('type', t)}>{t}</button>
                  ))}
                </div>

                <div className={styles.grid2}>
                  <Field label="Full Name" error={errors.name}>
                    <input value={addr.name} onChange={e => setA('name', e.target.value)} placeholder="John Doe" />
                  </Field>
                  <Field label="Phone Number" error={errors.phone}>
                    <input value={addr.phone} onChange={e => setA('phone', e.target.value.replace(/\D/g,'').slice(0,10))} placeholder="10-digit number" />
                  </Field>
                </div>
                <Field label="Address Line 1" error={errors.line1}>
                  <input value={addr.line1} onChange={e => setA('line1', e.target.value)} placeholder="House no, Street, Area" />
                </Field>
                <Field label="Address Line 2 (optional)">
                  <input value={addr.line2} onChange={e => setA('line2', e.target.value)} placeholder="Landmark, Floor, etc." />
                </Field>
                <div className={styles.grid3}>
                  <Field label="City" error={errors.city}>
                    <input value={addr.city} onChange={e => setA('city', e.target.value)} placeholder="City" />
                  </Field>
                  <Field label="State" error={errors.state}>
                    <input value={addr.state} onChange={e => setA('state', e.target.value)} placeholder="State" />
                  </Field>
                  <Field label="PIN / ZIP" error={errors.pin}>
                    <input value={addr.pin} onChange={e => setA('pin', e.target.value.replace(/\D/g,'').slice(0,6))} placeholder="000000" />
                  </Field>
                </div>
              </div>
            )}

            {/* ── STEP 1: Payment ── */}
            {step === 1 && (
              <div className={styles.section}>
                <div className={styles.sectionHead}>
                  <CreditCard size={18} className={styles.sectionIcon} />
                  <h2>Payment Method</h2>
                </div>

                <div className={styles.payOptions}>
                  <button
                    className={`${styles.payOpt} ${payMethod === 'cod' ? styles.payOptActive : ''}`}
                    onClick={() => setPayMethod('cod')}
                  >
                    <Banknote size={22} className={styles.payOptIcon} />
                    <div>
                      <strong>Cash on Delivery</strong>
                      <p>Pay when your order arrives</p>
                    </div>
                    <div className={styles.payOptRadio}>{payMethod === 'cod' && <Check size={13} />}</div>
                  </button>

                  <button
                    className={`${styles.payOpt} ${payMethod === 'card' ? styles.payOptActive : ''}`}
                    onClick={() => setPayMethod('card')}
                  >
                    <CreditCard size={22} className={styles.payOptIcon} />
                    <div>
                      <strong>Credit / Debit Card</strong>
                      <p>Visa, Mastercard, Rupay</p>
                    </div>
                    <div className={styles.payOptRadio}>{payMethod === 'card' && <Check size={13} />}</div>
                  </button>
                </div>

                {payMethod === 'card' && (
                  <div className={styles.cardForm}>
                    <div className={styles.cardPreview}>
                      <div className={styles.cardChip}>
                        <div className={styles.chip} />
                      </div>
                      <p className={styles.cardNumDisplay}>{card.number || '•••• •••• •••• ••••'}</p>
                      <div className={styles.cardBottom}>
                        <span>{card.holder || 'CARD HOLDER'}</span>
                        <span>{card.expiry || 'MM/YY'}</span>
                      </div>
                    </div>

                    <Field label="Card Holder Name" error={errors.holder}>
                      <input value={card.holder} onChange={e => setC('holder', e.target.value.toUpperCase())} placeholder="Name on card" />
                    </Field>
                    <Field label="Card Number" error={errors.number}>
                      <input value={card.number} onChange={e => setC('number', formatCard(e.target.value))} placeholder="1234 5678 9012 3456" maxLength={19} />
                    </Field>
                    <div className={styles.grid2}>
                      <Field label="Expiry Date" error={errors.expiry}>
                        <input value={card.expiry} onChange={e => setC('expiry', formatExpiry(e.target.value))} placeholder="MM/YY" maxLength={5} />
                      </Field>
                      <Field label="CVV" error={errors.cvv}>
                        <input value={card.cvv} onChange={e => setC('cvv', e.target.value.replace(/\D/g,'').slice(0,4))} placeholder="•••" type="password" maxLength={4} />
                      </Field>
                    </div>
                    <p className={styles.secureNote}><Lock size={12} /> Your payment info is 256-bit encrypted</p>
                  </div>
                )}
              </div>
            )}

            {/* ── STEP 2: Review ── */}
            {step === 2 && (
              <div className={styles.section}>
                <div className={styles.sectionHead}>
                  <Check size={18} className={styles.sectionIcon} />
                  <h2>Review Your Order</h2>
                </div>

                <div className={styles.reviewBlock}>
                  <h3>Delivery To</h3>
                  <p className={styles.reviewAddr}>
                    <span className={styles.addrTypeBadge}>{addr.type}</span>
                    {addr.name} · {addr.phone}<br />
                    {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}<br />
                    {addr.city}, {addr.state} – {addr.pin}
                  </p>
                </div>

                <div className={styles.reviewBlock}>
                  <h3>Payment</h3>
                  <p className={styles.reviewPay}>
                    {payMethod === 'cod' ? '💵 Cash on Delivery' : `💳 Card ending in ${card.number.slice(-4)}`}
                  </p>
                </div>

                <div className={styles.reviewBlock}>
                  <h3>Items ({cart.length})</h3>
                  {cart.map(item => (
                    <div key={item.id} className={styles.reviewItem}>
                      <img src={item.image} alt={item.name} className={styles.reviewItemImg} />
                      <span className={styles.reviewItemName}>{item.name}</span>
                      <span className={styles.reviewItemQty}>×{item.qty}</span>
                      <span className={styles.reviewItemPrice}>${(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Nav buttons */}
            <div className={styles.navBtns}>
              {step > 0 && (
                <button className={styles.prevBtn} onClick={() => setStep(s => s - 1)}>
                  <ArrowLeft size={16} /> Back
                </button>
              )}
              <button className={styles.nextBtn} onClick={nextStep} disabled={placing}>
                {placing ? <><Loader2 size={18} className="spin" /> Placing Order…</> :
                  step === STEPS.length - 1 ? '🎉 Place Order' : 'Continue →'}
              </button>
            </div>
          </div>

          {/* Order summary sidebar */}
          <div className={styles.sidebar}>
            <h3 className={styles.sideTitle}>Order Summary</h3>
            <div className={styles.sideItems}>
              {cart.map(item => (
                <div key={item.id} className={styles.sideItem}>
                  <img src={item.image} alt={item.name} className={styles.sideItemImg} />
                  <div className={styles.sideItemInfo}>
                    <p>{item.name}</p>
                    <span>×{item.qty}</span>
                  </div>
                  <span className={styles.sideItemPrice}>${(item.price * item.qty).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className={styles.sideTotals}>
              <div className={styles.sideLine}><span>Subtotal</span><span>${cartSubtotal.toFixed(2)}</span></div>
              {discount > 0 && <div className={`${styles.sideLine} ${styles.sideDiscount}`}><span>Discount</span><span>-${discount.toFixed(2)}</span></div>}
              <div className={styles.sideLine}><span>Delivery</span><span>{delivery === 0 ? 'Free' : `$${delivery.toFixed(2)}`}</span></div>
              <div className={styles.sideLine}><span>Tax</span><span>${tax.toFixed(2)}</span></div>
            </div>
            <div className={styles.sideTotal}>
              <span>Total</span><span>${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
      <label style={{ fontSize: '.8rem', fontWeight: 600, color: 'var(--text-soft)', letterSpacing: '.02em' }}>{label}</label>
      <div style={{ position: 'relative' }}>
        {children}
      </div>
      {error && <span style={{ fontSize: '.75rem', color: 'var(--red)' }}>{error}</span>}
    </div>
  )
}
