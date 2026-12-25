const $ = id => document.getElementById(id)
const dialog = document.querySelector('dialog')
const types = [
 ['Grocery','basket','#e0f5df'],['Fashion','t-shirt','#e3efff'],['Food','hamburger','#fff0d9'],
 ['Beauty','lipstick','#ffe5ee'],['Electronics','headphone','#eee8ff'],['Home','couch_and_lamp','#ffeadf'],
 ['Pharmacy','pill','#dff6f7'],['Gifts','wrapped_gift','#fff4d7']
]
// Sample inventory. Set phone to the seller's verified international digits for direct orders.
const shops = [
 [0,'Fresh Basket','Avocado (2 pcs)',149,'avocado'],
 [1,'Urban Threads','Summer dress',799,'dress'],
 [2,'The Bread Box','Butter croissant',95,'croissant'],
 [4,'Sound Street','Wireless headphones',1299],
 [3,'Glow Studio','Rose lipstick',349],
 [5,'Cozy Corner','Two-seater sofa',9999],
 [6,'Care Plus','First aid kit',299],
 [7,'Happy Wraps','Gift box',499],
 [2,'Bun & Bite','Veg burger',120],
 [1,'Cotton Club','Cotton T-shirt',399]
].map(([type,name,product,price,image],id)=>({id,type,name,product,price,image:image||types[type][1],phone:''}))
const icon = name => '<i data-lucide="'+name+'"></i>'
const picture = name => '<img alt="" src="assets/'+name+'.png">'
const favorites = new Set(JSON.parse(localStorage.getItem('favorites')||'[]'))
let category=-1, saved=false, sort='Nearest', budget=false
const distance = s => (3+(s.id*4+$('city').selectedIndex*13)%41)/10
function show(content){
 $('panel').innerHTML=content
 lucide.createIcons()
 dialog.showModal()
}
function render(){
 $('categories').innerHTML=types.map(([name,img,color],i)=>`<button aria-pressed="${category===i}" class="${category===i?'active':''}" onclick="choose(${i})"><div style="--bg:${color}">${picture(img)}</div>${name}</button>`).join('')
 $('saved').classList.toggle('active',saved)
 $('filter').classList.toggle('active',budget||sort!=='Nearest')
 const term=$('query').value.trim().toLowerCase()
 const list=shops.filter(s=>(!saved||favorites.has(s.id))&&(category===-1||category===s.type)&&(!budget||s.price<500)&&[s.name,s.product,types[s.type][0]].join(' ').toLowerCase().includes(term))
 list.sort((a,b)=>sort==='Nearest'?distance(a)-distance(b):a.price-b.price)
 $('results').innerHTML=(saved||category!==-1||term||budget||sort!=='Nearest')?
 (list.length?list.length+' matching shop'+(list.length===1?'':'s'):saved&&!favorites.size?'Tap a heart to save a shop.':'No matching shops.')+'<button onclick="resetAll()">Clear all</button>':''
 $('cards').innerHTML=list.map(s=>`<article><button onclick="detail(${s.id})">${banner(s)}<div class="info">${s.name}<small>${types[s.type][0]} · ${distance(s)} km</small></div></button><button aria-label="Save ${s.name}" aria-pressed="${favorites.has(s.id)}" class="heart ${favorites.has(s.id)?'active':''}" onclick="toggleFavorite(${s.id})">${icon('heart')}</button></article>`).join('')
 lucide.createIcons()
}
function banner(s){return `<div class="banner" style="--bg:${types[s.type][2]}">${picture(s.image)}</div>`}
function choose(i){category=category===i?-1:i;render();$('shops').scrollIntoView()}
function toggleFavorite(id){
 if(favorites.has(id)) favorites.delete(id)
 else favorites.add(id)
 localStorage.setItem('favorites',JSON.stringify([...favorites]))
 render()
}
function resetAll(){saved=budget=false;category=-1;sort='Nearest';$('query').value='';render()}
function detail(id){
 const s=shops[id]
 const message=encodeURIComponent(`Hi ${s.name}, I'd like to order ${s.product} (₹${s.price}) in ${$('city').value}. Is it available? Please confirm delivery charges.`)
 show(`<h2>${s.name}</h2>${banner(s)}<b>${s.product} · ₹${s.price}</b><p>${s.phone?'Confirm availability and delivery with the seller.':'Demo shop · No seller number connected. Choose a recipient in WhatsApp to try the order message.'}</p><a class="primary" target="_blank" rel="noopener" href="https://wa.me/${s.phone}?text=${message}">${icon('message-circle')} Order on WhatsApp</a>`)
}
$('query').oninput=render
$('query').onkeydown=e=>{if(e.key==='Enter')$('shops').scrollIntoView()}
$('city').onchange=render
$('saved').onclick=()=>{saved=!saved;render()}
$('filter').onclick=()=>{
 show(`<h2>Filters</h2><p>Sort shops by</p><button id="order">${sort}</button><button id="price">${budget?'✓ ':''}Under ₹500</button><button class="primary" onclick="dialog.close()">Done</button>`)
 $('order').onclick=e=>{sort=sort==='Nearest'?'Lowest price':'Nearest';e.target.textContent=sort;render()}
 $('price').onclick=e=>{budget=!budget;e.target.textContent=(budget?'✓ ':'')+'Under ₹500';render()}
}
function account(seller){
 show(`<h2>${seller?'Seller':'Customer'} account</h2><p>${seller?'List your shop and receive orders on WhatsApp.':'Sign up or log in to access your account.'}</p><button disabled>Continue with Google</button><button disabled>${icon('phone')} Continue with phone</button><p>Preview only. Google sign-in and SMS verification are not connected yet.</p><button onclick="account(${!seller})">Switch to ${seller?'customer':'seller'}</button>`)
}
$('seller').onclick=()=>account(true)
$('login').onclick=()=>account(false)
render()
