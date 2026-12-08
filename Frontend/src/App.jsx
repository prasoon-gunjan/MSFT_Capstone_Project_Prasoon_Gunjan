import { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, LogIn, LogOut, UserRound, MapPin, Zap, PackageCheck, Menu, X } from 'lucide-react';
import HomePage from './components/HomePage';
import SignIn from './components/SignIn';
import SignUp from './components/SignUp';
import Cart from './components/Cart';
import OrderConfirmation from './components/OrderConfirmation';
import './App.css';

export const API = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const readSession = () => {
  try { return JSON.parse(localStorage.getItem('quickbasket-session') || 'null'); } catch { return null; }
};

function Shell() {
  const [session, setSession] = useState(readSession);
  const [cart, setCart] = useState(() => {
    try { return JSON.parse(localStorage.getItem('quickbasket-cart') || '[]'); } catch { return []; }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => { localStorage.setItem('quickbasket-cart', JSON.stringify(cart)); }, [cart]);
  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const onAuth = data => {
    const next = { token: data.token, user: data.user };
    localStorage.setItem('quickbasket-session', JSON.stringify(next));
    setSession(next);
    navigate('/');
  };
  const signOut = () => {
    localStorage.removeItem('quickbasket-session');
    setSession(null);
    setCart([]);
    navigate('/');
  };
  const protectedElement = element => session?.token ? element : <Navigate to="/signin" replace />;

  return <div className="app-shell">
    <header className="topbar">
      <div className="nav-inner">
        <Link className="brand" to="/"><span className="brand-mark"><Zap size={20} fill="currentColor" /></span><span>quick<span className="brand-accent">basket</span></span></Link>
        <div className="delivery-pill"><MapPin size={15}/><span>Delivering to</span><strong>{session?.user?.location ? `${session.user.location.x}, ${session.user.location.y}` : 'Demo location'}</strong></div>
        <button className="mobile-toggle icon-button" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">{mobileOpen ? <X/> : <Menu/>}</button>
        <nav className={mobileOpen ? 'nav-actions open' : 'nav-actions'}>
          <Link to="/" onClick={() => setMobileOpen(false)}>Shop</Link>
          {session?.token && <Link className="cart-nav" to="/cart" onClick={() => setMobileOpen(false)}><ShoppingBag size={17}/> Cart <span>{cartCount}</span></Link>}
          {session?.token ? <><span className="user-greeting"><UserRound size={16}/> {session.user?.name?.split(' ')[0]}</span><button className="nav-signin" onClick={signOut}><LogOut size={16}/> Sign out</button></> : <Link className="nav-signin" to="/signin"><LogIn size={16}/> Sign in</Link>}
        </nav>
      </div>
    </header>
    <main>
      <Routes>
        <Route path="/" element={<HomePage session={session} cart={cart} setCart={setCart}/>}/>
        <Route path="/signin" element={session?.token ? <Navigate to="/" replace/> : <SignIn onAuth={onAuth}/>}/>
        <Route path="/signup" element={session?.token ? <Navigate to="/" replace/> : <SignUp onAuth={onAuth}/>}/>
        <Route path="/cart" element={protectedElement(<Cart cart={cart} setCart={setCart} session={session}/>)} />
        <Route path="/order/:orderId" element={protectedElement(<OrderConfirmation session={session}/>)} />
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </main>
    <footer><div className="footer-inner"><span className="brand small"><span className="brand-mark"><Zap size={15} fill="currentColor"/></span>quick<span className="brand-accent">basket</span></span><span>Fresh essentials. Fast delivery. <PackageCheck size={15}/></span><span>Demo quick-commerce experience</span></div></footer>
  </div>;
}

export default function App() {
  return <BrowserRouter><Shell/></BrowserRouter>;
}
