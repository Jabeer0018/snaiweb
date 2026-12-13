from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 p=b.new_page(viewport={'width':1440,'height':860},reduced_motion="reduce")
 p.set_default_timeout(5000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 base=os.environ.get("TEST_URL","http://127.0.0.1:3098")
 def home():
  assert p.goto(base+'/').ok
  p.locator('.sIn').first.wait_for()
 def shot(name):
  if os.getenv('CAPTURE'):p.screenshot(path='../studio-'+name+'.png')
 def jump(id):
  p.locator('#'+id).evaluate('e=>e.scrollIntoView()')
  p.wait_for_timeout(180)
 home()
 for page in ['intro','labs','plan']:
  jump(page);shot(page)
 jump('labs')
 p.get_by_label('Next lab').click()
 assert 'lab=studio' in p.locator('.sCarousel a').get_attribute('href')
 p.keyboard.press('ArrowRight')
 assert 'lab=network' in p.locator('.sCarousel a').get_attribute('href')
 p.get_by_label('Previous lab').click()
 p.locator('.sCarousel a').click()
 p.wait_for_url('**/playground?tab=visualizers&lab=studio')
 home()
 p.get_by_label("Search course content").click()
 p.get_by_placeholder("Search topics",exact=False).wait_for()
 p.keyboard.press('Escape')
 p.locator('.sNav button').click()
 p.locator('dialog[open]').wait_for()
 p.keyboard.press('Escape')
 p.locator('.sDock [aria-label="Light theme"]').click()
 p.reload();p.locator('.sIn').first.wait_for()
 assert p.evaluate('document.documentElement.dataset.theme')=='light'
 shot('light')
 p.locator('.sDock [aria-label="Dark theme"]').click()
 print('Lab carousel, arrow keys, search, menu and persistent theme passed')
 for w,h in [(1440,860),(1024,600),(844,390),(768,1024),(390,844),(320,568)]:
  p.set_viewport_size({'width':w,'height':h})
  for page in ['intro','labs','plan']:
   jump(page)
   if w==390:shot('mobile-'+page)
   assert p.evaluate("document.documentElement.scrollWidth<=innerWidth")
   assert p.locator('#'+page).evaluate('e=>[...e.querySelectorAll("h1,h2,p,a,button")].every(x=>x.getBoundingClientRect().left>=0&&x.getBoundingClientRect().right<=innerWidth+1)'),(w,page)
  p.locator('.sNav button').click()
  p.locator('dialog[open]').wait_for()
  assert p.locator('dialog').evaluate("e=>e.scrollWidth<=e.clientWidth+1")
  p.keyboard.press("Escape")
 print('Three sections and full-screen menu passed at six viewport sizes')
 jump('plan')
 link=p.locator('.sPlan .sLink').first
 href=link.get_attribute('href')
 link.click()
 p.wait_for_url(base+href)
 p.wait_for_function("localStorage.snai_progress_v1")
 home()
 p.get_by_text('Resume lesson',exact=True).first.wait_for()
 assert p.locator('.sHero a').get_attribute('href')==href
 p.evaluate("""localStorage.snai_evidence_v1=JSON.stringify({example:{missed:true,due:1,topic:"C03"}});window.dispatchEvent(new Event("snai-study"))""")
 p.get_by_text('Review all (1)',exact=True).wait_for()
 assert not errors,errors
 print('Lesson resume and due review count passed without page errors')
