"""Interactive offline rollback for CHITTI migration snapshots."""
from recovery import db,folder,main
import re,sqlite3,socket
from contextlib import closing

def rollback():
    for port in [3000,3265]:
        with socket.socket() as s:
            if s.connect_ex(("127.0.0.1",port))==0:
                raise SystemExit("Stop CHITTI servers and desktop before rollback.")
    choices=sorted((p for p in folder.glob("*-migration.db") if re.fullmatch(r"\d+-migration\.db",p.name) and not p.is_symlink()),reverse=True)
    if not choices:raise SystemExit("No migration snapshots available.")
    for i,p in enumerate(choices,1):print(i,p.name,p.stat().st_size,"bytes")
    n=input("Snapshot number (Enter cancels): ").strip()
    if not n.isdecimal() or not 1<=int(n)<=len(choices):return
    selected=choices[int(n)-1]
    print("Replace",db,"from",selected.name)
    if input("Type ROLLBACK to continue: ")!="ROLLBACK":return
    with closing(sqlite3.connect(selected.as_uri()+"?mode=ro",uri=True)) as src:
        if src.execute("PRAGMA integrity_check").fetchone()[0]!="ok" or src.execute("PRAGMA foreign_key_check").fetchone():
            raise SystemExit("Snapshot validation failed")
        print("Before rollback:",main({"action":"premigrate"}))
        with closing(sqlite3.connect(db)) as dst:src.backup(dst)
    print("Rollback complete. Run the matching application version.")
if __name__=="__main__":rollback()
