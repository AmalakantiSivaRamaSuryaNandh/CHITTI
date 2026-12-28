"""Use the installed Qt decoders with optional local Tesseract."""
import sys,os,json,base64,subprocess,shutil
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"desktop/webengine"))
from PySide6.QtCore import QBuffer,QIODevice,QSize
from PySide6.QtGui import QGuiApplication,QImageReader
from PySide6.QtPdf import QPdfDocument
app=QGuiApplication([])
def ocr(image):
    if image.isNull():raise ValueError("Invalid scan")
    if max(image.width(),image.height())>2600:
        from PySide6.QtCore import Qt
        image=image.scaled(2600,2600,Qt.KeepAspectRatio)
    stream=QBuffer()
    stream.open(QIODevice.WriteOnly)
    if not image.save(stream,"PNG"):raise ValueError("Invalid image")
    exe=shutil.which("tesseract") or os.path.join(os.environ.get("ProgramFiles",""),"Tesseract-OCR","tesseract.exe")
    return subprocess.run([exe,"stdin","stdout","-l","eng","--psm","6"],input=bytes(stream.data()),capture_output=True,check=True,timeout=25,creationflags=subprocess.CREATE_NO_WINDOW).stdout.decode().strip()
raw=base64.b64decode(json.load(sys.stdin)["content"],validate=True)
data=QBuffer()
data.setData(raw)
data.open(QIODevice.ReadOnly)
if raw.startswith(b"%PDF-"):
    doc=QPdfDocument()
    doc.load(data)
    if not 0<doc.pageCount()<=10:raise ValueError("Use a PDF of up to ten pages")
    output=[]
    for i in range(doc.pageCount()):
        text=doc.getAllText(i).text().strip()
        if not text:
            size=doc.pagePointSize(i)
            factor=min(2.7,2600/max(size.width(),size.height()))
            text=ocr(doc.render(i,(size*factor).toSize()))
        output.append(text)
    result="\n".join(output)
else:
    reader=QImageReader(data)
    reader.setAutoTransform(True)
    if bytes(reader.format()) not in (b'png',b'jpeg') or reader.size().width()*reader.size().height()>24000000:raise ValueError()
    result=ocr(reader.read())
print(json.dumps({"text":result} if result.strip() else {"error":"No readable text."}))
