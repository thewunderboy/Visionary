"""Package only the release sources, never the user's workspace or build tree."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
from tempfile import TemporaryDirectory
import shutil

root = Path(__file__).resolve().parent
files = ['.gitignore', 'AGENTS.md', 'README.md', 'Package.swift', 'build.sh',
         'Install.command', 'Info.plist', 'Visionary.icns', 'package.py',
         'test.cjs', 'check.js', 'browser_test.py', 'Sources/Visionary/Visionary.swift',
         'Sources/Visionary/Resources/index.html', 'web/index.html', 'web/style.css',
         'web/model.js', 'web/graph.js', 'web/app.js']
files.extend(str(p.relative_to(root)) for p in (root/'.github/workflows').glob('*.y*ml'))
dist = root/'dist'
dist.mkdir(exist_ok=True)
output = dist/'Visionary-1.0-Project.zip'
with TemporaryDirectory(dir=dist) as tmp:
    archive = Path(tmp)/output.name
    with ZipFile(archive, 'w', ZIP_DEFLATED) as z:
        for name in files:
            z.write(root/name, 'Visionary/'+name)
    with ZipFile(archive) as z:
        if z.testzip() is not None:
            raise RuntimeError('Archive verification failed')
    if output.exists() and output.read_bytes() != archive.read_bytes():
        backup = dist/('previous-'+Path(tmp).name)
        backup.mkdir()
        shutil.copy2(output, backup)
    archive.replace(output)
print(output)
