"""Assemble only the files used by the installed application."""
import shutil,sys,os
from pathlib import Path
base=Path(__file__).resolve().parents[1]
src=Path(os.environ.get('CHITTI_BUILD',base)).resolve()
pack=base/'work/pack'
out=pack/('editions' if '--editions' in sys.argv else 'payload')
def cp(source,target):
    dest=out/target
    dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(source,dest)
def tree(path,target,exclude=()):
    for p in path.rglob('*'):
        if p.is_file() and not any(x in exclude or x=='__pycache__' for x in p.relative_to(path).parts):
            cp(p,Path(target)/p.relative_to(path))
def runtime():
    tree(pack/'python','runtime')
    cp(Path(shutil.which('node.exe')),'runtime/node.exe')
    cp(src/'node_modules/@prisma/engines/query_engine-windows.dll.node','runtime/query_engine-windows.dll.node')
    (out/'runtime/python312._pth').write_text("python312.zip\n.\n../desktop\n../desktop/webengine\n../ai/vendor\n",encoding="ascii")
    tree(pack/'extra','ai/vendor',('bin','tests','__pycache__'))
    qt=Path(os.environ.get('CHITTI_QT',src/'desktop/webengine'))
    for name in ('shiboken6','PySide6'):
        for p in (qt/name).rglob('*'):
            if not p.is_file():continue
            path=p.relative_to(qt/name)
            if len(path.parts)==1:
                if p.suffix.lower()=='.pyd' and not p.stem in ('QtCore','QtGui','QtWidgets','QtWebEngineCore','QtWebEngineWidgets','QtWebChannel','QtNetwork','QtPrintSupport','QtSvg','QtPdf','QtTest','QtOpenGL','QtOpenGLWidgets','QtQml','QtQuick','QtPositioning','Shiboken'):continue
                if p.name.startswith("Qt6") and p.suffix==".dll" and p.stem[3:] not in "Core Gui Network Widgets Concurrent DBus OpenGL OpenGLWidgets Pdf Positioning PrintSupport Qml QmlModels QmlWorkerScript QmlMeta QmlNetwork QmlCore Quick QuickWidgets ShaderTools Svg SvgWidgets Test WebChannel WebEngineCore WebEngineWidgets WebSockets Xml".split():continue
                if p.suffix.lower()==".exe" and p.name!="QtWebEngineProcess.exe":continue
                if p.suffix.lower() not in ('.dll','.exe','.py','.pyd','.conf'):continue
            elif path.parts[0]=='plugins':
                if path.parts[1] not in ('platforms','imageformats','iconengines','styles','tls','networkinformation','platforminputcontexts'):continue
            elif path.parts[0]=='translations':
                if p.name not in ('en-US.pak','en-GB.pak','hi.pak','te.pak'):continue
            elif path.parts[0] not in ('resources','support'):continue
            if '.debug.' in p.name or '__pycache__' in path.parts:continue
            cp(p,Path('desktop/webengine')/name/path)
    for file in ['node-license.txt','LGPL-3.0.txt','GPL-3.0.txt']:cp(pack/file,'licenses/'+file)
    for name in ['LICENSE','NOTICE','THIRD_PARTY_NOTICES.md','app/icon.svg','desktop/Chitti.pyw','desktop/chitti.ico','desktop/bundled.py','desktop/workspace.py','scripts/recovery.py','ai/tune.py']:cp(base/name,name)
    cp(base/'windows/ocr.py','ai/ocr.py')
    cp(base/'windows/NOTICE.txt','NOTICE.txt')
    for step in sorted((base/'prisma/migrations').glob('*/migration.sql')):
        cp(step,Path('migrations')/(step.parent.name+'.sql'))
def server():
    standalone=src/'.next/standalone'
    if not (standalone/'server.js').is_file():raise RuntimeError("Build with CHITTI_STANDALONE=1 first.")
    for path in ['.next','node_modules']:
        tree(standalone/path,path,('.env','work','.git'))
    for name in ['package.json','server.js']:cp(standalone/name,name)
    tree(src/'.next/static','.next/static')
    tree(src/'node_modules/pdf-parse/lib','node_modules/pdf-parse/lib')
    cp(src/'node_modules/pdf-parse/package.json','node_modules/pdf-parse/package.json')
    for pkg in ['@prisma/client','.prisma/client']:
        tree(src/'node_modules'/pkg,'node_modules/'+pkg)
    for p in (src/'node_modules').glob('**/package.json'):
        if not (out/p.parent.relative_to(src)).exists():continue
        for lic in p.parent.iterdir():
            if lic.is_file() and lic.name.lower().startswith(('license','notice','copying')):cp(lic,lic.relative_to(src))
    for p in out.rglob('*'):
        if p.is_file() and (p.name.startswith('.env') or p.suffix in ('.db','.pem','.sqlite','.log') or p.name=='.chiti-key'):raise RuntimeError(p)
if __name__=='__main__':
    if 'runtime' in sys.argv:runtime()
    if 'server' in sys.argv:server()
    print('Payload size (MB)',round(sum(p.stat().st_size for p in out.rglob('*') if p.is_file())/1e6))
