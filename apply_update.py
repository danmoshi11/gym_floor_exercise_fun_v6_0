#!/usr/bin/env python3
"""Apply this reviewed cumulative payload. Default is read-only preflight."""
import argparse,hashlib,json,os,shutil,sys,tempfile,datetime
from pathlib import Path
sha=lambda b:hashlib.sha256(b).hexdigest()
def inside(root,name):
 rel=Path(name)
 if rel.is_absolute() or '..' in rel.parts:raise ValueError('Invalid relative path: '+name)
 value=(root/rel).resolve()
 if not value.is_relative_to(root):raise ValueError('Path leaves target folder: '+name)
 return value

def main():
 p=argparse.ArgumentParser(description='D34累计补丁：默认仅核对；加 --apply 才写入。');p.add_argument('--target',required=True,type=Path,help='已有v5项目根目录');p.add_argument('--apply',action='store_true');a=p.parse_args();source=Path(__file__).resolve().parent;target=a.target.resolve();m=json.loads((source/'PATCH_MANIFEST_D34.json').read_text());
 if target==source:raise ValueError('请把补丁解压到项目外的临时目录，再指定原项目为--target。')
 if not (target/'index.html').is_file() or not (target/'app.js').is_file():raise ValueError('目标不是已应用D33的v5项目根目录。')
 conflicts=[];pending=[];unchanged=[]
 for row in m['files']:
  incoming=inside(source,row['path']);dest=inside(target,row['path']);content=incoming.read_bytes()
  if sha(content)!=row['sha256']:raise ValueError('补丁内容校验失败：'+row['path'])
  if dest.exists():
   data=dest.read_bytes()
   if sha(data)==row['sha256'] or row['text'] and sha(data.replace(b'\r\n',b'\n'))==sha(content.replace(b'\r\n',b'\n')):unchanged.append(row['path']);continue
   normalized=sha(data.replace(b'\r\n',b'\n')) if row['text'] else sha(data)
   if row['baselineSHA256'] is None or (sha(data)!=row['baselineSHA256'] and normalized!=row['baselineNormalizedSHA256']):conflicts.append(row['path']);continue
  elif row['baselineSHA256'] is not None:conflicts.append(row['path']+' (baseline missing)');continue
  pending.append((row,incoming,dest))
 if conflicts:
  print(json.dumps({'status':'conflict-no-files-written','conflicts':conflicts},ensure_ascii=False,indent=2));return 2
 print(json.dumps({'status':'preflight-passed','wouldWrite':len(pending),'alreadyUpdated':len(unchanged),'repositoryBase':m['repositoryBase'],'cleanup':'not automatic; follow CLEANUP_GUIDE_D34.md'},ensure_ascii=False,indent=2))
 if not a.apply or not pending:return 0
 backup=target.parent/(target.name+'_backup_D34_'+datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f'));backup.mkdir();written=[];backed=[]
 try:
  # Back up every overwritten file before the first project write.
  for row,_,dest in pending:
   if dest.exists():
    saved=inside(backup,row['path']);saved.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(dest,saved);backed.append(row['path'])
  (backup/'backup-manifest.json').write_text(json.dumps({'base':m['repositoryBase'],'overwritten':backed,'new':[r['path'] for r,_,_ in pending if r['path'] not in backed]},ensure_ascii=False,indent=2))
  for row,incoming,dest in pending:
   dest.parent.mkdir(parents=True,exist_ok=True)
   fd,temp=tempfile.mkstemp(prefix='d34_',dir=dest.parent);os.close(fd)
   try:shutil.copyfile(incoming,temp);os.replace(temp,dest)
   finally:
    if Path(temp).exists():Path(temp).unlink()
   written.append(row['path'])
  for row,_,dest in pending:
   if sha(dest.read_bytes())!=row['sha256']:raise ValueError('写后校验失败：'+row['path'])
 except BaseException:
  for n in reversed(written):
   dest=inside(target,n);saved=inside(backup,n)
   if saved.exists():shutil.copy2(saved,dest)
   elif dest.exists():dest.unlink()
  raise
 print(json.dumps({'status':'applied-and-verified','written':len(written),'backup':str(backup),'cleanupPerformed':False},ensure_ascii=False,indent=2));return 0
if __name__=='__main__':
 try:sys.exit(main())
 except Exception as e:print('D34未完成：'+str(e),file=sys.stderr);sys.exit(1)
