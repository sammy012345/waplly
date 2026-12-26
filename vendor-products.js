import {ready} from './auth.js'
const owner=(await ready)?.id
const get=id=>document.getElementById(id)
const form=get('v-add-prod-form')
const table=get('vp-tbody')
const template=table.rows[0].cloneNode(true)
const fieldNames=['name','sku','reg','sale','cat','stock','variants','desc']
const file=get('product-photo')
const preview=get('photo-preview')
const submit=form.querySelector('[type=submit]')
const note=get('product-note')
const storageHint=note.textContent
let editing=null
let version=0

const database=new Promise((resolve,reject)=>{
  const request=indexedDB.open('waplly-vendor-products:'+owner,1)
  request.onupgradeneeded=()=>request.result.createObjectStore('products',{keyPath:'id'})
  request.onerror=()=>reject(request.error)
  request.onsuccess=()=>resolve(request.result)
})
async function products(method,value){
  const db=await database
  return new Promise((resolve,reject)=>{
    const tx=db.transaction('products',method==='getAll'?'readonly':'readwrite')
    const store=tx.objectStore('products')
    const request=method==='getAll'?store.getAll():store[method](value)
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=()=>reject(tx.error)
  })
}
function showPhoto(src){
  version++
  submit.disabled=false
  file.value=''
  preview.hidden=get('remove-photo').hidden=!src
  if(src)preview.src=src
  else preview.removeAttribute('src')
  get('pick-photo').lastElementChild.textContent=src?'Change Photo':'Add Product Photo'
  note.textContent=storageHint
}
get('pick-photo').onclick=()=>file.click()
get('remove-photo').onclick=()=>showPhoto('')
file.onchange=async()=>{
  const image=file.files[0]
  if(!image)return
  const current=++version
  submit.disabled=true
  note.textContent='Preparing photo…'
  try{
    if(!['image/png','image/jpeg','image/webp'].includes(image.type)||image.size>8*1024*1024)throw Error()
    const bitmap=await createImageBitmap(image)
    const canvas=document.createElement('canvas')
    const scale=Math.min(1,1024/Math.max(bitmap.width,bitmap.height))
    canvas.width=Math.max(1,Math.round(bitmap.width*scale))
    canvas.height=Math.max(1,Math.round(bitmap.height*scale))
    canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
    bitmap.close()
    if(current===version)showPhoto(canvas.toDataURL('image/webp',.85))
  }catch{
    if(current!==version)return
    submit.disabled=false
    file.value=''
    note.textContent='Photo unchanged. Choose a valid JPG, PNG or WebP up to 8 MB.'
  }
}
function closeForm(){
  editing=null
  form.reset()
  showPhoto('')
  form.classList.add('hidden')
  form.classList.remove('flex')
}
function openForm(item=null){
  closeForm()
  editing=item
  if(item){
    for(const key of fieldNames)get('vp-'+key).value=item[key]
    showPhoto(item.photo)
  }
  form.querySelector('h2').textContent=item?'Edit Product':'Add New Product'
  form.classList.remove('hidden')
  form.classList.add('flex')
  get('vp-name').focus()
}
get('toggle-add-prod').onclick=()=>form.classList.contains('hidden')?openForm():closeForm()
get('cancel-add-prod').onclick=closeForm
function filter(){
  const term=get('vp-search').value.toLowerCase().trim()
  const category=get('vp-cat-filter').value
  for(const row of table.rows)row.hidden=!(row.cells[0].textContent.toLowerCase().includes(term)&&(category==='all'||row.dataset.cat===category))
}
get('vp-search').oninput=get('vp-cat-filter').onchange=filter
function render(item){
  const row=template.cloneNode(true)
  row.dataset.cat=item.cat
  row.id='product-'+item.id
  const [identity,category,price,stock,status,actions]=row.cells
  const img=identity.querySelector('img')
  if(item.photo){img.src=item.photo;img.alt=item.name}
  else img.remove()
  identity.querySelector('p').textContent=item.name
  identity.querySelector('p:last-child').textContent=item.sku
  category.firstElementChild.textContent=item.cat
  category.lastElementChild.textContent=item.variants
  if(item.sale){
    price.firstElementChild.textContent='$'+item.reg
    price.lastElementChild.textContent='$'+item.sale
  }else price.textContent='$'+item.reg
  stock.textContent=item.stock+' in stock'
  status.firstElementChild.textContent='Local draft'
  const [edit,remove]=actions.querySelectorAll('button')
  edit.onclick=()=>openForm(item)
  remove.onclick=async()=>{
    if(!confirm('Delete this product and its photo?'))return
    try{
      await products('delete',item.id)
      if(editing?.id===item.id)closeForm()
      row.remove()
    }catch{alert('Could not delete this product.')}
  }
  get(row.id)?.remove()
  table.prepend(row)
}
form.onsubmit=async event=>{
  event.preventDefault()
  if(submit.disabled)return
  const item={id:editing?.id??Date.now(),photo:preview.getAttribute('src')||''}
  for(const key of fieldNames)item[key]=get('vp-'+key).value.trim()
  if(!item.name||!item.sku){note.textContent='Enter a product name and SKU.';return}
  submit.disabled=true
  try{
    await products('put',item)
    render(item)
    get('vp-search').value=''
    get('vp-cat-filter').value='all'
    filter()
    closeForm()
  }catch{note.textContent='Could not save. Check browser storage space and permissions.'}
  finally{submit.disabled=false}
}
try{(await products('getAll')).forEach(render)}
catch{note.textContent='Browser storage unavailable.'}
