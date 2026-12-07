"""Serve this project at a stable local origin, with media ranges and no uploads."""
import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import re
import sys
import webbrowser


class ProjectHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store')
        super().end_headers()

    def send_head(self):
        self.byte_range = None
        path = Path(self.translate_path(self.path)).resolve()
        root = Path(self.directory).resolve()
        if not path.is_relative_to(root) or any(part.startswith('.') for part in path.relative_to(root).parts):
            self.send_error(403)
            return None
        header = self.headers.get('Range')
        if not header or not path.is_file():
            return super().send_head()
        length = path.stat().st_size
        match = re.fullmatch(r'bytes=(\d*)-(\d*)', header.strip())
        if not match or not any(match.groups()) or length == 0:
            self.send_error(416)
            return None
        start = int(match[1]) if match[1] else max(0, length-int(match[2]))
        end = min(length-1, int(match[2])) if match[1] and match[2] else length-1
        if start > end or start >= length or (not match[1] and int(match[2]) == 0):
            self.send_error(416)
            return None
        stream = path.open('rb')
        self.send_response(206)
        self.send_header('Content-Type', self.guess_type(str(path)))
        self.send_header('Accept-Ranges', 'bytes')
        self.send_header('Content-Range', f'bytes {start}-{end}/{length}')
        self.send_header('Content-Length', str(end-start+1))
        self.end_headers()
        self.byte_range = (start, end)
        stream.seek(start)
        return stream

    def copyfile(self, source, outputfile):
        if self.byte_range is None:
            return super().copyfile(source, outputfile)
        remaining = self.byte_range[1]-self.byte_range[0]+1
        while remaining:
            chunk = source.read(min(65536, remaining))
            if not chunk:
                break
            outputfile.write(chunk)
            remaining -= len(chunk)


def create_server(root, port=8000):
    root = Path(root).resolve()
    for name in ['index.html', 'config.js', 'data.js', 'src/app/app.js']:
        if not (root/name).is_file():
            raise ValueError('Missing project file: '+name)
    return ThreadingHTTPServer(('127.0.0.1', port), partial(ProjectHandler, directory=str(root)))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--port', type=int, default=8000)
    parser.add_argument('--no-browser', action='store_true')
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    try:
        server = create_server(root, args.port)
    except (OSError, ValueError) as error:
        print('Cannot start local project:', error)
        print('If port 8000 is already in use, stop the previous local server first.')
        return 1
    url = 'http://localhost:'+str(server.server_address[1])+'/'
    print('Project:', root, '\nOpen:', url, '\nKeep this window open. Press Ctrl+C to stop.')
    print('Local drafts belong to this address; file:// drafts are separate and are not deleted.')
    if not args.no_browser:
        webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()
    return 0


if __name__ == '__main__':
    sys.exit(main())
