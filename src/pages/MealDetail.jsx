import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Star, Clock, Heart, ShoppingCart, Plus, Minus, Check, Loader2, Youtube, ChefHat } from 'lucide-react'
import { getMealById, searchMeals } from '../utils/mealdb'
import { useCart } from '../context/CartContext'
import FoodCard from '../components/FoodCard'
import styles from './MealDetail.module.css'

export default function MealDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { addToCart, toggleWishlist, isInCart, isWishlisted } = useCart()
  const [meal, setMeal] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [tab, setTab] = useState('ingredients')

  useEffect(() => {
    setLoading(true)
    getMealById(id).then(m => {
      setMeal(m)
      setLoading(false)
      if (m?.category) {
        searchMeals(m.category).then(r => setRelated(r.filter(x => x.id !== id).slice(0, 4)))
      }
    }).catch(() => setLoading(false))
  }, [id])

  const handleAddToCart = () => {
    addToCart({ ...meal, qty }, qty)
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  const handleBuyNow = () => {
    addToCart({ ...meal, qty }, qty)
    navigate('/checkout')
  }

  if (loading) return (
    <div className={styles.loadState}>
      <Loader2 size={36} className="spin" />
    </div>
  )
  if (!meal) return (
    <div className={styles.loadState}>
      <p>Dish not found.</p>
      <Link to="/" className={styles.backBtn}>← Go back</Link>
    </div>
  )

  const inCart = isInCart(meal.id)
  const wishlisted = isWishlisted(meal.id)

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <button onClick={() => navigate(-1)} className={styles.back}>
          <ArrowLeft size={16} /> Back
        </button>

        {/* Main layout */}
        <div className={styles.layout}>
          {/* Left – Image */}
          <div className={styles.imageCol}>
            <div className={styles.imgWrap}>
              <img src={meal.image} alt={meal.name} className={styles.img} />
              <button
                className={`${styles.wishBtn} ${wishlisted ? styles.wishlisted : ''}`}
                onClick={() => toggleWishlist(meal)}
              >
                <Heart size={18} fill={wishlisted ? 'currentColor' : 'none'} />
              </button>
              {meal.category && <span className={styles.catTag}>{meal.category}</span>}
              {meal.area && <span className={styles.areaTag}>{meal.area}</span>}
            </div>

            {/* Tags */}
            {meal.tags.length > 0 && (
              <div className={styles.tags}>
                {meal.tags.map(t => <span key={t} className={styles.tag}>{t}</span>)}
              </div>
            )}
          </div>

          {/* Right – Info */}
          <div className={styles.infoCol}>
            <h1 className={styles.name}>{meal.name}</h1>

            <div className={styles.metaRow}>
              <div className={styles.rating}>
                <Star size={14} fill="currentColor" />
                <strong>{meal.rating}</strong>
                <span>({meal.reviews} reviews)</span>
              </div>
              <span className={styles.divider} />
              <div className={styles.delivTime}>
                <Clock size={14} />
                <span>{meal.deliveryTime} min delivery</span>
              </div>
              <span className={styles.divider} />
              <span className={styles.cuisine}>{meal.area} Cuisine</span>
            </div>

            {/* Price */}
            <div className={styles.priceRow}>
              <span className={styles.price}>${meal.price?.toFixed(2)}</span>
              <span className={styles.perServing}>per serving</span>
            </div>

            {/* Short desc */}
            {meal.instructions && (
              <p className={styles.excerpt}>
                {meal.instructions.slice(0, 200).trim()}…
              </p>
            )}

            {/* Qty + Cart */}
            <div className={styles.purchaseRow}>
              <div className={styles.qtyControl}>
                <button className={styles.qtyBtn} onClick={() => setQty(q => Math.max(1, q - 1))}><Minus size={16} /></button>
                <span className={styles.qtyNum}>{qty}</span>
                <button className={styles.qtyBtn} onClick={() => setQty(q => q + 1)}><Plus size={16} /></button>
              </div>
              <span className={styles.totalPrice}>${(meal.price * qty).toFixed(2)}</span>
            </div>

            <div className={styles.actionBtns}>
              <button
                className={`${styles.addCartBtn} ${added || inCart ? styles.addedState : ''}`}
                onClick={handleAddToCart}
              >
                {added ? <Check size={18} /> : <ShoppingCart size={18} />}
                {added ? 'Added to Cart!' : inCart ? 'Add More' : 'Add to Cart'}
              </button>
              <button className={styles.buyNowBtn} onClick={handleBuyNow}>
                Buy Now
              </button>
            </div>

            {/* Features */}
            <div className={styles.features}>
              {[['🚚','Free Delivery'],['⏱','30 min avg'],['🔥','Fresh & Hot'],['✅','Quality Guarantee']].map(([e, l]) => (
                <div key={l} className={styles.feature}>
                  <span>{e}</span><p>{l}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <div className={styles.tabNav}>
            {['ingredients','instructions'].map(t => (
              <button
                key={t}
                className={`${styles.tabBtn} ${tab === t ? styles.tabActive : ''}`}
                onClick={() => setTab(t)}
              >
                {t === 'ingredients' ? '🥕 Ingredients' : '👨‍🍳 Instructions'}
              </button>
            ))}
          </div>

          {tab === 'ingredients' && (
            <div className={styles.ingredientGrid}>
              {meal.ingredients.map((ing, i) => (
                <div key={i} className={styles.ingCard}>
                  <span className={styles.ingName}>{ing.name}</span>
                  <span className={styles.ingMeasure}>{ing.measure}</span>
                </div>
              ))}
            </div>
          )}

          {tab === 'instructions' && (
            <div className={styles.instructions}>
              {meal.instructions?.split('\r\n').filter(Boolean).map((step, i) => (
                <p key={i} className={styles.step}>{step}</p>
              ))}
              {meal.youtube && (
                <a href={meal.youtube} target="_blank" rel="noopener noreferrer" className={styles.ytLink}>
                  <Youtube size={18} /> Watch video recipe
                </a>
              )}
            </div>
          )}
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className={styles.related}>
            <h2 className={styles.relatedTitle}>You might also like</h2>
            <div className={styles.relatedGrid}>
              {related.map((m, i) => <FoodCard key={m.id} meal={m} index={i} />)}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
