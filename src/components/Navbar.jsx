import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ShoppingCart, Heart, Search, UtensilsCrossed, MessageCircle, Menu, X, Flame } from 'lucide-react'
import { useCart } from '../context/CartContext'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { cartCount, wishlist } = useCart()
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const [query, setQuery] = useState('')
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => setMenuOpen(false), [location])

  const handleSearch = (e) => {
    e.preventDefault()
    if (!query.trim()) return
    navigate(`/?search=${encodeURIComponent(query.trim())}`)
    setSearchOpen(false)
    setQuery('')
  }

  const isActive = (path) => location.pathname === path

  const handleSmoothScroll = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    setMenuOpen(false)
  }

  return (
    <>
      <nav className={`${styles.nav} ${scrolled ? styles.scrolled : ''}`}>
        <div className={styles.inner}>
          {/* Logo */}
          <Link to="/" className={styles.logo} onClick={handleSmoothScroll}>
            <div className={styles.logoIcon}><Flame size={18} /></div>
            <span>SAVORA</span>
          </Link>

          {/* Center links */}
          <div className={styles.links}>
            <Link to="/" className={`${styles.link} ${isActive('/') ? styles.active : ''}`} onClick={handleSmoothScroll}>Menu</Link>
            <Link to="/chat" className={`${styles.link} ${isActive('/chat') ? styles.active : ''}`} onClick={handleSmoothScroll}>
              <MessageCircle size={14} />AI Chef
            </Link>
          </div>

          {/* Right actions */}
          <div className={styles.actions}>
            <button className={styles.iconBtn} onClick={() => setSearchOpen(s => !s)} title="Search">
              <Search size={19} strokeWidth={1.8} />
            </button>

            <Link to="/wishlist" className={styles.iconBtn} title="Wishlist" onClick={handleSmoothScroll}>
              <Heart size={19} strokeWidth={1.8} />
              {wishlist.length > 0 && <span className={styles.badge}>{wishlist.length}</span>}
            </Link>

            <Link to="/cart" className={`${styles.iconBtn} ${styles.cartBtn}`} onClick={handleSmoothScroll}>
              <ShoppingCart size={19} strokeWidth={1.8} />
              {cartCount > 0 && <span className={`${styles.badge} ${styles.fireBadge}`}>{cartCount}</span>}
              <span className={styles.cartLabel}>Cart</span>
            </Link>

            <button className={styles.menuBtn} onClick={() => setMenuOpen(o => !o)}>
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Search bar */}
        {searchOpen && (
          <form className={styles.searchBar} onSubmit={handleSearch}>
            <Search size={16} className={styles.searchIcon} />
            <input
              autoFocus
              className={styles.searchInput}
              placeholder="Search pizza, burger, sushi…"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <button type="button" className={styles.searchClose} onClick={() => setSearchOpen(false)}>
              <X size={16} />
            </button>
          </form>
        )}
      </nav>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className={styles.drawer}>
          <Link to="/"         className={styles.drawerLink} onClick={handleSmoothScroll}>🍽 Menu</Link>
          <Link to="/chat"     className={styles.drawerLink} onClick={handleSmoothScroll}>🤖 AI Chef</Link>
          <Link to="/wishlist" className={styles.drawerLink} onClick={handleSmoothScroll}>❤️ Wishlist ({wishlist.length})</Link>
          <Link to="/cart"     className={styles.drawerLink} onClick={handleSmoothScroll}>🛒 Cart ({cartCount})</Link>
        </div>
      )}
    </>
  )
}
