from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
 p=b.new_page(viewport=dict(width=1366,height=900),reduced_motion="reduce")
 p.set_default_timeout(5000)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 base=os.environ.get('TEST_URL','http://127.0.0.1:3095')
 p.goto(base+'/')
 p.locator('.quick a[href*="visualizers"]').click()
 p.get_by_role("button",name="Model studio",exact=False).first.click()
 p.locator('.ai-story').wait_for()
 p.wait_for_timeout(500)
 if os.getenv("CAPTURE"):p.screenshot(path='../guide-studio.png')
 def run(title):p.get_by_role('button',name=title,exact=True).first.click()
 def visible(t):p.get_by_text(t,exact=False).first.wait_for()
 for name,answer in [('Bigrams',0),('Attention',1),('Temperature',1),('Perplexity',0),('Gradient descent',1),('Rewards',0),('Denoising',1)]:
  run(name)
  for w in [320,390,768,1366]:
   p.set_viewport_size(dict(width=w,height=900))
   assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(name,w)
  assert p.request.get(base+p.locator('.ai-story a').get_attribute('href')).ok
  opts=p.locator('.ai-check button')
  opts.nth(1-answer).click();visible('Try again.')
  opts.nth(answer).click();visible('Correct.')
  if name=='Bigrams':
   visible('66.7%')
   area=p.get_by_label('Training sentences')
   area.fill(area.input_value()+'\nwe like coffee')
   assert '50%' in p.locator('.ai-result').inner_text()
   area.fill('')
   visible('Enter a sentence above')
   run('Reset experiment');visible('66.7%')
  if name=='Attention':run('cat');visible('Later words are hidden')
  if name=='Temperature':p.get_by_role('slider').press('End');visible('Higher temperature spreads')
  if name=='Perplexity':visible('Perplexity 4')
  if name=='Gradient descent':run('Take a step');visible('Loss fell')
  if name=='Rewards':p.get_by_role('slider').press('End');visible('short route wins')
  if name=='Denoising':p.get_by_role('slider').press('End');visible('Step 20 of 20')
  print(name,'passed')
 assert not errors,errors
