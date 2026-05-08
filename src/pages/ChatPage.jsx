import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Send, Bot, User, ShoppingCart, Heart, Search,
  Sparkles, X, ChefHat, Flame, Loader2, Mic, Volume2, RotateCcw
} from 'lucide-react'
import { useCart } from '../context/CartContext'
import { searchMeals } from '../utils/mealdb'
import styles from './ChatPage.module.css'

/* ─── Gemini API config ──────────────────────────────────────── */
const GEMINI_KEY = import.meta.env.VITE_GEMINI_KEY || ''
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_KEY}`

const SYSTEM_CONTEXT = `You are ARIA — Savora's expert AI food assistant. You're warm, knowledgeable, witty, and passionate about food.

Your role:
- Recommend dishes from our menu based on cravings, diet, mood, occasion
- Answer food questions: recipes, nutrition, cuisine origins, cooking tips
- Help users decide what to order
- Act on order intents: if user wants to buy/order/add to cart, extract the dish name

IMPORTANT — at the end of your response, append a JSON action block (hidden from display):
{"action":"none"}  — for general chat
{"action":"search","query":"pizza"}  — when user asks to find/browse dishes
{"action":"add_cart","query":"butter chicken"}  — when user wants to order/buy/add to cart
{"action":"add_wish","query":"tiramisu"}  — when user wants to save/wishlist

Rules:
- Be concise (under 120 words for answers), vibrant, and helpful
- Use food emojis tastefully
- If someone asks for nutrition, give rough estimates
- Never make up menu items — rely on what TheMealDB has
- Cuisine coverage: Italian, Indian, Chinese, Mexican, American, British, Japanese, French and more
- Always include the JSON action at the very end, on its own line`

/* ─── Quick prompts ──────────────────────────────────────────── */
const QUICK = [
  { icon: '🍕', text: 'Recommend pizza dishes' },
  { icon: '🥗', text: "What's healthy and light?" },
  { icon: '🌶️', text: 'Show me spicy food' },
  { icon: '🍰', text: 'I want something sweet' },
  { icon: '🍔', text: 'Add burger to my cart' },
  { icon: '🌍', text: 'Surprise me with world cuisine' },
]

export default function ChatPage() {
  const { addToCart, toggleWishlist } = useCart()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([
    {
      id: 0, role: 'assistant',
      text: `Hey! 👋 I'm **ARIA**, your personal food guide at Savora.\n\nI can help you discover amazing dishes, answer food questions, and even add items to your cart. What are you craving today? 🍽️`,
      time: new Date(), results: []
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [searching, setSearching] = useState(false)
  const [history, setHistory] = useState([])
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  /* ── Parse action from Gemini response ── */
  const parseAction = (raw) => {
    try {
      const match = raw.match(/\{[\s\S]*?"action"[\s\S]*?\}/)
      if (match) {
        const action = JSON.parse(match[0])
        const clean = raw.replace(match[0], '').trim()
        return { action, clean }
      }
    } catch {}
    return { action: { action: 'none' }, clean: raw }
  }

  /* ── Execute actions ── */
  const executeAction = async (action) => {
    if (action.action === 'none') return []
    setSearching(true)
    try {
      if (action.action === 'search' || action.action === 'add_cart' || action.action === 'add_wish') {
        const meals = await searchMeals(action.query || '')
        if (action.action === 'add_cart' && meals.length > 0) {
          addToCart(meals[0])
        }
        if (action.action === 'add_wish' && meals.length > 0) {
          toggleWishlist(meals[0])
        }
        setSearching(false)
        return meals.slice(0, 4)
      }
    } catch {}
    setSearching(false)
    return []
  }

  /* ── Call Gemini ── */
  const callGemini = async (userMsg) => {
    const newHist = [...history, { role: 'user', parts: [{ text: userMsg }] }]

    // If no API key, use smart fallback
    if (!GEMINI_KEY) {
      return smartFallback(userMsg)
    }

    const body = {
      system_instruction: { parts: [{ text: SYSTEM_CONTEXT }] },
      contents: newHist,
      generationConfig: { temperature: 0.8, maxOutputTokens: 400 }
    }

    try {
      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      })
      if (!res.ok) throw new Error('API error')
      const data = await res.json()
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text || smartFallback(userMsg)
      setHistory([...newHist, { role: 'model', parts: [{ text }] }])
      return text
    } catch {
      return smartFallback(userMsg)
    }
  }

  /* ── Smart fallback (no key needed) ── */
  const smartFallback = (msg) => {
    const m = msg.toLowerCase()
    if (m.includes('pizza'))  return `Great choice! 🍕 Pizza is one of our most loved dishes. We have classic Margherita, spicy Pepperoni, and gourmet varieties. Our stone-baked crusts are crispy outside and chewy inside — pure perfection!\n{"action":"search","query":"pizza"}`
    if (m.includes('burger')) return `Burgers incoming! 🍔 Our beef burgers are made with 100% fresh meat, topped with melted cheese and crispy lettuce. Whether you like it classic or loaded, we've got you covered.\n{"action":"search","query":"burger"}`
    if (m.includes('sushi') || m.includes('japanese')) return `Sushi lovers rejoice! 🍣 Our Japanese selection features fresh nigiri, signature rolls, and miso soup. Light, healthy, and absolutely delicious.\n{"action":"search","query":"sushi"}`
    if (m.includes('healthy') || m.includes('salad') || m.includes('light')) return `Looking after yourself? 🥗 Great choice! Our salads are made with farm-fresh ingredients — think quinoa bowls, Caesar classics, and vibrant Mediterranean wraps. Low calorie, high flavour!\n{"action":"search","query":"salad"}`
    if (m.includes('spicy') || m.includes('hot')) return `Ooh, you like it hot! 🌶️🔥 We've got fiery Indian curries, spicy Thai stir-fries, and Szechuan dishes that'll make your taste buds dance. Ready for the heat?\n{"action":"search","query":"spicy chicken"}`
    if (m.includes('sweet') || m.includes('dessert') || m.includes('chocolate')) return `Saving the best for last! 🍰 Our desserts range from rich chocolate lava cake to delicate French crêpes and creamy tiramisu. Pure indulgence!\n{"action":"search","query":"dessert"}`
    if (m.includes('indian') || m.includes('curry')) return `Namaste! 🙏 Indian cuisine at its finest — aromatic curries, fluffy naan, and rich biryanis cooked with traditional spices. Let the flavours take you on a journey!\n{"action":"search","query":"chicken curry"}`
    if (m.includes('pasta') || m.includes('italian')) return `Mamma mia! 🍝 Our Italian pasta dishes are made fresh daily. Creamy carbonara, rich bolognese, or light aglio e olio — which speaks to your soul?\n{"action":"search","query":"pasta"}`
    if (m.includes('add') && (m.includes('cart') || m.includes('order') || m.includes('buy'))) {
      const foods = ['pizza','burger','pasta','curry','sushi','salad','chicken','beef']
      const found = foods.find(f => m.includes(f)) || 'chicken'
      return `Adding that to your cart right away! 🛒 Your ${found} will be ready fresh and hot. Want to head to checkout when you're ready?\n{"action":"add_cart","query":"${found}"}`
    }
    if (m.includes('hello') || m.includes('hi') || m.includes('hey')) return `Hey there! 😄 So great to have you here. I'm ARIA, your food genie! Just tell me what you're in the mood for and I'll work my magic. Hungry for something specific? 🍽️\n{"action":"none"}`
    if (m.includes('recommend') || m.includes('suggest') || m.includes('what')) return `Let me be your food guide today! 🌟 Based on what's popular right now, I'd suggest trying our Butter Chicken (creamy & aromatic), Classic Beef Burger (juicy & satisfying), or Margherita Pizza (timeless & perfect). Which sounds good?\n{"action":"search","query":"popular food"}`
    if (m.includes('chinese')) return `Chinese flavours incoming! 🥢 From dim sum to Kung Pao chicken and sweet & sour pork — our Chinese selection is authentic and absolutely mouth-watering.\n{"action":"search","query":"chinese"}`
    return `Great question! 😊 As your food guide, I'd love to help you discover something amazing. Whether you're after comfort food, something exotic, or a light bite — just tell me more about your mood and I'll find the perfect dish for you! 🍽️\n{"action":"search","query":"popular"}`
  }

  /* ── Send message ── */
  const sendMessage = async (text) => {
    const msg = (text || input).trim()
    if (!msg || loading) return
    setInput('')
    const userMsg = { id: Date.now(), role: 'user', text: msg, time: new Date(), results: [] }
    setMessages(prev => [...prev, userMsg])
    setLoading(true)

    try {
      const raw = await callGemini(msg)
      const { action, clean } = parseAction(raw)
      const results = await executeAction(action)

      const assistantMsg = {
        id: Date.now() + 1, role: 'assistant',
        text: clean, time: new Date(), results,
        actionType: action.action
      }
      setMessages(prev => [...prev, assistantMsg])
    } catch {
      setMessages(prev => [...prev, {
        id: Date.now() + 1, role: 'assistant',
        text: "Hmm, something went wrong on my end. 😅 Let me try again — what were you looking for?",
        time: new Date(), results: []
      }])
    }
    setLoading(false)
  }

  const formatText = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>')
  }

  const resetChat = () => {
    setMessages([{
      id: 0, role: 'assistant',
      text: `Chat reset! 🔄 I'm ARIA, ready to help you discover amazing food. What are you craving? 🍽️`,
      time: new Date(), results: []
    }])
    setHistory([])
  }

  return (
    <div className={styles.page}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles.sideHead}>
          <div className={styles.ariaAvatar}><Sparkles size={20} /></div>
          <div>
            <h2 className={styles.ariaName}>ARIA</h2>
            <p className={styles.ariaRole}>AI Food Assistant</p>
          </div>
        </div>

        <div className={styles.sideSection}>
          <p className={styles.sideLabel}>Capabilities</p>
          {[
            ['🍽️', 'Food Recommendations'],
            ['🛒', 'Add to Cart via Chat'],
            ['❤️', 'Save to Wishlist'],
            ['👨‍🍳', 'Recipe & Cooking Tips'],
            ['🌍', 'World Cuisines Explorer'],
            ['🥗', 'Nutrition Guidance'],
          ].map(([e, l]) => (
            <div key={l} className={styles.capability}><span>{e}</span><p>{l}</p></div>
          ))}
        </div>

        <div className={styles.sideSection}>
          <p className={styles.sideLabel}>Try Asking</p>
          {QUICK.map(q => (
            <button
              key={q.text}
              className={styles.quickBtn}
              onClick={() => sendMessage(q.text)}
            >
              <span>{q.icon}</span> {q.text}
            </button>
          ))}
        </div>
      </aside>

      {/* Chat area */}
      <div className={styles.chatArea}>
        {/* Header */}
        <div className={styles.chatHeader}>
          <div className={styles.chatHeaderLeft}>
            <div className={styles.headerAvatar}><Sparkles size={16} /></div>
            <div>
              <strong>ARIA</strong>
              <span className={styles.onlineStatus}><span className={styles.dot} />Online</span>
            </div>
          </div>
          <div className={styles.headerActions}>
            <button className={styles.headerBtn} onClick={resetChat} title="Reset chat"><RotateCcw size={16} /></button>
            <Link to="/" className={styles.headerBtn} title="Back to menu"><X size={16} /></Link>
          </div>
        </div>

        {/* Messages */}
        <div className={styles.messages}>
          {messages.map((msg) => (
            <div key={msg.id} className={`${styles.msgRow} ${msg.role === 'user' ? styles.userRow : styles.botRow}`}>
              {msg.role === 'assistant' && (
                <div className={styles.msgAvatar}><Bot size={15} /></div>
              )}

              <div className={`${styles.bubble} ${msg.role === 'user' ? styles.userBubble : styles.botBubble}`}>
                <div
                  className={styles.bubbleText}
                  dangerouslySetInnerHTML={{ __html: formatText(msg.text) }}
                />

                {/* Action indicator */}
                {msg.actionType === 'add_cart' && msg.results.length > 0 && (
                  <div className={styles.actionTag}><ShoppingCart size={12} /> Added to cart!</div>
                )}
                {msg.actionType === 'add_wish' && msg.results.length > 0 && (
                  <div className={`${styles.actionTag} ${styles.wishTag}`}><Heart size={12} /> Saved to wishlist!</div>
                )}

                {/* Search results grid */}
                {msg.results && msg.results.length > 0 && (
                  <div className={styles.resultsGrid}>
                    {msg.results.map(meal => (
                      <MealChip key={meal.id} meal={meal} onAdd={() => addToCart(meal)} onWish={() => toggleWishlist(meal)} />
                    ))}
                  </div>
                )}

                <span className={styles.msgTime}>
                  {msg.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>

              {msg.role === 'user' && (
                <div className={`${styles.msgAvatar} ${styles.userAvatar}`}><User size={15} /></div>
              )}
            </div>
          ))}

          {/* Loading */}
          {loading && (
            <div className={`${styles.msgRow} ${styles.botRow}`}>
              <div className={styles.msgAvatar}><Bot size={15} /></div>
              <div className={`${styles.bubble} ${styles.botBubble} ${styles.typingBubble}`}>
                <span className={styles.dot2} /><span className={styles.dot2} /><span className={styles.dot2} />
              </div>
            </div>
          )}

          {searching && (
            <div className={styles.searchingBar}>
              <Loader2 size={14} className="spin" /> Searching menu…
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Quick prompts */}
        {messages.length <= 2 && (
          <div className={styles.quickRow}>
            {QUICK.map(q => (
              <button key={q.text} className={styles.quickChip} onClick={() => sendMessage(q.text)}>
                {q.icon} {q.text}
              </button>
            ))}
          </div>
        )}

        {/* Input bar */}
        <div className={styles.inputBar}>
          <div className={styles.inputWrap}>
            <input
              ref={inputRef}
              className={styles.input}
              placeholder="Ask me anything about food…"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              disabled={loading}
            />
            <button
              className={`${styles.sendBtn} ${input.trim() ? styles.sendActive : ''}`}
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
            >
              {loading ? <Loader2 size={17} className="spin" /> : <Send size={17} />}
            </button>
          </div>
          {!GEMINI_KEY && (
            <p className={styles.apiNote}>
              ⚡ Running in smart fallback mode — set <code>VITE_GEMINI_KEY</code> in .env for full AI power
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

/* ── Meal chip component ── */
function MealChip({ meal, onAdd, onWish }) {
  const [added, setAdded] = useState(false)
  const navigate = useNavigate()

  const handleAdd = (e) => {
    e.stopPropagation()
    onAdd()
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <div className={styles.mealChip} onClick={() => navigate(`/meal/${meal.id}`)}>
      <img src={meal.image} alt={meal.name} className={styles.chipImg} />
      <div className={styles.chipInfo}>
        <p className={styles.chipName}>{meal.name}</p>
        <span className={styles.chipPrice}>${meal.price?.toFixed(2)}</span>
      </div>
      <button
        className={`${styles.chipAdd} ${added ? styles.chipAdded : ''}`}
        onClick={handleAdd}
        title="Add to cart"
      >
        {added ? '✓' : '+'}
      </button>
    </div>
  )
}
