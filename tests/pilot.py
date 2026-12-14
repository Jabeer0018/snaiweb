import os, subprocess,tempfile,json
from playwright.sync_api import sync_playwright,expect
with tempfile.TemporaryDirectory() as d:
 srv=subprocess.Popen(['node','preview.mjs'],env=dict(os.environ,HOME=d,PORT='18904',NO_OPEN='1'),stdout=subprocess.PIPE,text=True)
 try:
  url=srv.stdout.readline().split()[-1]
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
   p=b.new_page(viewport={'width':1380,'height':960},color_scheme='dark')
   p.on('dialog',lambda x:x.accept())
   errors=[]
   p.on("pageerror",lambda x:errors.append(str(x)))
   p.set_default_timeout(9000)
   def go(path):
    assert p.goto(url+path).ok
    p.wait_for_timeout(500)
   def button(label):return p.get_by_role("button",name=label,exact=True).first
   def width():
    for w in (320,390,768,1380):
     p.set_viewport_size({'width':w,'height':960});p.wait_for_timeout(150)
     assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(w,p.url)
   go('')
   button('Exam tomorrow').click()
   p.get_by_label('Time available').select_option('120')
   assert sum(int(s.split()[0]) for s in p.locator('.session-plan li small').all_text_contents())==120
   width()
   if os.getenv('SHOTS'):p.screenshot(path='../session.png')
   p.locator('.session-plan ol a').nth(1).click()
   expect(p.get_by_role('combobox',name='Minutes')).to_have_value('60')
   expect(p.get_by_text("12 fundamentals",exact=True)).to_be_visible()
   button('Start exam · 40').click()
   button('Mark for review').click();p.reload()
   button('Remove flag').wait_for()
   ids=p.evaluate('JSON.parse(localStorage.snai_paper_active_1).ids')
   bank={q['id']:q['level'] for q in json.load(open('content/practice-bank.json'))}
   assert [sum(bank[k]==x for k in ids) for x in ['Easy','Medium','Hard']]==[12,20,8]
   button("Submit exam").click();p.get_by_text('Review by topic').wait_for()
   print("Planner, 30/50/20 paper, persisted flags and analysis passed")
   go('playground?tab=discovery')
   p.locator('#drills summary').click()
   p.locator('#drills button').nth(1).click()
   p.locator('#drills [role=status]').wait_for()
   width()
   go('')
   expect(p.locator(".session-plan")).to_contain_text("Focus on terminal cli")
   go("playground?tab=visualizers&lab=pipes")
   button('Remove sort').click()
   p.get_by_text('3 · 5 groups').wait_for()
   width()
   go("notes/03-terminal-cli/cli-fundamentals-and-piping")
   p.get_by_text("Check your reasoning",exact=True).first.wait_for()
   print("Warm-up, recommendations, pipes, lesson and responsive checks passed")
   go('lab?tool=wc&engine=linux')
   f=p.get_by_label('Sandbox command')
   f.fill('uname -s && wc -l < names.txt');f.press('Enter')
   expect(p.locator('.dc-screen pre')).to_contain_text('Linux',timeout=68000)
   print("Linux scratch passed")
   go('lab?question=count&mode=Practice')
   p.wait_for_function('window.monaco?.editor.getModels().length>0')
   p.evaluate('window.monaco.editor.getModels()[0].setValue("wc -l < inventory.txt | busybox cat > count.txt")')
   button("Submit").click()
   expect(p.locator('.dc-review')).to_contain_text("10/10",timeout=99000)
   expect(p.locator(".dc-review")).to_contain_text("Verified in Linux")
   p.locator('.compare-files').wait_for()
   p.get_by_text('Recent submissions (1)').wait_for()
   assert not errors,errors
   print('Pilot passed')
   b.close()
 finally:srv.terminate();srv.wait()
