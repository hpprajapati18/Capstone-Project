import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Star, Clock, Check, Plus } from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './FoodCard.module.css'

export default function FoodCard({ meal, index = 0 }) {
  const { addToCart, toggleWishlist, isInCart, isWishlisted } = useCart()
  const [adding, setAdding] = useState(false)
  const inCart = isInCart(meal.id)
  const wishlisted = isWishlisted(meal.id)

  const handleAdd = (e) => {
    e.preventDefault()
    addToCart(meal)
    setAdding(true)
    setTimeout(() => setAdding(false), 1500)
  }

  const handleWish = (e) => {
    e.preventDefault()
    toggleWishlist(meal)
  }

  return (
    <Link
      to={`/meal/${meal.id}`}
      className={styles.card}
      style={{ animationDelay: `${index * 0.06}s` }}
    >
      {/* Image */}
      <div className={styles.imgWrap}>
        <img src={meal.image} alt={meal.name} className={styles.img} loading="lazy" />
        <div className={styles.overlay} />

        <button
          className={`${styles.wishBtn} ${wishlisted ? styles.wishlisted : ''}`}
          onClick={handleWish}
          title={wishlisted ? 'Remove from wishlist' : 'Save'}
        >
          <Heart size={15} fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={2} />
        </button>

        {meal.category && <span className={styles.catBadge}>{meal.category}</span>}
      </div>

      {/* Body */}
      <div className={styles.body}>
        <h3 className={styles.name}>{meal.name}</h3>

        <div className={styles.meta}>
          <span className={styles.rating}>
            <Star size={12} fill="currentColor" />
            {meal.rating}
            <span className={styles.reviews}>({meal.reviews})</span>
          </span>
          <span className={styles.dot} />
          <span className={styles.time}><Clock size={12} />{meal.deliveryTime} min</span>
        </div>

        {meal.area && <p className={styles.area}>{meal.area} Cuisine</p>}

        <div className={styles.footer}>
          <span className={styles.price}>${meal.price?.toFixed(2)}</span>
          <button
            className={`${styles.addBtn} ${adding ? styles.added : ''} ${inCart && !adding ? styles.inCart : ''}`}
            onClick={handleAdd}
          >
            {adding ? <Check size={15} /> : inCart ? <Check size={15} /> : <Plus size={15} />}
            {adding ? 'Added!' : inCart ? 'In Cart' : 'Add'}
          </button>
        </div>
      </div>
    </Link>
  )
}
