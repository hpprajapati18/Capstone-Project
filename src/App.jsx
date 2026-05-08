import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { CartProvider } from './context/CartContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Toast from './components/Toast'
import Home from './pages/Home'
import MealDetail from './pages/MealDetail'
import CartPage from './pages/CartPage'
import WishlistPage from './pages/WishlistPage'
import CheckoutPage from './pages/CheckoutPage'
import OrderSuccess from './pages/OrderSuccess'
import ChatPage from './pages/ChatPage'
import { useCart } from './context/CartContext'

function AppInner() {
  const { notification } = useCart()
  return (
    <>
      <Navbar />
      {notification && <Toast msg={notification.msg} type={notification.type} key={notification.id} />}
      <Routes>
        <Route path="/"          element={<Home />} />
        <Route path="/meal/:id"  element={<MealDetail />} />
        <Route path="/cart"      element={<CartPage />} />
        <Route path="/wishlist"  element={<WishlistPage />} />
        <Route path="/checkout"  element={<CheckoutPage />} />
        <Route path="/order-success" element={<OrderSuccess />} />
        <Route path="/chat"      element={<ChatPage />} />
      </Routes>
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <AppInner /> 
      </CartProvider>
    </BrowserRouter>
  )  
}
