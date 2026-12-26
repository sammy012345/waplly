"""Test password recovery with mocked Supabase responses, no real email."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse, parse_qs

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
    page=browser.new_page(viewport={'width':375,'height':830})
    page.set_default_timeout(4000)
    page.route('https://**',lambda r:r.abort())
    url='http://127.0.0.1:3000/pages/welcome.html'
    user={'id':'vendor-1','email':'test@example.com'}
    calls=[]
    def reply(r):
        req=r.request
        path=urlparse(req.url)
        endpoint=path.path.split('/')[-1]
        if endpoint=='settings':
            return r.fulfill(json={'external':{'email':True,'phone':False,'google':False}})
        if endpoint=='token':
            return r.fulfill(status=400,json={'message':'Invalid login credentials'})
        if endpoint=='recover':
            assert parse_qs(path.query)['redirect_to']==[url]
            assert req.post_data_json['email']==user['email']
            calls.append('reset')
            return r.fulfill(json={})
        if endpoint=='user':
            if req.method=='PUT':
                assert req.post_data_json['password']=='new-test-only'
                calls.append('update')
            return r.fulfill(json=user)
        r.abort()
    page.route('https://*.supabase.co/**',reply)
    page.goto(url+'?role=vendor&method=password')
    page.fill('#email',user['email'])
    page.fill('#password','old-test-only')
    page.click('#reveal')
    assert page.get_attribute('#password','type')=='text'
    page.click('#email-submit')
    page.wait_for_selector('text=was not accepted')
    page.click('#reset')
    page.wait_for_selector('text=If this account exists')
    page.goto(url+'#access_token=test&token_type=bearer&expires_in=3600&refresh_token=example&type=recovery')
    page.fill('#recovery input:first-of-type >> nth=0','new-test-only')
    page.locator('#recovery input').last.fill('mismatch')
    page.click('#recovery button')
    page.wait_for_selector('text=Passwords do not match')
    page.locator('#recovery input').last.fill('new-test-only')
    page.click('#recovery button')
    page.wait_for_url('**/vendor_dashboard.html')
    assert calls==['reset','update']
    print('Recovery passed')
