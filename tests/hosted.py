import tempfile,os,subprocess,http.client,json,urllib.parse
with tempfile.TemporaryDirectory() as d:
 env={**os.environ,'PORT':'17188','SNAI_ORIGIN':'https://study.example.org','SNAI_DATA_DIR':d}
 env.pop('RENDER_EXTERNAL_URL',None)
 p=subprocess.Popen(['node','hosted.mjs'],env=env,stdout=subprocess.PIPE)
 try:
  assert b'Serving' in p.stdout.readline()
  def get(path):
   c=http.client.HTTPConnection('127.0.0.1',17188,timeout=4)
   c.request('GET',path,headers={'Host':'study.example.org'})
   return c.getresponse()
  assert get('/api/health').status==200
  for path in ["/community","/api/community","/api/community/auth/google","/api/community/auth/github"]: assert get(path).status==404
  print("Hosted health and removed routes passed")
 finally:
  p.terminate();p.wait()
