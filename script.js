/* script.js
   - render menu & drinks
   - cart with +/- and persistence (localStorage)
   - WA checkout
*/

const WA_NUMBER = '6285895088229'; // 085895088229 -> international format without +
const CART_KEY = 'warles_cart_v1';

const MENU = [
  {id:'sate-kelinci-lontong', name:'Sate Kelinci + Lontong', price:20000, img:''},
  {id:'sate-ayam-lontong', name:'Sate Ayam + Lontong', price:17000, img:''},
  {id:'sate-kelinci', name:'Sate Kelinci', price:15000, img:''},
  {id:'sate-ayam', name:'Sate Ayam', price:12000, img:''},
  {id:'bakso', name:'Bakso', price:15000, img:''},
  {id:'mie-rebus', name:'Mie Rebus', price:15000, img:''},
  {id:'mie-goreng', name:'Mie Goreng', price:15000, img:''},
  {id:'popmie', name:'Popmie', price:12000, img:''},
  {id:'lontong', name:'Lontong', price:5000, img:''},
  {id:'nasi', name:'Nasi', price:5000, img:''}
];

const DRINKS = [
  {id:'joshua', name:'Joshua', price:8000, img:''},
  {id:'soda-gembira', name:'Soda Gembira', price:10000, img:''},
  {id:'cappucino', name:'Cappucino', price:7000, img:''},
  {id:'jahe', name:'Jahe', price:6000, img:''},
  {id:'es-teh', name:'Es Teh', price:5000, img:''},
  {id:'es-jeruk', name:'Es Jeruk', price:7000, img:''},
  {id:'kopi-hitam', name:'Kopi Hitam', price:5000, img:''},
  {id:'kopi-sachet', name:'Kopi Sachet', price:4000, img:''}
];

let cart = {
  items: [],
  method: 'Makan di Tempat'
};

// DOM
const menuContainer = document.getElementById('menu-items');
const drinksContainer = document.getElementById('menu-drinks');
const cartToggle = document.getElementById('cart-toggle');
const cartPanel = document.getElementById('cart-panel');
const closeCart = document.getElementById('close-cart');
const cartItemsWrap = document.getElementById('cart-items');
const cartCount = document.getElementById('cart-count');
const subtotalEl = document.getElementById('cart-subtotal');
const clearCartBtn = document.getElementById('clear-cart');
const checkoutBtn = document.getElementById('checkout-wa');
const dineMethod = document.getElementById('dine-method');
const orderNowBtn = document.getElementById('order-now-wa');
const yearSpan = document.getElementById('year');
if(yearSpan) yearSpan.textContent = new Date().getFullYear();

// Helper: format number with dot thousand separator
function formatRp(n){
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

/* ---------- render menu ---------- */
function renderMenu(){
  if(menuContainer){
    menuContainer.innerHTML = '';
    MENU.forEach(item=>{
      const card = document.createElement('div');
      card.className = 'menu-item';
      card.innerHTML = `
        <div class="menu-img">
          <img src="${item.img || ''}" alt="${item.name}" onerror="this.style.display='none'">
        </div>
        <h3>${item.name}</h3>
        <p class="price">Rp ${formatRp(item.price)}</p>
        <button class="add-btn" data-id="${item.id}">Tambah</button>
      `;
      menuContainer.appendChild(card);
    });
  }

  if(drinksContainer){
    drinksContainer.innerHTML = '';
    DRINKS.forEach(item=>{
      const card = document.createElement('div');
      card.className = 'menu-item';
      card.innerHTML = `
        <div class="menu-img">
          <img src="${item.img || ''}" alt="${item.name}" onerror="this.style.display='none'">
        </div>
        <h3>${item.name}</h3>
        <p class="price">Rp ${formatRp(item.price)}</p>
        <button class="add-btn" data-id="${item.id}">Tambah</button>
      `;
      drinksContainer.appendChild(card);
    });
  }
}

/* ---------- cart logic ---------- */
function loadCart(){
  const raw = localStorage.getItem(CART_KEY);
  if(raw){
    try {
      const parsed = JSON.parse(raw);
      cart.items = parsed.items || [];
      cart.method = parsed.method || 'Makan di Tempat';
      if(dineMethod) dineMethod.value = cart.method;
    } catch(e){ console.warn('gagal load cart', e); }
  }
}

function saveCart(){
  const payload = {items:cart.items, method:cart.method};
  localStorage.setItem(CART_KEY, JSON.stringify(payload));
}

function addToCart(id){
  const item = MENU.concat(DRINKS).find(i=>i.id===id);
  if(!item) return;
  const found = cart.items.find(i=>i.id===id);
  if(found) found.qty++;
  else cart.items.push({id:item.id, name:item.name, price:item.price, qty:1});
  saveCart(); updateCartUI(); openCart();
}

function changeQty(id, delta){
  const it = cart.items.find(i=>i.id===id);
  if(!it) return;
  it.qty += delta;
  if(it.qty <= 0) cart.items = cart.items.filter(i=>i.id!==id);
  saveCart(); updateCartUI();
}

function removeItem(id){
  cart.items = cart.items.filter(i=>i.id!==id);
  saveCart(); updateCartUI();
}

function clearCart(){
  cart.items = [];
  saveCart(); updateCartUI();
}

function calculateSubtotal(){
  return cart.items.reduce((s,i)=>s + (i.price * i.qty), 0);
}

function updateCartUI(){
  const totalCount = cart.items.reduce((s,i)=>s+i.qty,0);
  if(cartCount) cartCount.textContent = totalCount;
  if(!cartItemsWrap) return;
  cartItemsWrap.innerHTML = '';
  if(cart.items.length === 0){
    cartItemsWrap.innerHTML = '<p>Keranjang kosong. Tambahkan menu yang diinginkan.</p>';
  } else {
    cart.items.forEach(i=>{
      const row = document.createElement('div');
      row.className = 'cart-row';
      row.innerHTML = `
        <div>
          <div style="font-weight:600">${i.name}</div>
          <div style="font-size:0.95rem;color:#666">Rp ${formatRp(i.price)} x ${i.qty} = Rp ${formatRp(i.price * i.qty)}</div>
        </div>
        <div style="text-align:right">
          <div class="qty-controls">
            <button class="qty-decrease" data-id="${i.id}">−</button>
            <div style="min-width:24px;text-align:center">${i.qty}</div>
            <button class="qty-increase" data-id="${i.id}">+</button>
          </div>
          <div style="margin-top:6px"><button class="remove-item" data-id="${i.id}">Hapus</button></div>
        </div>
      `;
      cartItemsWrap.appendChild(row);
    });
  }
  if(subtotalEl) subtotalEl.textContent = 'Rp ' + formatRp(calculateSubtotal());
}

/* ---------- checkout via WhatsApp ---------- */
function checkoutToWhatsApp(){
  if(cart.items.length === 0){
    alert('Keranjang kosong. Tambahkan menu terlebih dahulu.');
    return;
  }
  const lines = [];
  lines.push('Halo, saya ingin pesan dari WARUNG LARIS JAYA:');
  lines.push('Metode: ' + (cart.method || 'Makan di Tempat'));
  lines.push('');
  cart.items.forEach(i=>{
    lines.push(`${i.qty}x ${i.name} - Rp ${formatRp(i.price)} = Rp ${formatRp(i.price*i.qty)}`);
  });
  lines.push('');
  lines.push('Subtotal: Rp ' + formatRp(calculateSubtotal()));
  lines.push('Nama: ');
  lines.push('Alamat / Catatan: ');

  const text = encodeURIComponent(lines.join('\n'));
  const url = 'https://wa.me/' + WA_NUMBER + '?text=' + text;
  window.open(url, '_blank');
}

/* ---------- events ---------- */
function attachEvents(){
  document.body.addEventListener('click', (e)=>{
    if(e.target.matches('.add-btn')){
      const id = e.target.getAttribute('data-id'); addToCart(id);
    }
    if(e.target.matches('#cart-toggle')) openCart();
    if(e.target.matches('#close-cart')) closeCartPanel();
    if(e.target.matches('#clear-cart')) clearCart();
    if(e.target.matches('.qty-decrease')) changeQty(e.target.dataset.id, -1);
    if(e.target.matches('.qty-increase')) changeQty(e.target.dataset.id, +1);
    if(e.target.matches('.remove-item')) removeItem(e.target.dataset.id);
  });

  if(checkoutBtn) checkoutBtn.addEventListener('click', checkoutToWhatsApp);
  if(dineMethod) dineMethod.addEventListener('change', (e)=>{ cart.method = e.target.value; saveCart(); });
  if(cartToggle) cartToggle.addEventListener('click', openCart);
  if(closeCart) closeCart.addEventListener('click', closeCartPanel);
}

function openCart(){ if(cartPanel){ cartPanel.classList.add('open'); cartPanel.setAttribute('aria-hidden','false'); } }
function closeCartPanel(){ if(cartPanel){ cartPanel.classList.remove('open'); cartPanel.setAttribute('aria-hidden','true'); } }

/* ---------- sample testimonials ---------- */
function renderTestimonials(){
  const samples = [
    {text:'Satenya enak, bumbunya meresap. Pelayanan cepat!', name:'Andi'},
    {text:'Bakso gurih dan porsinya memuaskan. Rekomended!', name:'Rina'},
    {text:'Buka 24 jam, cocok buat yang kelaparan tengah malam.', name:'Budi'},
    {text:'Pelayanannya ramah, tempat bersih. Mantap!', name:'Sari'}
  ];
  const wrap = document.getElementById('testimonials');
  if(!wrap) return;
  wrap.innerHTML = '';
  samples.forEach(s=>{
    const el = document.createElement('blockquote');
    el.className = 'testi';
    el.innerHTML = `<p>“${s.text}”</p><footer>— ${s.name}</footer>`;
    wrap.appendChild(el);
  });
}

/* ---------- init ---------- */
function init(){
  renderMenu();
  renderTestimonials();
  loadCart();
  updateCartUI();
  attachEvents();
}

init();
