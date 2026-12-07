"""D35 dry-run/apply/conflict/CRLF/backup/rollback checks using disposable projects."""
import argparse
import hashlib
import importlib.util
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
from types import SimpleNamespace

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--patch', required=True)
p.add_argument('--baseline', required=True)
a = p.parse_args()
patch, baseline = Path(a.patch).resolve(), Path(a.baseline).resolve()
m = json.loads((patch / 'PATCH_MANIFEST_D35.json').read_text())
results = []
sha = lambda b: hashlib.sha256(b).hexdigest()
def snapshot(root):
    return {str(p.relative_to(root)): sha(p.read_bytes()) for p in root.rglob('*') if p.is_file() and not p.is_symlink()}
def seed(parent, name, crlf=False):
    target = parent / name
    target.mkdir()
    names = {r['path'] for r in m['files'] if r['baselineSHA256'] is not None} | {r['path'] for r in m['removedFiles']}
    names.add('index.html')
    for name in names:
        p = target / name
        p.parent.mkdir(parents=True, exist_ok=True)
        b = (baseline / name).read_bytes()
        p.write_bytes(b.replace(b'\r\n', b'\n').replace(b'\n', b'\r\n') if crlf else b)
    for name in ['musictemp/user-kept.mp3', 'notes/user-draft.json', 'extra-local.js']:
        p = target / name
        p.parent.mkdir(parents=True, exist_ok=True)
        p.write_bytes(b'user-content-do-not-overwrite')
    return target

def run(target, apply=False, source=patch):
    return subprocess.run([sys.executable, str(source/'apply_layout_update.py'), '--target', str(target), *(['--apply'] if apply else [])], capture_output=True, text=True)

def ok(name):
    results.append({'name': name, 'passed': True})
    print('PASS ' + name)

with tempfile.TemporaryDirectory(prefix='d35-installer-') as temp:
    parent = Path(temp)
    target = seed(parent, 'normal')
    before = snapshot(target)
    r = run(target)
    assert r.returncode == 0 and snapshot(target) == before, r.stdout + r.stderr
    assert not list(parent.glob('normal_backup_D35_*'))
    ok('dry run performs no writes or backup')
    r = run(target, True)
    assert r.returncode == 0, r.stdout + r.stderr
    for row in m['files']:
        assert sha((target/row['path']).read_bytes()) == row['sha256'], row['path']
    for row in m['removedFiles']:
        assert not (target/row['path']).exists()
        assert (target/row['movedTo']).is_file()
    for name in ['musictemp/user-kept.mp3', 'notes/user-draft.json', 'extra-local.js']:
        assert snapshot(target)[name] == before[name]
    backups = list(parent.glob('normal_backup_D35_*'))
    assert len(backups) == 1
    for row in m['removedFiles']:
        assert sha((backups[0]/row['path']).read_bytes()) == before[row['path']]
    assert json.loads((backups[0]/'_D35_BACKUP.json').read_text())['complete']
    ok('apply installs all payloads, backs up originals and removes only verified old paths')
    after = snapshot(target)
    r = run(target, True)
    assert r.returncode == 0 and snapshot(target) == after and len(list(parent.glob('normal_backup_D35_*'))) == 1
    assert json.loads(r.stdout)['wouldWrite'] == json.loads(r.stdout)['wouldRemoveOldPaths'] == 0
    ok('repeat apply is idempotent')
    for row in m['files']:
        p = target/row['path']
        if row['text']:
            p.write_bytes(p.read_bytes().replace(b'\r\n',b'\n').replace(b'\n',b'\r\n'))
    r = run(target, True)
    assert r.returncode == 0 and json.loads(r.stdout)['wouldWrite'] == 0
    ok('already-installed CRLF files are accepted without rewrites')
    win = seed(parent, 'windows', True)
    r = run(win, True)
    assert r.returncode == 0, r.stdout + r.stderr
    ok('CRLF D34 checkout installs correctly')
    for case, name in [('edited-index','index.html'), ('edited-old','app.js'), ('custom-destination','src/app/app.js')]:
        t = seed(parent, case)
        f = t/name
        f.parent.mkdir(parents=True, exist_ok=True)
        f.write_bytes((f.read_bytes() if f.exists() else b'') + b'\n// user edit\n')
        before_case = snapshot(t)
        r = run(t, True)
        assert r.returncode == 2 and snapshot(t) == before_case
        assert not list(parent.glob(case+'_backup_D35_*'))
        ok(case+' blocks all writes before backup')
    corrupt = parent/'bad-payload'
    shutil.copytree(patch, corrupt)
    (corrupt/'index.html').write_text('corrupt')
    t = seed(parent, 'corrupt-target')
    before_case = snapshot(t)
    r = run(t, True, corrupt)
    assert r.returncode == 2 and snapshot(t) == before_case
    ok('corrupt replacement payload blocks cleanup')
    (corrupt/'index.html').write_bytes((patch/'index.html').read_bytes())
    bad_manifest = json.loads((corrupt/'PATCH_MANIFEST_D35.json').read_text())
    bad_manifest['files'][0]['path'] = '../escape.js'
    (corrupt/'PATCH_MANIFEST_D35.json').write_text(json.dumps(bad_manifest))
    r = run(t, True, corrupt)
    assert r.returncode != 0 and snapshot(t) == before_case and not (parent/'escape.js').exists()
    ok('manifest traversal is rejected')
    t = seed(parent, 'parent-file')
    (t/'src').write_text('user-file-at-directory-name')
    before_case = snapshot(t)
    r = run(t, True)
    assert r.returncode != 0 and snapshot(t) == before_case and not list(parent.glob('parent-file_backup_D35_*'))
    ok('file in a destination parent blocks preflight')
    t = seed(parent, 'symlink')
    external = parent/'external.js'
    external.write_text('outside')
    (t/'app.js').unlink()
    (t/'app.js').symlink_to(external)
    before_case = snapshot(t)
    r = run(t, True)
    assert r.returncode != 0 and snapshot(t) == before_case and external.read_text() == 'outside'
    ok('symbolic links cannot redirect reads or writes')
    spec = importlib.util.spec_from_file_location('d35_installer_under_test', patch/'apply_layout_update.py')
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    t = seed(parent, 'injected-failure')
    before_case = snapshot(t)
    write = module.atomic_write
    writes = [0]
    def fail_once(path, data):
        if path.is_relative_to(t):
            writes[0] += 1
            if writes[0] == 3:
                raise OSError('injected disk write failure')
        return write(path, data)
    module.atomic_write = fail_once
    try:
        module.execute(SimpleNamespace(target=str(t), patch_dir=str(patch), apply=True))
        raise AssertionError('failure not injected')
    except OSError as error:
        assert 'injected' in str(error)
    assert snapshot(t) == before_case
    ok('write failure rolls back modified and newly created files')
report = {'passed':len(results), 'results':results, 'sourceCommit':m['baseCommit'], 'realBrowserVerified':False}
out = Path(__file__).resolve().parents[1]/'docs/verification/d35/installer-results.json'
out.parent.mkdir(parents=True,exist_ok=True)
out.write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':len(results)}))
