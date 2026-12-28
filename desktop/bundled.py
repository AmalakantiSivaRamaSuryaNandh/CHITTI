"""Runtime for the per-user Windows installer, separate from a source checkout."""
import os, sqlite3, subprocess, time, socket, http.client, json, secrets
from pathlib import Path
from contextlib import closing

ROOT = Path(__file__).resolve().parents[1]
marker=ROOT/"edition.txt"
EDITION=marker.read_text(encoding="ascii").strip() if marker.is_file() else ""
if EDITION not in ("Personal","Student",""):raise ValueError("Invalid edition")
PRODUCT=("CHITTI "+EDITION).strip()
DATA = Path(os.environ.get("CHITTI_TEST_HOME") or os.environ["LOCALAPPDATA"])/PRODUCT/"Data"
BUNDLED = (ROOT/"runtime"/"node.exe").is_file()
PORT = 3000
if BUNDLED:
    with socket.socket() as sock:
        sock.bind(("127.0.0.1",0))
        PORT=sock.getsockname()[1]
URL = "http://127.0.0.1:"+str(PORT)

def prepare():
    DATA.mkdir(parents=True,exist_ok=True)
    db=DATA/"chitti.db"
    with closing(sqlite3.connect(db)) as con:
        if con.execute("PRAGMA quick_check").fetchone()[0]!="ok":
            raise RuntimeError("Database check failed")
        version=con.execute("PRAGMA user_version").fetchone()[0]
        steps=sorted((ROOT/"migrations").glob("*.sql"))
        if not steps or version>len(steps):
            raise RuntimeError("Missing migration files or newer database")
        if version<len(steps):
            # A version 1 profile already contains the original beta schema.
            scripts=[step.read_text(encoding="utf-8-sig") for step in steps[version:]]
            sql="\n".join(scripts)
            con.executescript(f"BEGIN IMMEDIATE;\n{sql}\nPRAGMA user_version={len(steps)};COMMIT;")
    return db

def start(app):
    db=prepare()
    node=ROOT/"runtime"/"node.exe"
    env={k:v for k,v in os.environ.items() if not k.upper().startswith(("NODE_","NEXT_","PRISMA_","CHITTI_","PYTHON"))}
    ident=secrets.token_hex(16)
    env.update(CHITTI_EDITION=EDITION.upper(),PORT=str(PORT),HOSTNAME="127.0.0.1",NEXT_TELEMETRY_DISABLED="1",NODE_ENV="production",
        CHITTI_KEY_PATH=str(DATA/".chiti-key"),DATABASE_URL="file:"+db.as_posix(),
        CHITTI_PYTHON=str(ROOT/"runtime"/"python.exe"),CHITTI_MODELS=str(DATA/"models"/"smol"),
        CHITTI_INSTANCE=ident,PRISMA_QUERY_ENGINE_LIBRARY=str(ROOT/"runtime"/"query_engine-windows.dll.node"))
    process=subprocess.Popen([str(node),str(ROOT/"server.js")],cwd=ROOT,env=env,creationflags=subprocess.CREATE_NO_WINDOW,
        stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
    def stop():
        if process.poll() is None:
            process.terminate()
            try:process.wait(5)
            except subprocess.TimeoutExpired:process.kill()
    app.aboutToQuit.connect(stop)
    for _ in range(120):
        if process.poll() is not None:break
        try:
            with closing(http.client.HTTPConnection("127.0.0.1",PORT,timeout=1)) as conn:
                conn.request("GET","/api/v1/health")
                result=json.load(conn.getresponse())
                if result.get("instance")==ident and result.get("status")=="ready":
                    return process
        except (OSError,ValueError,http.client.HTTPException):pass
        time.sleep(.15)
    stop()
    raise RuntimeError("Local server unavailable")
