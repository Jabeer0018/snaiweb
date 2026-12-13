from playwright.sync_api import sync_playwright, Error
import os, json
bank=json.load(open('content/discovery.json'))
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH'))
 ctx=b.new_context(viewport={'width':1366,'height':840});p=ctx.new_page()
 p.set_default_timeout(7000)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 def click(name):p.get_by_role("button",name=name,exact=True).first.click()
 def show(text):p.get_by_text(text,exact=True).first.wait_for()
 def capture(name):
  if os.getenv("CAPTURE"):p.screenshot(path='../dc-'+name+'.png')
 def width(n):
  p.set_viewport_size({'width':n,'height':850});p.wait_for_timeout(180)
  actual=p.evaluate('document.documentElement.scrollWidth')
  assert actual<=n,(n,actual)
 p.goto(os.getenv('TEST_URL','http://127.0.0.1:3000')+'/playground')
 home=p
 def launch():
  global p,term,script
  with ctx.expect_page() as tab:
   home.locator('.dc-row').first.click()
  p=tab.value
  p.on("pageerror",lambda e:errors.append(str(e)))
  p.set_default_timeout(8000)
  p.locator(".studio").wait_for()
  assert "/lab?" in p.url and not p.locator("nav,footer").count()
  assert p.evaluate("document.documentElement.scrollHeight<=innerHeight")
  assert home.get_by_label("Search discovery questions").input_value()=="placement"
  term=p.get_by_label("Discovery terminal")
  script=p.get_by_label("Discovery script")
 def back():
  global p
  with p.expect_event('close'):
   try:
    p.get_by_role('button',name='Back to questions').click(no_wait_after=True)
   except Error:
    if not p.is_closed():raise
  assert p.is_closed() and not home.is_closed()
  p=home
 show("Question bank")
 capture("list")
 for w in [320,375,768,1366]:width(w)
 assert len(p.locator('.dc-row').all())==30
 p.get_by_label("Search discovery questions").fill('placement')
 launch()
 term=p.get_by_label("Discovery terminal")
 def enter(command):
  term.fill(command);term.press("Enter")
 capture('clean')
 click('Toggle fullscreen')
 p.wait_for_function("!!document.fullscreenElement")
 click('Toggle fullscreen')
 p.wait_for_function("!document.fullscreenElement")
 enter("help")
 p.locator('.dc-screen').get_by_text('Reference index',exact=False).first.wait_for()
 topics=p.locator('.dc-screen pre').last.inner_text().split('Reference index')[-1].split()
 assert len(topics)>=49
 for name in topics:
  enter("man "+name);show("man "+name)
  assert "DESCRIPTION" in p.locator('.dc-doc').inner_text(),name
  p.keyboard.press("q")
 print(len(topics),"references, new tab and full screen passed")
 enter('clear')
 grip=p.get_by_role('separator',name='Resize panels')
 grip.press('ArrowRight');assert grip.get_attribute('aria-valuenow')=='42'
 grip.press('Home')
 click('Toggle theme');p.wait_for_timeout(400);capture('dark');click('Toggle theme');p.wait_for_timeout(300)
 enter("help wc");show("man wc")
 assert 'external command' in p.locator('.studio-note').inner_text()
 for flag in ['--max-line-length','--total','--files0-from','--chars']:
  assert flag in p.locator('.dc-doc').inner_text()
 capture('help')
 p.keyboard.press('q')
 enter('wc --help')
 p.locator('.dc-screen').get_by_text('--max-line-length',exact=False).first.wait_for()
 enter('apropos count');p.get_by_text('wc — count lines',exact=False).first.wait_for()
 enter('info awk');show('man awk');click('Terminal')
 enter('help cd');p.get_by_text('Change the shell working directory',exact=False).first.wait_for()
 term.fill('cat pla');term.press('Tab');assert term.input_value()=='cat placements.txt '
 enter('clear')
 enter('echo saved > scratch')
 term.wait_for()
 enter('man cut')
 show("man cut")
 assert not p.locator('select').count()
 p.keyboard.press('/')
 p.get_by_label("Search manual").fill("field")
 p.keyboard.press("Enter");p.keyboard.press("n");p.keyboard.press("Shift+n")
 assert p.locator('mark[data-current=true]').count()==1
 for key in ["g","Space","b","Shift+g"]:p.keyboard.press(key)
 capture('manual')
 p.keyboard.press("q")
 enter('cat scratch')
 show("saved")
 enter('cut -d, -f2,4 placements.txt')
 p.wait_for_timeout(400);capture('task')
 click('Script')
 script=p.get_by_label("Discovery script")
 script.fill("cut -d, -f2 placements.txt > report.txt")
 click("Submit script")
 show("Explain solution")
 click("Try again")
 script.fill("cut --delimiter=',' --fields=2,4 placements.txt > report.txt")
 click("Submit script")
 show("10/10");click("Explain solution");capture("report")
 back()
 home.locator('.dc-row').get_by_text('10/10',exact=True).wait_for()
 click("Independent")
 launch()
 assert p.get_by_role('button',name='Try a command to unlock a hint').is_disabled()
 enter('ls');show("Reveal a hint");click("Reveal a hint")
 back()
 click("Exam")
 launch()
 assert p.get_by_role('button',name="Reveal a hint").count()==0
 assert p.get_by_role('button',name="Explain solution").count()==0
 click("Script")
 script.fill(bank[6]["solution"])
 p.wait_for_timeout(200)
 p.reload();click("Script")
 assert script.input_value()==bank[6]["solution"]
 click("Submit script");click("Finish exam")
 show('10/10')
 back()
 click('Exam')
 p.get_by_label("Search discovery questions").fill("placement")
 launch()
 click("Script");script.fill(bank[6]['solution']);p.wait_for_timeout(250)
 p.evaluate("""()=>{const k='snai_discovery_1_open',v=JSON.parse(sessionStorage[k]);v.end=Date.now()+100;sessionStorage[k]=JSON.stringify(v)}""")
 p.reload();show("10/10")
 back()
 click("Guided")
 launch()
 click('Script')
 assert script.input_value().startswith('cut --delimiter')
 click('Terminal')
 for w in [320,375,430,768]:width(w)
 click("Workspace")
 enter("man cut");show('man cut')
 for w in [320,375,430,768]:width(w)
 width(375);capture("phone");click("Back · q")
 print("Manual, workspace, three modes, reload, exam submission and expiry passed.")
 failures=p.evaluate("""async bank=>{const w=new Worker('/discovery/worker.js',{type:'module'});let reports=[];
 for(const q of bank){const g=await new Promise((resolve,reject)=>{w.onmessage=e=>resolve(e.data);w.onerror=e=>reject(Error(e.message));w.postMessage({kind:'grade',q,code:q.solution});setTimeout(()=>reject(Error('timeout')),10000)});if(g.score!==10)reports.push([q.id,g.failure||g.error||g.score]);}w.terminate();return reports}""",bank)
 assert not failures,failures
 assert not errors,errors
 print("All 30 exercises passed in browser worker.")
