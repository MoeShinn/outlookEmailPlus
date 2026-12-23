from __future__ import annotations

import argparse
from typing import Sequence

from outlook_web.services.temp_mail_plugin_manager import (
    PluginManagerError,
    check_provider_in_use,
    get_installed_plugins,
    install_plugin,
    uninstall_plugin,
)
from outlook_web.services.temp_mail_provider_factory import get_available_providers


def _confirm(prompt: str) -> bool:
    answer = input(f"{prompt} [y/N]: ").strip().lower()
    return answer in {"y", "yes"}


def _cmd_install(name: str, url: str | None) -> int:
    if url:
        print(f"[Cảnh báo] Tiện ích này từ địa chỉ tùy chỉnh, chưa được kiểm duyệt chính thức: {url}")
    if not _confirm(f"Xác nhận cài tiện ích {name} ?"):
        print("Đã hủy")
        return 1

    try:
        result = install_plugin(name, url=url)
    except PluginManagerError as exc:
        print(f"[Lỗi] {exc.code}: {exc.message}")
        return 1

    print(f"[OK] Tiện ích {result['plugin_name']} đã được cài đặt")
    print(f"Đường dẫn tệp: {result['file_path']}")

    dependencies = result.get("dependencies") or []
    if dependencies:
        print("Phát hiện cần thêm thư viện, hãy cài thủ công:")
        for item in dependencies:
            print(f"- {item}")
    return 0


def _cmd_uninstall(name: str) -> int:
    usage = check_provider_in_use(name)
    task_count = int(usage.get("task_count", 0) or 0)
    active_count = int(usage.get("active_count", 0) or 0)
    if task_count > 0:
        print(f"[Lỗi] Đang có {task_count} hộp thư tác vụ đang chạy, không thể gỡ {name}")
        return 1
    if active_count > 0:
        print(f"[Lưu ý] Đang có {active_count} bản ghi email hoạt động, sau khi gỡ chỉ còn lịch sử")

    if not _confirm(f"Xác nhận gỡ tiện ích {name} ?"):
        print("Đã hủy")
        return 1

    try:
        result = uninstall_plugin(name)
    except PluginManagerError as exc:
        print(f"[Lỗi] {exc.code}: {exc.message}")
        return 1

    print(f"[OK] Tiện ích {result['plugin_name']} đã được gỡ")
    return 0


def _cmd_list() -> int:
    installed_names = {str(item.get("name") or "") for item in get_installed_plugins()}
    providers = get_available_providers()
    if not providers:
        print("Chưa có Provider nào được đăng ký.")
        return 0

    for item in providers:
        name = str(item.get("name") or "")
        label = str(item.get("label") or name)
        version = str(item.get("version") or "")
        provider_type = "Tiện ích" if name in installed_names else "Tích hợp sẵn"
        suffix = f" ({version})" if version else ""
        print(f"[{provider_type}] {name} - {label}{suffix}")
    return 0


def main(argv: Sequence[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="python web_outlook_app.py")
    sub = parser.add_subparsers(dest="command")

    install_parser = sub.add_parser("install-provider", help="Cài tiện ích Provider email tạm")
    install_parser.add_argument("name")
    install_parser.add_argument("--from", dest="url", default=None)

    uninstall_parser = sub.add_parser("uninstall-provider", help="Gỡ tiện ích Provider email tạm")
    uninstall_parser.add_argument("name")

    sub.add_parser("list-providers", help="Xem các Provider đã đăng ký")

    args = parser.parse_args(list(argv) if argv is not None else None)
    if args.command == "install-provider":
        return _cmd_install(args.name, args.url)
    if args.command == "uninstall-provider":
        return _cmd_uninstall(args.name)
    if args.command == "list-providers":
        return _cmd_list()

    parser.print_help()
    return 0
