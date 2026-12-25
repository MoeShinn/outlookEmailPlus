# PyInstaller: build dạng thư mục (mở nhanh, không phải giải nén mỗi lần chạy)
from pathlib import Path
from PyInstaller.utils.hooks import collect_all, collect_submodules

root = Path(SPECPATH)
if not (root / "ant-design-pro" / "dist" / "index.html").is_file():
    raise SystemExit("Missing ant-design-pro/dist. Build the frontend first.")

datas = [(str(root / d), d) for d in ("templates", "static", "img", "ant-design-pro/dist")]
hidden = ["web_outlook_app"] + collect_submodules("outlook_web") + collect_submodules("apscheduler") + collect_submodules("docker")

binaries = []
for package in ("apscheduler", "tzdata"):  # tzdata bắt buộc trên Windows
    d, b, h = collect_all(package)
    datas, binaries, hidden = datas + d, binaries + b, hidden + h

a = Analysis(["desktop_app.py"], pathex=[str(root)], datas=datas, binaries=binaries, hiddenimports=hidden,
             excludes=["tkinter", "pytest"])
pyz = PYZ(a.pure)
exe = EXE(pyz, a.scripts, exclude_binaries=True, name="OutlookEmailPlus", console=False, upx=False, icon=str(root / "img" / "ico.png"))
coll = COLLECT(exe, a.binaries, a.datas, name="OutlookEmailPlus", upx=False)
