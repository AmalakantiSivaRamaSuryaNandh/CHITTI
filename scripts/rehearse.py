import os,sqlite3,tempfile,json
from pathlib import Path
root=Path(__file__).resolve().parents[1]
with tempfile.TemporaryDirectory() as folder:
    db=Path(folder)/'demo.db'
    os.environ["DATABASE_URL"]="file:"+db.as_posix()
    import recovery as r
    with sqlite3.connect(db) as c:
        for p in sorted((root/'prisma/migrations').glob('*/migration.sql')):
            c.executescript(p.read_text(encoding='utf8'))
        c.execute("INSERT INTO User(id,name,edition) VALUES('demo','Fixture','PERSONAL')")
        c.execute("INSERT INTO Task(id,title) VALUES('task','original')")
        c.executescript("""
        INSERT INTO ProviderConfig(id,provider,model) VALUES ('p','OLLAMA','test');
        INSERT INTO ChatSession(id,title,updatedAt) VALUES ('s','demo',CURRENT_TIMESTAMP);
        INSERT INTO ChatMessage(id,sessionId,role,content) VALUES ('m','s','USER','test');
        INSERT INTO Expense(id,amount,category,date) VALUES ('e',4.2,'Food',CURRENT_TIMESTAMP);
        INSERT INTO Income(id,amount,source,date) VALUES ('i',12,'Test',CURRENT_TIMESTAMP);
        INSERT INTO Goal(id,title,targetDate,progress) VALUES ('g','Goal',CURRENT_TIMESTAMP,31);
        INSERT INTO JournalEntry(id,date,content,mood) VALUES ('j',CURRENT_TIMESTAMP,'Entry',3);
        INSERT INTO Subject(id,name) VALUES ('sub','Maths');
        INSERT INTO SyllabusTopic(id,subjectId,name,chapter) VALUES ('t','sub','Numbers','One');
        INSERT INTO Exam(id,subjectId,name,date,maxMarks,weight) VALUES ('ex','sub','Test',CURRENT_TIMESTAMP,100,40);
        INSERT INTO MarksEntry(id,examId,marksObtained) VALUES ('me','ex',80);
        INSERT INTO Material(id,subjectId,topicId,type,content) VALUES ('mat','sub','t','SUMMARY','{"markdown":"demo"}');
        INSERT INTO PracticeResult(id,subjectId,difficulty,score,weak) VALUES ('pr','sub','Easy',8,'["Numbers"]');
        """)
    with r.connect() as c:
        c.execute("INSERT INTO StudioData VALUES ('library','{}')")
        original=r.read(c)
        assert all(len(rows)==1 for rows in original.values())
    r.main(dict(action='auto'))
    assert len(r.main(dict(action='auto'))['files'])==1
    for i in range(9):r.main(dict(action='backup'))
    assert len(r.files())==8
    f=r.files()[0]
    data=json.loads(f.read_text())
    with r.connect() as c:c.execute("UPDATE Task SET title='changed'")
    def restore(payload):
        return r.main(dict(action='restore',confirm='RESTORE',upload=json.dumps(payload)))
    def reject(obj):
        try:restore(obj)
        except (ValueError,KeyError,sqlite3.IntegrityError):return
        raise AssertionError("invalid data accepted")
    reject(dict(data,version=99))
    reject(dict(data,checksum="invalid"))
    data['data']['Task']*=2
    data['checksum']=r.digest(data['data'])
    reject(data)
    with r.connect() as c:assert c.execute('SELECT title FROM Task').fetchone()[0]=='changed'
    r.main(dict(action='restore',confirm='RESTORE',file=f.name))
    with r.connect() as c:assert c.execute('SELECT title FROM Task').fetchone()[0]=='original'
    with r.connect() as c:
        assert r.read(c)==original
        c.execute("UPDATE User SET edition='STUDENT'")
    student=r.main(dict(action="backup"))["files"][0]
    with r.connect() as c:c.execute("UPDATE User SET edition='PERSONAL'")
    r.main(dict(action="restore",confirm="RESTORE",file=student))
    with r.connect() as c:assert c.execute("SELECT edition FROM User").fetchone()[0]=="STUDENT"
    print("PASS all 16 tables, record equality and both editions")
    snap=r.folder/r.main(dict(action="premigrate"))['snapshot']
    c=sqlite3.connect(db)
    try:c.executescript("BEGIN; ALTER TABLE Task ADD COLUMN temporary INTEGER; SELECT * FROM nonexistent;COMMIT;")
    except sqlite3.Error:c.rollback()
    assert 'temporary' not in [x[1] for x in c.execute('PRAGMA table_info(Task)')]
    with sqlite3.connect(snap) as src:src.backup(c)
    assert c.execute('SELECT title FROM Task').fetchone()[0]=='original'
    src.close();c.close()
    print('PASS rotation, corrupt/duplicate rejection, transactional rollback, snapshot restore and failed migration recovery')
    import gc
    gc.collect()

# Exercise the same updater as the installed Windows app, without touching a user profile.
import sys
from contextlib import closing
sys.path.insert(0,str(root/"desktop"))
import bundled
with tempfile.TemporaryDirectory() as sandbox:
    bundled.ROOT=Path(sandbox)
    bundled.DATA=bundled.ROOT/"Data"
    steps=bundled.ROOT/"migrations"
    steps.mkdir()
    scripts=sorted((root/"prisma/migrations").glob("*/migration.sql"))
    (steps/"001.sql").write_bytes(scripts[0].read_bytes())
    profile=bundled.prepare()
    with closing(sqlite3.connect(profile)) as con:
        con.execute("INSERT INTO Task(id,title) VALUES('old','Keep this task')")
        con.commit()
    (steps/"002.sql").write_text("CREATE TABLE Interrupted(x); INVALID;")
    try:bundled.prepare()
    except sqlite3.OperationalError:pass
    else:raise AssertionError("Broken migration succeeded")
    with closing(sqlite3.connect(profile)) as con:
        assert con.execute("PRAGMA user_version").fetchone()==(1,)
        assert not con.execute("PRAGMA table_info(Interrupted)").fetchall()
    for n,path in enumerate(scripts[1:],2):
        (steps/f"{n:03}.sql").write_bytes(path.read_bytes())
    bundled.prepare()
    bundled.prepare()
    with closing(sqlite3.connect(profile)) as con:
        assert con.execute("SELECT title FROM Task").fetchone()==("Keep this task",)
        assert con.execute("PRAGMA user_version").fetchone()==(len(scripts),)
        for query,index in [
            ("SELECT * FROM ChatMessage WHERE sessionId='s' ORDER BY createdAt DESC LIMIT 40","ChatMessage_sessionId_createdAt_idx"),
            ("SELECT title FROM Task WHERE completed=0 ORDER BY createdAt DESC LIMIT 1","Task_completed_createdAt_idx"),
            ("SELECT SUM(amount) FROM Expense WHERE date>=0","Expense_date_idx"),
            ("SELECT name FROM Exam WHERE date>=0 ORDER BY date LIMIT 3","Exam_date_idx"),
        ]:
            plan=str(con.execute("EXPLAIN QUERY PLAN "+query).fetchall())
            assert index in plan and "TEMP B-TREE" not in plan,plan
    print("PASS Windows migration failure recovery, upgrade, repeat start and four indexed query plans")
