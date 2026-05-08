import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Flame, Search, ChevronRight, Loader2 } from 'lucide-react'
import { searchMeals, getMealsByCategory, getRandomMeals, CATEGORIES_LIST } from '../utils/mealdb'
import FoodCard from '../components/FoodCard'
import styles from './Home.module.css'

const HERO_ITEMS = ['🍕 Pizza', '🍔 Burger', '🍣 Sushi', '🍜 Noodles', '🌮 Tacos', '🥗 Salads']

export default function Home() {
  const [params] = useSearchParams()
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeCategory, setActiveCategory] = useState(null)
  const [searchQ, setSearchQ] = useState('')
  const [heroIdx, setHeroIdx] = useState(0)

  // Hero ticker
  useEffect(() => {
    const id = setInterval(() => setHeroIdx(i => (i + 1) % HERO_ITEMS.length), 2500)
    return () => clearInterval(id)
  }, [])

  // Handle URL search param
  useEffect(() => {
    const q = params.get('search')
    if (q) { fetchSearch(q); setSearchQ(q) }
    else fetchDefault()
  }, [params])

  const fetchDefault = async () => {
    setLoading(true)
    try {
      const data = await getRandomMeals(12)
      setMeals(data)
    } catch { setMeals([]) }
    setLoading(false)
  }

  const fetchSearch = async (q) => {
    setLoading(true)
    setActiveCategory(null)
    try {
      const data = await searchMeals(q)
      setMeals(data)
    } catch { setMeals([]) }
    setLoading(false)
  }

  const fetchCategory = async (cat) => {
    if (activeCategory === cat) { setActiveCategory(null); fetchDefault(); return }
    setActiveCategory(cat)
    setLoading(true)
    try {
      const data = await getMealsByCategory(cat)
      setMeals(data)
    } catch { setMeals([]) }
    setLoading(false)
  }

  const [localSearch, setLocalSearch] = useState('')
  const handleSearch = (e) => {
    e.preventDefault()
    if (!localSearch.trim()) return
    setSearchQ(localSearch.trim())
    fetchSearch(localSearch.trim())
  }

  return (
    <div className={styles.page}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroNoise} />
        <div className={styles.heroGlow} />
        <div className={styles.heroInner}>
          <div className={styles.heroTag}>
            <Flame size={14} className={styles.flameIcon} />
            <span>Free delivery on first order</span>
          </div>
          <h1 className={styles.heroTitle}>
            <span>Crave it.</span>
            <span className={styles.heroTicker} key={heroIdx}>
              {HERO_ITEMS[heroIdx]}
            </span>
            <span>We deliver.</span>
          </h1>
          <p className={styles.heroSub}>
            Thousands of dishes from top restaurants — delivered hot, fast, and fresh.
          </p>

          <form className={styles.heroSearch} onSubmit={handleSearch}>
            <Search size={20} className={styles.heroSearchIcon} />
            <input
              className={styles.heroSearchInput}
              placeholder="Search for pizza, sushi, tacos…"
              value={localSearch}
              onChange={e => setLocalSearch(e.target.value)}
              autoComplete="off"
            />
            <button type="submit" className={styles.heroSearchBtn}>Search</button>
          </form>

          <div className={styles.quickLinks}>
            {HERO_ITEMS.map(item => (
              <button
                key={item}
                className={styles.quickChip}
                onClick={() => { setLocalSearch(item.split(' ').slice(1).join(' ')); fetchSearch(item.split(' ').slice(1).join(' ')) }}
              >
                {item}
              </button>
            ))}
          </div>
        </div>

        {/* Floating food imagery */}
        <div className={styles.heroVisual}>
          <div className={styles.heroImgGrid}>
            {['pizza','burger','sushi','pasta','curry','tacos'].map((q, i) => (
              <div key={i} className={styles.heroImgCell} style={{ animationDelay: `${i*.1}s` }}>
                <img src={`https://www.themealdb.com/images/category/${q === 'burger' ? 'beef' : q === 'tacos' ? 'chicken' : q === 'curry' ? 'lamb' : q}.png`} alt={q} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <div className={styles.statsBar}>
        {[['10K+','Happy Customers'],['500+','Restaurant Partners'],['30 min','Avg Delivery'],['4.9★','App Rating']].map(([n, l]) => (
          <div key={l} className={styles.stat}>
            <strong>{n}</strong><span>{l}</span>
          </div>
        ))}
      </div>

      {/* Main content */}
      <div className={styles.content}>
        {/* Category filter */}
        <div className={styles.catScroll}>
          <button
            className={`${styles.catChip} ${!activeCategory ? styles.catActive : ''}`}
            onClick={() => { setActiveCategory(null); fetchDefault(); setSearchQ('') }}
          >All</button>
          {CATEGORIES_LIST.map(cat => (
            <button
              key={cat}
              className={`${styles.catChip} ${activeCategory === cat ? styles.catActive : ''}`}
              onClick={() => fetchCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Section header */}
        <div className={styles.sectionHead}>
          <div>
            <h2 className={styles.sectionTitle}>
              {searchQ ? `Results for "${searchQ}"` : activeCategory ? `${activeCategory} Dishes` : 'Popular Near You'}
            </h2>
            {!loading && <p className={styles.sectionSub}>{meals.length} dishes available</p>}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className={styles.grid}>
            {[...Array(8)].map((_, i) => (
              <div key={i} className={`${styles.skeletonCard} skeleton`} style={{ animationDelay: `${i*.04}s` }} />
            ))}
          </div>
        ) : meals.length === 0 ? (
          <div className={styles.empty}>
            <span>🍽️</span>
            <h3>No dishes found</h3>
            <p>Try a different search — pizza, burger, chicken?</p>
            <button onClick={fetchDefault} className={styles.emptyBtn}>Browse all</button>
          </div>
        ) : (
          <div className={styles.grid}>
            {meals.map((m, i) => <FoodCard key={m.id} meal={m} index={i} />)}
          </div>
        )}
      </div>
    </div>
  )
}
