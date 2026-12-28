"""Local-only Windows shell for the same CHITTI workspace served to browsers."""
import os
import socket
import subprocess
from pathlib import Path
from PySide6.QtCore import Qt, QUrl, QTimer
from PySide6.QtWidgets import QMainWindow,QFileDialog,QLabel,QToolBar,QPushButton,QWidget,QSizePolicy
from PySide6.QtGui import QDesktopServices,QColor
from PySide6.QtWebEngineCore import QWebEnginePage,QWebEngineProfile
from PySide6.QtWebEngineWidgets import QWebEngineView

ROOT=Path(__file__).resolve().parent.parent
from bundled import PORT,URL,PRODUCT

def online():
    try:
        with socket.create_connection(("127.0.0.1",PORT),timeout=.15):
            return True
    except OSError:
        return False

def ensure_server():
    if not online():
        mode=["start"] if (ROOT/".next/BUILD_ID").exists() else ["dev","--webpack"]
        subprocess.Popen(["node",str(ROOT/"node_modules/next/dist/bin/next"),*mode,"-H","127.0.0.1","-p","3000"],
           cwd=ROOT,env={**os.environ,"NEXT_TELEMETRY_DISABLED":"1","CHITTI_PYTHON":str(Path(os.sys.executable).with_name("python.exe"))},
           stdin=subprocess.DEVNULL,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,
           creationflags=subprocess.CREATE_NO_WINDOW)

class LocalPage(QWebEnginePage):
    def javaScriptConsoleMessage(self,level,message,line,source):
        if self.url().scheme()!="http" or self.url().host()!="127.0.0.1" or self.url().port()!=PORT:return
        if message=="chitti:panel":self.shell.robot.toggle()
        elif message in ("chitti:light","chitti:dark","chitti:system"):
            self.shell.robot.panel.apply_theme(message.split(":")[1],False)

    def acceptNavigationRequest(self,url,kind,main):
        if url.scheme()=="http" and url.host()=="127.0.0.1" and url.port()==PORT:
            return True
        if main and kind==QWebEnginePage.NavigationTypeLinkClicked and url.scheme() in ("https","http"):
            QDesktopServices.openUrl(url)
        return False

class Workspace(QMainWindow):
    def __init__(self,robot):
        super().__init__()
        self.robot=robot
        self.setWindowIcon(robot.windowIcon())
        self.setWindowTitle(PRODUCT)
        self.resize(1170,810)
        self.setMinimumSize(620,520)
        bar=QToolBar()
        bar.setMovable(False)
        bar.setContextMenuPolicy(Qt.PreventContextMenu)
        self.addToolBar(bar)
        self.browser=QWebEngineView()
        self.browser.setPage(LocalPage(self.browser))
        self.browser.page().shell=self
        self.browser.setContextMenuPolicy(Qt.NoContextMenu)
        self.setCentralWidget(self.browser)
        self.browser.loadFinished.connect(self.finished)
        QWebEngineProfile.defaultProfile().downloadRequested.connect(self.save)
        def button(text,fn):
            item=QPushButton(text)
            item.clicked.connect(lambda checked=False:fn())
            bar.addWidget(item)
        button("←  Back",self.browser.back)
        button("Home",lambda:self.navigate("/"))
        button("Reload",self.browser.reload)
        self.status=QLabel("  Connecting to CHITTI…")
        bar.addWidget(self.status)
        spacer=QWidget()
        spacer.setSizePolicy(QSizePolicy.Expanding,QSizePolicy.Preferred)
        bar.addWidget(spacer)
        button("Open in browser",lambda:QDesktopServices.openUrl(QUrl(URL+self.browser.url().path())))

        self.appearance(robot.panel.dark)
        self.ready=False
        self.path="/"
        self.attempts=0
        self.retry=QTimer(self)
        self.retry.timeout.connect(self.connect_server)
        self.retry.start(700)
        self.connect_server()

    def appearance(self,dark):
        bg,fg,hover=("#16162e","#edeaff","#3f326a") if dark else ("#f4f2ff","#332f54","#e5dfff")
        self.setStyleSheet(f"QToolBar{{border:0;background:{bg};padding:5px;spacing:4px}} QPushButton,QLabel{{background:{bg};color:{fg};border:0;border-radius:6px;padding:6px 10px;font:10pt 'Segoe UI'}} QPushButton:hover{{background:{hover}}}")
        self.browser.page().setBackgroundColor(QColor(bg))

    def save(self,download):
        url=download.url().toString()
        if url==URL+"/api/export":
            name,kind="chitti.json","JSON (*.json)"
        elif url.startswith("blob:"+URL+"/") and download.suggestedFileName().startswith("CHITTI-research-") and download.suggestedFileName().endswith(".md"):
            name,kind="CHITTI-research.md","Markdown (*.md)"
        else:return
        path,_=QFileDialog.getSaveFileName(self,"Export CHITTI",name,kind)
        if path:
            download.setDownloadDirectory(str(Path(path).parent))
            download.setDownloadFileName(Path(path).name)
            download.accept()

    def connect_server(self):
        self.attempts+=1
        if online():
            self.retry.stop()
            self.navigate(self.path)
        elif self.attempts>=90:
            self.retry.stop()
            self.status.setText("Server unavailable. Start npm run dev and click Home.")

    def navigate(self,path):
        self.path=path
        self.status.setText("  Loading…")
        self.browser.setUrl(QUrl(URL+path))

    def finished(self,ok):
        self.ready=ok
        self.status.setText("" if ok else "  Could not load. Try Home.")
        if ok:self.set_theme(self.robot.panel.theme)

    def set_theme(self,theme):
        if self.ready and theme in ("system","dark","light"):
            self.browser.page().runJavaScript("window.chittiDesktopTheme='"+theme+"';window.dispatchEvent(new CustomEvent('chitti-theme',{detail:'"+theme+"'}))")

    def closeEvent(self,event):
        event.ignore()
        self.hide()
