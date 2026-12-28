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
