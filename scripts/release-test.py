"""Production tests on disposable stores, with a local Ollama model."""
import os,socket,sqlite3,subprocess,sys,time,uuid
from pathlib import Path
root=Path(__file__).resolve().parents[1]
os.chdir(root)
def verify(port,command,edition="STUDENT"):
    with socket.socket() as s:s.bind(("127.0.0.1",port))
    work=root/'work'/('release-'+uuid.uuid4().hex)
    work.mkdir(parents=True)
    db=work/'test.db'
    with sqlite3.connect(db) as conn:
        for path in sorted((root/'prisma/migrations').glob('*/migration.sql')):
            conn.executescript(path.read_text(encoding="utf8"))
        if port in (3275,3265):
            conn.execute("INSERT INTO User(id,name,edition) VALUES('m1-fixture','CHITTI acceptance fixture',?)",(edition,))
            conn.execute("INSERT INTO ProviderConfig(id,provider,endpoint,model,isDefault) VALUES('fixture','OLLAMA','http://127.0.0.1:11434','llama3.2',1)")
    env=dict(os.environ,CHITTI_KEY_PATH=str(work/'test-key'),DATABASE_URL='file:'+db.as_posix(),CHITTI_PYTHON=sys.executable,NEXT_TELEMETRY_DISABLED='1')
    with subprocess.Popen(['node','node_modules/next/dist/bin/next','start','-H','127.0.0.1','-p',str(port)],env=env) as server:
        try:
            for i in range(80):
                if server.poll()!=None:raise RuntimeError("Server exited")
                with socket.socket() as s:
                    if s.connect_ex(("127.0.0.1",port))==0:break
                time.sleep(.3)
            else:raise RuntimeError("Server startup timeout")
            subprocess.run(command,check=True,env=env,timeout=300)
        finally:server.terminate()
if __name__=='__main__':
    if "--benchmark" in sys.argv:
        failed=[]
        for edition in ("PERSONAL","STUDENT"):
            try:verify(3265,["node","scripts/benchmark.cjs"],edition)
            except subprocess.CalledProcessError as error:
                failed.append(f"{edition} answer mismatch" if error.returncode==2 else f"{edition} benchmark failed")
        sys.exit(", ".join(failed) if failed else 0)
    if "--browser" in sys.argv:
        verify(3276, ["node","scripts/launch-test.cjs","--offline"])
        sys.exit()
    verify(3274,["node","scripts/launch-test.cjs"])
    verify(3265,["node","scripts/m1-browser.cjs"])
    verify(3275,[sys.executable,"-X","utf8","scripts/m1-desktop.py","--release"])
