#!/usr/bin/python3
"""Receive the help-center build from the dedicated SSH deployment key."""

import gzip
import os
import shutil
import sys
import tarfile
import tempfile
from pathlib import Path


def static_files_only(member, destination):
    if not (member.isfile() or member.isdir()):
        raise tarfile.FilterError(f"Unexpected archive entry: {member.name}")
    return tarfile.data_filter(member, destination)


def main():
    if os.environ.get("SSH_ORIGINAL_COMMAND") != "publish-docs":
        sys.exit("This SSH key accepts only the publish-docs command.")

    os.umask(0o022)
    root = Path("/var/www/vividplayer-docs")
    release = Path(tempfile.mkdtemp(prefix="site.", dir=root / "releases"))
    next_link = root / f".{release.name}.link"
    try:
        with gzip.GzipFile(fileobj=sys.stdin.buffer) as payload:
            with tarfile.open(fileobj=payload, mode="r|") as archive:
                archive.extractall(release, filter=static_files_only)
            # Read through the gzip trailer before making the release visible.
            while payload.read(1024 * 1024):
                pass
        if (release / "index.html").stat().st_size == 0:
            raise ValueError("The help-center homepage is empty.")
        release.chmod(0o755)
        next_link.symlink_to(release.relative_to(root))
        next_link.replace(root / "current")
    except (Exception, KeyboardInterrupt):
        next_link.unlink(missing_ok=True)
        shutil.rmtree(release)
        raise

    print(f"Published {release.name}")


if __name__ == "__main__":
    main()
