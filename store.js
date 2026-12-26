import {projectUrl,publishableKey} from './store-config.js'

const $ = selector => document.querySelector(selector)
const form = $('#store-form')
const params = new URLSearchParams(location.search)
const localKey = 'waplly-store-draft-v1'
const preview = params.has('preview')
const slug = params.get('store')
let client, user

function notice(text, error=false) {
  const target = $('#feedback') || $('#profile p')
  target.textContent = text
  target.dataset.error = String(error)
}
function imageURL(value) {
  return /^data:image\/webp;base64,[a-zA-Z0-9+/]+=*$/.test(value) ? value : ''
}
async function resize(file, key) {
  if(!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size>8*1024*1024)
    throw Error('Choose a JPG, PNG or WebP image up to 8 MB.')
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1,(key==='logo'?360:1340)/Math.max(bitmap.width,bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1,Math.round(bitmap.width*scale))
  canvas.height = Math.max(1,Math.round(bitmap.height*scale))
  canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)
  bitmap.close()
  const data = imageURL(canvas.toDataURL('image/webp',0.82))
  if(!data || data.length>(key==='logo'?400000:1200000)) throw Error('Please use a smaller image.')
  return data
}
async function readStore() {
  if(!client) return slug ? null : JSON.parse(localStorage.getItem(localKey)||'null')
  const query = client.from('waplly_stores').select('*')
  const result = await (slug ? query.eq('slug',slug).eq('published',true) : query.eq('owner_id',user.id)).maybeSingle()
  if(result.error) throw result.error
  return result.data
}
function editor(record) {
  const assets = {logo:record?.logo||'',cover:record?.cover||''}
  let published = !!record?.published
  let theme = record?.theme || 'emerald'
  if(client && !record && localStorage.getItem(localKey)){
    const restore=document.createElement('button')
    restore.textContent=' · Load local draft'
    restore.onclick=()=>{
      if(!confirm('Replace the form with this browser’s local draft? Review before saving.'))return
      restore.remove()
      editor(JSON.parse(localStorage.getItem(localKey)))
      notice('Local draft loaded. Save to upload it to your account.')
    }
    $('#connection').append(restore)
  }
  const pub = $('#pub-btn')
  const save = $('#save-store')
  const fields = form.elements
  for(const field of fields) if(field.name) field.value = record?.[field.name]||''
  fields.namedItem('name').maxLength=100
  fields.slug.maxLength=100
  fields.phone.placeholder='e.g. +91 98765 43210'
  function update(){
    pub.textContent=published?'Unpublish':client?'Publish':'Local draft'
    pub.disabled=!client
    pub.title=client?'':'Publishing requires a Supabase connection'
    for(const button of form.querySelectorAll('[data-theme]'))
      button.setAttribute('aria-pressed',String(button.dataset.theme===theme))
  }
  form.oninput=()=>notice('Unsaved changes')
  for(const button of form.querySelectorAll('[data-theme]')) button.onclick=()=>{
    theme=button.dataset.theme
    update()
    notice('Theme selected. Save to apply.')
  }
  let pending=0
  for(const button of form.querySelectorAll('[data-upload]')){
    const key=button.dataset.upload
    const image=button.closest('.border').querySelector('img')
    if(imageURL(assets[key]))image.src=assets[key]
    const input=$('#'+key)
    button.onclick=()=>input.click()
    input.onchange=async()=>{
      if(!input.files[0])return
      pending++
      button.disabled=true
      try{
        image.src=assets[key]=await resize(input.files[0],key)
        notice('Image ready. Save to apply.')
      }catch(e){notice(e.message,true)}
      finally{pending--; button.disabled=false; input.value=''}
    }
  }
  async function persist(next) {
    if(pending)return notice('Wait for image processing.',true)
    if(next===false && published){
      // Allow unpublishing even if the currently edited fields are invalid.
      pub.disabled=save.disabled=true
      try{
        const {error}=await client.from('waplly_stores').update({published:false}).eq('owner_id',user.id).select('slug').single()
        if(error)throw error
        published=false
        notice('Unpublished. Unsaved edits are still in the form.')
      }catch{notice('Could not unpublish. Check your connection.',true)}
      finally{save.disabled=false; update()}
      return
    }
    if(!form.reportValidity())return
    const data=Object.fromEntries(new FormData(form))
    for(const key in data)data[key]=data[key].trim()
    data.slug=data.slug.toLowerCase().replace(/^.*\//,'')
    if(!data.name || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(data.slug)||data.slug.length<2)
      return notice('Enter a store name and URL slug such as my-shop.',true)
    fields.slug.value=data.slug
    data.phone=data.phone.replace(/[\s()+-]/g,'')
    if(/^\d{10}$/.test(data.phone) && !fields.phone.value.trim().startsWith('+'))data.phone='91'+data.phone
    if((next||data.phone)&&!/^[1-9]\d{7,14}$/.test(data.phone))return notice('Enter a WhatsApp number with country code.',true)
    if(next&&!published&&!confirm('Publish all store details, including contact information and address, to the public?'))return
    const row={...data,...assets,theme,published:next}
    save.disabled=pub.disabled=true
    form.inert=true
    try{
      if(client){
        const {error}=await client.from('waplly_stores').upsert({...row,owner_id:user.id},{onConflict:'owner_id'}).select('slug').single()
        if(error)throw error
      }else localStorage.setItem(localKey,JSON.stringify(row))
      published=next
      notice(client?(next?'Published. Open Store Preview to share.':'Draft saved to Supabase.'):'Draft saved in this browser. Open Store Preview to check it.')
    }catch(e){
      notice(e.code==='23505'?'That URL slug is already taken.':client?'Save failed. Check sign-in, connection and database setup.':'Browser storage unavailable or full.',true)
    }finally{save.disabled=false;form.inert=false;update()}
  }
  form.onsubmit=e=>{e.preventDefault();persist(published)}
  pub.onclick=()=>persist(!published)
  update()
  form.inert=false
}
function storefront(record){
  const profile=$('#profile')
  let url=new URL(location.href)
  let phone=''
  if(record){
    phone=record.phone
    document.title=record.name+' · Waplly'
    profile.dataset.theme=record.theme
    $('#profile h1').textContent=record.name
    $('#profile h1 + span').remove()
    $('#profile p').textContent=record.description
    $('#profile p + div').textContent=[record.address,record.hours,record.email,record.social].filter(Boolean).join(' · ')
    for(const [i,key] of ['cover','logo'].entries()){
      const img=profile.querySelectorAll('img')[i]
      img.alt=record.name+' '+key
      img.src=imageURL(record[key]) || '../assets/brand.png'
    }
    url.search='?store='+encodeURIComponent(record.slug)
    if(!record.published)$("#share-store-btn").style.display="none"
    if(!phone)$('#store-whatsapp-btn').disabled=true
  }
  $('#share-store-btn').onclick=async()=>{
    try{await navigator.clipboard.writeText(url.href);noticeShare('Link copied')}
    catch{prompt('Copy store link',url.href)}
  }
  function noticeShare(message){$('#share-store-btn span:last-child').textContent=message}
  $('#store-whatsapp-btn').onclick=()=>{
    const message='Hello '+$('#profile h1').textContent.trim()+', I would like to place an order.'
    window.open('https://wa.me/'+phone+'?text='+encodeURIComponent(message),'_blank','noopener')
  }
}
async function checkStoreAccess(){
  const status=document.createElement('p')
  status.setAttribute('role','status')
  $('#connection').prepend(status)
  status.textContent='Checking store database…'
  const {error,status:code}=await client.from('waplly_stores')
    .select('slug,published').limit(0)
  if(!error){
    status.textContent='Store database connected · Sign in to save your store.'
    return
  }
  if(code===401) status.textContent='Supabase rejected the public key. Check project settings.'
  else if(code===403) status.textContent='Store database access denied. Check table permissions.'
  else if(code===404 || error.code==='PGRST205') status.textContent='Store table not found. Check the project and SQL setup.'
  else status.textContent='Cannot reach the store database. Check your connection.'
  const retry=document.createElement('button')
  retry.type='button'
  retry.textContent='Retry'
  retry.onclick=()=>{status.remove();checkStoreAccess()}
  status.append(' ',retry)
}

async function start(){
  if(!form&&!preview&&!slug)return storefront(null)
  if(form){
    form.inert=true
    $('#pub-btn').disabled=true
    $('#connection').textContent='Loading store…'
  }else{
    for(const el of document.querySelectorAll('main > :not(#profile), #store-search-form, #profile'))el.style.display='none'
  }
  if(publishableKey){
    if(!/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(projectUrl)||!publishableKey.startsWith('sb_publishable_'))throw Error('Configuration error')
    await new Promise((resolve,reject)=>{
      const lib=document.createElement('script')
      lib.src='../assets/supabase.js'
      lib.onload=resolve
      lib.onerror=reject
      document.head.append(lib)
    })
    client=window.supabase.createClient(projectUrl,publishableKey)
    if(!slug){
      user=(await client.auth.getSession()).data.session?.user
      if(!user){
        if(!form)return location.replace('vendor_store_management.html')
        $('#connection').innerHTML='<form id="auth">Vendor sign-in <input type="email" required placeholder="Your email"><button>Send sign-in link</button></form>'
        checkStoreAccess()
        $('#auth').onsubmit=async e=>{
          e.preventDefault()
          const {error}=await client.auth.signInWithOtp({email:$('#auth input').value.trim(),options:{emailRedirectTo:new URL('vendor_store_management.html',location.href).href}})
          notice(error?'Could not send link. Check email settings.':'Check your email for a sign-in link.',!!error)
        }
        return
      }
      if(form){
        $('#connection').textContent='Store database connected · '+user.email+' · '
        const logout=document.createElement('button')
        logout.textContent='Sign out'
        logout.onclick=async()=>{await client.auth.signOut();location.reload()}
        $('#connection').append(logout)
        $('a[href="welcome.html"]').onclick=async e=>{e.preventDefault();await client.auth.signOut();location.href='welcome.html'}
      }
    }
  }else if(form)$('#connection').textContent='Local draft only · Supabase is not connected. Save before previewing. Use +country code for WhatsApp. Ten-digit numbers default to India.'
  const record=await readStore()
  if(form)return editor(record)
  if(!record){
    $('main').textContent=preview?'Save a store first to preview it.':'Store unavailable or unpublished.'
    return
  }
  storefront(record)
  $('#profile').style.display=''
  if(preview){
    const edit=document.createElement('a')
    edit.href='vendor_store_management.html'
    edit.textContent='← Edit store'
    edit.className='demo-note'
    $('main').prepend(edit)
  }
}
start().catch(()=>{
  if(form)$('#connection').textContent='Store unavailable. Check your connection and Supabase setup. No changes saved.'
  else $('main').textContent='Unable to load store. Please try again.'
})
