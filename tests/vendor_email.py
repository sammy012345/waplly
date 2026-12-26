"""Run from the repository root with the website served on port 3000."""
from playwright.sync_api import sync_playwright
from urllib.parse import urlparse
import time

with sync_playwright() as p:
    browser = p.chromium.launch(executable_path='/usr/bin/chromium', args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':375, 'height':820})
    page.set_default_timeout(4000)
    page.route('https://**', lambda r:r.abort())
    user = {'id':'test-vendor','email':'vendor@example.com'}
    responses = [500,429,200]

    def respond(route):
        endpoint = urlparse(route.request.url).path.split('/')[-1]
        if endpoint == 'otp':
            code = responses.pop(0)
            return route.fulfill(status=code,json={} if code==200 else {'message':'Error sending magic link email'})
        if endpoint == 'token':
            assert 'grant_type=password' in route.request.url
            return route.fulfill(json={'access_token':'test','refresh_token':'test','token_type':'bearer','user':user,'expires_in':3600,'expires_at':int(time.time()+3600)})
        if endpoint == 'settings':
            return route.fulfill(json={'external':{'phone':False,'google':False,'email':True}})
        if endpoint in ('user','signup'):
            return route.fulfill(json=user)
        route.abort()

    page.route('https://*.supabase.co/**', respond)
    page.goto('http://127.0.0.1:3000/pages/welcome.html?role=vendor')
    page.fill('#email',user['email'])
    for message in ['delivery unavailable','temporarily limited','Check your inbox','seconds before requesting']:
        page.click('#email-submit')
        page.wait_for_selector('text='+message)
    assert not responses
    page.click('[data-method=signup]')
    page.fill('#password','example-only')
    page.click('#email-submit')
    page.wait_for_selector('text=confirmation link')
    page.click('[data-method=password]')
    page.fill('#password','example-only')
    page.click('#email-submit')
    page.wait_for_url('**/vendor_dashboard.html')
    page.click('#open-sidebar-btn')
    page.click('.password-settings summary')
    page.fill('[aria-label="New password"]','example-only')
    page.fill('[aria-label="Confirm password"]','example-only')
    page.click('.password-settings button')
    page.wait_for_selector('text=Password saved')
    print('Vendor email flow passed')
