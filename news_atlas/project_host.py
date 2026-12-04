"""Host folder browser and explicitly granted, read-only sources over the private bridge."""
import contextlib
import json
import os
from pathlib import Path
import secrets
import sqlite3
import sys
import time
from . import project_files


class HostFolders:
    def __init__(self,data,roots=None):
        self.data=Path(data).resolve()
        self.roots=[Path(p).resolve() for p in (roots or [Path.home(),Path('/media'),Path('/mnt')]) if Path(p).is_dir()]
        self.private=self.data/'private';self.private.mkdir(parents=True,exist_ok=True)
        self.path=self.private/'project-sources.sqlite3'
        with self.db() as db:db.execute('CREATE TABLE IF NOT EXISTS grants(token TEXT PRIMARY KEY,path TEXT UNIQUE NOT NULL)')
        self.path.chmod(0o600)
    @contextlib.contextmanager
    def db(self):
        db=sqlite3.connect(self.path,timeout=10)
        try:
            with db:yield db
        finally:db.close()
    def checked(self,path):
        raw=Path(path)
        resolved=raw.resolve()
        if not raw.is_absolute() or raw.is_symlink() or not resolved.is_dir() or not any(resolved.is_relative_to(root) for root in self.roots) or resolved.is_relative_to(self.data) or self.data.is_relative_to(resolved):
            raise ValueError('Choose an available folder outside the application data')
        if any(p.startswith('.') for p in resolved.parts):raise ValueError('Hidden folders are not available')
        return resolved
    def grant(self,token):
        if not isinstance(token,str) or len(token)!=48:raise ValueError('Select a folder first')
        with self.db() as db:row=db.execute('SELECT path FROM grants WHERE token=?',(token,)).fetchone()
        if not row:raise ValueError('Unknown folder selection')
        return Path(row[0])
    def handle(self,body):
        action=body.get('action')
        if action=='browse':
            if not body.get('path'):return {'roots':[str(p) for p in self.roots],'entries':[{'name':p.name,'path':str(p)} for p in self.roots],'path':None,'parent':None,'selectable':False}
            raw=Path(body['path']);path=raw.resolve()
            # Browsing a root is permitted; selecting an ancestor of data is not.
            if not raw.is_absolute() or raw.is_symlink() or not path.is_dir() or not any(path.is_relative_to(r) for r in self.roots) or path.is_relative_to(self.data) or any(p.startswith('.') for p in path.parts):raise ValueError('Folder is outside the selectable host locations')
            entries=[]
            for p in sorted(path.iterdir(),key=lambda p:p.name.casefold()):
                if not p.name.startswith('.') and not p.is_symlink() and p.is_dir() and not p.resolve().is_relative_to(self.data):entries.append({'name':p.name,'path':str(p)})
            return {'path':str(path),'parent':str(path.parent) if path not in self.roots else None,'entries':entries[:1000],'truncated':len(entries)>1000,'selectable':not self.data.is_relative_to(path)}
        if action=='choose':
            path=self.checked(body.get('path',''))
            with self.db() as db:
                db.execute('INSERT OR IGNORE INTO grants VALUES (?,?)',(secrets.token_hex(24),str(path)))
                token=db.execute('SELECT token FROM grants WHERE path=?',(str(path),)).fetchone()[0]
            return {'grant':token,'path':str(path)}
        source=self.grant(body.get('grant'))
        if action=='info':return {'path':str(self.checked(source))}
        if action!='scan':raise ValueError('Unknown folder operation')
        ident=body.get('project')
        import re
        if not isinstance(ident,str) or not re.fullmatch('[A-F0-9]{20}',ident):raise ValueError('Unknown Project')
        with sqlite3.connect((self.data/'projects/projects.sqlite3').as_uri()+'?mode=ro',uri=True) as db:
            row=db.execute('SELECT directory,source,mode FROM projects WHERE id=?',(ident,)).fetchone()
        if not row or row[1]!=str(source) or row[2]!='host':raise ValueError('Folder does not belong to this Project')
        destination=self.data/'projects'/row[0]
        if destination.is_symlink() or not destination.resolve().is_relative_to(self.data/'projects'):raise ValueError('Invalid Project storage')
        with sqlite3.connect((destination/'project.sqlite3').as_uri()+'?mode=ro',uri=True) as db:state=json.loads(db.execute("SELECT value FROM state WHERE key='state'").fetchone()[0])
        if state.get('folder_grant')!=body['grant']:raise ValueError('Project folder selection changed')
        files,observations,waiting,skipped=project_files.scan(self.checked(source),destination,state['files'],state['observations'],time.time(),2)
        return {'files':files,'observations':observations,'waiting':waiting,'skipped':skipped}


def main():
    try:
        body=json.loads(sys.stdin.buffer.read(200000))
        result=HostFolders(sys.argv[1]).handle(body)
        print(json.dumps(result))
    except (ValueError,OSError,sqlite3.Error) as error:
        print(json.dumps({'error':str(error)}));sys.exit(1)

if __name__=='__main__':main()
