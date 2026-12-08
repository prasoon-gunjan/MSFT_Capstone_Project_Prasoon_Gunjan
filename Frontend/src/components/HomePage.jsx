import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Minus, Sparkles, Clock3, ShieldCheck, Search, ShoppingBag } from 'lucide-react';
import { API } from '../App';

const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
function ProductCard({ product, cart, setCart }) {
  const current = cart.find(item=>item._id===product._id)?.quantity || 0;
  const add = () => setCart(prev => {
    const found=prev.find(item=>item._id===product._id);
    return found?prev.map(item=>item._id===product._id?{...item,quantity:item.quantity+1}:item):[...prev,{...product,quantity:1}];
  });
  const change = delta => setCart(prev=>prev.map(item=>item._id===product._id?{...item,quantity:item.quantity+delta}:item).filter(item=>item.quantity>0));
  return <article className="product-card"><div className="product-image-wrap"><img src={product.image || 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=600'} alt={product.name} loading="lazy"/><span className="product-category">{product.category}</span></div><div className="product-info"><h3>{product.name}</h3><p>{product.description}</p><div className="product-buy-row"><strong>{money(product.price)}</strong>{current ? <div className="quantity-control"><button onClick={()=>change(-1)} aria-label="Decrease quantity"><Minus size={14}/></button><b>{current}</b><button onClick={()=>change(1)} aria-label="Increase quantity"><Plus size={14}/></button></div>:<button className="add-button" onClick={add}><Plus size={15}/> Add</button>}</div></div></article>;
}

export default function HomePage({ session, cart, setCart }) {
  const [products,setProducts]=useState([]); const [recommendations,setRecommendations]=useState([]);
  const [search,setSearch]=useState(''); const [category,setCategory]=useState('All'); const [error,setError]=useState('');
  useEffect(()=>{fetch(`${API}/orders/products`).then(r=>r.json()).then(d=>setProducts(d.products||[])).catch(()=>setError('Could not load products. Please check that the backend is running.'));},[]);
  useEffect(()=>{if(!session?.token){setRecommendations([]);return;}fetch(`${API}/recommendations`,{headers:{Authorization:`Bearer ${session.token}`}}).then(r=>r.ok?r.json():{recommendations:[]}).then(d=>setRecommendations(d.recommendations||[])).catch(()=>setRecommendations([]));},[session?.token]);
  const categories=useMemo(()=>['All',...new Set(products.map(p=>p.category))],[products]);
  const visible=products.filter(p=>(category==='All'||p.category===category)&&`${p.name} ${p.description} ${p.category}`.toLowerCase().includes(search.toLowerCase()));
  const cartCount=cart.reduce((s,i)=>s+i.quantity,0);
  return <div className="page-container home-page">
    <section className="hero"><div className="hero-copy"><span className="eyebrow light"><span className="pulse-dot"/> YOUR NEIGHBOURHOOD, ON SPEED DIAL</span><h1>Good things.<br/><em>Right on time.</em></h1><p>From last-minute cravings to everyday must-haves — your favourites are just around the corner.</p><a className="hero-cta" href="#shop">Shop the essentials <ArrowRight size={17}/></a><div className="hero-benefits"><span><Clock3 size={16}/> Quick delivery</span><span><ShieldCheck size={16}/> Quality checked</span></div></div><div className="hero-art"><div className="hero-blob"></div><img src="https://images.unsplash.com/photo-1542838132-92c53300491e?w=900" alt="Fresh vegetables and grocery essentials"/><div className="hero-delivery-card"><span className="delivery-icon">🛵</span><span><strong>At your door, soon</strong><small>Fast neighbourhood delivery</small></span></div><div className="hero-fresh-tag">FRESH<br/>EVERY DAY</div></div></section>
    <section className="benefit-strip"><div><span className="benefit-icon">⚡</span><span><strong>Quick & easy</strong><small>Less waiting, more living</small></span></div><div><span className="benefit-icon">🥬</span><span><strong>Fresh finds</strong><small>Picked with care</small></span></div><div><span className="benefit-icon">🛍️</span><span><strong>Everyday value</strong><small>Little joys, fair prices</small></span></div></section>
    {session?.token&&recommendations.length>0&&<section className="recommend-section"><div className="section-heading"><div><span className="eyebrow">PICKED FOR YOU</span><h2><Sparkles size={22}/> Your smart picks</h2><p>Suggestions based on your shopping history and what’s in stock.</p></div></div><div className="product-grid recommendation-grid">{recommendations.map(p=><ProductCard key={p._id} product={p} cart={cart} setCart={setCart}/>)}</div></section>}
    <section id="shop" className="shop-section"><div className="section-heading shop-heading"><div><span className="eyebrow">THE GOOD STUFF</span><h2>Shop your favourites</h2><p>All the everyday essentials, in one happy place.</p></div><div className="search-box"><Search size={17}/><input placeholder="Find something good…" value={search} onChange={e=>setSearch(e.target.value)}/></div></div>
      <div className="category-tabs">{categories.map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div>
      {error&&<div className="alert error">{error}</div>}
      {visible.length?<div className="product-grid">{visible.map(p=><ProductCard key={p._id} product={p} cart={cart} setCart={setCart}/>)}</div>:<div className="empty-state"><ShoppingBag size={30}/><h3>No products found</h3><p>Try another search or category.</p></div>}
    </section>
    <section className="bottom-banner"><div><span className="eyebrow light">THE EASY WAY TO STOCK UP</span><h2>One less thing<br/>on your to-do list.</h2><p>Build your basket and get back to what matters.</p></div><div className="banner-emoji">🧺</div>{cartCount>0&&<Link to="/cart" className="banner-link">View your basket ({cartCount}) <ArrowRight size={17}/></Link>}</section>
  </div>;
}
