from playwright.sync_api import sync_playwright
import os
url=os.environ['TEST_URL']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 p=b.new_page(viewport=dict(width=1440,height=930),color_scheme="light",reduced_motion="reduce")
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 p.set_default_timeout(6000)
 def go(path,sel):
  assert p.goto(url+path).ok
  p.locator(sel).first.wait_for()
  p.wait_for_timeout(300)
 def shot(name):
  if os.getenv("CAPTURE"):p.screenshot(path="../dash-"+name+".png")
 go('/','.deskGrid')
 shot("home")
 assert p.evaluate('document.documentElement.dataset.theme')=='light'
 p.emulate_media(color_scheme="dark");p.wait_for_selector("html.dark");shot("dark")
 p.emulate_media(color_scheme="light");p.wait_for_selector("html:not(.dark)")
 for route,sel,n in [('/playground','.dc-hero','play'),('/notes','.folio','learn'),('/progress','details','map'),('/settings','form','settings'),('/','.deskGrid','mobile')]:
  go(route,sel)
  if n!='mobile':shot(n)
  for w in [320,375,768,1024,1280,1440]:
   p.set_viewport_size(dict(width=w,height=850))
   p.wait_for_timeout(90)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(route,w)
   if w==375 and n=='mobile':shot(n)
 print('System theme and layout passed')
 p.get_by_label('Toggle sidebar').click()
 p.reload();p.wait_for_selector('.compact')
 p.set_viewport_size(dict(width=390,height=844))
 p.get_by_label("Open navigation").click()
 p.locator('dialog a[href="/settings"]').click()
 p.get_by_label('Display name').fill("Student")
 p.get_by_label('Exam date').fill("2030-01-01")
 p.get_by_text("Save changes").click()
 go('/','.deskGrid')
 assert 'Student' in p.locator('h1').inner_text()
 assert 'until exam' in p.locator('.shortcuts').inner_text()
 p.locator('.heroStudy a').click()
 p.get_by_text('Mark complete',exact=True).first.click()
 p.get_by_text('Completed',exact=True).first.wait_for()
 go('/','.deskGrid')
 assert p.locator('.ringRow strong').inner_text().startswith('1 /')
 assert not errors,errors
 print('Drawer, preferences, countdown and completion passed')
