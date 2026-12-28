"""Run using the installed embedded python.exe, from a disposable test folder."""
from pathlib import Path
import os,sys,tempfile,runpy,time,traceback,json,subprocess,shutil
root=Path(sys.executable).resolve().parents[1]
if not os.environ.get("CHITTI_TEST_HOME") or "work" not in Path(os.environ["CHITTI_TEST_HOME"]).parts:
    raise RuntimeError("Set a separate test profile inside work")
assert not shutil.which("node") and not shutil.which("python")
assert (root/"runtime/node.exe").is_file()
from PySide6.QtCore import QTimer,QSettings
from PySide6.QtWidgets import QApplication,QMessageBox
from PySide6.QtTest import QTest
import workspace,bundled
assert bundled.BUNDLED
original=workspace.Workspace.showNormal
passed=False
def run(view):
    global passed
    def js(expr):
        result=[]
        view.browser.page().runJavaScript(expr,result.append)
        for _ in range(250):
            QTest.qWait(20)
            if result:return result[0]
        raise RuntimeError("Script timeout")
    def wait(text):
        for _ in range(240):
            QTest.qWait(250)
            if text in (js("document.body.innerText") or ""):return
        raise RuntimeError("Missing page "+text+" "+str(js("document.body.innerText.slice(0,140)")))
    try:
        if "--again" not in sys.argv:
            wait("Get started")
            print("PASS native onboarding",flush=True)
            case=Path(__file__).resolve().parents[1]/"scripts/launch-test.cjs"
            command=case.read_text().replace("http://127.0.0.1:3274",bundled.URL)
            proc=subprocess.Popen([str(root/"runtime/node.exe"),"-e",command],cwd=case.parents[1],creationflags=subprocess.CREATE_NO_WINDOW)
            for _ in range(1200):
                QTest.qWait(250)
                if proc.poll()!=None:break
            if proc.poll()==None:proc.kill()
            if proc.wait()!=0:raise RuntimeError("Edge checks failed")
        view.navigate("/tasks")
        wait("Smoke test task")
        view.navigate("/settings/recovery")
        wait("Back up now")
        wait("tasks ·")
        for _ in range(100):
            if js("!!Array.from(document.querySelectorAll('button')).find(x=>x.innerText==='Back up now'&&!x.disabled)"):break
            QTest.qWait(150)
        js("Array.from(document.querySelectorAll('button')).find(x=>x.innerText==='Back up now').click()")
        wait("Backup saved")
        view.robot.toggle()
        QTest.qWait(500)
        assert view.robot.panel.isVisible()
        view.robot.toggle()
        assert not view.robot.panel.isVisible()
        print("PASS native shared tasks, recovery, floating panel",flush=True)
        passed=True
    except BaseException:traceback.print_exc()
    finally:QApplication.quit()
def show(view):
    original(view)
    QTimer.singleShot(500,lambda:run(view))
workspace.Workspace.showNormal=show
def error(*args):raise RuntimeError(str(args[1:]))
QMessageBox.critical=error
try:runpy.run_path(str(root/"desktop/Chitti.pyw"),run_name="__main__")
except SystemExit:
    if not passed:raise SystemExit(1)
print("PASS installed desktop lifecycle",flush=True)
