from pathlib import Path
import runpy,sys,json
d=runpy.run_path("desktop/Chitti.pyw")
from PySide6.QtWidgets import QApplication
from PySide6.QtTest import QTest
from PySide6.QtCore import QSettings
import workspace
port=3275 if "--release" in sys.argv else 3265
workspace.URL="http://127.0.0.1:"+str(port)
workspace.online=lambda:True

workspace.LocalPage.acceptNavigationRequest=lambda self,url,kind,main:url.scheme()=="http" and url.host()=="127.0.0.1" and url.port()==port
app=QApplication([])
app.setApplicationName("CHITTI M1 test")
d['Panel'].__init__.__globals__['QSettings']=lambda *a:QSettings('work/studio-test.ini',QSettings.IniFormat)
d['Panel'].__init__.__globals__['URL']=workspace.URL
r=d["Robot"]()
r.show_workspace()
w=r.workspace
w.navigate("/settings/recovery")
page=w.browser.page()
def js(code):
 out=[]
 page.runJavaScript(code,out.append)
 for i in range(500):
    QTest.qWait(20)
    if out:return out[0]
 raise ValueError("JS timeout")
for i in range(120):
 QTest.qWait(500)
 if w.ready and js("document.body.innerText.includes('Back up now')"):break
QTest.qWait(2000)
print(js("document.body.innerText.slice(0,160)"),flush=True)
code=Path('scripts/m1-ui.js').read_text(encoding='utf-8-sig')
js("void "+code)
n=0
for i in range(960):
 QTest.qWait(1000)
 done,log=json.loads(js("JSON.stringify([window.done,window.log])"))
 if len(log)>n:
    print(log[n:],flush=True)
    n=len(log)
 if done:break
assert done and len(log)==6 and all(x.startswith('PASS') for x in log)
print("Windows PASS",flush=True)
