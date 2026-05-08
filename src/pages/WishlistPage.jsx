import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2 } from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './WishlistPage.module.css'

export default function WishlistPage() {
  const { wishlist, toggleWishlist, addToCart, isInCart } = useCart()

  if (wishlist.length === 0) return (
    <div className={styles.empty}>
      <Heart size={60} strokeWidth={1} className={styles.emptyIcon} />
      <h2>Your wishlist is empty</h2>
      <p>Save your favourite dishes to order later.</p>
      <Link to="/" className={styles.browseBtn}>Explore Menu</Link>
    </div>
  )

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <Heart size={24} className={styles.headerIcon} />
          <h1 className={styles.heading}>My Wishlist</h1>
          <span className={styles.count}>{wishlist.length} saved</span>
        </div>

        <div className={styles.grid}>
          {wishlist.map((item, i) => (
            <div key={item.id} className={styles.card} style={{ animationDelay: `${i * .06}s` }}>
              <Link to={`/meal/${item.id}`} className={styles.imgWrap}>
                <img src={item.image} alt={item.name} className={styles.img} />
                {item.category && <span className={styles.cat}>{item.category}</span>}
              </Link>
              <div className={styles.body}>
                <Link to={`/meal/${item.id}`}>
                  <h3 className={styles.name}>{item.name}</h3>
                </Link>
                <p className={styles.meta}>⭐ {item.rating} · 🕐 {item.deliveryTime} min</p>
                <div className={styles.footer}>
                  <span className={styles.price}>${item.price?.toFixed(2)}</span>
                  <div className={styles.actions}>
                    <button
                      className={`${styles.cartBtn} ${isInCart(item.id) ? styles.inCart : ''}`}
                      onClick={() => addToCart(item)}
                    >
                      <ShoppingCart size={14} />
                      {isInCart(item.id) ? 'In Cart' : 'Add'}
                    </button>
                    <button className={styles.removeBtn} onClick={() => toggleWishlist(item)} title="Remove">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
