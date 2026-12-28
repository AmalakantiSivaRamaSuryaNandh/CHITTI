"""English OCR for images and mixed scanned/text PDFs. No network calls."""
import base64, io, json, os, shutil, subprocess, sys
from PIL import Image,ImageOps

def recognize(image):
    if image.width*image.height>24000000:raise ValueError()
    image=ImageOps.exif_transpose(image)
    image.thumbnail((2600,3200))
    stream=io.BytesIO()
    image.convert("RGB").save(stream,format="PNG")
    exe=shutil.which("tesseract") or os.path.join(os.environ.get("ProgramFiles",""),"Tesseract-OCR","tesseract.exe")
    return subprocess.run([exe,"stdin","stdout","-l","eng","--psm","6"],input=stream.getvalue(),capture_output=True,check=True,timeout=25).stdout.decode("utf8").strip()

data=base64.b64decode(json.load(sys.stdin)["content"])
if data.startswith(b"%PDF"):
    import pymupdf
    with pymupdf.open(stream=data,filetype="pdf") as doc:
        if len(doc)>10:
            print(json.dumps({"error":"Split scanned PDFs into files of up to 10 pages."}))
            sys.exit()
        pages=[]
        for page in doc:
            text=page.get_text().strip()
            if not text:
                scale=min(2.7,3000/max(page.rect.width,page.rect.height))
                pix=page.get_pixmap(matrix=pymupdf.Matrix(scale,scale),colorspace=pymupdf.csRGB,alpha=False)
                text=recognize(Image.frombytes("RGB",(pix.width,pix.height),pix.samples))
            pages.append(text)
        result="\n\n".join(pages)
else:
    with Image.open(io.BytesIO(data),formats=["PNG","JPEG"]) as image:result=recognize(image)
print(json.dumps({"text":result} if result.strip() else {"error":"No text found. Try a clearer scan."}))
