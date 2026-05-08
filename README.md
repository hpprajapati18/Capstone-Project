# 🔥 Savora — Premium AI Food Delivery App

A production-grade food delivery web app built with **Vite + React**, powered by the **TheMealDB API** and **Google Gemini AI**.

---

## 🚀 Quick Start

```bash
# 1. Unzip and enter the project
cd savora

# 2. Install dependencies
npm install

# 3. Set up environment
cp .env.example .env
# Edit .env and add your Gemini API key

# 4. Start dev server
npm run dev

# 5. Open http://localhost:5173
```

---

## 🔑 Getting a Gemini API Key (FREE)

1. Visit https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Click **"Create API Key"**
4. Copy key into `.env` as `VITE_GEMINI_KEY=...`

> **No key?** The app still works with a smart fallback AI mode!

---

## 📦 Features

| Feature | Status |
|---------|--------|
| Browse food by category | ✅ |
| Search via TheMealDB API | ✅ |
| Food detail page | ✅ |
| Add to cart | ✅ |
| Wishlist | ✅ |
| Coupon codes (SAVORA15) | ✅ |
| Delivery address form | ✅ |
| COD payment | ✅ |
| Card payment form | ✅ |
| Order success + tracking | ✅ |
| AI chatbot (ARIA) | ✅ |
| Cart via chat | ✅ |
| Wishlist via chat | ✅ |
| localStorage persistence | ✅ |
| Toast notifications | ✅ |
| Fully responsive | ✅ |

---

## 🏗️ Project Structure

```
src/
├── components/
│   ├── Navbar.jsx         # Sticky nav with cart/wishlist badges
│   ├── FoodCard.jsx       # Animated food card
│   └── Toast.jsx          # Notification toasts
├── context/
│   └── CartContext.jsx    # Cart + wishlist state (localStorage)
├── pages/
│   ├── Home.jsx           # Hero + browse + search
│   ├── MealDetail.jsx     # Full dish detail + add to cart
│   ├── CartPage.jsx       # Cart items + coupon
│   ├── CheckoutPage.jsx   # Address + payment multi-step
│   ├── OrderSuccess.jsx   # Confirmation + live tracker
│   ├── WishlistPage.jsx   # Saved dishes
│   └── ChatPage.jsx       # ARIA AI chatbot
├── utils/
│   └── mealdb.js          # TheMealDB API helpers
└── App.jsx                # Router
```

---

## 🎨 Design

- **Dark theme** with fire-orange accents
- **Bebas Neue** display font + **DM Sans** body
- Smooth animations, hover effects, skeleton loaders
- Premium card design with overlays and micro-interactions

---

## 🔌 Backend Integration (Next Steps)

The frontend is ready for backend connection:

- Auth: Add JWT tokens to localStorage
- Orders: POST `/api/orders` on checkout
- User data: Replace localStorage with API calls
- Payments: Integrate Stripe/Razorpay SDK

---

## 📝 Coupon Code

Use **`SAVORA15`** at checkout for 15% off!
