"""Run from project root with Python 3 and Node.js. Isolate local profile files."""
from urllib.request import urlopen,Request
from urllib.error import HTTPError
import socket,tempfile,subprocess,os,json
with socket.socket() as busy,tempfile.TemporaryDirectory() as home:
 busy.bind(('127.0.0.1',0));busy.listen()
 port=busy.getsockname()[1]
 p=subprocess.Popen(['node','preview.mjs'],env={**os.environ,'PORT':str(port),'HOME':home,'NO_OPEN':'1'},stdout=subprocess.PIPE,text=True)
 try:
  root=p.stdout.readline().strip().split()[-1]
  assert root.startswith('http://127.0.0.1:') and not root.endswith(':'+str(port)+'/')
  assert urlopen(root).status==200
  assert json.load(urlopen(root+'api/health'))['practiceItems']==562
  path=root+'api/profile/'+'a'*64
  headers={'Content-Type':'application/octet-stream','Origin':root[:-1]}
  assert urlopen(Request(path,data=b'aa'*40,headers=headers)).status==204
  try:urlopen(Request(path,data=b'0'*81,headers=headers))
  except HTTPError as e:assert e.code==400
  else:raise AssertionError('Malformed upload accepted')
  assert urlopen(path).read()==b'aa'*40
  print('Fallback port, readiness, snapshot upload and previous snapshot preservation passed')
 finally:
  p.terminate();p.wait()
