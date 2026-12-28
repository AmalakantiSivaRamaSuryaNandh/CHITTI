"""Local-only CHITTI recovery. JSON contains data, never executable SQL."""
import json,os,sqlite3,sys,time,hashlib,datetime,re
from pathlib import Path
root=Path(__file__).resolve().parents[1]
url=os.environ.get("DATABASE_URL")
if not url:
    env=(root/".env").read_text(encoding="utf-8-sig") if (root/".env").exists() else ""
    match=re.search(r'^DATABASE_URL\s*=\s*["\x27]?([^"\x27\s]+)',env,re.M)
    url=match[1] if match else "file:./dev.db"
if not url.startswith("file:"):raise ValueError("SQLite required")
db=(root/"prisma"/url[5:]).resolve()
folder=db.parent/(db.name+".recovery")
tables="User ProviderConfig ChatSession ChatMessage Task Expense Income Goal JournalEntry Subject SyllabusTopic Exam MarksEntry Material PracticeResult StudioData".split()
def check(ok):
    if not ok:raise ValueError("Invalid backup")
def digest(data):
    return hashlib.sha256(json.dumps(data,sort_keys=True,separators=(',',':'),allow_nan=False).encode()).hexdigest()
def connect():
    c=sqlite3.connect(db.as_uri()+"?mode=rw",uri=True,timeout=10)
    c.row_factory=sqlite3.Row
    c.execute("PRAGMA foreign_keys=ON")
    c.execute("CREATE TABLE IF NOT EXISTS StudioData(name TEXT PRIMARY KEY,value TEXT NOT NULL)")
    return c
def read(c):
    return {t:[dict(row) for row in c.execute('SELECT * FROM "' + t + '" ORDER BY rowid')] for t in tables}
def files():
    return sorted([p for p in folder.glob('*.json') if re.fullmatch(r'\d+-(auto|manual|rollback)\.json',p.name) and not p.is_symlink()],reverse=True)
def snapshot(c,kind):
    data=read(c)
    out=folder/(str(time.time_ns())+"-"+kind+".json")
    tmp=out.with_suffix('.part')
    with tmp.open("x",encoding='utf8') as f:
        json.dump(dict(version=1,data=data,checksum=digest(data)),f,allow_nan=False)
        f.flush();os.fsync(f.fileno())
    tmp.replace(out)
    for old in [p for p in files() if p.name.endswith("-"+kind+".json")][7:]:old.unlink(missing_ok=True)
    return out.name
def legacy(obj):
    d={t:[] for t in tables}
    for key,t in zip("user providers sessions tasks expenses income goals journal subjects".split(),"User ProviderConfig ChatSession Task Expense Income Goal JournalEntry Subject".split()):
        d[t]=obj[key]
    for row in d['ChatSession']:d['ChatMessage']+=row.pop("messages")
    for s in d["Subject"]:
        for key,t in zip("topics exams materials results".split(),"SyllabusTopic Exam Material PracticeResult".split()):d[t]+=s.pop(key)
    for row in d['Exam']:
        entry=row.pop("entry")
        if entry:d["MarksEntry"].append(entry)
    for t in tables:
        for r in d[t]:
            for k,v in r.items():
                if k in ("createdAt","updatedAt","date","targetDate","dueDate") and v is not None:
                    r[k]=round(datetime.datetime.fromisoformat(v.replace("Z","+00:00")).timestamp()*1000)
                elif k=="weak" or (t=="Material" and k=="content"):r[k]=json.dumps(v)
    for key in ["adapter","library"]:
        if obj.get(key):d['StudioData'].append(dict(name=key,value=json.dumps(obj[key])))
    for run in obj.get("runs",[]):d["StudioData"].append(dict(name="run:"+run["run"]["id"],value=json.dumps(run)))
    return d
def restore(c,obj,external):
    if "version" not in obj and external:
        check(obj.get("exportVersion",1)==1)
        d=legacy(obj)
    else:
        check(obj["version"]==1 and digest(obj["data"])==obj["checksum"])
        d=obj["data"]
    check(set(d)==set(tables) and len(d['User'])<=1)
    for t in tables:
        schema=list(c.execute('PRAGMA table_info("'+t+'")'))
        check(type(d[t])==list)
        for row in d[t]:
            check(set(row)=={f["name"] for f in schema})
            for f in schema:
                v=row[f['name']]
                if v is None:check(not f['notnull'] and not f['pk']);continue
                kind=f['type'].upper()
                if kind=="TEXT":check(isinstance(v,str))
                if kind=="BOOLEAN":check(v in (0,1))
                if kind in ("REAL","INTEGER"):check(type(v) in (int,float) and abs(v)<1e15)
                if kind=="DATETIME":check(isinstance(v,int) and abs(v)<8640000000000000 or isinstance(v,str) and datetime.datetime.fromisoformat(v))
                if kind.startswith("JSON"):json.loads(v)
            if t=="User":check(row["edition"] in ["PERSONAL","STUDENT"])
            if t=="ChatMessage":check(row["role"] in ["SYSTEM","USER","ASSISTANT"])
            if t=="Material":check(row["type"] in ["SUMMARY","QA","FLASHCARDS","QUIZ"])
            if t=="ProviderConfig":
                check(row["provider"] in ["OLLAMA","OPENAI","GEMINI","ANTHROPIC","CUSTOM"])
                if external:row.update(apiKey=None,isDefault=0,endpoint=None)
            if t=="StudioData":
                check(row['name'] in ['adapter','library'] or row['name'].startswith('run:'))
                check(type(json.loads(row["value"]))==dict)
    check(sum(r["isDefault"] for r in d["ProviderConfig"])<=1)
    rollback=snapshot(c,"rollback")
    for t in reversed(tables):c.execute('DELETE FROM "' + t + '"')
    for t in tables:
        cols=[f["name"] for f in c.execute('PRAGMA table_info("'+t+'")')]
        c.executemany('INSERT INTO "' + t + '" VALUES ('+','.join('?' for k in cols)+')',[[r[k] for k in cols] for r in d[t]])
    check(not list(c.execute("PRAGMA foreign_key_check")))
    check(c.execute("PRAGMA integrity_check").fetchone()[0]=="ok")
    return rollback
def main(args):
    action=args["action"]
    folder.mkdir(mode=0o700,exist_ok=True)
    if action=="premigrate":
        if not db.exists() or not db.stat().st_size:return {}
        p=folder/(str(time.time_ns())+"-migration.db")
        with sqlite3.connect(db.as_uri()+"?mode=ro",uri=True) as src,sqlite3.connect(p) as dst:
            src.backup(dst)
            check(dst.execute("PRAGMA integrity_check").fetchone()[0]=="ok")
        return {"snapshot":p.name}
    with connect() as c:
        c.execute("BEGIN IMMEDIATE")
        if action=="auto":
            if not any(time.time()-p.stat().st_mtime<86400 for p in files() if p.name.endswith('-auto.json')):snapshot(c,'auto')
        elif action=="backup":snapshot(c,"manual")
        elif action=="restore":
            check(args.get("confirm")=="RESTORE")
            external="upload" in args
            if external:obj=json.loads(args["upload"].lstrip("\ufeff"))
            else:
                p=next(p for p in files() if p.name==args["file"])
                obj=json.loads(p.read_text(encoding='utf8'))
            restore(c,obj,external)
        else:check(action=="list")
        return {"files":[p.name for p in files()],"counts":{t:c.execute('SELECT count(*) FROM "' + t + '"').fetchone()[0] for t in tables}}
if __name__=="__main__":
    try:print(json.dumps(main({"action":sys.argv[1]} if len(sys.argv)>1 else json.load(sys.stdin))))
    except Exception as e:
        print(json.dumps({"error":"Recovery failed. Check file format, database and free space.","reason":type(e).__name__}))
        sys.exit(1)
