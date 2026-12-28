"""CHITTI native Windows companion. Run with Python 3.12 and Qt 6."""
import sys, os
import json
import math
import time
import uuid
import codecs
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent / "packages"))
HERE=Path(__file__).resolve().parent
sys.path.insert(0,str(HERE))
sys.path.insert(0,str(HERE/"webengine"))
from PySide6.QtCore import QSettings, Qt, QTimer, QPoint, QPointF, QRectF, QUrl, QLockFile, QStandardPaths
from PySide6.QtGui import (QColor, QPainter, QPainterPath, QPen, QLinearGradient,
                           QDesktopServices, QCursor, QFont, QIcon)
from PySide6.QtWidgets import (QApplication, QWidget, QLabel, QPushButton, QVBoxLayout,
    QHBoxLayout, QLineEdit, QCheckBox, QStackedWidget, QTextBrowser, QMenu, QFrame,
    QScrollArea, QComboBox, QSpinBox, QSystemTrayIcon)
from PySide6.QtNetwork import QNetworkAccessManager, QNetworkRequest, QNetworkReply

from PySide6.QtNetwork import QLocalServer,QLocalSocket
from PySide6.QtGui import QPixmap
from PySide6.QtSvg import QSvgRenderer
from workspace import Workspace,ensure_server
def logo_pixmap():
    image=QPixmap(160,160)
    image.fill(Qt.transparent)
    paint=QPainter(image)
    QSvgRenderer(str(HERE.parent/"app"/"icon.svg")).render(paint)
    paint.end()
    return image
from bundled import BUNDLED,URL,EDITION,PRODUCT
FLAGS = Qt.Tool | Qt.FramelessWindowHint | Qt.WindowStaysOnTopHint | Qt.NoDropShadowWindowHint
mono = time.monotonic

def pen(color, width):
    return QPen(QColor(color), width, Qt.SolidLine, Qt.RoundCap)

def star(p, x, y, size, color):
    p.save()
    p.translate(x, y)
    p.scale(size, size)
    path = QPainterPath(QPointF(0,-1))
    for end in [(1,0),(0,1),(-1,0),(0,-1)]:
        path.quadTo(0,0,*end)
    p.fillPath(path, QColor(color))
    p.restore()

def draw_head(p, mood, t):
    p.setPen(Qt.NoPen)
    p.rotate(-8)
    surface = QLinearGradient(0,-59,14,61)
    for stop, color in [(0,"#ffffff"),(.5,"#fafbff"),(.83,"#e2e1ff"),(1,"#b2aef6")]:
        surface.setColorAt(stop,QColor(color))
    p.setBrush(surface)
    p.drawRoundedRect(QRectF(-71,-59,142,118),60,56)
    glass=QLinearGradient(-40,-32,15,34)
    glass.setColorAt(0,QColor("#29344f"))
    glass.setColorAt(1,QColor("#0c1024"))
    p.setBrush(glass)
    p.drawRoundedRect(QRectF(-53,-35,106,66),33,33)
    color={"focus":"#bd97ff","done":"#75ff96","sleep":"#62858f","bell":"#ffaa4d","listen":"#83edff"}.get(mood,"#75ffeb")
    h={"sleep":4,"focus":14,"listen":26}.get(mood,21)
    if mood=="idle" and t%6<.16:
        h=5
    for x in [-23,23]:
        p.setBrush(QColor(color))
        p.drawRoundedRect(QRectF(x-5,-4-h/2,10,h),5,5)
    p.setPen(pen("#f4f7ff",3.2))
    p.setBrush(Qt.NoBrush)
    path=QPainterPath(QPointF(-8,5))
    path.quadTo(0,5 if mood=="focus" else 14,8,5)
    p.drawPath(path)

class Robot(QWidget):
    def __init__(self):
        super().__init__(None, FLAGS | Qt.WindowDoesNotAcceptFocus)
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setAttribute(Qt.WA_ShowWithoutActivating)
        self.setWindowTitle("CHITTI Robot")
        self.setFixedSize(230,216)
        self.setCursor(Qt.OpenHandCursor)
        self.anchor=None
        self.dragged=False
        self.last=mono()
        self.notice=("",0)
        self.workspace=None
        self.panel=Panel(self)
        self.panel.settings.setFallbacksEnabled(False)
        self.menu=QMenu()
        self.menu.addAction("Open / hide panel",self.toggle)
        self.menu.addAction("Open CHITTI",self.show_workspace)
        self.menu.addAction("Follow Windows theme",lambda:self.panel.apply_theme("system"))
        self.menu.addAction("Open in browser",lambda: QDesktopServices.openUrl(QUrl(URL)))
        self.menu.addSeparator()
        self.tray=QSystemTrayIcon(QApplication.windowIcon(),self)
        self.tray.setToolTip(PRODUCT)
        self.tray.setContextMenu(self.menu)
        self.tray.activated.connect(lambda reason:self.show_workspace() if reason==QSystemTrayIcon.Trigger else None)
        self.tray.show()
        self.exit_action=self.menu.addAction("Exit Chitti",lambda: QApplication.exit(0))
        area=QApplication.primaryScreen().availableGeometry()
        self.move(area.right()-self.width()-32,area.bottom()-self.height()-36)
        self.frames=QTimer(self)
        self.frames.timeout.connect(self.update)
        self.frames.start(60)
        self.show()

    def show_workspace(self):
        if self.workspace is None:self.workspace=Workspace(self)
        self.workspace.showNormal()
        self.workspace.raise_()
        self.workspace.activateWindow()

    def mood(self):
        if self.notice[1]>mono(): return self.notice[0]
        if self.panel.end: return "focus"
        if not self.panel.isVisible() and mono()-self.last>120: return "sleep"
        return "idle"

    def speech(self):
        panel=self.panel
        task=panel.next_task
        if self.notice[1]>mono():
            return self.message, panel.clock.text() if panel.end else ""
        if panel.end or panel.paused:
            return ("Focus  " if panel.end else "Paused  ")+panel.clock.text(),task or panel.reminder_text()
        if not panel.sendbtn.isEnabled():return "Thinking…",task
        if panel.due:return panel.reminder_text(),task
        if task:return "Up next",task
        return "Hi! I'm Chitti",""

    def announce(self,mood,text,seconds):
        self.message=text
        self.notice=(mood,mono()+seconds)
        self.update()

    def draw_speech(self,p):
        title,detail=self.speech()
        dark=self.panel.dark
        fill=QColor("#252042" if dark else "#faf9ff")
        primary=QColor("#fcfaff" if dark else "#211d40")
        secondary=QColor("#d4ccff" if dark else "#54468b")
        p.save()
        font=QFont("Segoe UI")
        lines=[]
        for line,size,weight,color in [(title,16,QFont.DemiBold,primary),(detail,13,QFont.Medium,secondary)]:
            if not line:continue
            font.setPixelSize(size)
            font.setWeight(weight)
            p.setFont(font)
            metrics=p.fontMetrics()
            text=metrics.elidedText(" ".join(line.split()),Qt.ElideRight,192)
            lines.append((text,QFont(font),color,metrics.horizontalAdvance(text)))
        w=max(line[3] for line in lines)+30
        h=56 if detail else 39
        shape=QPainterPath()
        shape.addRoundedRect(QRectF(115-w/2,60-h,w,h),13,13)
        tail=QPainterPath(QPointF(106,59))
        tail.lineTo(115,68)
        tail.lineTo(124,59)
        tail.closeSubpath()
        shape=shape.united(tail)
        p.fillPath(shape.translated(0,2),QColor(34,22,88,35))
        p.setPen(pen("#675d95" if dark else "#d9d4f6",1))
        p.setBrush(fill)
        p.drawPath(shape)
        for i,(text,f,color,_) in enumerate(lines):
            p.setFont(f)
            p.setPen(color)
            p.drawText(QRectF(0,60-h+(6+i*21 if detail else 8),230,22),Qt.AlignCenter,text)
        p.restore()

    def paintEvent(self,event):
        p=QPainter(self)
        p.setRenderHint(QPainter.Antialiasing)
        self.draw_speech(p)
        p.translate(115,143)
        t=mono()
        mood=self.mood()
        if self.anchor is None and mood!="sleep":
            p.translate(0,4*math.sin(t*1.95))
        draw_head(p,mood,t)
        if mood=="done":
            star(p,58,-44,8+3*math.sin(t*12),"#ffcb45")
            star(p,-63,-39,6,"#50ed97")
        elif mood=="bell":
            p.rotate(16*math.sin(t*19))
            p.setFont(QFont("Segoe UI Emoji",15))
            p.drawText(42,-38,"🔔")
        elif mood=="sleep":
            p.setPen(pen("#9878eb",2))
            p.setFont(QFont("Segoe UI",12,QFont.Bold))
            p.drawText(35,-41,"Zzz")
        p.end()

    def place(self):
        area=(QApplication.screenAt(self.geometry().center()) or self.screen()).availableGeometry()
        w,h=self.panel.width(),self.panel.height()
        x=self.x()-w-8
        if x<area.left(): x=self.x()+self.width()+8
        x=max(area.left(),min(x,area.right()+1-w))
        y=max(area.top(),min(self.y()+(self.height()-h)//2,area.bottom()+1-h))
        self.panel.move(x,y)

    def toggle(self):
        self.last=mono()
        if self.panel.isVisible():
            self.panel.hide()
        else:
            self.place()
            self.panel.show()
            self.panel.raise_()
            self.panel.activateWindow()
            self.panel.sync()

    def mousePressEvent(self,e):
        self.last=mono()
        if e.button()==Qt.RightButton:
            self.menu.popup(e.globalPosition().toPoint())
        elif e.button()==Qt.LeftButton:
            self.anchor=e.globalPosition().toPoint()
            self.origin=self.pos()
            self.dragged=False
            self.setCursor(Qt.ClosedHandCursor)

    def mouseMoveEvent(self,e):
        if self.anchor is None or not e.buttons() & Qt.LeftButton: return
        pos=e.globalPosition().toPoint()
        delta=pos-self.anchor
        if not self.dragged and delta.manhattanLength()<5: return
        self.dragged=True
        box=(QApplication.screenAt(pos) or self.screen()).availableGeometry()
        dest=self.origin+delta
        self.move(max(box.left()-8,min(dest.x(),box.right()-self.width()+9)),
                  max(box.top()-7,min(dest.y(),box.bottom()-self.height()+8)))
        if self.panel.isVisible(): self.place()

    def mouseReleaseEvent(self,e):
        if e.button()!=Qt.LeftButton or self.anchor is None:return
        self.anchor=None
        self.last=mono()
        self.setCursor(Qt.OpenHandCursor)
        if not self.dragged: self.toggle()

STYLE="""
QWidget {color:white;font: 10pt "Segoe UI";background:transparent}
QFrame#body {background:qlineargradient(x1:0,y1:0,x2:.75,y2:1,stop:0 #48277e,stop:.48 #14183e,stop:1 #37246d);border:1px solid #62538a;border-radius:18px}
QFrame#card {border-radius:12px;background:rgba(174,165,254,18);border:1px solid #494672}
QLabel#title {font-size:18px;font-weight:600}
QLabel#quiet {font-size:11px;color:#d2c7ff}
QLabel#time {font-size:26px;font-weight:600}
QLabel#logo {background:#7652ef;font-size:20px;font-weight:700;border-radius:12px}
QPushButton {border:0;border-radius:10px;padding:5px 8px;background:rgba(204,197,255,27);font-size:12px}
QPushButton#purple {background:#8051ec;font-size:15px}
QPushButton:hover {background:#9165f3}
QPushButton:disabled {color:#aba4c9}
QLineEdit,QSpinBox,QTextBrowser {background:rgba(12,9,49,122);border-radius:8px;padding:5px;border:1px solid #494672;selection-background-color:#7048ec}
QCheckBox {spacing:8px;padding:4px}
QCheckBox::indicator {width:14px;height:14px;border:1px solid #9c91ca;border-radius:4px}
QCheckBox::indicator:checked {background:#9667ff}
QScrollArea {border:0}
QScrollBar:vertical {background:transparent;width:7px}
QScrollBar::handle:vertical {background:#7662ad;border-radius:3px}
QScrollBar::add-line:vertical,QScrollBar::sub-line:vertical {height:0}
"""

LIGHT=STYLE+"""
QWidget {color:#242044}
QFrame#body {background:qlineargradient(x1:0,y1:0,x2:.8,y2:1,stop:0 #ffffff,stop:.6 #f3f1ff,stop:1 #e7e2ff);border:1px solid #cec7f3}
QFrame#card {background:rgba(255,255,255,205);border:1px solid #ddd7f4}
QLabel#quiet {color:#625985}
QPushButton {color:#4c3e89;background:#ede9ff}
QPushButton#purple,QPushButton:hover {color:white;background:#704ceb}
QLineEdit,QSpinBox,QTextBrowser {background:white;color:#231e43;border:1px solid #ded8f1}
QCheckBox::indicator {background:#f6f4ff;border:1px solid #afa4de}
QCheckBox::indicator:checked {background:#7354eb}
"""

def label(text,name="quiet"):
    w=QLabel(text)
    w.setObjectName(name)
    return w

def btn(text,slot,name=""):
    w=QPushButton(text)
    w.setCursor(Qt.PointingHandCursor)
    w.setObjectName(name)
    w.clicked.connect(lambda checked=False:slot())
    return w

def row(*widgets):
    line=QHBoxLayout()
    line.setSpacing(6)
    for widget in widgets:
        if widget is None: line.addStretch()
        elif isinstance(widget,QWidget): line.addWidget(widget)
        else: line.addLayout(widget)
    return line

def card():
    w=QFrame()
    w.setObjectName("card")
    layout=QVBoxLayout(w)
    layout.setContentsMargins(10,9,10,9)
    layout.setSpacing(5)
    return w,layout

class Panel(QWidget):
    def __init__(self,robot):
        super().__init__(None,FLAGS)
        self.robot=robot
        self.setAttribute(Qt.WA_TranslucentBackground)
        self.setWindowTitle("CHITTI Panel")
        self.setFixedSize(382,548)
        self.setStyleSheet(STYLE)
        self.net=QNetworkAccessManager(self)
        self.end=self.due=0
        self.left=1500
        self.session=str(uuid.uuid4())
        self.adding=False
        self.serial=0
        self.paused=False
        self.next_task=""
        self.records=None
        self.fetching=False
        outer=QVBoxLayout(self)
        outer.setContentsMargins(0,0,0,0)
        body=QFrame()
        body.setObjectName("body")
        outer.addWidget(body)
        root=QVBoxLayout(body)
        root.setContentsMargins(14,14,14,14)
        root.setSpacing(10)
        title=QVBoxLayout()
        title.setSpacing(0)
        title.addWidget(label("Chitti","title"))
        title.addWidget(label("One space to think, plan & learn"))
        logo=label("","brand")
        pix=logo_pixmap()
        pix.setDevicePixelRatio(160/42)
        logo.setPixmap(pix)
        logo.setFixedSize(42,42)
        logo.setAlignment(Qt.AlignCenter)
        self.themebtn=btn("☾",self.switch_theme)
        self.themebtn.setToolTip("Switch light or dark. Choose System in the app settings.")
        launch=btn("↗",self.robot.show_workspace)
        launch.setToolTip("Open CHITTI desktop")
        root.addLayout(row(logo,title,None,launch,self.themebtn,btn("×",self.hide)))
        self.pages=QStackedWidget()
        root.addWidget(self.pages,1)
        home=QWidget()
        self.pages.addWidget(home)
        tools=QVBoxLayout(home)
        tools.setContentsMargins(0,0,0,0)
        tasks,tl=card()
        tools.addWidget(tasks,1)
        self.count=label("TASKS")
        tl.addLayout(row(self.count,None,btn("↻  Refresh",self.sync)))
        self.find=QLineEdit()
        self.find.setPlaceholderText("Find a task")
        self.find.setClearButtonEnabled(True)
        self.find.textChanged.connect(self.filter_tasks)
        tl.addWidget(self.find)
        scroll=QScrollArea()
        scroll.setWidgetResizable(True)
        scroll.setHorizontalScrollBarPolicy(Qt.ScrollBarAlwaysOff)
        self.items=QWidget()
        scroll.setWidget(self.items)
        self.rows=QVBoxLayout(self.items)
        self.rows.setContentsMargins(0,0,0,0)
        self.rows.setAlignment(Qt.AlignTop)
        self.rows.setSpacing(1)
        tl.addWidget(scroll)
        reminder,rl=card()
        focus,fl=card()
        reminder.setFixedHeight(163)
        focus.setFixedHeight(163)
        tools.addLayout(row(reminder,focus))
        reminder.setFixedWidth(174)
        rl.addWidget(label("♢   REMINDER"))
        self.note=QLineEdit("Take a break")
        self.note.setMaxLength(72)
        self.minutes=QSpinBox()
        self.minutes.setRange(1,1440)
        self.minutes.setValue(15)
        self.minutes.setSuffix(" min")
        self.minutes.setButtonSymbols(QSpinBox.NoButtons)
        rl.addWidget(self.note)
        rl.addWidget(self.minutes)
        self.alert=label("In minutes")
        rl.addWidget(self.alert)
        self.setbtn=btn("Set",self.set_due)
        rl.addLayout(row(self.setbtn,btn("+5 min",lambda:self.set_due(5))))
        fl.addWidget(label("◷   FOCUS TIMER"))
        self.clock=label("25:00","time")
        self.clock.setAlignment(Qt.AlignCenter)
        fl.addWidget(self.clock)
        self.preset=QComboBox()
        self.preset.addItems(["5 min","15 min","25 min","45 min","60 min"])
        self.preset.setCurrentIndex(2)
        self.preset.currentIndexChanged.connect(self.reset)
        fl.addWidget(self.preset)
        self.status=label("Deep work")
        self.status.setAlignment(Qt.AlignCenter)
        fl.addWidget(self.status)
        self.play=btn("▶",self.toggle_timer,"purple")
        fl.addLayout(row(btn("↺",self.reset),self.play,btn("+",self.extend)))
        chat,cl=card()
        self.pages.addWidget(chat)
        cl.addLayout(row(label("CHITTI CHAT"),None,btn("Back to tools",lambda:self.pages.setCurrentIndex(0))))
        self.answer=QTextBrowser()
        self.answer.setOpenLinks(False)
        cl.addWidget(self.answer)
        self.text=QLineEdit()
        self.text.setMaxLength(200)
        self.text.setPlaceholderText("Ask Chitti anything...")
        self.text.returnPressed.connect(self.send)
        self.sendbtn=btn("↑",self.send,"purple")
        self.sendbtn.setFixedSize(36,36)
        root.addLayout(row(self.text,self.sendbtn))
        self.add=btn("＋ Add task",lambda:self.compose(not self.adding,""))
        root.addLayout(row(self.add,btn("▤  Plan",lambda:self.compose(False,"Help me plan ")),btn("✧  Ideate",lambda:self.compose(False,"Brainstorm ideas for ")),None))
        self.timer=QTimer(self)
        self.timer.timeout.connect(self.tick)
        self.timer.start(500)
        self.refresh_timer=QTimer(self)
        self.refresh_timer.timeout.connect(lambda:self.sync(background=True))
        self.refresh_timer.start(10000)
        QTimer.singleShot(0,self.sync)
        self.settings=QSettings("CHITI","Companion"+EDITION)
        self.apply_theme(self.settings.value("theme","system"))
        QApplication.styleHints().colorSchemeChanged.connect(self.system_theme)

    def filter_tasks(self):
        for i in range(self.rows.count()):
            box=self.rows.itemAt(i).widget()
            if isinstance(box,QCheckBox):
                box.setVisible(self.find.text().casefold() in box.toolTip().casefold())

    def switch_theme(self):
        self.apply_theme("light" if self.dark else "dark")

    def system_theme(self,*args):
        if self.theme=="system":self.apply_theme("system")

    def apply_theme(self,mode,notify=True):
        self.theme=mode
        self.settings.setValue("theme",mode)
        self.dark=mode=="dark" or (mode=="system" and QApplication.styleHints().colorScheme()==Qt.ColorScheme.Dark)
        self.themebtn.setText("☀" if self.dark else "☾")
        self.setStyleSheet((STYLE if self.dark else LIGHT)+"""
        QComboBox {border:1px solid #9586d5;border-radius:6px;padding:2px 7px}
        QComboBox QAbstractItemView {background:#eeeaff;color:#262048;selection-background-color:#704ceb;selection-color:white}
        """)
        if self.robot.workspace:
            self.robot.workspace.appearance(self.dark)
            if notify:self.robot.workspace.set_theme(mode)

    def keyPressEvent(self,e):
        if e.key()==Qt.Key_Escape:self.hide()
        else:super().keyPressEvent(e)

    def compose(self,task,text):
        self.adding=task
        if task:self.pages.setCurrentIndex(0)
        self.add.setText("Cancel" if task else "＋ Add task")
        self.text.setPlaceholderText("Task title" if task else "Ask Chitti anything...")
        self.sendbtn.setText("✓" if task else "↑")
        self.text.setText(text)
        self.text.setFocus()

    def request(self,path,data=None):
        req=QNetworkRequest(QUrl(URL+"/api/"+path))
        req.setTransferTimeout(90000)
        req.setRawHeader(b"X-Chitti",b"desktop")
        if data is None:return self.net.get(req)
        req.setRawHeader(b"Content-Type",b"application/json")
        return self.net.post(req,json.dumps(data).encode())

    def sync(self,data=None,background=False):
        if data is None and self.fetching:return
        self.fetching=True
        self.serial+=1
        seq=self.serial
        reply=self.request("companion",data)
        def finish():
            reply.deleteLater()
            if self.serial!=seq:return
            self.fetching=False
            try:
                records=json.loads(bytes(reply.readAll()))
                if not isinstance(records,list):raise ValueError()
            except (ValueError,TypeError):
                if self.records is None and not self.rows.count():
                    self.rows.addWidget(label("Connecting to CHITTI…"))
                if data:self.robot.announce("idle","Could not save task",4)
                return
            if data and "title" in data:self.compose(False,"")
            if data and data.get("completed"):self.robot.announce("done","Task complete!",4)
            if background and self.records==records:return
            self.records=records
            self.next_task=next((t["title"] for t in records if not t["completed"]),"")
            while self.rows.count():
                self.rows.takeAt(0).widget().deleteLater()
            if not records:self.rows.addWidget(label("Add your first task below."))
            self.count.setText("TASKS · %d OPEN"%sum(not t["completed"] for t in records))
            for item in records:
                check=QCheckBox()
                title=check.fontMetrics().elidedText(item["title"],Qt.ElideRight,238)
                check.setText(title.replace("&","&&"))
                check.setToolTip(item["title"])
                check.setChecked(item["completed"])
                font=check.font()
                font.setStrikeOut(item["completed"])
                check.setFont(font)
                check.clicked.connect(lambda state,key=item["id"]:self.sync({"id":key,"completed":state}))
                self.rows.addWidget(check)
            self.filter_tasks()
        reply.finished.connect(finish)

    def send(self):
        prompt=self.text.text().strip()
        if not prompt or not self.sendbtn.isEnabled():return
        if self.adding:
            self.sync({"title":prompt})
            return
        self.pages.setCurrentIndex(1)
        self.answer.setPlainText("Thinking…")
        self.sendbtn.setEnabled(False)
        reply=self.request("chat",{"session":self.session,"messages":[{"role":"user","content":prompt}]})
        decoder=codecs.getincrementaldecoder("utf-8")()
        result=[]
        def read():
            result.append(decoder.decode(bytes(reply.readAll())))
            self.answer.setPlainText("".join(result))
            bar=self.answer.verticalScrollBar()
            bar.setValue(bar.maximum())
        def finish():
            read()
            if reply.error()!=QNetworkReply.NoError:
                self.answer.setPlainText("".join(result) or "Open CHITTI and choose a default provider in Settings.")
            elif self.text.text().strip()==prompt:self.text.clear()
            self.sendbtn.setEnabled(True)
            reply.deleteLater()
        reply.readyRead.connect(read)
        reply.finished.connect(finish)

    def reminder_text(self):
        if not self.due:return ""
        return time.strftime("%H:%M",time.localtime(self.due))+" · "+self.note.text().strip()

    def set_due(self,minutes=None):
        if self.robot.notice[0]=="bell":self.robot.notice=("",0)
        if self.due and minutes is None:
            self.due=0
            self.alert.setText("In minutes")
        else:
            self.due=time.time()+60*(minutes or self.minutes.value())
            self.alert.setText(time.strftime("At %H:%M",time.localtime(self.due)))
        self.note.setEnabled(not self.due)
        self.setbtn.setText("Clear" if self.due else "Set")

    def toggle_timer(self):
        self.paused=bool(self.end)
        if self.end:self.end=0
        else:self.end=mono()+(self.left or self.duration())
        self.tick()

    def duration(self):
        return int(self.preset.currentText().split()[0])*60

    def reset(self):
        self.paused=False
        self.end=0
        self.left=self.duration()
        self.tick()

    def extend(self):
        if self.end:self.end+=300
        else:self.left+=300
        self.tick()

    def tick(self):
        if self.end:
            self.left=max(0,math.ceil(self.end-mono()))
            if self.left==0:
                self.end=0
                self.robot.announce("done","Focus complete!",6)
                self.robot.tray.showMessage("CHITTI","Focus session complete",QSystemTrayIcon.Information,7000)
                QApplication.beep()
        self.clock.setText("%02d:%02d"%divmod(self.left,60))
        self.play.setText("Ⅱ" if self.end else "▶")
        self.preset.setEnabled(not self.end)
        self.status.setText("Focusing" if self.end else "Deep work")
        if self.due and time.time()>=self.due:
            self.set_due()
            self.alert.setText("Due now")
            self.robot.announce("bell",self.note.text() or "Reminder",15)
            self.robot.tray.showMessage("CHITTI reminder",self.note.text(),QSystemTrayIcon.Information,10000)
            QApplication.beep()

if __name__=="__main__":
    # Give the Windows taskbar a distinct identity before Qt creates any windows.
    if sys.platform == "win32":
        import ctypes
        set_id = ctypes.windll.shell32.SetCurrentProcessExplicitAppUserModelID
        set_id.argtypes = [ctypes.c_wchar_p]
        set_id.restype = ctypes.c_long
        set_id("CHITTI.Companion.Desktop"+EDITION)
    app=QApplication(sys.argv)
    app.setApplicationName("Chitti"+EDITION)
    app.setApplicationDisplayName(PRODUCT)
    icon = QIcon(str(HERE / "chitti.ico"))
    app.setWindowIcon(icon if not icon.isNull() else QIcon(logo_pixmap()))
    app.setQuitOnLastWindowClosed(False)
    instance="CHITTI-Installed-v1"+EDITION if BUNDLED else "CHITTI-Workspace-v1"
    lock=QLockFile(str(Path(QStandardPaths.writableLocation(QStandardPaths.TempLocation))/(instance+".lock")))
    if lock.tryLock(100):
        if BUNDLED:
            import bundled
            from PySide6.QtWidgets import QMessageBox
            ctypes.windll.kernel32.CreateMutexW(None,False,"CHITTI.Desktop.Running"+EDITION)
            try:
                service=bundled.start(app)
            except Exception:
                QMessageBox.critical(None,"CHITTI","Could not open the local database or server. Check free space and file permissions. Your data was not reset.")
                sys.exit(1)
        else:
            ensure_server()
        robot=Robot()
        channel=QLocalServer()
        def reopen():
            client=channel.nextPendingConnection()
            client.close()
            robot.show_workspace()
        channel.newConnection.connect(reopen)
        channel.listen(instance)
        if "--robot" not in sys.argv: robot.show_workspace()
        sys.exit(app.exec())
    elif "--robot" not in sys.argv:
        client=QLocalSocket()
        client.connectToServer(instance)
        client.waitForConnected(1000)
