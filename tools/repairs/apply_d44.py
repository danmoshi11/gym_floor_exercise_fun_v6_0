"""D44 scoring update. Dry-run by default; no network or git writes."""
import argparse
import datetime as dt
import hashlib
import json
import os
from pathlib import Path, PurePosixPath
import sys
import tempfile


def digest(data):
    return hashlib.sha256(data).hexdigest()


def hashes(data, text):
    return {digest(data), digest(data.replace(b'\r\n', b'\n'))} if text else {digest(data)}


def matches(data, raw, lf=None, text=True):
    return bool(hashes(data, text) & {raw, lf})


def checked(root, name):
    if not isinstance(name, str) or not name or '\\' in name or ':' in name:
        raise ValueError('Invalid manifest path')
    rel = PurePosixPath(name)
    if rel.is_absolute() or any(p in ('..', '.git') for p in rel.parts):
        raise ValueError('Unsafe manifest path: ' + name)
    path = root.joinpath(*rel.parts)
    for parent in [path, *path.parents]:
        if parent == root:
            break
        if parent.is_symlink():
            raise ValueError('Symbolic links are not accepted: ' + name)
        if parent != path and parent.exists() and not parent.is_dir():
            raise ValueError('A parent path is not a directory: ' + name)
    if not path.resolve().is_relative_to(root):
        raise ValueError('Path escapes target: ' + name)
    if path.exists() and not path.is_file():
        raise ValueError('Expected a regular file: ' + name)
    return path


def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    name = None
    try:
        with tempfile.NamedTemporaryFile(dir=path.parent, prefix='d44-', delete=False) as stream:
            name = stream.name
            stream.write(data)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(name, path)
    finally:
        if name and os.path.exists(name):
            os.unlink(name)


def execute(args):
    patch = Path(args.patch_dir).resolve() if args.patch_dir else Path(__file__).resolve().parent
    target = Path(args.target).resolve()
    if target == patch or target.is_relative_to(patch):
        raise ValueError('Unpack the patch outside the project, then pass the project as --target.')
    if not target.is_dir() or not (target / 'index.html').is_file():
        raise ValueError('Target must be the project directory containing index.html.')
    manifest = json.loads((patch / 'PATCH_MANIFEST_D44.json').read_text(encoding='utf-8-sig'))
    if manifest.get('format') != 'gymchoreo/repair-patch' or manifest.get('release') != 'D44':
        raise ValueError('Not a D44 update manifest.')
    for row in manifest.get('context', []):
        file = checked(target, row['path'])
        if not file.is_file() or not matches(file.read_bytes(), row['sha256'], row['lfSHA256'], True):
            raise ValueError('This is not the matching V6/D43 project: ' + row['path'])
    payload = patch / 'payload'
    files, removals = manifest['files'], manifest['removedFiles']
    names = [r['path'] for r in files + removals]
    if len(names) != len(set(names)):
        raise ValueError('Duplicate or overlapping manifest paths.')
    writes, deletes, conflicts = [], [], []
    destination_rows = {r['path']: r for r in files}
    for row in files:
        name = row['path']
        source, dest = checked(payload, name), checked(target, name)
        if not source.is_file() or digest(source.read_bytes()) != row['sha256']:
            conflicts.append(name + ': missing or corrupt patch payload')
            continue
        data = dest.read_bytes() if dest.exists() else None
        if data is not None and matches(data, row['sha256'], row['lfSHA256'], row['text']):
            continue
        if data is None and (row['baselineSHA256'] is None or row.get('allowMissing',False)):
            writes.append(row)
        elif data is not None and row['baselineSHA256'] is not None and matches(data, row['baselineSHA256'], row['baselineLfSHA256'], row['text']):
            writes.append(row)
        else:
            conflicts.append(name + ': current content differs from both the D43 baseline and D44')
    for row in removals:
        dest = checked(target, row['path'])
        moved = destination_rows.get(row.get('movedTo'))
        if moved is None:
            conflicts.append(row['path'] + ': no replacement payload; refusing removal')
        if not dest.exists():
            continue
        if not matches(dest.read_bytes(), row['baselineSHA256'], row['baselineLfSHA256'], row['text']):
            conflicts.append(row['path'] + ': original was edited; refusing removal')
        else:
            deletes.append(row)
    if conflicts:
        print(json.dumps({'status': 'blocked-before-writes', 'conflicts': conflicts}, ensure_ascii=False, indent=2))
        return 2
    result = {'status': 'preflight-passed', 'release': 'D44', 'target': str(target),
              'wouldWrite': len(writes), 'wouldRemoveOldPaths': len(deletes),
              'moves': len(removals), 'apply': args.apply,
              'note': 'Only D44 changed files are installed; existing files are backed up. No paths are removed.'}
    if not args.apply or not (writes or deletes):
        print(json.dumps(result, ensure_ascii=False, indent=2))
        return 0
    affected = [r['path'] for r in writes + deletes]
    # Recheck bytes immediately before backup; preflight never authorizes overwriting later edits.
    before = {n: checked(target, n).read_bytes() if checked(target, n).exists() else None for n in affected}
    for row in writes:
        actual = before[row['path']]
        if row['baselineSHA256'] is None:
            if actual is not None:
                raise ValueError('Target changed during preflight: ' + row['path'])
        elif actual is None and row.get('allowMissing',False):
            pass
        elif actual is None or not matches(actual, row['baselineSHA256'], row['baselineLfSHA256'], row['text']):
            raise ValueError('Target changed during preflight: ' + row['path'])
    for row in deletes:
        if not matches(before[row['path']], row['baselineSHA256'], row['baselineLfSHA256'], row['text']):
            raise ValueError('Original changed during preflight: ' + row['path'])
    stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    backup = target.parent / (target.name + '_backup_D44_' + stamp)
    backup.mkdir()
    for name, data in before.items():
        if data is not None:
            atomic_write(checked(backup, name), data)
    journal = {'release': 'D44', 'target': str(target), 'createdPaths': [n for n, v in before.items() if v is None],
               'savedPaths': [n for n, v in before.items() if v is not None], 'complete': False}
    (backup / '_D44_BACKUP.json').write_text(json.dumps(journal, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    touched = []
    try:
        for row in writes:
            data = checked(payload, row['path']).read_bytes()
            if digest(data) != row['sha256']:
                raise ValueError('Patch changed after preflight: ' + row['path'])
            atomic_write(checked(target, row['path']), data)
            touched.append(row['path'])
        for row in deletes:
            replacement = destination_rows[row['movedTo']]
            if not matches(checked(target, row['movedTo']).read_bytes(), replacement['sha256'], replacement['lfSHA256'], replacement['text']):
                raise ValueError('Replacement missing before removal: ' + row['path'])
            checked(target, row['path']).unlink()
            touched.append(row['path'])
    except Exception:
        for name in reversed(touched):
            if before[name] is None:
                checked(target, name).unlink(missing_ok=True)
            else:
                atomic_write(checked(target, name), before[name])
        raise
    journal['complete'] = True
    (backup / '_D44_BACKUP.json').write_text(json.dumps(journal, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    result.update(status='applied', backup=str(backup), written=len(writes), oldPathsRemoved=len(deletes))
    print(json.dumps(result, ensure_ascii=False, indent=2))
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--target', help='Project directory containing index.html')
    parser.add_argument('--pick', action='store_true', help='Choose the project folder and apply after preflight')
    parser.add_argument('--patch-dir', help='Extracted patch directory; defaults to this installer directory')
    parser.add_argument('--apply', action='store_true', help='Apply only after the full preflight passes')
    args = parser.parse_args(argv)
    if args.pick:
        try:
            from tkinter import Tk, filedialog
            ui = Tk()
            ui.withdraw()
            ui.attributes('-topmost', True)
            chosen = filedialog.askdirectory(title='Choose the V6 project folder containing index.html and src')
            ui.destroy()
            if not chosen:
                print('Cancelled; no project files were changed.')
                return 0
            args.target = chosen
        except Exception:
            args.target = input('Paste the V6 project folder path (containing index.html and src): ').strip().strip('"')
        args.apply = True
    if not args.target:
        parser.error('--target is required unless --pick is used')
    try:
        return execute(args)
    except Exception as error:
        print(json.dumps({'status': 'error', 'error': str(error)}, ensure_ascii=False), file=sys.stderr)
        return 3


if __name__ == '__main__':
    raise SystemExit(main())
