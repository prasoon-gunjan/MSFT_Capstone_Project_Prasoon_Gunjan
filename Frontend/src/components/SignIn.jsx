import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, ShoppingBasket } from 'lucide-react';
import { API } from '../App';

export default function SignIn({ onAuth }) {
  const [form, setForm] = useState({ email: '', password: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async event => {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const response = await fetch(`${API}/auth/signin`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to sign in.');
      onAuth(data);
    } catch (err) { setError(err.message); } finally { setBusy(false); }
  };
  return <section className="auth-wrap">
    <div className="auth-visual"><div className="auth-visual-content"><span className="eyebrow light">GOOD FOOD, GOOD MOOD</span><h1>Your everyday essentials, just a few taps away.</h1><p>Shop the little things that make every day better. We’ll get them to your door in a flash.</p><div className="auth-stat"><ShoppingBasket/><span><strong>Fast, fresh & fuss-free</strong><small>Your neighbourhood store, online.</small></span></div></div></div>
    <div className="auth-form-panel"><div className="auth-form"><span className="eyebrow">WELCOME BACK</span><h2>Sign in to QuickBasket</h2><p className="muted">Pick up right where you left off.</p>
      <form onSubmit={submit}><label>Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></label>
      <label>Password<div className="password-field"><input type={show?'text':'password'} autoComplete="current-password" placeholder="Enter your password" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/><button type="button" onClick={()=>setShow(!show)} aria-label="Toggle password visibility">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
      {error && <div className="alert error">{error}</div>}<button className="primary-button full" disabled={busy}>{busy?'Signing in…':'Sign in'} <ArrowRight size={17}/></button></form>
      <p className="auth-switch">New to QuickBasket? <Link to="/signup">Create an account</Link></p>
    </div></div>
  </section>;
}
