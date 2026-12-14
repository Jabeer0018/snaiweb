from pathlib import Path
import gzip,os,subprocess,stat,sys
r=Path("root")
if not r.exists():
 r.mkdir()
 for a in Path('apks').glob('*.apk'):
  subprocess.run(['tar','--warning=no-unknown-keyword','-xzf',a,'-C',r],check=True)
data=bytearray()
def add(name,mode,body=b'',major=0,minor=0):
 n=name.encode()+b'\0'
 data.extend(b'070701'+b''.join(b'%08x'%v for v in (len(data)+1,mode,0,0,1,1700000000,len(body),0,0,major,minor,len(n),0)))
 data.extend(n);data.extend(b'\0'*(-len(data)%4));data.extend(body);data.extend(b'\0'*(-len(data)%4))
for d in 'dev proc sys tmp home lab root work'.split():(r/d).mkdir(exist_ok=True)
for p in sorted(r.rglob('*')):
 n=str(p.relative_to(r))
 if n.startswith(('.', 'usr/share/','etc/','usr/libexec/')):continue
 if len(sys.argv)>1 and not (p.is_dir() or n in ['bin/busybox','lib/ld-musl-i386.so.1','lib/libc.musl-x86.so.1']):continue
 m=p.lstat().st_mode
 if p.is_symlink():add(n,m,os.readlink(p).encode())
 elif p.is_dir():add(n,stat.S_IFDIR|0o755)
 elif p.is_file():add(n,m,p.read_bytes())
add('bin/sh',0o120777,b'busybox')
add('dev/console',0o020600,b'',5,1)
add('dev/null',0o020666,b'',1,3)
add('etc/passwd',0o100644,b'root:x:0:0:root:/root:/bin/sh\nstudent:x:1000:1000:Student:/home:/bin/bash\n')
add('etc/group',0o100644,b'root:x:0:\nstudent:x:1000:\n')
add('init',0o100755,Path('init').read_bytes());add('TRAILER!!!',0)
Path('ram').write_bytes(gzip.compress(data,compresslevel=2,mtime=0));print(len(data))
