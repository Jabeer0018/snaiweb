"""Exercise the five AI lessons and score every new theory quiz in Chromium."""
import json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
base=os.getenv("TEST_URL","http://127.0.0.1:3000")
series=json.loads(Path("content/ai-lessons.json").read_text())
bank={q["id"]:q for q in json.loads(Path("content/mcqs/theory-quizzes.json").read_text())}
ids=set()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
 p=b.new_page(viewport={"width":1366,"height":890})
 p.set_default_timeout(7000)
 errors=[]
 p.on("pageerror",lambda e:errors.append(str(e)))
 def shot(name):
  if os.getenv("CAPTURE"):p.screenshot(path="../ai-"+name+".png")
 def button(name):return p.get_by_role("button",name=name,exact=True).first
 def width(w):
  p.set_viewport_size({"width":w,"height":890})
  p.wait_for_timeout(160)
  assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),p.url
 p.goto(base+"/notes")
 p.get_by_text("How AI learns and predicts").first.wait_for()
 shot("notes")
 for w in [320,375,1366]:width(w)
 for i,l in enumerate(series):
  q=bank[l["quiz"]]
  p.goto(base+l["href"])
  slider=p.get_by_role("slider")
  slider.wait_for()
  p.wait_for_timeout(250)
  assert p.locator('#recall').get_by_text("Check Answer").count()==3
  assert len(q["questions"])==10
  for w in [375,1366]:width(w)
  out=p.locator('[aria-label="Interactive example"] [aria-live]')
  before=out.inner_text()
  slider.press('ArrowRight')
  assert out.inner_text()!=before
  button("Reset example").click()
  assert out.inner_text()==before
  if i==2:
   slider.evaluate("e=>e.scrollIntoView({block:'center'})")
   p.wait_for_timeout(500)
   shot("lab")
  p.locator('#recall button').first.click()
  button("Check Answer").click()
  p.get_by_text('Take the 10-question quiz').click()
  for k,item in enumerate(q["questions"]):
   assert item["id"] not in ids and len(set(item['options']))==4
   ids.add(item['id'])
   card=p.locator('article').filter(has=p.get_by_text(item["question"],exact=True))
   card.first.wait_for()
   if k==0:
    assert l['quiz'] in p.url
    for w in [320,375,1366]:width(w)
   card.last.get_by_role("button").nth(item["correctIndex"]).click()
   card.last.get_by_text(item['explanation'],exact=True).wait_for()
   if i==0 and k==0:shot("quiz")
   button("Next Question" if k<9 else "Finish & View Score").click()
  p.get_by_text("Answer Review").wait_for()
  assert "100%" in p.locator("body").inner_text()
  print(l['quiz'],l['slug'],"10/10, slider and recall passed")
  p.reload()
  p.get_by_text("10/10 correct").wait_for()
  button("All Quizzes").click()
  p.get_by_text("Available Quizzes").wait_for()
  if i==4:
   p.get_by_text(l['title'],exact=True).first.click()
   button('Finish Quiz').click()
   button('Retake Quiz').click()
   p.get_by_text("0/10 correct").wait_for()
   p.get_by_role('link',name='Review lesson',exact=False).first.click()
   p.get_by_role('slider').wait_for()
 assert not errors,errors
 print('All 50 questions, scores, reopening, retake and lesson return passed.')
