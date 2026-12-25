"""Ứng dụng desktop: chạy server cục bộ và hiển thị trong cửa sổ riêng (pywebview)."""

import os
import secrets
import socket
import sys
import threading
import time
import urllib.request
from pathlib import Path

APP_NAME = "OutlookEmail Plus"

SETUP_HTML = """<!doctype html><meta charset="utf-8">
<style>
body{font-family:Segoe UI,sans-serif;display:grid;place-items:center;height:100vh;margin:0;background:#f5f5f5;color:#222}
div{background:#fff;padding:28px;border-radius:10px;width:320px;box-shadow:0 2px 12px #0002}
input,button{box-sizing:border-box;width:100%;padding:10px;margin-top:10px;font-size:14px}
p{color:#c00;min-height:1em}
</style>
<div><h3>Đặt mật khẩu đăng nhập</h3>
<small>Tối thiểu 8 ký tự. Sau này đổi được trong Cài đặt.</small>
<input id="a" type="password" placeholder="Mật khẩu" autofocus>
<input id="b" type="password" placeholder="Nhập lại mật khẩu">
<button onclick="save()">Lưu và mở ứng dụng</button><p id="m"></p></div>
<script>
async function save(){
  const a=document.getElementById('a').value,b=document.getElementById('b').value,m=document.getElementById('m');
  if(a.trim().length<8){m.textContent='Mật khẩu phải dài ít nhất 8 ký tự';return}
  if(a!==b){m.textContent='Hai mật khẩu không khớp';return}
  m.textContent='Đang khởi động...';
  const error=await window.pywebview.api.save(a);
  if(error)m.textContent=error;
}
document.addEventListener('keydown',e=>{if(e.key==='Enter')save()});
</script>"""


def base_dir() -> Path:
    """Thư mục chứa file chạy; .env và data/ nằm ở đây để không mất dữ liệu."""
    return Path(sys.executable if getattr(sys, "frozen", False) else __file__).resolve().parent


def prepare_environment(base: Path) -> None:
    os.chdir(base)
    (base / "data").mkdir(exist_ok=True)
    # Bản đóng gói không có console: ghi log ra file
    if sys.stdout is None or sys.stderr is None:
        log = open(base / "data" / "app.log", "w", encoding="utf-8", buffering=1)
        sys.stdout = sys.stderr = log
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")

    env_file = base / ".env"
    if not env_file.exists():
        env_file.write_text(f"SECRET_KEY={secrets.token_hex(32)}\nHOST=127.0.0.1\nPORT=5000\n", encoding="utf-8")

    from dotenv import load_dotenv

    load_dotenv(env_file)


def database_exists() -> bool:
    return Path(os.getenv("DATABASE_PATH") or "data/outlook_accounts.db").is_file()


def port_is_free(port: int) -> bool:
    with socket.socket() as sock:
        try:
            sock.bind(("127.0.0.1", port))
            return True
        except OSError:
            return False


def start_server() -> str:
    """Chạy server ở luồng nền, đợi đến khi sẵn sàng rồi trả về địa chỉ."""
    port = int(os.getenv("PORT") or 5000)
    if not port_is_free(port):
        with socket.socket() as sock:
            sock.bind(("127.0.0.1", 0))
            port = sock.getsockname()[1]
    os.environ["PORT"] = str(port)
    os.environ["HOST"] = "127.0.0.1"

    from web_outlook_app import main as run_server

    threading.Thread(target=run_server, daemon=True).start()
    url = f"http://127.0.0.1:{port}"
    for _ in range(150):
        try:
            urllib.request.urlopen(url + "/login", timeout=1)
            return url
        except OSError:
            time.sleep(0.2)
    raise RuntimeError("Server không khởi động được, xem data/app.log")


def already_running() -> bool:
    """Chặn mở hai cửa sổ cùng dùng một database (Windows)."""
    if sys.platform != "win32":
        return False
    import ctypes
    import hashlib

    name = "OutlookEmailPlus-" + hashlib.sha1(str(base_dir()).lower().encode()).hexdigest()
    kernel32 = ctypes.WinDLL("kernel32", use_last_error=True)
    kernel32.CreateMutexW(None, False, name)
    return ctypes.get_last_error() == 183  # ERROR_ALREADY_EXISTS


def main() -> None:
    base = base_dir()
    prepare_environment(base)

    if "--smoke-test" in sys.argv:  # kiểm tra bản build, không mở cửa sổ
        os.environ.setdefault("LOGIN_PASSWORD", secrets.token_urlsafe(12))
        url = start_server()
        import webview  # noqa: F401  # thiếu thư viện cửa sổ thì báo lỗi ngay

        # Lỗi HTTP sẽ ném ngoại lệ và trả mã thoát khác 0
        for path in ("/healthz", "/login", "/img/ico.png"):
            print(path, urllib.request.urlopen(url + path, timeout=10).status)
        return

    import webview

    if already_running():
        webview.create_window(APP_NAME, html="<h3>Ứng dụng đang mở sẵn.</h3>", width=360, height=160)
        webview.start()
        return

    webview.settings["ALLOW_DOWNLOADS"] = True  # cho phép xuất file

    class SetupApi:
        def save(self, password):
            password = str(password).strip()
            if len(password) < 8:
                return "Mật khẩu phải dài ít nhất 8 ký tự"
            try:
                # Chỉ giữ trong bộ nhớ; database lưu bản băm
                os.environ["LOGIN_PASSWORD"] = password
                window.load_url(start_server())
            except Exception as error:
                return str(error)
            return ""

    if database_exists():
        window = webview.create_window(APP_NAME, url=start_server(), width=1280, height=820)
    else:
        window = webview.create_window(APP_NAME, html=SETUP_HTML, js_api=SetupApi(), width=1280, height=820)

    # private_mode=False để giữ phiên đăng nhập và tùy chọn giao diện
    webview.start(private_mode=False, storage_path=str(base / "data" / "webview"))


if __name__ == "__main__":
    main()
