#!/usr/bin/env python3
"""Consistent private Insights backup, with archive integrity verification."""
import argparse
import hashlib
import io
import json
import os
from pathlib import Path
import tarfile
import time


def verify(path):
    with tarfile.open(path, 'r:gz') as archive:
        manifest = json.load(archive.extractfile('manifest.json'))
        for name, expected in manifest.items():
            data = archive.extractfile(name).read()
            if hashlib.sha256(data).hexdigest() != expected:
                raise ValueError('Backup checksum mismatch: ' + name)
    return len(manifest)


def backup(source, destination):
    source, destination = Path(source), Path(destination)
    for name in ('auth.json', 'content.json'):
        json.loads((source / name).read_text())
    destination.mkdir(parents=True, exist_ok=True, mode=0o700)
    lock = source / '.write-lock'
    lock.mkdir()  # Refuse concurrent writes; never remove another process's lock.
    output = destination / (time.strftime('insights-%Y%m%d-%H%M%S') + '.tar.gz')
    partial = output.with_suffix('.partial')
    try:
        (lock / 'pid').write_text(str(os.getpid()))
        files = [source / 'auth.json', source / 'content.json']
        files += sorted(p for p in (source / 'uploads').rglob('*') if p.is_file())
        manifest = {}
        with partial.open('xb') as stream:
            os.chmod(partial, 0o600)
            with tarfile.open(fileobj=stream, mode='w:gz') as archive:
                for path in files:
                    if path.is_symlink():
                        raise ValueError('Unexpected symlink in data store')
                    data = path.read_bytes()
                    name = str(path.relative_to(source))
                    manifest[name] = hashlib.sha256(data).hexdigest()
                    info = tarfile.TarInfo(name)
                    info.size, info.mode = len(data), 0o600
                    archive.addfile(info, io.BytesIO(data))
                data = json.dumps(manifest).encode()
                info = tarfile.TarInfo('manifest.json')
                info.size, info.mode = len(data), 0o600
                archive.addfile(info, io.BytesIO(data))
        verify(partial)
        partial.rename(output)
        for old in sorted(destination.glob('insights-*.tar.gz'), reverse=True)[14:]:
            old.unlink()
        print('Verified backup:', output, 'files:', len(manifest))
    finally:
        partial.unlink(missing_ok=True)
        (lock / 'pid').unlink(missing_ok=True)
        lock.rmdir()


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--source')
    parser.add_argument('--destination')
    parser.add_argument('--verify')
    args = parser.parse_args()
    if args.verify:
        print('Verified files:', verify(args.verify))
    elif args.source and args.destination:
        backup(args.source, args.destination)
    else:
        parser.error('Provide --source and --destination, or --verify')
