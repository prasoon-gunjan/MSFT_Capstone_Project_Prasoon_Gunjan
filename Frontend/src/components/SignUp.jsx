import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { API } from '../App';

export default function SignUp({ onAuth }) {
  const [form,setForm]=useState({name:'',email:'',password:'',x:5,y:5});
  const [show,setShow]=useState(false); const [error,setError]=useState(''); const [busy,setBusy]=useState(false);
  const submit=async e=>{e.preventDefault();setError('');setBusy(true);try{
    const response=await fetch(`${API}/auth/signup`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(form)});
    const data=await response.json();if(!response.ok)throw new Error(data.message||'Unable to create account.');onAuth(data);
  }catch(err){setError(err.message);}finally{setBusy(false);}};
  return <section className="auth-wrap signup-wrap"><div className="auth-visual"><div className="auth-visual-content"><span className="eyebrow light">A LITTLE MORE CONVENIENCE</span><h1>Make room for the good stuff.</h1><p>Create your account and let your neighbourhood essentials come to you.</p><div className="floating-note">🥑 Fresh picks, happy days</div></div></div>
    <div className="auth-form-panel"><div className="auth-form"><span className="eyebrow">JOIN THE NEIGHBOURHOOD</span><h2>Create your account</h2><p className="muted">It only takes a minute.</p>
      <form onSubmit={submit}><label>Full name<input placeholder="Your name" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required/></label>
      <label>Email address<input type="email" placeholder="you@example.com" value={form.email} onChange={e=>setForm({...form,email:e.target.value})} required/></label>
      <label>Password<div className="password-field"><input type={show?'text':'password'} placeholder="At least 6 characters" minLength="6" value={form.password} onChange={e=>setForm({...form,password:e.target.value})} required/><button type="button" onClick={()=>setShow(!show)}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></label>
      <div className="coordinate-fields"><label>Delivery X<input type="number" step="any" value={form.x} onChange={e=>setForm({...form,x:e.target.value})}/></label><label>Delivery Y<input type="number" step="any" value={form.y} onChange={e=>setForm({...form,y:e.target.value})}/></label></div>
      <p className="field-hint">Enter demo map coordinates for warehouse selection. You can update these later.</p>
      {error&&<div className="alert error">{error}</div>}<button className="primary-button full" disabled={busy}>{busy?'Creating account…':'Create account'} <ArrowRight size={17}/></button></form>
      <p className="auth-switch">Already have an account? <Link to="/signin">Sign in</Link></p>
    </div></div>
  </section>;
}
