const BASE = 'https://www.themealdb.com/api/json/v1/1'

// Price generator based on meal name (deterministic)
const getPrice = (meal) => {
  const hash = [...(meal.idMeal || '123')].reduce((a, c) => a + c.charCodeAt(0), 0)
  return ((hash % 20) + 8).toFixed(2) // $8–$28
}

const getRating = (meal) => {
  const hash = [...(meal.idMeal || '1')].reduce((a, c) => a + c.charCodeAt(0), 0)
  return (3.5 + (hash % 15) / 10).toFixed(1) // 3.  5–5.0
}

const getReviews = (meal) => {
  const hash = [...(meal.idMeal || '1')].reduce((a, c) => a * 31 + c.charCodeAt(0), 1)
  return 50 + (Math.abs(hash) % 950)
}

const getDelivery = (meal) => {
  const t = [15, 20, 25, 30, 35, 40, 45]
  const hash = [...(meal.idMeal || '1')].reduce((a, c) => a + c.charCodeAt(0), 0)
  return t[hash % t.length]
}

const formatMeal = (m) => ({
  id: m.idMeal,
  name: m.strMeal,
  category: m.strCategory,
  area: m.strArea,
  image: m.strMealThumb,
  tags: m.strTags ? m.strTags.split(',').map(t => t.trim()).filter(Boolean) : [],
  instructions: m.strInstructions,
  youtube: m.strYoutube,
  price: parseFloat(getPrice(m)),
  rating: parseFloat(getRating(m)),
  reviews: getReviews(m),
  deliveryTime: getDelivery(m),
  ingredients: Array.from({ length: 20 }, (_, i) => ({
    name: m[`strIngredient${i + 1}`],
    measure: m[`strMeasure${i + 1}`],
  })).filter(ing => ing.name && ing.name.trim()),
})

export const searchMeals = async (query) => {
  const res = await fetch(`${BASE}/search.php?s=${encodeURIComponent(query)}`)
  const data = await res.json()
  return (data.meals || []).map(formatMeal)
}

export const getMealById = async (id) => {
  const res = await fetch(`${BASE}/lookup.php?i=${id}`)
  const data = await res.json()
  return data.meals ? formatMeal(data.meals[0]) : null
}

export const getMealsByCategory = async (cat) => {
  const res = await fetch(`${BASE}/filter.php?c=${encodeURIComponent(cat)}`)
  const data = await res.json()
  const slim = (data.meals || []).slice(0, 12).map(m => ({
    id: m.idMeal, name: m.strMeal, image: m.strMealThumb,
    price: parseFloat(getPrice(m)), rating: parseFloat(getRating(m)),
    reviews: getReviews(m), deliveryTime: getDelivery(m),
    category: cat,
  }))
  return slim
}

export const getCategories = async () => {
  const res = await fetch(`${BASE}/categories.php`)
  const data = await res.json()
  return (data.categories || []).map(c => ({
    id: c.idCategory,
    name: c.strCategory,
    image: c.strCategoryThumb,
    description: c.strCategoryDescription,
  }))
}

export const getRandomMeals = async (count = 8) => {
  const queries = ['chicken', 'beef', 'pasta', 'salad', 'soup', 'fish', 'burger', 'pizza', 'curry', 'rice']
  const picked = queries.slice(0, Math.min(count, queries.length))
  const results = await Promise.allSettled(picked.map(q => searchMeals(q)))
  const all = []
  results.forEach(r => {
    if (r.status === 'fulfilled' && r.value.length) all.push(r.value[0])
  })
  return all.slice(0, count)
}

export const CATEGORIES_LIST = [
  'Beef','Chicken','Seafood','Vegetarian','Pasta','Dessert','Breakfast','Side'
]
