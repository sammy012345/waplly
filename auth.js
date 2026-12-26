import {projectUrl,publishableKey} from './store-config.js'

const pages=new URL('pages/',import.meta.url)
const route=location.pathname.split('/').pop()
const draftMode=route==='vendor_store_management.html' && new URLSearchParams(location.search).has('draft')
const area=document.documentElement.dataset.workspace
const welcome=route==='welcome.html'
const roleKey='waplly-workspace'
const targetKey='waplly-return'
const roles=['customer','vendor']
const roleOf=value=>roles.includes(value)?value:'customer'
const loginUrl=new URL('welcome.html',pages)
const $=s=>document.querySelector(s)
const protectedRoutes=/^(vendor_(dashboard|customers|marketing_tools|orders|products|reports_analytics|store_management|subscription_account)|customer_(dashboard|profile|change_password|my_addresses|my_orders|notifications|order_history|wishlist))\.html$/

export const client=window.supabase.createClient(projectUrl,publishableKey)
export const ready=(async()=>{
  const {data,error}=await client.auth.getSession()
  if(error)throw error
  if(!data.session)return null
  const result=await client.auth.getUser()
  if(result.error){
    if([401,403].includes(result.error.status)){
      await client.auth.signOut({scope:'local'})
      return null
    }
    throw result.error
  }
  return result.data.user
})()

function destination(role){
  const path=localStorage.getItem(targetKey)||''
  return new URL(protectedRoutes.test(path)&&path.startsWith(role+'_')?path:role+'_dashboard.html',pages)
}
function enter(role){
  localStorage.setItem(roleKey,role)
  const url=destination(role)
  localStorage.removeItem(targetKey)
  location.replace(url)
}
async function logout(){
  try{
    const {error}=await client.auth.signOut({scope:'local'})
    if(error)throw error
    localStorage.removeItem(targetKey)
    location.replace(loginUrl)
  }catch{alert('Sign-out failed. Check your connection and retry.')}
}

function signIn(){
  const status=$('#auth-status')
  const cards=[...document.querySelectorAll('[data-role]')]
  const phone=$('#phone'), otp=$('#otp'), verify=$('#verify')
  const params=new URLSearchParams(location.search)
  let role=roleOf(params.get('role')||localStorage.getItem(roleKey))
  function select(value){
    role=value
    $('#draft-link').hidden=value!=='vendor'
    $('#role-pill').textContent=role==='vendor'?'Vendor':'Customer'
    cards.forEach(card=>card.setAttribute('aria-checked',String(card.dataset.role.toLowerCase()===role)))
  }
  select(role)
  for(const card of cards)card.onclick=()=>select(card.dataset.role.toLowerCase())
  if(/error=/.test(location.hash+location.search))status.textContent='Sign-in was cancelled or the link expired. Please try again.'
  const redirect=new URL(loginUrl)
  async function attempt(task){
    const box=$('#methods')
    box.inert=true
    localStorage.setItem(roleKey,role)
    status.textContent='Please wait…'
    try{await task()}
    catch(error){
      status.textContent=error.status===429?'Please wait before requesting another code.':
        error.code==='otp_expired'?'Invalid or expired code. Request a new one.':
        error.message||'Could not connect. Try again.'
    }finally{box.inert=false}
  }
  async function request(options){
    const {error}=await client.auth.signInWithOtp(options)
    if(error)throw error
  }
  $('#google-signup-btn').onclick=()=>attempt(async()=>{
    const {error}=await client.auth.signInWithOAuth({provider:'google',options:{redirectTo:redirect.href}})
    if(error)throw error
  })
  $('#email-form').onsubmit=e=>{
    e.preventDefault()
    attempt(async()=>{
      await request({email:$('#email').value.trim(),options:{emailRedirectTo:redirect.href}})
      status.textContent='Check your inbox. Open the sign-in link in this browser.'
    })
  }
  let number
  $('#phone-signup-form').onsubmit=e=>{
    e.preventDefault()
    attempt(async()=>{
      if(verify.hidden){
        number=phone.value.trim().replace(/[ ()-]/g,'')
        if(/^\d{10}$/.test(number))number='+91'+number
        if(!/^\+[1-9]\d{7,14}$/.test(number))throw Error('Enter a mobile number with country code, e.g. +91.')
        await request({phone:number})
        phone.readOnly=true
        verify.hidden=false
        otp.required=true
        $('#sms-submit').textContent='Verify code'
        status.textContent='Enter the code sent to your phone.'
      }else{
        const {error,data}=await client.auth.verifyOtp({phone:number,token:otp.value.trim(),type:'sms'})
        if(error)throw error
        if(!data.session)throw Error('Verification failed. Request a new code.')
        enter(role)
      }
    })
  }
  $('#change-number').onclick=()=>{
    verify.hidden=true
    otp.required=phone.readOnly=false
    otp.value=status.textContent=''
    $('#sms-submit').textContent='Send OTP'
    phone.focus()
  }
  $('#methods').inert=false
  fetch(projectUrl+'/auth/v1/settings',{headers:{apikey:publishableKey}})
    .then(r=>r.ok?r.json():null).then(settings=>{
      const providers=settings?.external
      if(!providers)return
      if(providers.google===false)$('#google-signup-btn').hidden=true
      if(providers.phone===false)$('#phone-signup-form').hidden=true
      if(providers.email===false)$('#email-form').hidden=true
      if(!providers.google&&!providers.phone&&!providers.email)status.textContent='Sign-in providers are disabled. Contact the store administrator.'
    }).catch(()=>{})
}
function profile(user,label){
  document.title='My Profile · Waplly'
  const box=$('main section')
  const [name,phone,email,whatsapp]=box.querySelectorAll('input')
  const button=box.querySelector('button')
  name.value=user.user_metadata?.full_name||''
  phone.value=user.phone||''
  email.value=user.email||''
  phone.readOnly=email.readOnly=true
  whatsapp.value=user.user_metadata?.whatsapp||''
  box.querySelector('h2').textContent=label
  box.querySelector('h2 + p').textContent='Customer account'
  box.querySelector('div > div').textContent=label.slice(0,2).toUpperCase()
  button.onclick=async()=>{
    button.disabled=true
    const {error}=await client.auth.updateUser({data:{full_name:name.value.trim(),whatsapp:whatsapp.value.trim()}})
    button.disabled=false
    if(error)alert(error.message)
    else location.reload()
  }
}
async function init(){
  const user=await ready
  if(welcome){
    if(user)return enter(roleOf(new URLSearchParams(location.search).get('role')||localStorage.getItem(roleKey)))
    signIn()
    return
  }
  if(area && draftMode && !user){
    document.documentElement.removeAttribute('data-pending')
    return
  }
  if(area){
    if(!user){
      localStorage.setItem(targetKey,route)
      loginUrl.searchParams.set('role',area)
      return location.replace(loginUrl)
    }
    localStorage.setItem(roleKey,area)
    const label=user.user_metadata?.full_name||user.email||user.phone||'Member'
    for(const link of document.querySelectorAll('a[href="welcome.html"]:not(.demo-note)')){
      link.onclick=e=>{e.preventDefault();logout()}
    }
    const side=$('aside[id$="-sidebar"]')
    const account=document.createElement('div')
    account.className='demo-note'
    account.style.overflowWrap='anywhere'
    account.textContent=label
    const change=document.createElement('a')
    change.href=area==='vendor'?'customer_dashboard.html':'vendor_dashboard.html'
    change.textContent=area==='vendor'?'Switch to customer':'Switch to vendor'
    account.append(document.createElement('br'),change)
    side.append(account)
    if(route==='customer_profile.html')profile(user,label)
    if(route.startsWith('customer_'))document.title=document.title.replace('Simarjeet Singh',label)
    if(route==='customer_dashboard.html'){
      $('header h1 + p').textContent='Welcome back, '+label
      let addresses=[]
      try{addresses=JSON.parse(localStorage.getItem('waply_customer_addresses:'+user.id)||'[]')}catch{}
      const address=addresses.find(a=>a.isDefault)||addresses[0]
      $('main article:nth-child(3) p').textContent=addresses.length
      const section=$('main section')
      section.querySelector('h2').textContent=address?.name||label
      section.querySelector('h2').previousElementSibling.textContent=address?.type||'No saved address'
      const lines=section.querySelectorAll('p')
      lines[0].textContent=address?(address.fullLine||[address.house,address.street,address.city,address.state,address.pin].join(', ')):'Add your first delivery address.'
      lines[1].textContent=address?.mobile||''
    }
    if(route==='customer_change_password.html')$('#account-identity').textContent=label
    document.documentElement.removeAttribute('data-pending')
  }
  if(user){
    const link=$('#signin-btn')
    if(link){
      const role=roleOf(localStorage.getItem(roleKey))
      link.textContent=role==='vendor'?'Vendor dashboard':'My account'
      link.onclick=()=>location.href=new URL(role+'_dashboard.html',pages)
    }
  }
  client.auth.onAuthStateChange((event,session)=>{
    if(event==='INITIAL_SESSION')return
    if(session?.user.id!==(user?.id))location.reload()
  })
  window.addEventListener('pageshow',e=>{if(e.persisted)location.reload()})
}
init().catch(()=>{
  if(area){
    document.body.textContent='Cannot verify your session. Check your connection and refresh.'
    document.documentElement.removeAttribute('data-pending')
  }else if(welcome)$('#auth-status').textContent='Could not verify your session. Refresh to retry.'
})
