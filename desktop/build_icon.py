"""Build Windows icon sizes directly from the CHITTI vector logo."""
import struct
import sys
from pathlib import Path

here = Path(__file__).resolve().parent
sys.path.insert(0, str(here / "webengine"))
from PySide6.QtCore import QByteArray, QBuffer, QIODevice, Qt
from PySide6.QtGui import QImage, QPainter
from PySide6.QtSvg import QSvgRenderer

svg = QSvgRenderer(str(here.parent / "app/icon.svg"))
assert svg.isValid()
sizes = [16,20,24,28,32,40,48,64,96,128,256]
header = bytearray(struct.pack("<HHH", 0,1,len(sizes)))
data = bytearray()
for n in sizes:
    image = QImage(n,n,QImage.Format_ARGB32)
    image.fill(Qt.transparent)
    painter = QPainter(image)
    svg.render(painter)
    painter.end()
    png = QByteArray()
    buf = QBuffer(png)
    buf.open(QIODevice.WriteOnly)
    assert image.save(buf, "PNG")
    offset = 6 + 16 * len(sizes) + len(data)
    header.extend(struct.pack("<BBBBHHII",n%256,n%256,0,0,1,32,len(png),offset))
    data.extend(bytes(png))
(here / "chitti.ico").write_bytes(header + data)
