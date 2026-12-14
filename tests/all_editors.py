"""Check the built workspaces with the supplied solutions in a fresh guest profile."""
import json,os,subprocess,tempfile
from playwright.sync_api import sync_playwright,expect
with tempfile.TemporaryDirectory() as d:
 p=subprocess.Popen(['node','preview.mjs'],env={**os.environ,'PORT':'17555','SNAI_DATA_DIR':d,'NO_OPEN':'1'},stdout=subprocess.PIPE)
 try:
  url=p.stdout.readline().decode().strip().split()[-1]
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
   page=b.new_page(viewport={'width':1260,'height':768})
   page.set_default_timeout(4500)
   page.on('pageerror',lambda e:print('JS error',e))
   bad=[]
   for name in ['playground/challenges-100','playground/contest-challenges','discovery']:
    data=json.load(open('content/'+name+'.json'))
    for item in data:
     try:
      page.goto(url+'lab?mode=Learning&question='+item['id'])
      page.wait_for_function('window.monaco?.editor.getModels().length>0')
      page.evaluate('s=>window.monaco.editor.getModels()[0].setValue(s)',item.get('solution') or item['workedSolution']['commands'])
      page.locator('.dc-bar .dc-submit').click()
      expect(page.locator('.dc-review')).to_contain_text('10/10',timeout=2000)
     except Exception as e:
      print(item['id'],str(e)[:300],flush=True);bad.append(item['id'])
    print(name,len(data),'checked',flush=True)
   b.close()
   assert not bad,bad
 finally:p.terminate();p.wait()
