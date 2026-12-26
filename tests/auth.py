# Run from repository root with Playwright and Chromium while serving on port 3000. All provider requests are mocked.
from playwright.sync_api import sync_playwright
from pathlib import Path
import time,json
from urllib.parse import urlparse
with sync_playwright() as p:
 b=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 for w,role in [(375,'customer'),(1440,'vendor')]:
  t=b.new_page(viewport={'width':w,'height':850})
  t.set_default_timeout(4000)
  errors=[]
  t.on('pageerror',lambda e: (print('error',str(e)[:120]),errors.append(str(e))))
  t.route('https://**',lambda r:r.abort())
  user={'id':'abc','email':'test@example.com','user_metadata':{'full_name':'Test User'}}
  session={'access_token':'test','refresh_token':'test','user':user,'token_type':'bearer','expires_in':3600,'expires_at':int(time.time()+3600)}
  def api(r):
   path=urlparse(r.request.url).path.split('/')[-1]
   data={'settings':{'external':{'phone':True,'email':True,'google':True}},'user':user,'otp':{},'verify':session,'logout':{},'waplly_stores':[]}.get(path,{})
   if path=='verify' and r.request.post_data_json['token']=='000000':
    return r.fulfill(status=400,json={'message':'Wrong code','code':'otp_expired'})
   r.fulfill(json=data)
  t.route('https://*.supabase.co/**',api)
  root='http://127.0.0.1:3000/pages/'
  target=role+'_dashboard.html'
  t.goto(root+target)
  t.wait_for_selector('#methods:not([inert])')
  assert t.inner_text('#role-pill').lower()==role
  assert t.evaluate('document.documentElement.scrollWidth<=innerWidth')
  t.fill('#email','test@example.com')
  t.click('#email-form button')
  t.wait_for_selector('text=Check your inbox')
  t.fill('#phone','9876543210')
  t.click('#sms-submit')
  t.fill('#otp','000000');t.click('#sms-submit')
  t.wait_for_selector('text=Wrong code')
  t.fill('#otp','123456');t.click('#sms-submit')
  t.wait_for_url('**/'+target)
  t.wait_for_selector('aside .demo-note',state='attached')
  print(w,t.url,t.inner_text('aside .demo-note'))
  for f in Path('pages').glob(role+'_*.html'):
   if 'data-workspace=' not in f.read_text():continue
   t.goto(root+f.name)
   t.wait_for_selector('h1')
   if 'store_management' in f.name:
    t.wait_for_function('!document.querySelector("#store-form").inert')
    assert t.locator('#auth').count()==0
  t.goto(root+target)
  if w==375:t.click('#open-sidebar-btn')
  t.click('aside a[href="welcome.html"]')
  t.wait_for_url('**/welcome.html*')
  t.wait_for_selector('#methods:not([inert])')
  assert not errors,errors
  print('logout ok')
