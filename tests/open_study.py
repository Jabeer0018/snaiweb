"""Test public study, browser persistence and retired routes on the production export."""
import os, subprocess, tempfile, re
from playwright.sync_api import sync_playwright
with tempfile.TemporaryDirectory() as home:
 p=subprocess.Popen(['node','preview.mjs'],env={**os.environ,'NO_OPEN':'1','PORT':'18233','HOME':home},stdout=subprocess.PIPE,text=True)
 try:
  url=p.stdout.readline().strip().split()[-1]
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
   page=b.new_page()
   requests=[]; errors=[]
   page.on('request',lambda r:requests.append(r.url))
   page.on('pageerror',lambda e:errors.append(str(e)))
   for path in ['', 'guide','notes','progress','playground','settings','privacy','revision','playground?tab=quizzes&quiz=quiz-11']:
    assert page.goto(url+path).ok
    page.wait_for_timeout(350)
    assert not re.search(r'\b(leaderboard|XP|sign in|log in|community)\b',page.locator('body').inner_text(),re.I),path
    assert not page.locator('a[href="/community"]').count()
   page.locator('article button').first.click(timeout=6000)
   page.wait_for_function("localStorage.getItem('snai_theory_quizzes_v2')",timeout=5000)
   page.reload()
   page.wait_for_function("document.querySelector('article button')?.disabled",timeout=5000)
   assert not any('/api/community' in x for x in requests)
   assert not errors,errors
   assert page.request.get(url+'api/community').status==404
   assert page.request.post(url+'api/community',data={'action':'login'}).status in (404,405)
   assert page.request.get(url+'community').status==404
   print("Open navigation, quiz persistence and retired routes passed")
   b.close()
 finally:p.terminate();p.wait()
