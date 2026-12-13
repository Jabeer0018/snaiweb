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
 def click(s):p.get_by_text(s,exact=True).first.click()
 def size(w):
  p.set_viewport_size(dict(width=w,height=850));p.wait_for_timeout(150)
  width=p.evaluate('document.documentElement.scrollWidth')
  print(p.url,w,width)
  assert width<=w
 size(1366)
 go('/playground?tab=contest')
 click('Medium')
 assert p.locator('main h3').filter(has_text="The Lab Inventory").count()==0
 click('All')
 click('Open guided lab →')
 click('Zen mode')
 assert p.locator('.zen-lab').count()==1
 p.keyboard.press('Escape')
 p.get_by_label('Increase terminal text').click()
 field=p.get_by_label('Interactive terminal command input')
 field.fill('mkdir output');field.press('Enter')
 click('History')
 p.get_by_label("Search command history").fill('mkdir')
 click('Append history to script →')
 assert p.get_by_label('Solution script editor').input_value()=='mkdir output'
 p.get_by_role('button',name='Terminal',exact=True).first.click()
 p.reload();click('Continue lab →')
 p.get_by_text('Workspace restored',exact=True).wait_for()
 field.fill('ls');field.press('Enter')
 p.locator('pre').filter(has_text='output').first.wait_for()
 click('Run checks')
 click('Try again')
 for w in [320,375,430]:
  size(w)
 click('Terminal & Tools')
 size(375)
 click('Solution Script')
 size(375)
 print('lab checks OK')
 size(1366)
 go('/playground?tab=coding');click('Open challenge →')
 code=p.get_by_label('Bash and Git script editor')
 code.fill('mkdir vault')
 click('Submit')
 click('Try again')
 assert code.evaluate('e=>document.activeElement===e')
 p.reload();click('Open challenge →')
 assert code.input_value()=='mkdir vault'
 size(320)
 size(1366)
 go('/playground?tab=visualizers&lab=permissions')
 p.get_by_text('Linux Permissions Visualizer',exact=True).wait_for()
 for i in range(9):
  p.locator('#labs button[aria-pressed]').filter(has_text='0'+str(i+1)).first.click()
  p.wait_for_timeout(350)
  size(375)
  size(1366)
 print('visualizers OK')
 go('/notes/09-git-github/git-workflow-and-github')
 q=json.load(open("content/knowledge-checks/09-git-github.json"))[0]
 p.locator('#recall button').nth((q['correctIndex']+1)%4).click()
 click('Check Answer')
 go('/revision')
 click('Start review')
 click(q['options'][q['correctIndex']])
 click('Check Answer')
 p.get_by_text('Review complete',exact=True).wait_for()
 print('recall OK',errors)
 assert not errors
