import json
from pathlib import Path
def read(p):return json.loads(Path(p).read_text())
m=read('content/module-links.json')
series=read('content/ai-lessons.json')
bank=[]
for quiz in read('content/mcqs/theory-quizzes.json'):
 for q in quiz['questions']:
  url=next((x['href'] for x in series if x['quiz']==quiz['id']),m[q['module']])
  bank.append(dict(id=q['id'],topic=q['module'],level=q['difficulty'],question=q['question'],options=q['options'],answer=str(q['correctIndex']),why=q['explanation'],href=url))
for f in sorted(Path('content/knowledge-checks').glob('*.json')):
 for q in read(f):
  url='/notes/'+f.stem+('/'+q['topic'] if 'topic' in q else '')
  bank.append(dict(id=q['id'],topic='C'+f.stem[:2],level={'Beginner':'Easy','Intermediate':'Medium','Advanced':'Hard'}[q['level']],question=q['question'],options=q['options'],answer=str(q['correctIndex']),why=q['explanation'],href=url))
for f in sorted(Path('content/quizzes').glob('mock-*.json')):
 for q in read(f)['questions']:
  h=q['noteRef']['href']
  if q['type'] not in ['numerical','mcq'] or not h.startswith('/notes/') or q.get('codeBlock') or q.get('passageId'):continue
  bank.append(dict(id=q['id'],topic='C'+h.split('/')[2][:2],level={'Foundational':'Easy','Intermediate':'Medium','Advanced':'Hard'}[q['difficulty']],question=q['question'],options=q.get('options',[]),answer=str(q['correctAnswer']),accepted=q.get('acceptedAnswers',[]),why=q['explanation'],href=h))
def extra(t,kind,question,options,answer,why):
 bank.append(dict(id='extra-'+str(len(bank)),topic='C'+str(t).zfill(2),level='Medium',kind=kind,question=question,options=options,answer=answer,why=why,href=m['C'+str(t).zfill(2)]))
extra(18,'multi','Select all the operations that can mix information across token positions.',['Self-attention','Position-wise feed-forward layer','Cross-attention','Independent token lookup'],'0,2','Self-attention mixes values across a sequence. Cross-attention draws values from a second sequence.')
extra(19,'order','Order one generation cycle starting from raw text.',['Append chosen token','Compute logits','Tokenize the prefix','Select a token from probabilities'],'2,1,3,0','Convert text to tokens, compute scores, select a continuation and append it.')
extra(20,'multi','Which examples use supervised targets supplied with the records?',['Predict time from trips with measured durations','Cluster customers without labels','Predict spam from labeled mail','Explore routes using only a reward'],'0,2','Both the arrival time and spam category provide a target for each example.')
extra(9,'order','Start with a clean branch and publish a change.',['Commit the staged patch','Edit a tracked file','Push the new commit','Stage the change'],'1,3,0,2','The working tree changes first. Stage the patch, commit it locally and push.')
extra(3,'multi','Which commands normally read standard input when no file is named?',['wc','mkdir','sort','pwd'],'0,2','wc counts the stream and sort orders the incoming lines.')
extra(20,'order','Order a single gradient descent update from an input and target.',['Apply the update','Predict the output','Compute gradients','Calculate loss'],'1,3,2,0','Compare the prediction with the target before differentiating the loss and updating parameters.')
extra(19,'multi','Which checks improve a benchmark comparison?',['Match tool access','Choose the best private run from only one model','Check for contamination','Compare on the same tasks'],'0,2,3','Control the tools and tasks and verify independence from training examples.')
extra(18,'order','Order the operations inside one attention head after projections.',['Multiply values by weights and sum','Apply the causal mask','Compare queries and keys','Normalize allowed scores with softmax'],'2,1,3,0','Mask forbidden scores before normalization, then combine the values.')
print(len(bank),sorted(set(x['topic'] for x in bank)),len(set(x['id'] for x in bank)))
Path('content/practice-bank.json').write_text(json.dumps(bank,indent=1,ensure_ascii=False))
