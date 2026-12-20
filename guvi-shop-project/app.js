const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const API_BASE_URL="http://localhost:5000/api";
let authToken=localStorage.getItem('guvi_token')||'';

const seed=[
{id:1,name:'AirBeat Pro Wireless Earbuds',category:'Electronics',price:2499,old:3299,rating:4.8,reviews:126,image:'https://images.unsplash.com/photo-1606220945770-b5b6c2c55bf1?auto=format&fit=crop&w=700&q=85',tag:'BESTSELLER',desc:'Clear, balanced sound with a comfortable fit and all-day listening.'},
{id:2,name:'Nova X Smartphone 128GB',category:'Electronics',price:18999,old:21999,rating:4.7,reviews:89,image:'https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=700&q=85',tag:'TOP PICK',desc:'A bright display, smooth performance and a camera ready for every moment.'},
{id:3,name:'CamPro HD Digital Camera',category:'Electronics',price:12499,old:14999,rating:4.6,reviews:54,image:'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=700&q=85',tag:'SAVE 17%',desc:'Capture everyday adventures with crisp detail and easy controls.'},
{id:4,name:'Everyday Classic Sneakers',category:'Fashion',price:2199,old:2999,rating:4.5,reviews:203,image:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=85',tag:'POPULAR',desc:'Lightweight everyday sneakers with a cushioned sole.'},
{id:5,name:'Minimalist Analog Watch',category:'Accessories',price:1799,old:2499,rating:4.4,reviews:77,image:'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=700&q=85',tag:'NEW',desc:'A clean, versatile timepiece that pairs with almost anything.'},
{id:6,name:'Urban Carry Backpack',category:'Fashion',price:1599,old:1999,rating:4.6,reviews:112,image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=700&q=85',tag:'EVERYDAY',desc:'A roomy, durable backpack for classes, commutes and weekend plans.'},
{id:7,name:'Studio Wireless Headphones',category:'Electronics',price:3499,old:4299,rating:4.7,reviews:94,image:'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=700&q=85',tag:'DEAL',desc:'Comfortable over-ear headphones for music, calls and focus time.'},
{id:8,name:'Everyday Sunglasses',category:'Accessories',price:899,old:1299,rating:4.3,reviews:61,image:'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=85',tag:'UNDER ₹1K',desc:'A timeless frame for sunny days and everyday outfits.'}
];

let products=[],cart=load('guvi_cart',[]),orders=[],wishlist=load('guvi_wishlist',[]),user=load('guvi_user',null),adminTab='products',query='',category='All',sort='featured';

function load(k,f){try{const x=JSON.parse(localStorage.getItem(k));return x===null?structuredClone(f):x}catch{return structuredClone(f)}}
function save(){localStorage.setItem('guvi_cart',JSON.stringify(cart));localStorage.setItem('guvi_orders',JSON.stringify(orders));localStorage.setItem('guvi_wishlist',JSON.stringify(wishlist));localStorage.setItem('guvi_user',JSON.stringify(user));updateHeader()}
function money(n){return '₹'+Number(n||0).toLocaleString('en-IN')}
function toast(t){let e=$('#toast');if(!e){alert(t);return}e.textContent=t;e.classList.add('show');clearTimeout(window.toastTimer);window.toastTimer=setTimeout(()=>e.classList.remove('show'),2400)}
function updateHeader(){const c=$('#cartCount'),a=$('#accountLabel');if(c)c.textContent=cart.reduce((s,x)=>s+x.qty,0);if(a)a.textContent=user?user.name.split(' ')[0]:'Sign in'}
function escapeHtml(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function img(p){return `<img src="${escapeHtml(p.image||'')}" alt="${escapeHtml(p.name)}" loading="lazy" onerror="this.style.display='none'">`}
function card(p) {
  return `
    <article class="product-card">
      <div class="product-image">
        ${img(p)}
        <span class="tag">${escapeHtml(p.tag || p.category)}</span>

        <button
          class="heart ${wishlist.some(x => String(x) === String(p.id)) ? 'saved' : ''}"
          data-action="wishlist"
          data-id="${p.id}"
          aria-label="Add to wishlist">
          ${wishlist.some(x => String(x) === String(p.id)) ? '♥' : '♡'}
        </button>
      </div>

      <div class="product-info">
        <div class="product-category">${escapeHtml(p.category)}</div>
        <h3>${escapeHtml(p.name)}</h3>

        <div class="rating">
          ★ ${p.rating || 4.5}
          <span>(${p.reviews || 0} reviews)</span>
        </div>

        <div class="price-row">
          <span class="price">${money(p.price)}</span>
          <span class="old-price">${money(p.old || p.price)}</span>
        </div>

        <button class="add-btn" data-action="add" data-id="${p.id}">
          ＋ Add to Cart
        </button>
      </div>
    </article>`;
}
function renderHome(){
let latest=products.slice(0,4);
$('#app').innerHTML=`<section class="hero"><div class="hero-copy"><div class="eyebrow">THE EVERYDAY EDIT · 2026</div><h1>Good finds.<br>Great feelings.</h1><p>Thoughtful essentials, tech favourites and everyday style — all in one happy place.</p><a class="btn" href="#shop">Explore the collection <span>→</span></a><p style="font-size:11px;margin-top:17px">✓ Easy shopping &nbsp; ✓ Curated picks &nbsp; ✓ Great value</p></div><div class="hero-art"><img src="https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=85" alt="Curated everyday essentials"></div></section><section class="section"><div class="section-head"><div><div class="eyebrow">SHOP BY CATEGORY</div><h2>Find your kind of thing</h2><p>A little something for every part of your day.</p></div></div><div class="categories"><button class="category" data-cat="Electronics"><span class="category-icon">🎧</span><span><b>Electronics</b><small>Tech for your everyday</small></span></button><button class="category" data-cat="Fashion"><span class="category-icon">👟</span><span><b>Fashion</b><small>Comfort meets style</small></span></button><button class="category" data-cat="Accessories"><span class="category-icon">⌚</span><span><b>Accessories</b><small>Little finishing touches</small></span></button><button class="category" data-cat="All"><span class="category-icon">✨</span><span><b>All products</b><small>Explore every find</small></span></button></div></section><section class="section"><div class="section-head"><div><div class="eyebrow">HANDPICKED FOR YOU</div><h2>Latest products</h2><p>Our current favourites, picked with you in mind.</p></div><a class="text-link" href="#shop">View all products →</a></div><div class="product-grid">${latest.map(card).join('')}</div></section><div class="benefits"><div class="benefit"><span class="benefit-icon">🚚</span><div><b>Free shipping</b><small>On orders over ₹2,000</small></div></div><div class="benefit"><span class="benefit-icon">↩️</span><div><b>Easy returns</b><small>7-day return window (demo)</small></div></div><div class="benefit"><span class="benefit-icon">🔒</span><div><b>Safe checkout</b><small>Demo checkout, no real charge</small></div></div><div class="benefit"><span class="benefit-icon">💬</span><div><b>We're here to help</b><small>Friendly customer support</small></div></div></div>`;
}

function renderShop(){
let list=products.filter(p=>(category==='All'||p.category===category)&&(`${p.name} ${p.category} ${p.desc||''}`).toLowerCase().includes(query.toLowerCase()));
if(sort==='low')list.sort((a,b)=>a.price-b.price);
if(sort==='high')list.sort((a,b)=>b.price-a.price);
if(sort==='rating')list.sort((a,b)=>(b.rating||0)-(a.rating||0));
$('#app').innerHTML=`<div class="page-wrap"><div class="section-head"><div><div class="eyebrow">THE GUVI COLLECTION</div><h1 class="page-title">Shop all products</h1><p class="subtle">Discover everyday essentials and little upgrades.</p></div><span class="pill">${list.length} products</span></div><div class="toolbar"><input id="shopSearch" value="${escapeHtml(query)}" placeholder="Search the collection…"><select id="categorySelect"><option>All</option>${['Electronics','Fashion','Accessories'].map(c=>`<option ${category===c?'selected':''}>${c}</option>`).join('')}</select><select id="sortSelect"><option value="featured">Featured</option><option value="low" ${sort==='low'?'selected':''}>Price: low to high</option><option value="high" ${sort==='high'?'selected':''}>Price: high to low</option><option value="rating" ${sort==='rating'?'selected':''}>Top rated</option></select></div>${list.length?`<div class="product-grid">${list.map(card).join('')}</div>`:`<div class="panel empty"><div class="emoji">🔎</div><h3>No products found</h3><p>Try a different search or category.</p><button class="btn" id="clearFilters">Clear filters</button></div>`}</div>`;
}

function renderCart(){
let items=cart.map(c=>({...products.find(p=>String(p.id)===String(c.id)),qty:c.qty})).filter(x=>x.id);
let subtotal=items.reduce((s,p)=>s+p.price*p.qty,0),ship=subtotal===0||subtotal>=2000?0:99;
$('#app').innerHTML=`<div class="page-wrap"><div class="eyebrow">YOUR BAG</div><h1 class="page-title">Shopping cart</h1><p class="subtle">Review your picks before checkout.</p>${items.length?`<div class="two-col"><section class="panel">${items.map(p=>`<div class="cart-item">${img(p)}<div><h3>${escapeHtml(p.name)}</h3><div class="price">${money(p.price)}</div><div class="quantity"><button data-qty="${p.id}" data-delta="-1">−</button><span>${p.qty}</span><button data-qty="${p.id}" data-delta="1">＋</button><button class="text-link" data-remove="${p.id}">Remove</button></div></div><b>${money(p.price*p.qty)}</b></div>`).join('')}<p class="subtle">${subtotal>=2000?'🎉 Your order qualifies for free shipping.':`Add ${money(2000-subtotal)} more for free shipping.`}</p></section><aside class="panel"><h3 style="margin-top:0">Order summary</h3><div class="summary-line"><span>Subtotal</span><b>${money(subtotal)}</b></div><div class="summary-line"><span>Shipping</span><b>${ship?money(ship):'FREE'}</b></div><div class="summary-line"><span>Tax</span><span>Included</span></div><div class="summary-line summary-total"><span>Total</span><span>${money(subtotal+ship)}</span></div><button class="btn" style="width:100%;margin-top:15px" id="checkoutBtn">Continue to checkout →</button><a class="btn secondary" style="width:100%;margin-top:9px" href="#shop">Continue shopping</a><p class="subtle">🔒 Demo checkout only. No payment will be taken.</p></aside></div>`:`<div class="panel empty"><div class="emoji">🛍️</div><h3>Your cart is waiting for a good find</h3><p>Explore the collection and add something you love.</p><a class="btn" href="#shop">Start shopping →</a></div>`}</div>`;
}

function renderCheckout(){
let items=cart.map(c=>({...products.find(p=>String(p.id)===String(c.id)),qty:c.qty})).filter(x=>x.id);
let subtotal=items.reduce((s,p)=>s+p.price*p.qty,0),ship=subtotal===0||subtotal>=2000?0:99;
if(!items.length){location.hash='#cart';return}
$('#app').innerHTML=`<div class="page-wrap"><div class="eyebrow">ALMOST THERE</div><h1 class="page-title">Checkout</h1><p class="subtle">Add delivery details to place your demo order.</p><div class="notice">This is a college project demo. It does not collect payment information or charge money.</div><form id="checkoutForm" class="two-col"><section class="panel"><h3>Delivery information</h3><div class="form-grid"><label class="field">Full name<input name="name" required value="${escapeHtml(user?.name||'')}" placeholder="Your full name"></label><label class="field">Email address<input type="email" name="email" required value="${escapeHtml(user?.email||'')}" placeholder="you@example.com"></label><label class="field">Phone number<input name="phone" required pattern="[0-9]{10}" minlength="10" maxlength="10" placeholder="10-digit mobile number"></label><label class="field">PIN code<input name="pin" required pattern="[0-9]{6}" maxlength="6" placeholder="6-digit PIN code"></label><label class="field" style="grid-column:1/-1">Delivery address<textarea name="address" rows="3" required placeholder="House / street / area / city"></textarea></label><label class="field" style="grid-column:1/-1">Payment method<select name="payment"><option>Cash on delivery (demo)</option><option>UPI (demo only — no payment)</option></select></label></div><button class="btn" type="submit">Place demo order →</button></section><aside class="panel"><h3>Order summary</h3>${items.map(p=>`<div class="summary-line"><span>${escapeHtml(p.name)} × ${p.qty}</span><b>${money(p.price*p.qty)}</b></div>`).join('')}<div class="summary-line"><span>Shipping</span><b>${ship?money(ship):'FREE'}</b></div><div class="summary-line summary-total"><span>Total</span><span>${money(subtotal+ship)}</span></div></aside></form></div>`;
}
function renderAccount() {
  if (user) {
    $('#app').innerHTML = `
      <section class="page">
        <h1>My Account</h1>
        <div class="panel">
          <h2>Welcome, ${escapeHtml(user.name || 'Customer')}!</h2>
          <p>Email: ${escapeHtml(user.email || '')}</p>
          <p>Role: ${escapeHtml(user.role || 'customer')}</p>
          <button class="btn" data-action="logout">Logout</button>
          <button class="btn btn-outline" data-route="orders">My Orders</button>
        </div>
      </section>`;
    return;
  }

  $('#app').innerHTML = `
    <section class="page">
      <h1>My Account</h1>
      <div class="account-grid">
        <form class="panel" id="loginForm">
          <h2>Sign In</h2>
          <label>Email</label>
          <input type="email" name="email" required placeholder="Enter your email">
          <label>Password</label>
          <input type="password" name="password" required placeholder="Enter password">
          <button class="btn" type="submit">Sign In</button>
        </form>

        <form class="panel" id="registerForm">
          <h2>Create Account</h2>
          <label>Full Name</label>
          <input name="name" required minlength="2" placeholder="Enter your name">
          <label>Email</label>
          <input type="email" name="email" required placeholder="Enter your email">
          <label>Password (minimum 8 characters)</label>
          <input type="password" name="password" required minlength="8" placeholder="Create password">
          <button class="btn" type="submit">Register</button>
        </form>
      </div>
    </section>`;
}

function renderWishlist() {
  const items = wishlist
    .map(id => products.find(p => String(p.id) === String(id)))
    .filter(Boolean);

  $('#app').innerHTML = `
    <section class="page">
      <h1>My Wishlist</h1>
      ${items.length ? `
        <div class="product-grid">
          ${items.map(card).join('')}
        </div>` : `
        <div class="empty-state">
          <h2>Your wishlist is empty</h2>
          <p>Save products you love and find them here.</p>
          <button class="btn" data-route="shop">Explore Products</button>
        </div>`}
    </section>`;
}

async function renderOrders() {
  if (!user) {
    $('#app').innerHTML = `
      <section class="page">
        <h1>My Orders</h1>
        <p>Please sign in to view your orders.</p>
        <button class="btn" data-route="account">Sign In</button>
      </section>`;
    return;
  }

  $('#app').innerHTML = `
    <section class="page">
      <h1>${user.role === 'admin' ? 'All Orders' : 'My Orders'}</h1>
      <p>Loading your orders...</p>
    </section>`;

  try {
    await loadOrdersFromBackend();
  } catch (error) {
    console.error(error);
    toast(error.message || 'Could not load orders');
  }

  const visibleOrders = user.role === 'admin'
    ? orders
    : orders.filter(o =>
        String(o.email || '').toLowerCase() ===
        String(user.email || '').toLowerCase()
      );

  $('#app').innerHTML = `
    <section class="page">
      <h1>${user.role === 'admin' ? 'All Orders' : 'My Orders'}</h1>
      ${visibleOrders.length ? visibleOrders.map(o => `
        <article class="panel order-card">
          <div class="order-heading">
            <h3>Order #${escapeHtml(String(o.id).slice(-8))}</h3>
            <span class="status">${escapeHtml(o.status || 'pending')}</span>
          </div>
          <p><strong>Customer:</strong> ${escapeHtml(o.name || o.email || 'Customer')}</p>
          <p><strong>Date:</strong> ${escapeHtml(o.date || 'Recently placed')}</p>
          <p><strong>Items:</strong> ${escapeHtml(String(o.items || 0))}</p>
          <p><strong>Total:</strong> ${money(Number(o.total || 0))}</p>
          ${user.role === 'admin' ? `
            <label>Update status</label>
            <select data-order-status="${escapeHtml(String(o.id))}">
              ${['pending','processing','shipped','delivered','cancelled'].map(s =>
                `<option value="${s}" ${String(o.status).toLowerCase() === s ? 'selected' : ''}>${s}</option>`
              ).join('')}
            </select>` : ''}
        </article>
      `).join('') : `
        <div class="empty-state">
          <h2>No orders yet</h2>
          <p>Your placed orders will appear here.</p>
          <button class="btn" data-route="shop">Start Shopping</button>
        </div>`}
    </section>`;
}

function renderAdmin() {
  if (!user || user.role !== 'admin') {
    $('#app').innerHTML = `
      <section class="page">
        <h1>Admin Access</h1>
        <p>Please sign in with an administrator account to continue.</p>
        <button class="btn" data-route="account">Go to Sign In</button>
      </section>`;
    return;
  }

  const editing = new URLSearchParams(location.hash.split('?')[1] || '')
    .get('edit');
  const productToEdit = editing
    ? products.find(p => String(p.id) === String(editing))
    : null;

  $('#app').innerHTML = `
    <section class="page">
      <div class="admin-heading">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Manage products and customer orders.</p>
        </div>
        <button class="btn btn-outline" data-route="orders">Manage Orders</button>
      </div>

      <div class="admin-grid">
        <form class="panel" id="productForm">
          <h2>${productToEdit ? 'Edit Product' : 'Add Product'}</h2>
          <input type="hidden" name="id" value="${escapeHtml(productToEdit?.id || '')}">

          <label>Product Name</label>
          <input name="name" required value="${escapeHtml(productToEdit?.name || '')}" placeholder="Product name">

          <label>Category</label>
          <input name="category" required value="${escapeHtml(productToEdit?.category || '')}" placeholder="e.g. Fashion">

          <label>Price (₹)</label>
          <input name="price" type="number" min="0" step="0.01" required value="${productToEdit?.price ?? ''}">

          <label>Old Price (₹, optional)</label>
          <input name="oldPrice" type="number" min="0" step="0.01" value="${productToEdit?.old ?? ''}">

          <label>Stock</label>
          <input name="stock" type="number" min="0" step="1" value="${productToEdit?.stock ?? 10}">

          <label>Image URL</label>
          <input name="image" type="url" value="${escapeHtml(productToEdit?.image || '')}" placeholder="https://...">

          <label>Description</label>
          <textarea name="description" rows="3">${escapeHtml(productToEdit?.desc || '')}</textarea>

          <button class="btn" type="submit">${productToEdit ? 'Save Changes' : 'Add Product'}</button>
          ${productToEdit ? '<button class="btn btn-outline" type="button" data-route="admin">Cancel Edit</button>' : ''}
        </form>

        <div class="panel">
          <h2>Products (${products.length})</h2>
          <div class="admin-product-list">
            ${products.length ? products.map(p => `
              <div class="admin-product-row">
                <div>
                  <strong>${escapeHtml(p.name)}</strong>
                  <p>${money(p.price)} · Stock: ${Number(p.stock ?? 0)}</p>
                </div>
                <div class="admin-actions">
                  <button class="btn btn-small" data-action="edit-product" data-id="${escapeHtml(String(p.id))}">Edit</button>
                  <button class="btn btn-small btn-danger" data-action="delete-product" data-id="${escapeHtml(String(p.id))}">Archive</button>
                </div>
              </div>
            `).join('') : '<p>No products found.</p>'}
          </div>
        </div>
      </div>
    </section>`;
}

function render() {
  updateHeader();

  const route = (location.hash || '#home').replace(/^#/, '').split('?')[0];

  switch (route) {
    case '':
    case 'home':
      renderHome();
      break;
    case 'shop':
      renderShop();
      break;
    case 'cart':
      renderCart();
      break;
    case 'checkout':
      renderCheckout();
      break;
    case 'account':
      renderAccount();
      break;
    case 'wishlist':
      renderWishlist();
      break;
    case 'orders':
      renderOrders();
      break;
    case 'admin':
      renderAdmin();
      break;
    default:
      renderHome();
  }
}

function add(id) {
  const product = products.find(p => String(p.id) === String(id));

  if (!product) {
    toast('Product not found. Please refresh the shop.');
    return;
  }

  const existing = cart.find(item => String(item.id) === String(id));

  if (existing) {
    existing.qty = Number(existing.qty || 1) + 1;
  } else {
    cart.push({ id: String(id), qty: 1 });
  }

  save();
  updateHeader();
  toast('Added to cart');
}
/* ============================
   BACKEND API HELPERS
============================ */

async function apiRequest(path, options = {}) {
  const headers = {
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
    ...(options.headers || {})
  };

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers
    });
  } catch (error) {
    throw new Error('Cannot connect to the backend. Check that your server is running on port 5000.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || 'Request failed. Please try again.');
  }

  return data;
}

async function loadProductsFromBackend() {
  try {
    const data = await apiRequest('/products');
    const list = Array.isArray(data) ? data : (data.items || data.products || []);

    products = list.map(p => ({
      ...p,
      id: String(p._id || p.id),
      old: p.oldPrice ?? p.old ?? null,
      desc: p.description ?? p.desc ?? '',
      stock: Number(p.stock ?? 0)
    }));

    render();
  } catch (error) {
    console.error('Product loading error:', error);

    if (!products.length) {
      products = seed.map(p => ({
        ...p,
        id: String(p.id),
        desc: p.desc || p.description || ''
      }));
      render();
    }

    toast(error.message);
  }
}

async function loadOrdersFromBackend() {
  if (!authToken || !user) {
    orders = [];
    return;
  }

  const endpoint = user.role === 'admin' ? '/orders' : '/orders/mine';
  const data = await apiRequest(endpoint);
  const list = Array.isArray(data) ? data : (data.items || data.orders || []);

  orders = list.map(o => {
    const items = o.items || [];
    const quantity = items.reduce((sum, item) =>
      sum + Number(item.quantity ?? item.qty ?? 1), 0);

    return {
      id: String(o._id || o.id),
      email: o.user?.email || o.email || o.shippingAddress?.email || '',
      name: o.user?.name || o.name || o.shippingAddress?.name || '',
      date: o.createdAt ? new Date(o.createdAt).toLocaleDateString() : '',
      items: quantity,
      total: Number(o.totalAmount ?? o.total ?? o.totalPrice ?? 0),
      status: o.status || 'pending'
    };
  });
}

/* ============================
   LOGIN AND REGISTRATION
============================ */

async function handleLogin(form) {
  const values = Object.fromEntries(new FormData(form).entries());

  try {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(values)
    });

    const token = data.token || data.accessToken;
    const account = data.user || data;

    if (!token) {
      throw new Error('The server did not return a login token.');
    }

    authToken = token;
    user = {
      id: account.id || account._id,
      name: account.name,
      email: account.email,
      role: account.role || 'customer'
    };

    localStorage.setItem('guvi_token', authToken);
    localStorage.setItem('guvi_user', JSON.stringify(user));

    toast('Signed in successfully!');
    location.hash = user.role === 'admin' ? '#admin' : '#home';
    updateHeader();
    render();
  } catch (error) {
    toast(error.message);
  }
}

async function handleRegister(form) {
  const values = Object.fromEntries(new FormData(form).entries());

  try {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        name: values.name,
        email: values.email,
        password: values.password
      })
    });

    const token = data.token || data.accessToken;
    const account = data.user || data;

    if (token) {
      authToken = token;
      user = {
        id: account.id || account._id,
        name: account.name || values.name,
        email: account.email || values.email,
        role: account.role || 'customer'
      };

      localStorage.setItem('guvi_token', authToken);
      localStorage.setItem('guvi_user', JSON.stringify(user));

      toast('Account created successfully!');
      location.hash = '#home';
      updateHeader();
      render();
    } else {
      toast('Registration successful! Please sign in.');
      $('#loginForm input[name="email"]')?.setAttribute('value', values.email);
    }
  } catch (error) {
    toast(error.message);
  }
}

/* ============================
   CHECKOUT
============================ */

async function handleCheckout(form) {
  if (!user || !authToken) {
    toast('Please sign in before placing an order.');
    location.hash = '#account';
    return;
  }

  if (!cart.length) {
    toast('Your cart is empty.');
    location.hash = '#cart';
    return;
  }

  const values = Object.fromEntries(new FormData(form).entries());

  const items = cart.map(item => ({
    productId: String(item.id),
    quantity: Number(item.qty || 1)
  }));

  const shippingAddress = {
    name: values.name,
    email: values.email,
    phone: values.phone,
    address: values.address,
    city: values.city || '',
    postalCode: values.pin
  };

  try {
    await apiRequest('/orders', {
      method: 'POST',
      body: JSON.stringify({
        items,
        shippingAddress,
        paymentMethod: values.payment === 'upi' ? 'demo' : 'cod'
      })
    });

    cart = [];
    save();
    updateHeader();

    toast('Order placed successfully!');
    location.hash = '#orders';
    await renderOrders();
  } catch (error) {
    toast(error.message);
  }
}

/* ============================
   ADMIN PRODUCT MANAGEMENT
============================ */

async function handleProductSave(form) {
  if (!user || user.role !== 'admin') {
    toast('Administrator access required.');
    return;
  }

  const values = Object.fromEntries(new FormData(form).entries());
  const id = values.id;

  const payload = {
    name: values.name.trim(),
    category: values.category.trim(),
    price: Number(values.price),
    oldPrice: values.oldPrice === '' ? undefined : Number(values.oldPrice),
    stock: Number(values.stock || 0),
    image: values.image.trim(),
    description: values.description.trim()
  };

  try {
    await apiRequest(id ? `/products/${encodeURIComponent(id)}` : '/products', {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(payload)
    });

    toast(id ? 'Product updated successfully!' : 'Product added successfully!');
    await loadProductsFromBackend();
    location.hash = '#admin';
    renderAdmin();
  } catch (error) {
    toast(error.message);
  }
}

async function deleteProduct(id) {
  if (!confirm('Archive this product?')) return;

  try {
    await apiRequest(`/products/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });

    products = products.filter(p => String(p.id) !== String(id));
    toast('Product archived.');
    renderAdmin();
  } catch (error) {
    toast(error.message);
  }
}

async function updateOrderStatus(id, status) {
  try {
    await apiRequest(`/orders/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    });

    toast('Order status updated.');
    await renderOrders();
  } catch (error) {
    toast(error.message);
    await renderOrders();
  }
}

/* ============================
   CLICK EVENTS
============================ */

document.addEventListener('click', async event => {
  const routeButton = event.target.closest('[data-route]');
  const actionButton = event.target.closest('[data-action]');

  if (routeButton) {
    location.hash = routeButton.dataset.route;
    return;
  }

  if (!actionButton) return;

  const action = actionButton.dataset.action;
  const id = actionButton.dataset.id;

  if (action === 'add') {
    add(id);
  }

  if (action === 'remove') {
    cart = cart.filter(item => String(item.id) !== String(id));
    save();
    render();
  }

  if (action === 'increase') {
    const item = cart.find(p => String(p.id) === String(id));
    if (item) item.qty = Number(item.qty || 1) + 1;
    save();
    render();
  }

  if (action === 'decrease') {
    const item = cart.find(p => String(p.id) === String(id));
    if (item) item.qty = Math.max(1, Number(item.qty || 1) - 1);
    save();
    render();
  }

  if (action === 'wishlist') {
    const exists = wishlist.some(item => String(item) === String(id));

    wishlist = exists
      ? wishlist.filter(item => String(item) !== String(id))
      : [...wishlist, String(id)];

    localStorage.setItem('guvi_wishlist', JSON.stringify(wishlist));
    toast(exists ? 'Removed from wishlist' : 'Added to wishlist');
    render();
  }

  if (action === 'logout') {
    authToken = '';
    user = null;
    orders = [];

    localStorage.removeItem('guvi_token');
    localStorage.removeItem('guvi_user');

    toast('Logged out successfully.');
    location.hash = '#home';
    updateHeader();
    render();
  }

  if (action === 'edit-product') {
    location.hash = `#admin?edit=${encodeURIComponent(id)}`;
    renderAdmin();
  }

  if (action === 'delete-product') {
    await deleteProduct(id);
  }
});

/* ============================
   FORM SUBMISSIONS
============================ */

document.addEventListener('submit', async event => {
  const form = event.target;

  if (form.id === 'loginForm') {
    event.preventDefault();
    await handleLogin(form);
  }

  if (form.id === 'registerForm') {
    event.preventDefault();
    await handleRegister(form);
  }

  if (form.id === 'checkoutForm') {
    event.preventDefault();
    await handleCheckout(form);
  }

  if (form.id === 'productForm') {
    event.preventDefault();
    await handleProductSave(form);
  }
});

/* ============================
   ORDER STATUS CHANGES
============================ */

document.addEventListener('change', async event => {
  const select = event.target.closest('[data-order-status]');

  if (select) {
    await updateOrderStatus(select.dataset.orderStatus, select.value);
  }

  if (event.target.matches('[data-category]')) {
    category = event.target.value;
    renderShop();
  }

  if (event.target.matches('[data-sort]')) {
    sort = event.target.value;
    renderShop();
  }
});

/* ============================
   SEARCH
============================ */

document.addEventListener('input', event => {
  if (event.target.matches('[data-search]')) {
    query = event.target.value;
    renderShop();

    const searchInput = $('[data-search]');
    if (searchInput) {
      searchInput.focus();
      searchInput.setSelectionRange(query.length, query.length);
    }
  }
});

/* ============================
   START APPLICATION
============================ */

window.addEventListener('hashchange', render);

updateHeader();
render();
loadProductsFromBackend();

if (authToken && user) {
  loadOrdersFromBackend().catch(error => {
    console.error('Order loading error:', error);
  });
}
/* FIX: HEADER AND CATEGORY NAVIGATION */

document.addEventListener('click', function (event) {
  // Sign In button
  if (event.target.closest('#accountBtn')) {
    event.preventDefault();
    location.hash = '#account';
    render();
    return;
  }

  // Cart button
  if (event.target.closest('#cartBtn')) {
    event.preventDefault();
    location.hash = '#cart';
    render();
    return;
  }

  // Category navigation links
  const link = event.target.closest('a[href="#shop"]');

  if (link) {
    const label = link.textContent.trim().toLowerCase();

    if (label.includes('electronics')) {
      category = 'Electronics';
    } else if (label.includes('accessories')) {
      category = 'Accessories';
    } else if (
      label.includes('fashion') ||
      label.includes('dmfashion')
    ) {
      category = 'Fashion';
    } else {
      category = 'All';
    }

    event.preventDefault();
    location.hash = '#shop';
    renderShop();
  }
});
/* FIX: WISHLIST NAVIGATION */

document.addEventListener('click', function (event) {
  const target = event.target.closest(
    '#wishlistBtn, [data-route="wishlist"], a[href="#wishlist"]'
  );

  if (target) {
    event.preventDefault();
    location.hash = '#wishlist';
    renderWishlist();
  }
});