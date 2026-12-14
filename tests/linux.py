import os,subprocess,tempfile,time
from playwright.sync_api import sync_playwright,expect
with tempfile.TemporaryDirectory() as d:
 p=subprocess.Popen(['node','preview.mjs'],env={**os.environ,'SNAI_DATA_DIR':d,'PORT':'17990','NO_OPEN':'1'},stdout=subprocess.PIPE,text=True)
 try:
  url=p.stdout.readline().split()[-1]
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH"))
   tab=b.new_page(viewport={'width':1440,'height':870},color_scheme="dark")
   tab.on('pageerror',lambda x:print(str(x)[:200]))
   tab.on('console',lambda x:print(x.text[:130]) if x.type=='error' else None)
   tab.on("response",lambda r:print(r.status,r.url) if r.status>=400 else None)
   tab.goto(url+'lab?question=count&mode=Practice')
   tab.wait_for_function('window.monaco?.editor.getModels().length>0')
   def test(code,match):
    tab.evaluate('s=>window.monaco.editor.getModels()[0].setValue(s)',code)
    t=time.time()
    tab.locator(".go-run").click()
    tab.get_by_role('button',name='Run',exact=True).wait_for(timeout=65000)
    result=tab.locator('.console-box').inner_text()
    print(round(time.time()-t,1),result[:230],flush=True)
    assert match in result
   test('uname -sr\nwhoami\nbash --version | head -1\ngit --version\nfor i in 1 2 3; do echo "step $i"; done\ntouch before.txt','step 3')
   if os.getenv("SHOTS"):tab.screenshot(path='../SNAI-Linux.png')
   test('test ! -e before.txt && echo clean\nwc -l < inventory.txt > count.txt','clean')
   test('git init -q\ngit add inventory.txt\ngit commit -qm "Record inventory"\ngit log -1 --format=%s','Record inventory')
   test('echo "problem" >&2; exit 4','problem')
   test('man wc','SYNOPSIS')
   print('Linux browser smoke passed')
 finally:p.terminate();p.wait()
