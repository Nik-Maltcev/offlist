import datetime,pathlib,sqlite3

source=pathlib.Path('/var/lib/post-radar/data/d1')
target=pathlib.Path('/var/lib/post-radar/backups')/datetime.datetime.now(datetime.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
for file in source.rglob('*.sqlite'):
 destination=target/file.relative_to(source)
 destination.parent.mkdir(parents=True,exist_ok=True)
 with sqlite3.connect(str(file)) as original,sqlite3.connect(str(destination)) as copied:original.backup(copied)
print('Database backup completed')
accounts=pathlib.Path('/var/lib/post-radar/accounts.sqlite')
if accounts.exists():
 target.mkdir(parents=True,exist_ok=True)
 with sqlite3.connect(str(accounts)) as original,sqlite3.connect(str(target/'accounts.sqlite')) as copied:original.backup(copied)
