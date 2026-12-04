"""Stable, content-addressed folder copies. Scanning never invokes a model."""
import hashlib
import os
from pathlib import Path, PurePosixPath
import stat
import tempfile

LIMIT = 64 * 1024 * 1024
SUPPORTED = {'.pdf', '.txt', '.md'}


def relative(value):
    if not isinstance(value, str) or not value or len(value) > 1000:
        raise ValueError('Invalid relative file path')
    p = PurePosixPath(value)
    if p.is_absolute() or '..' in p.parts or '\\' in value or '\x00' in value or any(x.startswith('.') for x in p.parts):
        raise ValueError('Use a relative file path inside the selected folder')
    return str(p)


def atomic(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as out:
        temporary = Path(out.name)
        out.write(data)
        out.flush()
        os.fsync(out.fileno())
    try:
        os.replace(temporary, path)
    finally:
        temporary.unlink(missing_ok=True)


def copy_content(folder, rel, data):
    rel = relative(rel)
    if len(data) > LIMIT:
        raise ValueError('File exceeds the 64 MiB limit')
    fingerprint = hashlib.sha256(data).hexdigest()
    blob = folder / 'artifacts' / 'originals' / fingerprint
    if not blob.exists() or hashlib.sha256(blob.read_bytes()).hexdigest()!=fingerprint:
        atomic(blob, data)
    atomic(folder / 'files' / rel, data)
    return {'hash':fingerprint, 'size':len(data), 'supported':Path(rel).suffix.lower() in SUPPORTED}


def scan(source, destination, previous, observations, clock, stable_seconds):
    if not source.is_dir() or source.is_symlink():
        raise OSError('Source folder is unavailable')
    files, seen, waiting, skipped = {}, {}, [], []
    def fail(error):
        raise error
    for parent, dirs, names in os.walk(source, followlinks=False, onerror=fail):
        skipped.extend(str((Path(parent)/d).relative_to(source)) for d in dirs if (Path(parent)/d).is_symlink())
        dirs[:] = sorted(d for d in dirs if not d.startswith('.') and not (Path(parent)/d).is_symlink())
        for name in sorted(names):
            path = Path(parent)/name
            rel = str(path.relative_to(source))
            if name.startswith('.') or path.is_symlink():
                skipped.append(rel)
                continue
            # O_NOFOLLOW and containment are checked immediately before reading.
            if not path.resolve().is_relative_to(source.resolve()):
                raise OSError('Source path moved outside the linked folder')
            fd = os.open(path, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK)
            try:
                before = os.fstat(fd)
                if not stat.S_ISREG(before.st_mode):
                    skipped.append(rel)
                    continue
                sig = [before.st_dev, before.st_ino, before.st_size, before.st_mtime_ns]
                old = observations.get(rel, {})
                observed = old if old.get('signature') == sig else {'signature':sig, 'since':clock}
                seen[rel] = observed
                if before.st_size > LIMIT:
                    files[rel] = {'size':before.st_size, 'supported':False, 'error':'File exceeds 64 MiB'}
                    continue
                if clock - observed['since'] < stable_seconds:
                    waiting.append(rel)
                    if rel in previous:
                        files[rel] = previous[rel]
                    continue
                with os.fdopen(fd, 'rb', closefd=False) as stream:
                    data = stream.read(LIMIT+1)
                after = os.fstat(fd)
                current = path.stat(follow_symlinks=False)
                if sig != [after.st_dev, after.st_ino, after.st_size, after.st_mtime_ns] or sig != [current.st_dev,current.st_ino,current.st_size,current.st_mtime_ns]:
                    waiting.append(rel)
                    if rel in previous:
                        files[rel] = previous[rel]
                    seen.pop(rel, None)
                    continue
                fingerprint = hashlib.sha256(data).hexdigest()
                mirror=destination/'files'/rel;blob=destination/'artifacts'/'originals'/fingerprint
                if previous.get(rel, {}).get('hash') == fingerprint and mirror.is_file() and blob.is_file() and hashlib.sha256(mirror.read_bytes()).hexdigest()==fingerprint and hashlib.sha256(blob.read_bytes()).hexdigest()==fingerprint:
                    files[rel] = previous[rel]
                else:
                    files[rel] = copy_content(destination, rel, data)
            finally:
                os.close(fd)
    return files, seen, waiting, skipped


def differences(files, published):
    supported = {p:r for p,r in files.items() if r.get('supported') and r.get('hash')}
    old = {p:r for p,r in published.items() if r.get('supported') and r.get('hash')}
    added = [p for p in supported if p not in old]
    removed = [p for p in old if p not in supported]
    changed = [p for p in supported if p in old and supported[p]['hash'] != old[p]['hash']]
    return dict(added=len(added), modified=len(changed), removed=len(removed), total=len(added)+len(changed)+len(removed))
