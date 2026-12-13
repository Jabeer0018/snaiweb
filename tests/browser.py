from playwright.sync_api import sync_playwright
import json,os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 p=b.new_page()
 p.set_default_timeout(4000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 url=os.environ.get('TEST_URL','http://127.0.0.1:3000')
 def go(route):
  r=p.goto(url+route,wait_until='domcontentloaded');p.wait_for_timeout(350)
  assert r.status==200,route
 for route in ['/commands','/resources','/','/notes','/revision','/playground','/playground?tab=coding','/playground?tab=mock-tests','/mock-tests/mock-01','/notes/09-git-github/git-workflow-and-github']:
  go(route)
  for w in [320,375,390,430,768,1366]:
   p.set_viewport_size(dict(width=w,height=820));p.wait_for_timeout(90)
   width=p.evaluate('document.documentElement.scrollWidth')
   assert width <= w,(route,w,width)
  print('loaded',route)
 def click(s):p.get_by_text(s,exact=True).first.click()
 go('/mock-tests/mock-01')
 q=json.load(open('content/quizzes/mock-01.json'))['questions'][0]
 click('Start Real Exam');click(q['options'][(q['correctAnswer']+1)%4]);click('Submit Exam');click('Confirm Submit')
 click('Retry Incorrect (1)');p.reload();click(q['options'][q['correctAnswer']]);click('Submit Exam');click('Confirm Submit')
 result=p.evaluate('JSON.parse(localStorage.snai_mock_exams_v3).completed["mock-01"][0]')
 print('retry',result['percentage'],result['maxPoints'],result['unattemptedCount'])
 assert result['percentage']==100 and result['unattemptedCount']==0
 click('My revision plan →');click('Practise now')
 p.get_by_text("Check your understanding",exact=True).first.wait_for()
 print('practice loaded')
 go('/playground?tab=contest');click('The Lab Inventory')
 field=p.get_by_label("Interactive terminal command input")
 for cmd in ['mkdir output','echo 5 > output/count.txt']:
  field.fill(cmd);field.press('Enter')
 click('Run checks')
 p.wait_for_timeout(200)
 def entry():return p.evaluate('JSON.parse(localStorage.snai_cli_contest_progress_v1)["cli-a1"]')
 print('visible',entry());assert not entry()['solved'] and entry()['bestPassed']==entry()['totalChecks']
 for cmd,solved in [('echo 5',False),('wc -l < inventory.txt',True)]:
  click('Solution Script')
  p.get_by_label('Solution script editor').fill('mkdir output\n'+cmd+' > output/count.txt')
  p.get_by_role('button',name='Submit & Validate (3 Seeds)').click()
  p.wait_for_timeout(200)
  print('submit',entry())
  assert entry()['solved']==solved
 p.reload();click('The Lab Inventory');click('Solution Script')
 assert 'inventory.txt' in p.get_by_label("Solution script editor").input_value()
 print('restored draft')
 for route in ['/','/revision','/commands','/resources','/playground']:
  go(route)
  p.set_viewport_size(dict(width=375,height=812))
  if route=='/': p.get_by_role('button',name='Light theme',exact=True).click()
  p.get_by_label('Dark theme',exact=True).first.click()
  p.wait_for_timeout(275)
  assert p.evaluate('document.documentElement.scrollWidth')==375
 print('dark smoke passed')
 assert not errors,errors
