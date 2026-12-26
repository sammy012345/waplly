// Shared behavior for the exported demo pages.
(() => {
  document.querySelectorAll(".gallery-thumb img").forEach(img=>img.parentElement.dataset.photo=img.src)
  const cart = document.getElementById('open-cart-btn')
  if (cart) cart.addEventListener('click', event => {
    event.stopImmediatePropagation()
    location.href='cart_whatsapp_order.html'
  },true)
  const signIn=document.getElementById('signin-btn')
  if(signIn) signIn.onclick=()=>location.href='welcome.html'
  function fallback(img) {
    if(img.closest(".gallery-thumb"))img.closest(".gallery-thumb").dataset.photo=img.src
    if(img.dataset.fallback===img.src)return
    const alt=img.alt||''
    if(img.id==="main-product-image" || /dress|silk|atelier noor|curated boutique/i.test(alt))img.src='../assets/noor.png'
    else if(/waplly|logo/i.test(alt))img.src='../assets/brand.png'
    else {
      const symbol=/jewel|pearl|aura|hoop/i.test(alt)?'diamond':/blush|lip|velvet|beauty/i.test(alt)?'face_retouching_natural':/shoe|solis|heel|mule/i.test(alt)?'steps':/shirt|linen|clothing/i.test(alt)?'checkroom':'storefront'
      const mark=document.createElement('span')
      mark.className=img.className+' material-symbols-outlined fallback'
      mark.textContent=symbol
      mark.title=alt
      img.replaceWith(mark)
      return
    }
    img.dataset.fallback=img.src
  }
  document.addEventListener('error',e=>{if(e.target instanceof HTMLImageElement)fallback(e.target)},true)
  document.querySelectorAll('img').forEach(img=>{if(img.hasAttribute('src')&&img.complete&&!img.naturalWidth)fallback(img)})
  const side=document.querySelector('aside[id$="-sidebar"]')
  if(side && !document.documentElement.dataset.workspace){
    const note=document.createElement('a')
    note.href='welcome.html'
    note.className='demo-note'
    note.textContent='Demo · Switch dashboard'
    side.append(note)
  }
})()
function escapeField(value){
  const span=document.createElement('span')
  span.textContent=value
  return span.innerHTML
}
document.querySelectorAll('button').forEach(button=>{
  if(button.innerText.trim().endsWith('Sign in')) button.onclick=()=>location.href='welcome.html'
})
if(typeof loadBag==='function' && document.getElementById('cart-badge')){
  document.getElementById('cart-badge').textContent=loadBag().reduce((sum,item)=>sum+item.qty,0)
}
