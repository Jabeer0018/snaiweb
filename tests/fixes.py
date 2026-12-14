from playwright.sync_api import sync_playwright,expect
import os
url=os.environ['TEST_URL']
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 c=b.new_context(viewport=dict(width=1440,height=880),color_scheme='dark',reduced_motion='reduce')
 c.set_default_timeout(15000)
 errors=[]
 c.on("page",lambda t:t.on("pageerror",lambda e:errors.append(str(e))))
 p=c.new_page()
 p.goto(url+'/notes')
 p.locator('.lesson-series').wait_for()
 mod=p.locator('main div.flex.flex-col.justify-between').filter(has_text="Module 01").first
 links=mod.locator('li a')
 assert links.count()>=2
 first=links.first.get_attribute('href')
 second=links.nth(1).get_attribute('href')
 t=c.new_page()
 t.goto(url+first)
 t.get_by_text('Mark complete',exact=True).first.click()
 expect(mod.locator('a').filter(has_text='Resume')).to_have_attribute('href',second,timeout=12000)
 expect(p.get_by_text("Continue Learning",exact=True)).to_have_count(0)
 t.goto(url+second)
 expect(p.get_by_text("Continue Learning",exact=True)).to_be_visible(timeout=12000)
 if os.getenv('FIX_CAPTURE','1'):p.screenshot(path='../patched-learn.png')
 t.get_by_text("Mark complete",exact=True).first.click()
 expect(mod.get_by_text('Review module',exact=False)).to_be_visible(timeout=12000)
 expect(p.get_by_text("Continue Learning",exact=True)).to_have_count(0)
 print('Separate-tab completion, next lesson, resume and completed module passed')
 t.get_by_label("Light theme").click()
 p.wait_for_selector("html:not(.dark)")
 p.get_by_label('Dark theme').click()
 t.wait_for_selector("html.dark")
 p.goto(url+'/revision')
 expect(p.locator('.pending-score')).to_have_text("No attempts")
 if os.getenv('FIX_CAPTURE','1'):p.screenshot(path='../patched-revision.png')
 t.goto(url+'/playground?tab=quizzes&quiz=quiz-11')
 t.locator('article button').first.click()
 expect(p.locator('.study-metric b').first).to_have_text("0 / 1",timeout=13000)
 expect(p.locator('.study-metric b').last).to_have_text("1")
 assert not errors,errors
 print("Cross-tab theme, no attempts and first wrong independent answer passed")
