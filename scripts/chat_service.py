"""Host-side chat process control; authentication never enters the image."""
import hashlib
import json
import os
from pathlib import Path
import shutil
import signal
import socket
import subprocess
import sys
import time
ROOT=Path(__file__).resolve().parents[1]

def codex_versions():
    """Compare local packages with the repository pins without invoking npm."""
    try:deps=json.loads((ROOT/'package.json').read_text())['dependencies']
    except (OSError,ValueError,KeyError):return
    for name in ('@openai/codex','@openai/codex-sdk'):
        if name not in deps:continue
        try:version=json.loads((ROOT/'node_modules'/name/'package.json').read_text())['version']
        except (OSError,ValueError,KeyError):continue  # prerequisites() handles missing dependencies.
        yield name,version,deps[name]

def prerequisites():
    node=shutil.which('node')
    if not node:return None,'Node.js 20+ is not on PATH. Install/activate Node.js, then run ./run.sh chat setup.'
    try:
        version=subprocess.check_output([node,'--version'],text=True,timeout=5).strip()
        if int(version.lstrip('v').split('.')[0])<20:return node,'Node.js '+version+' is too old; activate Node.js 20+ and run ./run.sh chat setup.'
    except (OSError,ValueError,subprocess.SubprocessError):return node,'Cannot run Node.js. Check node --version, then run ./run.sh chat setup.'
    missing=[name for name in ('@openai/codex-sdk','@openai/codex','@modelcontextprotocol/sdk') if not (ROOT/'node_modules'/name).is_dir()]
    if missing:return node,'Codex bridge dependencies are missing ('+', '.join(missing)+'). Run ./run.sh chat setup once, then ./run.sh chat start (or ./run.sh up).'
    return node,None

def manage(action,data=None):
    if action not in ('start','stop','status'):raise ValueError('Use ./run.sh chat setup|start|stop|status')
    data=Path(data or os.environ.get('ATLAS_DATA_DIR',ROOT/'data')).resolve()
    private=data/'private';private.mkdir(parents=True,exist_ok=True,mode=0o700)
    pidfile=private/'chat-process.json'
    record=json.loads(pidfile.read_text()) if pidfile.exists() else {}
    pid=record.get('pid');running=False
    if isinstance(pid,int):
        try:running=str(ROOT/'chat/service.mjs').encode() in Path(f'/proc/{pid}/cmdline').read_bytes()
        except OSError:pass
    if action in ('start','status'):
        for name,version,pinned in codex_versions():
            if version!=pinned:
                print(f'Chat: version mismatch for {name} {version} (expected {pinned}). '
                      'When idle, run ./run.sh chat setup and ./run.sh up to sync the Codex packages.')
    if action=='status':
        print('Chat: '+('running' if running else 'stopped'))
        if running and record.get('revision')!=module_revision():
            print('Chat: loaded modules differ from disk. Wait for active work to finish, then run ./run.sh chat start.')
        _,problem=prerequisites()
        if problem:print(problem)
        elif not running:print('Dependencies ready. Start with ./run.sh chat start (or ./run.sh up).')
        if not running:print('Check login if needed: npx --no-install codex login status; sign in with npx --no-install codex login.')
        return
    if action=='stop':
        if running:
            os.kill(pid,signal.SIGTERM)
            for _ in range(40):
                if not Path(f'/proc/{pid}').exists():break
                time.sleep(.05)
        pidfile.unlink(missing_ok=True);return
    # Node retains imported modules until the process exits, even after git switch.
    revision=module_revision()
    if running and record.get('revision')==revision:return
    node,problem=prerequisites()
    if problem:raise RuntimeError(problem)
    if running:
        print('Chat: restarting bridge to load updated modules')
        manage('stop',data)
    env=os.environ.copy();env['ATLAS_CHAT_SOCKET']=str(private/'chat.sock')
    with (private/'chat.log').open('ab') as log:
        child=subprocess.Popen([node,str(ROOT/'chat/service.mjs')],cwd=ROOT,env=env,stdin=subprocess.DEVNULL,stdout=log,stderr=log,start_new_session=True)
    pidfile.write_text(json.dumps({'pid':child.pid,'revision':revision}));pidfile.chmod(0o600)
    for _ in range(50):
        if child.poll() is not None:raise RuntimeError('Chat failed to start; see data/private/chat.log')
        with socket.socket(socket.AF_UNIX,socket.SOCK_STREAM) as probe:
            try:probe.connect(str(private/'chat.sock'))
            except (FileNotFoundError,ConnectionRefusedError):pass
            else:print('Chat: ready');return
        time.sleep(.1)
    raise RuntimeError('Chat startup timed out')

def module_revision():
    signature=hashlib.sha256()
    for name,version,_ in codex_versions():
        signature.update(f'{name}@{version}\0'.encode())
    for module in sorted((ROOT/'chat').glob('*.mjs')):
        signature.update(module.name.encode()+b'\0'+module.read_bytes())
    return signature.hexdigest()

if __name__=='__main__':manage(sys.argv[1] if len(sys.argv)>1 else 'start')
