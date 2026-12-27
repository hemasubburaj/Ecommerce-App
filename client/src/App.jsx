import "./royal-header-footer.css";
import "./royal-luxury.css";
import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout, Spinner, Empty } from './components';
import { Link } from 'react-router-dom';
import Home from './pages/Home';
import About from './pages/About';
const Shop = lazy(() => import('./pages/Shop'));
const CollectionPage = lazy(() => import('./pages/Shop').then((m) => ({ default: m.CollectionPage })));
const Product = lazy(() => import('./pages/Product'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const Login = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Login })));
const Forgot = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Forgot })));
const Reset = lazy(() => import('./pages/Auth').then((m) => ({ default: m.Reset })));
const Account = lazy(() => import('./pages/Account'));
const OrderDetail = lazy(() => import('./pages/Track').then((m) => ({ default: m.OrderDetail })));
const Policy = lazy(() => import('./pages/Account').then((m) => ({ default: m.Policy })));
const Admin = lazy(() => import('./pages/Admin'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const Track = lazy(() => import('./pages/Track'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const ComboPage = lazy(() => import('./pages/ComboPage'));
const Combos = lazy(() => import('./pages/ComboPage').then((m) => ({ default: m.Combos })));

export default function App() {
  return (
    <Suspense fallback={<Spinner />}>
      <Routes>
        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin/*" element={<Admin />} caseSensitive={false} />
        <Route element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="shop" element={<Shop />} />
          <Route path="category/:slug" element={<Shop />} />
          <Route path="brand/:brandSlug" element={<Shop />} />
          <Route path="collection/:id" element={<CollectionPage />} />
          <Route path="product/:slug" element={<Product />} />
          <Route path="combos" element={<Navigate to="/category/combos" replace />} />
          <Route path="combo/:id" element={<Navigate to="/category/combos" replace />} />
          <Route path="cart" element={<Cart />} />
          <Route path="checkout" element={<Checkout />} />
          <Route path="login" element={<Navigate to="/admin/login" replace />} />
          <Route path="track" element={<Track />} />
          <Route path="wishlist" element={<Wishlist />} />
          <Route path="register" element={<Navigate to="/" replace />} />
          <Route path="forgot" element={<Navigate to="/" replace />} />
          <Route path="reset/:token" element={<Navigate to="/" replace />} />
          <Route path="account" element={<Navigate to="/" replace />} />
          <Route path="order/:id" element={<OrderDetail />} />
          <Route path="page/:key" element={<Policy />} />
          <Route path="about" element={<About />} />
          
          <Route path="*" element={<Empty title="Page not found"><Link to="/" className="btn btn-primary">Back to home</Link></Empty>} />
        </Route>
      </Routes>
    </Suspense>
  );
}
