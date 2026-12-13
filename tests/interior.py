"""Exercise the redesigned course after starting preview.mjs."""
from playwright.sync_api import sync_playwright
import os
url=os.getenv('TEST_URL','http://127.0.0.1:3096')
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
 c=b.new_context(viewport={'width':1366,'height':820},reduced_motion='reduce')
 p=c.new_page()
 errors=[]
 c.on('page',lambda t:t.on('pageerror',lambda e:errors.append(str(e))))
 p.on('pageerror',lambda e:errors.append(str(e)))
 c.set_default_timeout(6000)
 p.goto(url+'/')
 p.locator('.rail a[href="/playground"]').click()
 p.locator('.dc-bank').wait_for()
 assert p.locator('.lab-tabs button').count()==6
 for mode,count in [('Easy',14),('Medium',12),('Hard',4)]:
  p.get_by_label('Question difficulty').select_option(mode)
  assert p.locator('.dc-row').count()==count,mode
 p.get_by_text('Clear filters ×').click()
 assert p.locator('.dc-row').count()==30
 with c.expect_page() as tab:
  p.locator('.dc-row').first.click()
 lab=tab.value
 lab.locator('.manual-shortcut').first.click()
 lab.locator('.dc-doc').wait_for()
 assert 'DESCRIPTION' in lab.locator('.dc-doc').inner_text()
 lab.keyboard.press('q')
 lab.locator('.shell-shortcuts button').last.click()
 prompt=lab.get_by_label('Discovery terminal')
 assert prompt.input_value()=='ls'
 prompt.press('Enter')
 lab.locator('.dc-screen pre').first.wait_for()
 assert 'inventory.txt' in lab.locator('.dc-screen').inner_text()
 lab.set_viewport_size({'width':375,'height':820})
 lab.get_by_role('button',name='Task',exact=True).click()
 lab.locator('.manual-shortcut').first.click()
 lab.locator('.dc-doc').wait_for()
 lab.get_by_role('button',name='Toggle theme').click()
 lab.close()
 print('Homepage navigation, six sections, filtering, separate lab, manual shortcut, terminal and mobile reader passed')
 for theme in ['light','dark']:
  p.evaluate('t=>localStorage.setItem("snai-theme",t)',theme)
  for path in ['playground','playground?tab=contest','playground?tab=coding','playground?tab=quizzes','playground?tab=visualizers','playground?tab=mock-tests','practice','mock-tests/mock-01','revision','notes','notes/09-git-github/git-workflow-and-github','commands','resources','saved','papers','privacy','terms']:
   assert p.goto(url+'/'+path).ok
   p.wait_for_timeout(280)
   assert p.evaluate('document.documentElement.dataset.theme')==theme
   for w in (320,390,768,1024,1440):
    p.set_viewport_size({'width':w,'height':850})
    p.wait_for_timeout(55)
    assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(theme,path,w)
   if path.startswith("notes/"):
    p.get_by_role("button",name="Focus mode").click()
    assert not p.locator(".interior-nav").is_visible()
    p.keyboard.press("Escape")
    p.locator(".interior-nav").wait_for()
   if path=='commands':
    p.get_by_label('Filter commands',exact=True).fill('wc')
    p.locator('.reference-cards a[href="/commands/wc"]').first.wait_for()
  print(theme,'17 routes across five widths passed')
 assert not errors,errors
