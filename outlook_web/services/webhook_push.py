from __future__ import annotations

import logging
from datetime import datetime
from time import perf_counter
from typing import Any
from urllib.parse import urlparse

import requests

from outlook_web.repositories import settings as settings_repo

logger = logging.getLogger(__name__)

MAX_WEBHOOK_BODY_LENGTH = 4000


class WebhookPushError(Exception):
    def __init__(
        self,
        code: str,
        message: str,
        *,
        message_en: str,
        status: int = 502,
        details: Any = None,
        status_code: int | None = None,
        duration_ms: int | None = None,
        attempts: int | None = None,
    ) -> None:
        super().__init__(message)
        self.code = code
        self.message = message
        self.message_en = message_en
        self.status = status
        self.details = details
        self.status_code = status_code
        self.duration_ms = duration_ms
        self.attempts = attempts


def validate_webhook_url(url: str) -> str:
    normalized = str(url or "").strip()
    if not normalized:
        raise WebhookPushError(
            "WEBHOOK_URL_REQUIRED",
            "Phải điền Webhook URL khi bật thông báo Webhook",
            message_en="Webhook URL is required when webhook notification is enabled",
            status=400,
        )

    parsed = urlparse(normalized)
    if parsed.scheme not in {"http", "https"} or not parsed.netloc:
        raise WebhookPushError(
            "WEBHOOK_URL_INVALID",
            "Webhook URL phải bắt đầu bằng http:// hoặc https://",
            message_en="Webhook URL must start with http:// or https://",
            status=400,
            details=normalized,
        )
    return normalized


def _stringify(value: Any, default: str = "-") -> str:
    text = str(value or "").strip()
    return text or default


def _normalize_received_time(value: Any) -> str:
    raw = str(value or "").strip()
    if not raw:
        return datetime.now().strftime("%Y-%m-%dT%H:%M:%S")
    if raw.endswith("Z"):
        raw = raw[:-1]
    return raw.split(".")[0]


def _build_body_excerpt(message: dict[str, Any]) -> str:
    text = str(message.get("content") or message.get("preview") or "").strip()
    if not text:
        return "(Nội dung trống)"
    if len(text) > MAX_WEBHOOK_BODY_LENGTH:
        return text[:MAX_WEBHOOK_BODY_LENGTH].rstrip() + "\n\n...[truncated]"
    return text


def build_business_webhook_text(source: dict[str, Any], message: dict[str, Any]) -> str:
    source_type_text = "Email thường" if source.get("source_type") == "account" else "Email tạm"
    return (
        f"Email nguồn: {_stringify(source.get('label') or source.get('email'))}\n"
        f"Loại nguồn: {source_type_text}\n"
        f"Thư mục: {_stringify(message.get('folder'), default='inbox')}\n"
        f"Người gửi: {_stringify(message.get('sender'))}\n"
        f"Chủ đề: {_stringify(message.get('subject'), default='Không có chủ đề')}\n"
        f"Thời gian: {_normalize_received_time(message.get('received_at'))}\n"
        f"Tóm tắt nội dung:\n {_build_body_excerpt(message)}"
    )


def _safe_url_for_log(url: str) -> str:
    parsed = urlparse(url)
    return f"{parsed.scheme}://{parsed.netloc}{parsed.path or '/'}"


def send_webhook_message(
    *,
    url: str,
    token: str,
    text_body: str,
    timeout_sec: int = 10,
    retry: int = 1,
) -> dict[str, Any]:
    target_url = validate_webhook_url(url)
    headers = {
        "Content-Type": "text/plain; charset=utf-8",
    }
    if str(token or "").strip():
        headers["X-Webhook-Token"] = str(token).strip()

    attempts = max(0, int(retry)) + 1
    started_at = perf_counter()
    last_error: Exception | None = None
    last_status_code: int | None = None
    for attempt in range(1, attempts + 1):
        try:
            response = requests.post(
                target_url,
                data=text_body.encode("utf-8"),
                headers=headers,
                timeout=timeout_sec,
            )
            last_status_code = int(response.status_code)
            if 200 <= response.status_code < 300:
                return {
                    "status_code": int(response.status_code),
                    "duration_ms": round((perf_counter() - started_at) * 1000),
                    "attempts": attempt,
                }
            last_error = WebhookPushError(
                "WEBHOOK_SEND_FAILED",
                "Gửi Webhook thất bại",
                message_en="Failed to send webhook message",
                status=502,
                details=(f"attempt={attempt}/{attempts} " f"status={response.status_code} body={(response.text or '')[:200]}"),
            )
        except requests.RequestException as exc:
            last_status_code = None
            last_error = WebhookPushError(
                "WEBHOOK_SEND_FAILED",
                "Gửi Webhook thất bại",
                message_en="Failed to send webhook message",
                status=502,
                details=f"attempt={attempt}/{attempts} error={exc}",
            )

    logger.warning(
        "[webhook_push] send failed url=%s attempts=%s err=%s",
        _safe_url_for_log(target_url),
        attempts,
        getattr(last_error, "details", str(last_error) if last_error else "unknown"),
    )
    failure_duration_ms = round((perf_counter() - started_at) * 1000)
    if isinstance(last_error, WebhookPushError):
        last_error.status_code = last_status_code
        last_error.duration_ms = failure_duration_ms
        last_error.attempts = attempts
        details_text = str(last_error.details or "").strip()
        last_error.details = (
            f"{details_text}; attempts={attempts} duration_ms={failure_duration_ms}"
            if details_text
            else f"attempts={attempts} duration_ms={failure_duration_ms}"
        )
        raise last_error
    raise WebhookPushError(
        "WEBHOOK_SEND_FAILED",
        "Gửi Webhook thất bại",
        message_en="Failed to send webhook message",
        status=502,
        status_code=last_status_code,
        duration_ms=failure_duration_ms,
        attempts=attempts,
    )


def send_business_webhook_notification(
    source: dict[str, Any],
    message: dict[str, Any],
    *,
    url: str,
    token: str,
) -> None:
    text_body = build_business_webhook_text(source, message)
    send_webhook_message(url=url, token=token, text_body=text_body, timeout_sec=10, retry=1)


def send_test_webhook_message() -> dict[str, Any]:
    enabled = settings_repo.get_webhook_notification_enabled()
    url = settings_repo.get_webhook_notification_url()
    token = settings_repo.get_webhook_notification_token()

    if (not enabled) or (not url):
        raise WebhookPushError(
            "WEBHOOK_NOT_CONFIGURED",
            "Hãy cấu hình Webhook và lưu trước",
            message_en="Webhook notification is not configured",
            status=400,
        )

    validate_webhook_url(url)
    test_source = {
        "source_type": "account",
        "source_key": "account:webhook-test@example.com",
        "email": "webhook-test@example.com",
        "label": "webhook-test@example.com",
    }
    test_message = {
        "message_id": "webhook-test-message",
        "subject": "[Outlook Email Plus] Tin Webhook thử",
        "sender": "system@outlook-email-plus.local",
        "received_at": datetime.now().strftime("%Y-%m-%dT%H:%M:%S"),
        "preview": "Nếu bạn nhận được tin này thì cấu hình thông báo Webhook đã đúng.",
        "content": "Nếu bạn nhận được tin này thì cấu hình thông báo Webhook đã đúng.",
        "folder": "inbox",
    }
    text_body = build_business_webhook_text(test_source, test_message)

    try:
        delivery = send_webhook_message(
            url=url,
            token=token,
            text_body=text_body,
            timeout_sec=10,
            retry=1,
        )
    except WebhookPushError as exc:
        raise WebhookPushError(
            "WEBHOOK_TEST_SEND_FAILED",
            "Gửi thử Webhook thất bại",
            message_en="Failed to send webhook test message",
            status=exc.status,
            details=exc.details,
            status_code=exc.status_code,
            duration_ms=exc.duration_ms,
            attempts=exc.attempts,
        ) from exc

    return {
        "url": _safe_url_for_log(url),
        **(delivery if isinstance(delivery, dict) else {}),
    }
