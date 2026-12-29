"""Run in a clean Windows runner using the embedded interpreter and private profile."""
import http.client, json, os, runpy, shutil, sys, traceback
from pathlib import Path
assert os.environ.get("RUNNER_TEMP")
assert not shutil.which("node") and not shutil.which("python")
root=Path(sys.executable).resolve().parents[1]
assert root.is_relative_to(Path(os.environ["RUNNER_TEMP"]).resolve())
assert (root/"runtime/node.exe").is_file()
os.environ["CHITTI_TEST_HOME"]=str(root.parent/"CHITTI QA Profile")
import faulthandler
faulthandler.dump_traceback_later(120,exit=True)
print("Loading packaged Qt",flush=True)
import bundled,workspace
from PySide6.QtCore import QTimer
from PySide6.QtWidgets import QMessageBox
from PySide6.QtTest import QTest
assert bundled.BUNDLED
show_native=workspace.Workspace.showNormal
passed=False

def request(path,data=None,tag="desktop"):
    conn=http.client.HTTPConnection("127.0.0.1",bundled.PORT,timeout=30)
    try:
        conn.request("POST" if data else "GET",path,body=json.dumps(data) if data else None,headers={"Content-Type":"application/json","x-chitti":tag})
        result=conn.getresponse()
        assert result.status==200,(path,result.status)
        return json.load(result)
    finally:conn.close()
def run(view):
    global passed
    print("Checking local API",flush=True)
    def js(code):
        result=[]
        view.browser.page().runJavaScript(code,result.append)
        for i in range(300):
            QTest.qWait(20)
            if result:return result[0]
        raise RuntimeError("Web view timeout")
    def wait(label):
        for i in range(150):
            QTest.qWait(250)
            if label in (js("document.body.innerText") or ""):return
        raise RuntimeError("Expected "+label+" in "+str(js("document.body.innerText.slice(0,140)")))
    try:
        assert request('/api/v1/health')['database']=='connected'
        if "--again" not in sys.argv:
            wait("Get started")
            QTest.qWait(3000)
            if getattr(bundled,"EDITION",""):
                assert js("document.querySelector('input[name=edition]:checked')?.value")==bundled.EDITION.upper()
            js("""var el=document.querySelector('input[name=name]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'QA Student');el.dispatchEvent(new Event('input',{bubbles:true}));if(!document.querySelector('input[name=edition]:checked'))document.querySelector('input[value=STUDENT]').click()""")
            QTest.qWait(400)
            js("document.querySelector('form').requestSubmit()")
            wait('Finance' if getattr(bundled,"EDITION","")=="Personal" else 'Syllabus')
            assert request('/api/export')['user'][0]['edition']==(getattr(bundled,"EDITION","").upper() or 'STUDENT')
            print('PASS native onboarding and browser API',flush=True)
            request('/api/companion',{"title":"Verify installed task"})
        edition=getattr(bundled,"EDITION","") or "Student"
        personal=edition=="Personal"
        view.navigate("/personal/goals" if personal else "/student/syllabus")
        wait("Add goal" if personal else "Save syllabus")
        if "--again" not in sys.argv:
            QTest.qWait(1100)
            fields={"title":"Finish portfolio"} if personal else {"subject":"Mechanics","topics":"Motion: Velocity"}
            js("""(function(values){
              let form
              for(const [name,value] of Object.entries(values)){
                const el=document.querySelector('[name="'+name+'"]')
                form=el.form
                Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),'value').set.call(el,value)
                el.dispatchEvent(new Event('input',{bubbles:true}))
              }
              form.requestSubmit()
            })("""+json.dumps(fields)+")")
        wait("Finish portfolio" if personal else "Velocity")
        data=request('/api/export')
        assert len(data["goals" if personal else "subjects"])==1
        assert len(data["subjects" if personal else "goals"])==0
        if "--again" in sys.argv:
            import sqlite3
            from contextlib import closing
            with closing(sqlite3.connect(bundled.DATA/"chitti.db")) as db:
                assert db.execute("PRAGMA user_version").fetchone()[0]==2
                assert db.execute("PRAGMA integrity_check").fetchone()[0]=="ok"
                assert db.execute("SELECT 1 FROM sqlite_master WHERE name='ChatMessage_sessionId_createdAt_idx'").fetchone()
            print("PASS profile migration and indexes",flush=True)
        if (root/"licenses/inventory/python.json").exists():
            view.navigate("/settings/providers")
            wait("Privacy and AI memory")
            assert js("document.querySelector('input[name=journal]').checked") is False
        print("PASS",edition,"workspace, persistence and privacy defaults",flush=True)
        pages = ([("/personal/finance","Transactions"),("/personal/journal","Daily check-in")] if personal else
                 [("/student/marks","New exam"),("/student/predictor","Grade predictor"),
                  ("/student/material","Study material"),("/student/practice","Practice history")])
        for path,heading in pages:
            view.navigate(path)
            wait(heading)
        print("PASS",edition,"edition routes",flush=True)
        if "--again" in sys.argv:
            from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
            from threading import Event, Thread
            closed=Event()
            class SlowProvider(BaseHTTPRequestHandler):
                def do_POST(self):
                    self.rfile.read(int(self.headers["Content-Length"]))
                    self.send_response(200)
                    self.end_headers()
                    self.wfile.write(b'{"message":{"content":"Incomplete desktop answer"}}\n')
                    self.connection.settimeout(15)
                    try:
                        if not self.connection.recv(1):closed.set()
                    except ConnectionResetError:closed.set()
            with ThreadingHTTPServer(("127.0.0.1",0),SlowProvider) as fixture:
                Thread(target=fixture.serve_forever,daemon=True).start()
                try:
                    request("/api/providers",{"action":"save","provider":"OLLAMA","model":"slow",
                        "endpoint":f"http://127.0.0.1:{fixture.server_port}","isDefault":True},"test")
                    view.navigate("/chat")
                    wait("Earlier messages excluded")
                    QTest.qWait(1000)
                    js("""(function(){
                        const input=document.querySelector('textarea[aria-label="Message"]')
                        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value').set.call(input,'Stop this answer')
                        input.dispatchEvent(new Event('input',{bubbles:true}))
                    })()""")
                    QTest.qWait(300)
                    js("document.querySelector('button[aria-label=Send]').click()")
                    wait("Incomplete desktop answer")
                    js("Array.from(document.querySelectorAll('button')).find(b=>b.innerText.trim()==='Stop').click()")
                    wait("Stopped.")
                    assert closed.wait(8),"Provider connection still open"
                    assert "Incomplete desktop answer" not in json.dumps(request("/api/export")["sessions"])
                    print("PASS desktop cancellation and history",flush=True)
                finally:
                    fixture.shutdown()
                    request("/api/providers",{"action":"delete","provider":"OLLAMA"},"test")
        view.navigate('/tasks')
        wait('Verify installed task')
        assert len(request('/api/companion'))==1
        assert request('/api/recovery',{'action':'backup'},'recovery')['counts']['Task']==1
        print('PASS database, shared tasks and backup',flush=True)
        view.robot.toggle()
        QTest.qWait(450)
        assert view.robot.panel.isVisible()
        view.robot.toggle()
        assert not view.robot.panel.isVisible()
        print('PASS floating panel',flush=True)
        passed=True
    except BaseException:traceback.print_exc()
    finally:QTimer.singleShot(0,view.robot.exit_action.trigger)
def show(view):
    print("Opening workspace",flush=True)
    show_native(view)
    QTimer.singleShot(500,lambda:run(view))
workspace.Workspace.showNormal=show
def error(*args):raise RuntimeError(str(args[1:]))
QMessageBox.critical=error
try:runpy.run_path(str(root/"desktop/Chitti.pyw"),run_name="__main__")
except SystemExit:
    if not passed:raise SystemExit(1)
print("PASS installed app lifecycle",flush=True)
