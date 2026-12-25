let savedOnly=false, ascending=false
const favorites=new Set(JSON.parse(localStorage.getItem('wapllyStores')||'[]'))
function saveStore(id){
  const store=PRODUCTS.find(p=>p.id===id).store
  if(favorites.has(store)) favorites.delete(store)
  else favorites.add(store)
  localStorage.setItem('wapllyStores',JSON.stringify([...favorites]))
  renderProducts()
}
document.getElementById('saved').onclick=e=>{
  savedOnly=!savedOnly
  e.target.textContent=savedOnly?'♥ Saved':'♡ Saved'
  renderProducts()
}
document.getElementById('sort').onclick=e=>{
  ascending=!ascending
  e.target.textContent=ascending?'Price ↑ · Reset':'Sort by price'
  renderProducts()
}
document.getElementById('signin-btn').onclick=()=>location.href='pages/welcome.html'
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeCart()})
document.querySelectorAll('[data-store-filter]').forEach(link=>link.onclick=()=>{
  searchQuery=document.getElementById('search-input').value=link.dataset.storeFilter
  if(savedOnly) document.getElementById('saved').click()
  document.querySelector('[data-category="all"]').click()
})
function fallback(img){
  if(img.dataset.failed)return
  img.dataset.failed='yes'
  const name=img.alt
  if(/Dress|marketplace|Atelier/.test(name))img.src='assets/noor.png'
  else {
    const symbol=document.createElement('span')
    symbol.className='material-symbols-outlined placeholder'
    symbol.textContent=/Aura|Pearl|Hoop/.test(name)?'diamond':/Blush|Lip|Velvet/.test(name)?'face_retouching_natural':/Linen/.test(name)?'checkroom':'steps'
    img.replaceWith(symbol)
  }
}
document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)fallback(e.target)},true)
document.querySelectorAll('img').forEach(i=>{if(i.complete&&!i.naturalWidth)fallback(i)})
    let activeCategory = 'all';
    let searchQuery = '';
    let cart = loadBag();

    const productGrid = document.getElementById('product-grid');
    const resultsCount = document.getElementById('results-count');
    const cartBadge = document.getElementById('cart-badge');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartBackdrop = document.getElementById('cart-backdrop');
    const cartItemsContainer = document.getElementById('cart-items-container');
    const cartSubtotalEl = document.getElementById('cart-subtotal');
    const whatsappPreview = document.getElementById('whatsapp-preview');
    const whatsappMessageText = document.getElementById('whatsapp-message-text');

    function renderProducts() {
      const filtered = PRODUCTS.filter(p => {
        const matchesCat = activeCategory === 'all' || p.category === activeCategory;
        const q = searchQuery.trim().toLowerCase();
        const matchesQuery = !q || p.name.toLowerCase().includes(q) || p.store.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
        return matchesCat && matchesQuery && (!savedOnly || favorites.has(p.store));
      });

      if (ascending) filtered.sort((a,b)=>a.price-b.price);
      resultsCount.textContent = `Showing ${filtered.length} ${filtered.length === 1 ? 'piece' : 'pieces'}`;

      if (filtered.length === 0) {
        productGrid.innerHTML = `
          <div class="col-span-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 p-12 text-center flex flex-col items-center gap-3">
            <span class="material-symbols-outlined text-outline text-[36px]">search_off</span>
            <h3 class="font-title text-title-md text-on-surface">No matching pieces found</h3>
            <p class="font-body text-body-md text-on-surface-variant">Try clearing your search or switching back to All Categories.</p>
          </div>
        `;
        return;
      }

      productGrid.innerHTML = filtered.map(p => `
        <article
          data-component-id="card-action"
          data-component-type="card"
          data-component-variant="action"
          class="h-full rounded-xl bg-surface-container-lowest border border-outline-variant/50 p-3.5 shadow-sm flex flex-col justify-between gap-3 transition-transform duration-state-change ease-state-change hover:-translate-y-0.5"
        >
          <div class="flex flex-col gap-3">
            <div class="relative w-full aspect-[3/4] rounded-md bg-surface-container-low overflow-hidden">
              <button class="save" aria-label="Save ${p.store}" aria-pressed="${favorites.has(p.store)}" onclick="saveStore('${p.id}')">${favorites.has(p.store)?'♥':'♡'}</button>
              <img ${p.id==='p1'?'onclick="location.href=\'pages/customer_product_details.html\'" style="cursor:pointer"':''} src="${p.image}" alt="${p.name}" class="w-full h-full object-cover" />
            </div>
            <header class="flex flex-col gap-1 px-1">
              <span class="font-label text-label-sm text-primary" data-design-text-token="label-sm">${p.store}</span>
              <h3 class="font-title text-title-md text-on-surface truncate" data-design-text-token="title-md">${p.id==='p1'?'<a href="pages/customer_product_details.html">'+p.name+'</a>':p.name}</h3>
              <p class="font-body text-body-sm text-on-surface-variant" data-design-text-token="body-sm">${p.variant}</p>
              <p class="font-mono text-mono-md text-on-surface tabular-nums pt-0.5" data-design-text-token="mono-md">$${p.price.toFixed(2)}</p>
            </header>
          </div>
          <footer class="pt-1">
            <button
              type="button"
              onclick="addToCart('${p.id}')"
              class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-surface-container-low text-on-surface font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-primary hover:text-on-primary"
            >
              <span class="material-symbols-outlined text-[18px]" aria-hidden="true">shopping_bag</span>
              <span data-design-text-token="label-md">Add to bag</span>
            </button>
          </footer>
        </article>
      `).join('');
    }

    function renderCart() {
      saveBag(cart)
      whatsappPreview.classList.add('hidden');
      document.getElementById('whatsapp-checkout-btn').disabled=!cart.length;
      const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);
      cartBadge.textContent = totalQty;

      const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
      cartSubtotalEl.textContent = `$${subtotal.toFixed(2)}`;

      if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
          <div class="py-12 text-center flex flex-col items-center gap-3">
            <span class="material-symbols-outlined text-outline text-[36px]">shopping_bag</span>
            <p class="font-title text-title-md text-on-surface">Your bag is empty</p>
            <p class="font-body text-body-md text-on-surface-variant">Add items from any store to build your WhatsApp order.</p>
          </div>
        `;
        whatsappPreview.classList.add('hidden');
        return;
      }

      const grouped = cart.reduce((acc, item) => {
        acc[item.store] = acc[item.store] || [];
        acc[item.store].push(item);
        return acc;
      }, {});

      cartItemsContainer.innerHTML = Object.entries(grouped).map(([store, items]) => `
        <div class="rounded-lg bg-surface-container-low p-4 flex flex-col gap-3">
          <div class="flex items-center justify-between border-b border-outline-variant/50 pb-2">
            <span class="font-label text-label-md text-primary">${store}</span>
            <span class="font-mono text-mono-sm text-on-surface-variant tabular-nums">${items.length} ${items.length === 1 ? 'item' : 'items'}</span>
          </div>
          ${items.map(item => `
            <div class="flex items-center gap-3">
              <img src="${item.image}" alt="${item.name}" class="w-14 h-16 rounded-sm object-cover bg-surface-container-lowest shrink-0" />
              <div class="flex-1 min-w-0">
                <p class="font-title text-title-md text-on-surface truncate">${item.name}</p>
                <p class="font-body text-body-sm text-on-surface-variant">${item.variant}</p>
                <p class="font-mono text-mono-sm text-on-surface tabular-nums">$${(item.price * item.qty).toFixed(2)}</p>
              </div>
              <div class="flex items-center gap-1.5">
                <button type="button" onclick="updateQty('${item.id}', -1)" aria-label="Decrease quantity" class="w-7 h-7 rounded-full bg-surface-container-lowest border border-outline-variant/60 inline-flex items-center justify-center text-on-surface hover:bg-surface-container">-</button>
                <span class="font-mono text-mono-sm w-5 text-center tabular-nums">${item.qty}</span>
                <button type="button" onclick="updateQty('${item.id}', 1)" aria-label="Increase quantity" class="w-7 h-7 rounded-full bg-surface-container-lowest border border-outline-variant/60 inline-flex items-center justify-center text-on-surface hover:bg-surface-container">+</button>
              </div>
            </div>
          `).join('')}
        </div>
      `).join('');
    }

    window.addToCart = function(productId) {
      const existing = cart.find(i => i.id === productId);
      if (existing) {
        existing.qty += 1;
      } else {
        const product = PRODUCTS.find(p => p.id === productId);
        if (product) cart.push({ ...product, qty: 1 });
      }
      renderCart();
      openCart();
    };

    window.updateQty = function(productId, delta) {
      const idx = cart.findIndex(i => i.id === productId);
      if (idx === -1) return;
      cart[idx].qty += delta;
      if (cart[idx].qty <= 0) cart.splice(idx, 1);
      renderCart();
    };

    function openCart() {
      cartDrawer.inert=false;
      cartBackdrop.classList.remove('hidden');
      cartDrawer.classList.remove('translate-x-full');
    }

    function closeCart() {
      cartDrawer.inert=true;
      cartBackdrop.classList.add('hidden');
      cartDrawer.classList.add('translate-x-full');
    }

    document.getElementById('open-cart-btn').addEventListener('click', openCart);
    document.getElementById('close-cart-btn').addEventListener('click', closeCart);
    cartBackdrop.addEventListener('click', closeCart);

    document.getElementById('whatsapp-checkout-btn').addEventListener('click', () => {
      if (cart.length === 0) return;
      whatsappMessageText.textContent='Demo stores · Select each seller in WhatsApp.';
      for(const store of new Set(cart.map(item=>item.store))){
        const items=cart.filter(item=>item.store===store)
        const lines=[`Hi ${store}, I would like to order via Waplly in ${document.getElementById('city').value}:`,
          ...items.map(i=>`${i.qty} × ${i.name} (${i.variant})`),
          `Total: $${items.reduce((sum,i)=>sum+i.price*i.qty,0).toFixed(2)}`, 'Please confirm availability and delivery.']
        const link=document.createElement('a')
        link.href='https://wa.me/?text='+encodeURIComponent(lines.join('\n'))
        link.textContent='Open WhatsApp · '+store
        link.target='_blank'
        link.rel='noopener'
        whatsappMessageText.append(link)
      }
      whatsappPreview.classList.remove('hidden');
    });

    document.querySelectorAll('.category-chip').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCategory = btn.dataset.category;
        document.querySelectorAll('.category-chip').forEach(c => {
          const isSelected = c.dataset.category === activeCategory;
          c.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
          c.className = isSelected
            ? 'category-chip h-9 inline-flex items-center gap-2 px-4 rounded-full bg-primary text-on-primary border border-transparent font-label text-label-md transition-colors duration-state-change ease-state-change'
            : 'category-chip h-9 inline-flex items-center gap-2 px-4 rounded-full bg-surface-container-lowest text-on-surface-variant border border-outline-variant font-label text-label-md transition-colors duration-state-change ease-state-change hover:border-primary hover:text-primary';
        });
        renderProducts();
      });
    });

    document.getElementById('search-input').addEventListener('input', (e) => {
      searchQuery = e.target.value;
      renderProducts();
    });

    document.getElementById('header-search-form').addEventListener('submit', (e) => {
      e.preventDefault(); location.hash='discover';
      renderProducts();
    });

    renderProducts();
    renderCart();
  const requestedStore=new URLSearchParams(location.search).get('shop')
if(requestedStore && PRODUCTS.some(p=>p.store===requestedStore)){
  document.getElementById('search-input').value=searchQuery=requestedStore
  renderProducts()
}
