import hashlib,importlib.util,json,shutil,subprocess,sys,tempfile
from pathlib import Path
from types import SimpleNamespace
root=Path(__file__).resolve().parents[1];source=root/'tools/repairs/apply_d44.py';sha=lambda b:hashlib.sha256(b).hexdigest();results=[]
def item(name,data,before=None):return {'path':name,'sha256':sha(data),'lfSHA256':sha(data.replace(b'\r\n',b'\n')),'text':True,'baselineSHA256':None if before is None else sha(before),'baselineLfSHA256':None if before is None else sha(before.replace(b'\r\n',b'\n'))}
def snap(p):return {str(f.relative_to(p)):sha(f.read_bytes()) for f in p.rglob('*') if f.is_file()}
def ok(n):results.append({'name':n,'passed':True});print('PASS '+n)
with tempfile.TemporaryDirectory(prefix='v6-repair-check-') as tmp:
 b=Path(tmp);patch=b/'patch';(patch/'payload').mkdir(parents=True);shutil.copyfile(source,patch/'apply_d44.py');old=b'old\n';new=b'new\n';rows=[item('config.js',b'config\n'),item('cards/a.png',b'image\n'),item('src/ui/studio_ui.js',new,old)]
 for r in rows:
  p=patch/'payload'/r['path'];p.parent.mkdir(parents=True,exist_ok=True);p.write_bytes({'config.js':b'config\n','cards/a.png':b'image\n','src/ui/studio_ui.js':new}[r['path']])
 m={'format':'gymchoreo/repair-patch','release':'D44','context':[{'path':'index.html','sha256':sha(b'index\n'),'lfSHA256':sha(b'index\n')}],'files':rows,'removedFiles':[]};(patch/'PATCH_MANIFEST_D44.json').write_text(json.dumps(m))
 def seed(name,crlf=False):
  t=b/name;(t/'src/ui').mkdir(parents=True);(t/'index.html').write_bytes(b'index\r\n' if crlf else b'index\n');(t/'src/ui/studio_ui.js').write_bytes(b'old\r\n' if crlf else old);(t/'user-data.json').write_bytes(b'keep');return t
 def run(t,apply=False):return subprocess.run([sys.executable,str(patch/'apply_d44.py'),'--target',str(t),*(['--apply']if apply else[])],text=True,capture_output=True)
 t=seed('project');before=snap(t);r=run(t);assert r.returncode==0 and before==snap(t),r.stdout+r.stderr;ok('preflight is read-only for the D43 baseline')
 r=run(t,True);assert r.returncode==0,r.stdout+r.stderr;assert(t/'config.js').read_bytes()==b'config\n';assert(t/'cards/a.png').read_bytes()==b'image\n';assert(t/'src/ui/studio_ui.js').read_bytes()==new;assert(t/'user-data.json').read_bytes()==b'keep';assert len(list(b.glob('project_backup_D44_*')))==1;ok('new files install, targeted fixes back up, unrelated user data stays')
 after=snap(t);r=run(t,True);assert r.returncode==0 and snap(t)==after and json.loads(r.stdout)['wouldWrite']==0;ok('repeat update makes no further changes')
 t=seed('windows',True);r=run(t,True);assert r.returncode==0,r.stdout+r.stderr;ok('CRLF baseline and context are accepted')
 t=seed('local-edit');(t/'src/ui/studio_ui.js').write_bytes(b'custom user changes');before=snap(t);r=run(t,True);assert r.returncode==2 and snap(t)==before;ok('local source modifications stop the entire repair')
 t=seed('existing-material');(t/'config.js').write_bytes(b'user configuration');before=snap(t);r=run(t,True);assert r.returncode==2 and snap(t)==before;ok('existing user configuration is never overwritten as a new file')
 t=seed('wrong-project');(t/'index.html').write_bytes(b'other app');before=snap(t);r=run(t,True);assert r.returncode!=0 and snap(t)==before;ok('wrong project selection fails before writing')
 good=(patch/'payload/config.js').read_bytes();(patch/'payload/config.js').write_bytes(b'corrupt');t=seed('corrupt');before=snap(t);r=run(t,True);assert r.returncode==2 and snap(t)==before;ok('corrupted recovery payload is rejected');(patch/'payload/config.js').write_bytes(good)
 spec=importlib.util.spec_from_file_location('repair',source);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);t=seed('failure');before=snap(t);write=mod.atomic_write;calls=[0]
 def fail_once(p,data):
  if p.is_relative_to(t):
   calls[0]+=1
   if calls[0]==2:raise OSError('test disk error')
  return write(p,data)
 mod.atomic_write=fail_once
 try:mod.execute(SimpleNamespace(target=str(t),patch_dir=str(patch),apply=True));raise AssertionError('failure not reached')
 except OSError:pass
 assert snap(t)==before;ok('failed writes roll back newly installed files')
# Optional docs accept absence or a known previous version, never arbitrary local content.
 m['files'].append({**item('docs/check.md',b'new doc\n',b'old doc\n'),'allowMissing':True});(patch/'payload/docs').mkdir();(patch/'payload/docs/check.md').write_bytes(b'new doc\n');(patch/'PATCH_MANIFEST_D44.json').write_text(json.dumps(m))
 t=seed('optional-absent');assert run(t,True).returncode==0;ok('optional known documentation may be absent')
 t=seed('optional-existing');(t/'docs').mkdir();(t/'docs/check.md').write_bytes(b'old doc\n');assert run(t,True).returncode==0;ok('known previous documentation upgrades')
 t=seed('optional-edited');(t/'docs').mkdir();(t/'docs/check.md').write_bytes(b'user notes');before=snap(t);assert run(t,True).returncode==2 and snap(t)==before;ok('optional documentation never overwrites local edits')
report={'passed':len(results),'results':results,'folderPickerNativeGUIVerified':False,'remoteWrites':False};out=root/'docs/verification/d44';out.mkdir(parents=True,exist_ok=True);(out/'installer-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'passed':len(results)}))
