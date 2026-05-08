import { Link } from 'react-router-dom'
import { Flame, Facebook, Twitter, Instagram, Mail, Phone, MapPin } from 'lucide-react'
import styles from './Footer.module.css'

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        {/* Main Content */}
        <div className={styles.content}>
          {/* Brand Section */}
          <div className={styles.section}>
            <div className={styles.brand}>
              <div className={styles.brandLogo}>
                <Flame size={24} />
              </div>
              <h3>SAVORA</h3>
            </div>
            <p className={styles.tagline}>
              Discover and order your favorite meals from around the world. Fresh, delicious, and delivered to you.
            </p>
            <div className={styles.socials}>
              <a href="#" aria-label="Facebook" className={styles.socialLink}>
                <Facebook size={20} />
              </a>
              <a href="#" aria-label="Twitter" className={styles.socialLink}>
                <Twitter size={20} />
              </a>
              <a href="#" aria-label="Instagram" className={styles.socialLink}>
                <Instagram size={20} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Quick Links</h4>
            <ul className={styles.linkList}>
              <li>
                <Link to="/">Menu</Link>
              </li>
              <li>
                <Link to="/cart">Cart</Link>
              </li>
              <li>
                <Link to="/wishlist">Wishlist</Link>
              </li>
              <li>
                <Link to="/chat">AI Chef</Link>
              </li>
            </ul>
          </div>

          {/* Support Links */}
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Support</h4>
            <ul className={styles.linkList}>
              <li>
                <a href="#about">About Us</a>
              </li>
              <li>
                <a href="#contact">Contact</a>
              </li>
              <li>
                <a href="#privacy">Privacy Policy</a>
              </li>
              <li>
                <a href="#terms">Terms of Service</a>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className={styles.section}>
            <h4 className={styles.sectionTitle}>Contact</h4>
            <div className={styles.contactItem}>
              <Mail size={18} />
              <a href="mailto:info@savora.com">info@savora.com</a>
            </div>
            <div className={styles.contactItem}>
              <Phone size={18} />
              <a href="tel:+1234567890">+1 (234) 567-890</a>
            </div>
            <div className={styles.contactItem}>
              <MapPin size={18} />
              <span>123 Food Street, Culinary City</span>
            </div>
          </div>
        </div>

        {/* Bottom Section */}
        <div className={styles.bottom}>
          <div className={styles.divider}></div>
          <div className={styles.copyright}>
            <p>&copy; {currentYear} SAVORA. All rights reserved.</p>
            <div className={styles.legalLinks}>
              <a href="#privacy">Privacy</a>
              <span>•</span>
              <a href="#terms">Terms</a>
              <span>•</span>
              <a href="#cookies">Cookies</a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
