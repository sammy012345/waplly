    const PRODUCTS = [
      {
        id: 'p1',
        name: 'Silk Wrap Midi Dress',
        store: 'Atelier Noor',
        category: 'clothes',
        price: 118.00,
        variant: 'Size M · Emerald',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrDXW1rCesV1Q8RRQrya9rCkTshwpYz6JrLMb_fTRKiVX74bRLcCqcXl6rHSBHKiwItd1B-LO4q7igyeQiXxAXFCAi2YLD3ruRCBluLUuF_21FO5YcoQPj10VvSUzhOYDzLG6q5nWk-4rh3rx-iH5P-hW7NcgvgM1c5HrcAFMFyrJJM0higdxm4POVuwHb2TonhYJo0nrUDG_qUq4csXgycYrruxeFaCbU37Og1NfcJXNEUYWq9vYR5IQQ'
      },
      {
        id: 'p2',
        name: '18k Vermeil Hoops',
        store: 'Aura Gold Studio',
        category: 'jewellery',
        price: 64.00,
        variant: '22mm · Gold Vermeil',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrA9wdByrKQGfCVX4gaPTet0nTusYAQexYI7fiKh93ukgxiA2L-NIG523rFu6PUhgtikdQmprj-_9o0uQJEeyOALLMR9oCIy66o6Dy2kp3BV-9skhjnMIhyuebYz6-TKqdHBPJod1ZSc-Z5pKNR_jWWeAa5rCtyey3BDz3g2gxCTjXLIdXFcZOJjs_Gtt1pDKO6bwg0-yapHf8OhTvBRFTxNLyc64RfBJk7rqlHoKT6QQdU4XBUWHs0H'
      },
      {
        id: 'p3',
        name: 'Rosewood Lip Tint',
        store: 'Velvet Dew Beauty',
        category: 'makeup',
        price: 28.00,
        variant: 'Shade 04 · Rosewood',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrDXuG-V-18vuCrcCFY3pBfuxyDAXvmLvJ_cmuc2c7pkMCWZxC59F13nh_llxATuwIPYeU6dVUkICXG44okKKB-Epgv5PlvvZIATm7zcI6P7Zrz20W_NIMUAl9MZvj5iPH0Y31tnM-bQtJgPRX7UM-MSzK_c2rThETMXbwH6gEqvE3LSUpNRKXw4tdWHLRHtHI42wRpv1RP1H0gXFUl2H2wHfjGBQ97LbA7KKORDtEGzNR9qm7bp'
      },
      {
        id: 'p4',
        name: 'Woven Leather Mules',
        store: 'Solis Footwear',
        category: 'shoes',
        price: 135.00,
        variant: 'EU 38 · Cognac Tan',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrBodK7D2nyWO7JnlQS5xG566HTWH1B2QtLJ3GxSqlpQp0CiCukC3zRHCIvsuhSk3sR5bvzFES01V_oPM5kzvofhDj8NHjL_BHWY1SXMlRbqllVk_1WRtsen7NRTMZZ99HiHS1s-ce-z2nlLHQVzKbYTyhkBWzpSr38mW1Dk9Wr1nAYFiQs2gU057Qc89KHeX7ey17_ut_dIZhF8XHpvUveYrT5h26Nyp20PLaBGNB9SC3DCMwoRqqznPs92Nw'
      },
      {
        id: 'p5',
        name: 'Tailored Linen Co-ord',
        store: 'Atelier Noor',
        category: 'clothes',
        price: 142.00,
        variant: 'Size S · Warm Ivory',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrBRAinOszZJFJHSK4z0PY8wP-w-UVBmAUdv5fuTdULu0bmnhsCcoPO9mQNoBvhOsjr4tCMEOqKk8vP7JKa7tnmEinFjkQxizzxIgyM8rrKLnPw13MQE57jLEuGhUvFUPnu3pgXOCYXPn0IQ6mQCXqZzbzl22SauyvB2vQwBOTxu967B9bc-gkaduRjM7ZOf1vpsRUv_Geg-0maPXXrkZRdEZ0gRV3tLNn3nbBc2CCkmtit7awTxLTo3JsI'
      },
      {
        id: 'p6',
        name: 'Baroque Pearl Pendant',
        store: 'Aura Gold Studio',
        category: 'jewellery',
        price: 78.00,
        variant: '18 inch · Freshwater Pearl',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrA75O3CKQcKrcUsntW6ux_nxdaW6qgHSeXa_RCYM2OHo3ZysmMbDc29hI5Qd5LCm80QSJV0InyLozPx53P5iqX-yumy8uTUTVPmdglttbG_O77OchSdY6cuVsUwIevdCVV95Lncx8lovBxjRq6wDT5YD-_S1WMzGftp4e3eZtHVqk-0MUSbepqLoWSFfrnD-8yXpVCNxiDOeAe0hY93G0r6ksLbHjacZUSDtL2G8eoeAj4F8p3Rnm8kdkbNuA'
      },
      {
        id: 'p7',
        name: 'Silk Cream Blush',
        store: 'Velvet Dew Beauty',
        category: 'makeup',
        price: 34.00,
        variant: 'Shade 02 · Sunlit Clay',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrCQDj6NVh67__qs6nrrmcIgcWXjItOT3OPVdPrEC2b2R9wLejW1cXet3UKO4zt9DphlLtkle3bE5jHcl46zvZcJbHTUZJ8l8DOzWgToP8onrDonN-aIpv28EMDhJODCzqX88H7JqO86lDaUux84E6UZUaRQCVm7Ox3sdgZF31j_nvIU4bac8rZ3MICdsv8xUFBN5kVAEdzPkm-wvp4_xZzLClHl0qu3b5DQDMBjbCWfgDfUQLEU1mBu1T8b'
      },
      {
        id: 'p8',
        name: 'Satin Strappy Heels',
        store: 'Solis Footwear',
        category: 'shoes',
        price: 148.00,
        variant: 'EU 39 · Champagne',
        image: 'https://lh3.googleusercontent.com/aida/ALJJyrBMDJrAOAug9I0Y3-F7rIySn2h3-_vsCopxOD5Po_enDFsfWj7PVcCtN8tziPa7dKXMV7KIkE6-P8MeYoduQ6ve9YYwpxqJ_KMsbiveucAURgBgVD4C4Tt782yP3ELtCNGAitD2gVFwLIn8NxH1gXyNuNiB8KOiEoRAq7jtfX6gQgrLKqYkTFwTAsOmmHy3ckc0DHbxHCrJErTZDnq4gjqqZFXUvok9m_yunq93EZ2TliUrox5_rywJL1cW'
      }
    ];


// Store only IDs, quantities and supported options. Read display data from the catalog.
const storeExtras=[{ id: 'an3', name: 'Bias-Cut Silk Slip', collection: 'silk', variant: 'Size S · Champagne', price: 108.00, image: 'https://lh3.googleusercontent.com/aida/ALJJyrBBxLRWyIkXvWuOq3B2H4bkwQLmA2msCOU3UXK1lSTXsa32zJ_p67rZojUak3wFApXudMy_ysmdglCsO3fq0Wt08NZiD89DsMWXRh-uiWmK_U3-AajJELwpsf1swebGXrqsXTB_9Z_-3J7gCsmkfz_8S3PppvPQQSmxUKrXT2en19i9hIRVgAn7CS51bQVKLKiQLmlkhXvkX4oJPkuRPcYexAzeiytimtEZGDsZYYAhjvwQTeZR' },
{ id: 'an4', name: 'Pleated Resort Tunic', collection: 'resort', variant: 'Size L · Sage Mist', price: 96.00, image: 'https://lh3.googleusercontent.com/aida/ALJJyrAmkQCHbIXp9bsmk0X9JmbtFp61801UBv-S36g_G9GC7-HC0egd3DCuFkuxyUr-ebKYBONNfJrHwtwTccj7Vbr8ws6cAXf75L7FJSixgy6kDlTy52b3Knn2q86fx_R8clRA1h44evUj_NrwfoGcLujIemTipb6apP1CiwEC5DclkrWzQM5FLT9zHIPWE3Hf-CM0ktnR9s-__z6xuKL1Ftv9E-V8J9hTAztA9dNlAAxTtu5jwhtX2ukvhN0' }].map(item=>({...item,store:'Atelier Noor'}))
const key='waplly-bag-v1'
function loadBag(){
  let rows
  try { rows=JSON.parse(localStorage.getItem(key)||'[]') } catch { return [] }
  if(!Array.isArray(rows)) return []
  return rows.flatMap(row=>{
    const product=PRODUCTS.concat(storeExtras).find(p=>p.id===row?.id)
    if(!product || !Number.isSafeInteger(row.qty) || row.qty<1) return []
    const variant=product.id==='p1' && /^Size [A-Z]{1,3} · [a-zA-Z ]{1,30}$/.test(row.variant) ? row.variant : product.variant
    return [{...product,qty:row.qty,variant,rating:'4.9',reply:'Demo store'}]
  })
}
function saveBag(items){
  localStorage.setItem(key,JSON.stringify(items.map(({id,qty,variant})=>({id,qty,variant}))))
}
window.addEventListener('pageshow',e=>{if(e.persisted) location.reload()})

function addByName(name){
  const product=PRODUCTS.concat(storeExtras).find(p=>p.name===name)
  if(!product) return
  const items=loadBag()
  const item=items.find(i=>i.id===product.id)
  if(item) item.qty++
  else items.push({...product,qty:1})
  saveBag(items)
  location.href='cart_whatsapp_order.html'
}
