import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, Plus, Minus, ArrowLeft, ArrowRight, BookOpen, Tag } from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './CartPage.module.css'

export default function CartPage() {
  const { cart, removeFromCart, updateQty, cartSubtotal } = useCart()
  const navigate = useNavigate()
  const [coupon, setCoupon] = useState('')
  const [couponApplied, setCouponApplied] = useState(false)
  const [couponErr, setCouponErr] = useState('')

  const discount = couponApplied ? cartSubtotal * 0.15 : 0
  const delivery = cartSubtotal > 30 ? 0 : 2.99
  const tax = (cartSubtotal - discount) * 0.05
  const total = cartSubtotal - discount + delivery + tax

  const applyCoupon = () => {
    setCouponErr('')
    if (coupon.toUpperCase() === 'SAVORA15') { setCouponApplied(true) }
    else setCouponErr('Invalid coupon code')
  }

  if (cart.length === 0) return (
    <div className={styles.empty}>
      <div className={styles.emptyIcon}>🛒</div>
      <h2>Your cart is empty</h2>
      <p>Looks like you haven't added any delicious food yet.</p>
      <Link to="/" className={styles.browseBtn}>Browse Menu</Link>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <Link to="/" className={styles.back}><ArrowLeft size={16} /> Continue Shopping</Link>
        <h1 className={styles.heading}>Your Cart <span>({cart.length} items)</span></h1>

        <div className={styles.layout}>
          {/* Items */}
          <div className={styles.items}>
            {cart.map((item, i) => (
              <div key={item.id} className={styles.item} style={{ animationDelay: `${i * .06}s` }}>
                <Link to={`/meal/${item.id}`} className={styles.itemImg}>
                  <img src={item.image} alt={item.name} />
                </Link>
                <div className={styles.itemInfo}>
                  <Link to={`/meal/${item.id}`}>
                    <h3 className={styles.itemName}>{item.name}</h3>
                  </Link>
                  {item.category && <p className={styles.itemCat}>{item.category} · {item.area || ''}</p>}
                  <div className={styles.itemBottom}>
                    <div className={styles.qtyRow}>
                      <button className={styles.qtyBtn} onClick={() => updateQty(item.id, item.qty - 1)}><Minus size={13} /></button>
                      <span className={styles.qty}>{item.qty}</span>
                      <button className={styles.qtyBtn} onClick={() => updateQty(item.id, item.qty + 1)}><Plus size={13} /></button>
                    </div>
                    <span className={styles.itemPrice}>${(item.price * item.qty).toFixed(2)}</span>
                    <button className={styles.removeBtn} onClick={() => removeFromCart(item.id)} title="Remove">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className={styles.summary}>
            <h2 className={styles.summaryTitle}>Order Summary</h2>

            <div className={styles.summaryLines}>
              <div className={styles.line}><span>Subtotal</span><span>${cartSubtotal.toFixed(2)}</span></div>
              {couponApplied && <div className={`${styles.line} ${styles.discount}`}><span>Discount (15%)</span><span>-${discount.toFixed(2)}</span></div>}
              <div className={styles.line}><span>Delivery</span><span>{delivery === 0 ? <span className={styles.free}>Free 🎉</span> : `$${delivery.toFixed(2)}`}</span></div>
              <div className={styles.line}><span>Tax (5%)</span><span>${tax.toFixed(2)}</span></div>
            </div>

            {/* Coupon */}
            <div className={styles.couponBox}>
              <div className={`${styles.couponInput} ${couponApplied ? styles.couponSuccess : ''}`}>
                <Tag size={14} />
                <input
                  placeholder="Coupon code"
                  value={coupon}
                  onChange={e => { setCoupon(e.target.value); setCouponErr('') }}
                  disabled={couponApplied}
                />
              </div>
              <button
                className={styles.couponBtn}
                onClick={applyCoupon}
                disabled={couponApplied || !coupon.trim()}
              >
                {couponApplied ? '✓' : 'Apply'}
              </button>
            </div>
            {couponErr && <p className={styles.couponErr}>{couponErr}</p>}
            {!couponApplied && <p className={styles.couponHint}>Try: <strong>SAVORA15</strong> for 15% off</p>}
            {couponApplied && <p className={styles.couponOk}>✓ Coupon applied successfully!</p>}

            <div className={styles.totalRow}>
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            {delivery > 0 && (
              <p className={styles.freeDeliveryHint}>
                Add ${(30 - cartSubtotal).toFixed(2)} more for free delivery
              </p>
            )}

            <button className={styles.checkoutBtn} onClick={() => navigate('/checkout', { state: { total, discount, delivery, tax } })}>
              Proceed to Checkout <ArrowRight size={17} />
            </button>

            <div className={styles.secureBadge}>🔒 Secure & Encrypted Checkout</div>
          </div>
        </div>
      </div>
    </div>
  )
}
