"""Run disposable CHITTI fixture for browser and Qt acceptance checks."""
import os,sys,sqlite3,subprocess,uuid,socket
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
with socket.socket() as sock:
    sock.bind(('127.0.0.1',3265))
work=root/'work'/('m1-'+uuid.uuid4().hex)
work.mkdir(parents=True)
db=work/'test.db'
with sqlite3.connect(db) as con:
    for path in sorted((root/'prisma/migrations').glob('*/migration.sql')):
        con.executescript(path.read_text(encoding='utf8'))
    con.execute("INSERT INTO User(id,name,edition) VALUES('m1-fixture','CHITTI acceptance fixture','STUDENT')")
    con.execute("INSERT INTO ProviderConfig(id,provider,endpoint,model,isDefault) VALUES('fixture','OLLAMA','http://127.0.0.1:11434','llama3.2',1)")
os.environ.update(CHITTI_KEY_PATH=str(work/'test-key'),DATABASE_URL='file:'+db.as_posix(),CHITTI_TEST_DIR='.next-studio',CHITTI_PYTHON=sys.executable,NEXT_TELEMETRY_DISABLED='1')
subprocess.run(['node','node_modules/next/dist/bin/next','dev','--webpack','-H','127.0.0.1','-p','3265'],check=True)
