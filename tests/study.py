from playwright.sync_api import sync_playwright
import os,json,re
base=os.environ.get("TEST_URL","http://127.0.0.1:3000")
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
 p=b.new_page(viewport={'width':1300,'height':840})
 p.set_default_timeout(6500)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on("dialog",lambda d:d.accept())
 def go(route):
  assert p.goto(base+route).ok
  p.wait_for_timeout(300)
 def see(txt):p.get_by_text(txt,exact=False).first.wait_for()
 def click(txt):p.get_by_text(txt,exact=True).first.click()
 def shot(name):
  if os.getenv('CAPTURE'):p.screenshot(path='../after-'+name+'.png')
 def width():
  for n in [320,390,768,1300]:
   p.set_viewport_size(dict(width=n,height=840));p.wait_for_timeout(90)
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(p.url,n)
 def evidence():return p.evaluate("JSON.parse(localStorage.snai_evidence_v1)")
 go('/playground?tab=quizzes&quiz=quiz-11')
 opts=p.locator('article button')
 opts.first.click()
 see('0/10 correct')
 assert opts.nth(2).is_disabled()
 shot('quiz')
 click("Learning");opts.nth(2).click()
 see('1/10 correct')
 click('Practice');see('0/10 correct')
 p.reload();see('0/10 correct');assert opts.nth(2).is_disabled()
 print("Locked after feedback, separate Learning mode and reload passed")
 go('/revision')
 see('Mistake Notebook · 1')
 shot('revision');width()
 p.locator('#notebook details summary').first.click()
 p.get_by_label("Why did I miss it?").select_option("Concept")
 assert evidence()['quiz-11-q01']['category']=='Concept'
 click("Retry →")
 see("Start exam · 1")
 click("Start exam · 1")
 p.locator('.study-answer').nth(2).click()
 p.reload();see('Submit exam')
 assert p.locator('.study-answer').nth(2).get_attribute('aria-pressed')=='true'
 click('Submit exam');see('Local server verified')
 e=evidence()['quiz-11-q01']
 assert e['first']==False and e['lastIndependent'] and e['due']>e['last']
 print("Notebook, category, retry persistence, first attempt and scheduled review passed")
 go('/practice')
 width();shot('builder')
 p.get_by_label('Module').first.select_option('C20')
 p.get_by_label('Question type').select_option('Ordering')
 p.get_by_label('Deduction per error').select_option('0.5')
 click('Start exam · 1')
 p.locator('.study-answer').first.click()
 p.evaluate("let a=JSON.parse(localStorage.snai_paper_active_1);a.end=Date.now()-1000;localStorage.snai_paper_active_1=JSON.stringify(a)")
 p.reload();see('-0.5 / 1 marks')
 print("Expired paper auto-submit and negative marking passed")
 go('/playground?tab=visualizers&lab=studio');see('Model studio · illustrative data')
 for tab in ['Attention','Bigrams','Temperature','Perplexity','Gradient descent','Rewards','Denoising']:
  p.get_by_role('button',name=tab,exact=True).click()
  if tab=='Gradient descent':
   click("Take a step");see("Step 1");shot('model')
 width()
 go('/lab?tool=wc')
 field=p.get_by_label('Sandbox command')
 field.fill('wc -l < names.txt');field.press('Enter');p.locator('.dc-screen pre').first.wait_for()
 assert '4' in p.locator('.dc-screen pre').first.inner_text()
 width()
 print("Model Studio, command sandbox and responsive layouts passed")
 go('/revision')
 click('Save or restore a study profile')
 p.get_by_label('Profile name').fill('Student test')
 p.get_by_label('Passphrase').fill('test-only-123456789')
 click('Save on computer');see('Saved on the local preview server')
 p.evaluate("localStorage.removeItem('snai_evidence_v1')")
 click('Restore saved profile')
 p.wait_for_timeout(1300)
 assert evidence()['quiz-11-q01']['category']=='Concept'
 print("Encrypted profile save and restore passed")
 go('/')
 p.locator(".sPanel").wait_for()
 p.evaluate("localStorage.removeItem('snai_evidence_v1')")
 p.reload()
 assert 'question=count' in p.get_by_text("Start Challenge",exact=True).locator('..').get_attribute("href")
 assert not errors,errors
 print("Homepage target and browser error check passed")
