import { Routes, Route, useLocation } from 'react-router-dom';
import Header from './components/Header.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import Home from './pages/Home.jsx';
import Shop from './pages/Shop.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import About from './pages/About.jsx';
import Checkout from './pages/Checkout.jsx';
import OrderSuccess from './pages/OrderSuccess.jsx';
import AdminLogin from './pages/AdminLogin.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';

const ADMIN_PATHS = ['/pii-hq-7x3k', '/pii-hq-7x3k/dashboard'];

export default function App() {
  const location = useLocation();
  const isHome = location.pathname === '/';
  const isAdmin = ADMIN_PATHS.some((p) => location.pathname.startsWith(p));

  return (
    <div className="relative min-h-screen">
      {!isHome && !isAdmin && <Header />}

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />

        {/* Admin — hidden URL */}
        <Route path="/pii-hq-7x3k" element={<AdminLogin />} />
        <Route path="/pii-hq-7x3k/dashboard" element={<AdminDashboard />} />

        <Route path="*" element={<Home />} />
      </Routes>

      {!isAdmin && <CartDrawer />}
    </div>
  );
}
