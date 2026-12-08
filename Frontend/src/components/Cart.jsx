import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react';
import { API } from '../App';

const money = value => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(value);
export default function Cart({ cart, setCart, session }) {
  const [busy,setBusy]=useState(false); const [error,setError]=useState(''); const navigate=useNavigate();
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  const update=(id,delta)=>setCart(prev=>prev.map(item=>item._id===id?{...item,quantity:item.quantity+delta}:item).filter(item=>item.quantity>0));
  const checkout=async()=>{
    if(!cart.length)return;setBusy(true);setError('');
    try{
      const response=await fetch(`${API}/orders/checkout`,{method:'POST',headers:{'Content-Type':'application/json',Authorization:`Bearer ${session.token}`},body:JSON.stringify({items:cart.map(item=>({productId:item._id,quantity:item.quantity})),location:session.user?.location||{x:5,y:5}})});
      const data=await response.json();if(!response.ok)throw new Error(data.message||'Checkout failed.');
      setCart([]);navigate(`/order/${data.order._id}`,{state:{order:data.order}});
    }catch(err){setError(err.message);}finally{setBusy(false);}
  };
  return <div className="page-container cart-page"><div className="breadcrumb"><Link to="/"><ArrowLeft size={15}/> Continue shopping</Link></div><div className="section-heading"><div><span className="eyebrow">YOUR SELECTION</span><h2>Your basket</h2><p>Almost there. Your good stuff is waiting.</p></div></div>
    {!cart.length?<div className="empty-cart"><div className="empty-cart-icon"><ShoppingBag size={34}/></div><h3>Your basket is taking a little break</h3><p>Add a few favourites and they’ll show up here.</p><Link className="primary-button" to="/">Explore products <ArrowRight size={17}/></Link></div>:
    <div className="cart-layout"><div className="cart-items">{cart.map(item=><article className="cart-item" key={item._id}><img src={item.image} alt={item.name}/><div className="cart-item-info"><span className="product-category plain">{item.category}</span><h3>{item.name}</h3><p>{money(item.price)} each</p><div className="quantity-control"><button onClick={()=>update(item._id,-1)} aria-label="Decrease quantity"><Minus size={14}/></button><b>{item.quantity}</b><button onClick={()=>update(item._id,1)} aria-label="Increase quantity"><Plus size={14}/></button></div></div><div className="cart-item-total"><strong>{money(item.price*item.quantity)}</strong><button className="remove-button" onClick={()=>setCart(prev=>prev.filter(p=>p._id!==item._id))}><Trash2 size={16}/><span>Remove</span></button></div></article>)}</div>
      <aside className="order-summary"><span className="eyebrow">ORDER SUMMARY</span><h3>Almost yours</h3><div className="summary-line"><span>Items ({cart.reduce((s,i)=>s+i.quantity,0)})</span><strong>{money(subtotal)}</strong></div><div className="summary-line"><span>Delivery fee</span><strong className="free-label">FREE</strong></div><div className="summary-line"><span>Handling</span><strong>₹0</strong></div><div className="summary-total"><span>Total</span><strong>{money(subtotal)}</strong></div><p className="summary-note">Delivery time is estimated from your nearest warehouse and rider hotspot.</p>{error&&<div className="alert error">{error}</div>}<button className="primary-button full" onClick={checkout} disabled={busy}>{busy?'Placing your order…':'Place order'} <ArrowRight size={17}/></button><div className="secure-note">🔒 Secure demo checkout</div></aside>
    </div>}
  </div>;
}
