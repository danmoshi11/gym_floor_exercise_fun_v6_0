"""Behavior checks for baseline safety, CRLF, backup, media retention and repeat installs."""
import hashlib,json,subprocess,sys,tempfile
from pathlib import Path
root=Path(__file__).resolve().parents[1];base=Path(sys.argv[1]).resolve() if len(sys.argv)>1 else None
if not base or not (base/'index.html').exists():raise SystemExit('Usage: python tests/d34_update_installer.py /path/to/d33-base')
m=json.loads((root/'PATCH_MANIFEST_D34.json').read_text());results=[];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def seed(parent,name,crlf=False):
 target=parent/name;target.mkdir()
 for row in m['files']:
  if row['baselineSHA256'] is None:continue
  p=target/row['path'];p.parent.mkdir(parents=True,exist_ok=True);data=(base/row['path']).read_bytes();p.write_bytes(data.replace(b'\r\n',b'\n').replace(b'\n',b'\r\n') if crlf and row['text'] else data)
 for n in ['index.html','app.js','scripts/migrate_video_array.py','scripts/groups_info.json','scripts/safe_update_video.py','scripts/update_video_info.py']:
  p=target/n
  if p.exists():continue
  p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes((base/n).read_bytes())
 p=target/'musictemp/user-kept.mp3';p.parent.mkdir();p.write_bytes(b'user-owned-media-do-not-overwrite');return target

def run(target,*flags):return subprocess.run([sys.executable,str(root/'apply_update.py'),'--target',str(target),*flags],capture_output=True,text=True)
with tempfile.TemporaryDirectory(prefix='d34-installer-') as tmp:
 parent=Path(tmp);target=seed(parent,'v5');before={str(p.relative_to(target)):sha(p) for p in target.rglob('*') if p.is_file()};r=run(target);assert r.returncode==0,r.stderr;assert before=={str(p.relative_to(target)):sha(p) for p in target.rglob('*') if p.is_file()};assert not list(parent.glob('*backup*'));results.append({'name':'dry run changes no files and creates no backup','passed':True})
 r=run(target,'--apply');assert r.returncode==0,r.stderr
 for row in m['files']:assert sha(target/row['path'])==row['sha256']
 for n in ['app.js','scripts/migrate_video_array.py','scripts/groups_info.json','scripts/safe_update_video.py','scripts/update_video_info.py','musictemp/user-kept.mp3']:assert sha(target/n)==before[n]
 backups=list(parent.glob('v5_backup_D34_*'));assert len(backups)==1
 for row in m['files']:
  if row['baselineSHA256'] is not None:assert sha(backups[0]/row['path'])==row['baselineSHA256']
 results.append({'name':'apply verifies all payloads, saves old files and preserves v5-only media/scripts','passed':True})
 r=run(target,'--apply');assert r.returncode==0 and '"wouldWrite": 0' in r.stdout;assert len(list(parent.glob('v5_backup_D34_*')))==1;results.append({'name':'repeat apply is idempotent','passed':True})
 conflict=seed(parent,'conflict');p=conflict/'index.html';p.write_bytes(p.read_bytes()+b'\n// user edit');snapshot={str(p.relative_to(conflict)):sha(p) for p in conflict.rglob('*') if p.is_file()};r=run(conflict,'--apply');assert r.returncode==2;assert snapshot=={str(p.relative_to(conflict)):sha(p) for p in conflict.rglob('*') if p.is_file()};assert not list(parent.glob('conflict_backup*'));results.append({'name':'unexpected user edits stop the whole write','passed':True})
 windows=seed(parent,'crlf',True);r=run(windows);assert r.returncode==0,r.stdout+r.stderr;results.append({'name':'LF-to-CRLF checkout differences are accepted','passed':True})
 # A subsequent Windows checkout can also convert the already-updated files.
 for row in m['files']:
  if row['text']:
   p=target/row['path'];p.write_bytes(p.read_bytes().replace(b'\r\n',b'\n').replace(b'\n',b'\r\n'))
 r=run(target,'--apply');assert r.returncode==0 and '"wouldWrite": 0' in r.stdout;results.append({'name':'reapplying after CRLF checkout is still idempotent','passed':True})
report={'passed':len(results),'results':results,'automaticCleanup':False};p=root/'docs/verification/d34/installer-results.json';p.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,ensure_ascii=False))
