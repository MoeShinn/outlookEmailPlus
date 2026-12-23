"""Trình khởi chạy bản đóng gói (PyInstaller): tạo .env, chạy server và mở trình duyệt."""

import os
import secrets
import sys
import threading
import webbrowser
from pathlib import Path


def main() -> None:
    # Dữ liệu (.env, data/) nằm cạnh file chạy để không mất khi tắt ứng dụng
    base = Path(sys.executable if getattr(sys, "frozen", False) else __file__).resolve().parent
    os.chdir(base)

    env_file = base / ".env"
    if not env_file.exists():
        password = secrets.token_urlsafe(12)
        env_file.write_text(
            f"SECRET_KEY={secrets.token_hex(32)}\nLOGIN_PASSWORD={password}\nHOST=127.0.0.1\nPORT=5000\n",
            encoding="utf-8",
        )
        (base / "mat-khau-dang-nhap.txt").write_text(password + "\n", encoding="utf-8")

    from dotenv import load_dotenv

    load_dotenv(env_file)
    # Console Windows mặc định không in được tiếng Trung trong log
    for stream in (sys.stdout, sys.stderr):
        if hasattr(stream, "reconfigure"):
            stream.reconfigure(encoding="utf-8", errors="replace")

    url = f"http://127.0.0.1:{os.getenv('PORT', '5000')}"
    print(f"Đang chạy tại {url} (đóng cửa sổ này để tắt)")
    threading.Timer(3, webbrowser.open, args=(url,)).start()

    from web_outlook_app import main as run_server

    run_server()


if __name__ == "__main__":
    main()
