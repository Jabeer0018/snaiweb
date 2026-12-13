"""Study Desk entry points and recovery after navigating away."""
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 p=b.new_page(viewport={'width':1440,'height':860},reduced_motion='reduce')
 p.set_default_timeout(10000)
 base=os.environ.get('TEST_URL','http://127.0.0.1:3000')
 def home():
  assert p.goto(base+'/').ok
  p.locator('.deskGrid').wait_for()
 home()
 assert p.request.get(base+'/api/health').json()['status']=='ready'
 p.keyboard.press('Control+k')
 p.locator('[role="dialog"] input').wait_for()
 p.keyboard.press('Escape')
 p.get_by_label("Dark theme").click()
 home()
 assert p.evaluate("document.documentElement.dataset.theme")=='dark'
 link=p.locator('.heroStudy a')
 href=link.get_attribute('href')
 link.click()
 p.wait_for_url(base+href)
 p.wait_for_function("localStorage.snai_progress_v1")
 home()
 p.get_by_text('Resume lesson',exact=True).first.wait_for()
 assert p.locator('.heroStudy a').get_attribute('href')==href
 p.evaluate("""localStorage.snai_evidence_v1=JSON.stringify({example:{missed:true,due:1,topic:"C03"}});window.dispatchEvent(new Event("snai-study"))""")
 p.get_by_text('Review 1 past mistake',exact=True).wait_for()
 print('Health, search, persistent theme, resume and due count passed')
 p.goto(base+'/lab?question=count&mode=Guided')
 for cycle in [0,1]:
  p.get_by_text('Doubt or feedback',exact=True).click()
  field=p.get_by_label('What did you try?',exact=False)
  if not cycle:
   field.fill('How do I count without printing the file name?')
   p.reload()
  else:
   assert field.input_value().startswith('How do I count')
 home()
 assert 'Resume' in p.locator('.plan .task').first.inner_text()
 print('Question notes and lab resume passed')
