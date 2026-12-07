"""Read-only HTTP checks for the actual project and restored assets."""
import importlib.util
import json
from pathlib import Path
import re
import threading
import urllib.error
import urllib.parse
import urllib.request

root = Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('local_server_under_test', root/'tools/local_server.py')
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)
module.ProjectHandler.log_message = lambda *args: None
server = module.create_server(root, 0)
threading.Thread(target=server.serve_forever, daemon=True).start()
base = 'http://127.0.0.1:'+str(server.server_address[1])+'/'
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}))
results = []
def request(path, method='GET', headers=None):
    return opener.open(urllib.request.Request(base+urllib.parse.quote(path), method=method, headers=headers or {}))
def passed(name):
    results.append({'name':name,'passed':True})
    print('PASS '+name)
try:
    with request('index.html') as r:
        assert r.status == 200
        assert r.headers['Cache-Control'] == 'no-store'
        assert b'<!DOCTYPE html>' in r.read()
    passed('root HTML is served locally without stale caching')
    resources = set()
    for page in ['index.html','admin.html','examples/qin-xinyi-2025-aa/index.html','preview3d/index.html']:
        text = re.sub(r'<!--[\s\S]*?-->','',(root/page).read_text())
        for value in re.findall(r'(?:src|href)=["\']([^"\'#?]+\.(?:js|css))["\']',text):
            if not value.startswith(('http:','https:')):
                resources.add(str((Path(page).parent/value).as_posix()))
    for value in resources:
        with request(value,'HEAD') as r:
            assert r.status == 200,value
    passed('formal HTML entries resolve every local script and stylesheet')
    paths=['config.js','data.js','images','videos']
    for pattern in ['cards/cardimages/**/*.png','cards/cardvideos/*.mp4','images/*','videos/*.mp4','music/**/*.mp3','assets/reference/qin-xinyi/motions/**/*.json']:
        for file in root.glob(pattern):
            if file.is_file():
                with request(file.relative_to(root).as_posix(),'HEAD') as r:
                    assert r.status == 200
                    assert int(r.headers['Content-Length']) == file.stat().st_size
    passed('restored card, hero, music and reference JSON files are HTTP-readable')
    sample = next((root/'music').rglob('*.mp3'))
    with request(sample.relative_to(root).as_posix(),headers={'Range':'bytes=0-15'}) as r:
        assert r.status == 206
        assert r.read() == sample.read_bytes()[:16]
        assert r.headers['Content-Range'].startswith('bytes 0-15/')
    passed('audio byte ranges retain seek support')
    with request(sample.relative_to(root).as_posix(),headers={'Range':'bytes=-12'}) as r:
        assert r.status == 206 and r.read() == sample.read_bytes()[-12:]
    passed('suffix byte ranges are correct')
    try:
        request(sample.relative_to(root).as_posix(),headers={'Range':'bytes=999999999-'})
        raise AssertionError('unsatisfiable range was accepted')
    except urllib.error.HTTPError as e:
        assert e.code == 416
    passed('unsatisfiable ranges reject cleanly')
    with request('assets/reference/qin-xinyi/catalog.json') as r:
        assert len(json.load(r)['assets']) == 71
    passed('versioned reference library can be read over HTTP rather than file protocol')
    try:
        request('.git/config')
        raise AssertionError('hidden path should reject')
    except urllib.error.HTTPError as e:
        assert e.code == 403
    passed('repository metadata is not served')
finally:
    server.shutdown()
    server.server_close()
report={'passed':len(results),'results':results,'localScriptStyleReferences':len(resources),'realBrowserVerified':False,'scope':'Python HTTP server and media range requests; not a GUI/browser test'}
out=root/'docs/verification/d36';out.mkdir(parents=True,exist_ok=True);(out/'local-http-results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'passed':len(results)}))
