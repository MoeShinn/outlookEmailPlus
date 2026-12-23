from __future__ import annotations

import re
import unittest

from tests._import_app import import_web_app_module


class V190FrontendContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.module = import_web_app_module()
        cls.app = cls.module.app

    def _login(self, client):
        resp = client.post("/login", json={"password": "testpass123"})
        self.assertEqual(resp.status_code, 200)

    def _get_text(self, client, path):
        resp = client.get(path)
        try:
            return resp.data.decode("utf-8")
        finally:
            resp.close()

    def test_i18n_runtime_exposes_date_and_error_helpers(self):
        client = self.app.test_client()
        js = self._get_text(client, "/static/js/i18n.js")
        self.assertIn("window.formatUiDateTime", js)
        self.assertIn("window.formatUiRelativeTime", js)
        self.assertIn("window.resolveApiErrorMessage", js)
        self.assertIn("switcher-docked", js)
        self.assertIn("document.querySelector('.sidebar-bottom')", js)
        self.assertIn(
            "root.querySelectorAll('[placeholder],[title],[aria-label],input[type=\"button\"][value]')",
            js,
        )
        self.assertIn("const core = text.trim()", js)

    def test_i18n_skips_dynamic_business_scopes(self):
        client = self.app.test_client()
        js = self._get_text(client, "/static/js/i18n.js")

        self.assertIn("const I18N_SKIP_SELECTORS", js)
        self.assertIn("data-i18n-skip", js)
        for selector in [
            "#emailList",
            "#emailDetail",
            "#accountList",
            "#compactAccountList",
            "#refreshLogContainer",
            "#auditLogContainer",
            "#tempEmailContainer",
        ]:
            self.assertIn(selector, js)

    def test_main_js_does_not_override_i18n_runtime_helpers(self):
        client = self.app.test_client()
        main_js = self._get_text(client, "/static/js/main.js")
        self.assertIn("const pickApiMessage = (payload, fallbackZh, fallbackEn) =>", main_js)
        self.assertIn("const formatUiDateTime = (dateStr, options = {}) =>", main_js)
        self.assertIn(
            "const formatUiRelativeTime = (dateStr, fallbackZh = 'Chưa từng làm mới', fallbackEn = 'Never refreshed') =>",
            main_js,
        )
        self.assertNotIn("function pickApiMessage(payload, fallbackZh, fallbackEn)", main_js)
        self.assertNotIn("function formatUiDateTime(dateStr, options = {})", main_js)
        self.assertNotIn(
            "function formatUiRelativeTime(dateStr, fallbackZh = 'Chưa từng làm mới', fallbackEn = 'Never refreshed')",
            main_js,
        )

    def test_frontend_no_longer_uses_raw_error_object_toasts_on_key_paths(self):
        client = self.app.test_client()
        main_js = self._get_text(client, "/static/js/main.js")
        accounts_js = self._get_text(client, "/static/js/features/accounts.js")
        self.assertNotIn("showToast(data.error || 'Tạo thất bại'", main_js)
        self.assertNotIn("showToast(data.error || 'Xóa thất bại'", main_js)
        self.assertNotIn("showToast(data.error || 'Thao tác thất bại'", main_js)
        self.assertNotIn("showToast(result.error, 'error')", accounts_js)

    def test_settings_and_login_pages_load_i18n_script(self):
        client = self.app.test_client()
        self._login(client)
        index_html = self._get_text(client, "/")
        login_html = self._get_text(client, "/login")
        self.assertIn("/static/js/i18n.js", index_html)
        self.assertIn("/static/js/i18n.js", login_html)
        self.assertIn('id="telegramPollInterval" min="10" max="86400"', index_html)
        self.assertIn('id="webhookNotificationEnabled"', index_html)
        self.assertIn('id="webhookNotificationUrl"', index_html)
        self.assertIn('id="webhookNotificationToken"', index_html)
        self.assertIn('id="btnTestWebhookNotification"', index_html)

    def test_key_email_notification_translations_exist(self):
        client = self.app.test_client()
        js = self._get_text(client, "/static/js/i18n.js")
        for text in [
            'Thông báo qua email',
            'Bật thông báo qua email',
            'Bật thông báo Email',
            'Thông báo Email',
            'Thông báo Telegram',
            'Email nhận thông báo',
            'Gửi email thử',
            '📤 Xuất',
            '🔄 Làm mới toàn bộ Token',
            '＋ Thêm tài khoản',
            '＋ Tạo hộp thư',
            '🔑 Mã xác minh',
            'Nhật ký kiểm tra',
            '📋 Nhật ký kiểm tra',
            'Chưa có bản ghi kiểm tra',
            'Không tải được nhật ký kiểm tra',
            'Thủ công',
            'Theo lịch',
            '✉️ Thông báo qua email',
            '✉️ Thông báo Email',
            '📬 Thông báo Telegram',
            '📬 Đẩy Telegram',
            'Ở đây chỉ cấu hình kênh thông báo Email. Email thường phải bật thông báo trong danh sách tài khoản mới được gửi qua Email; email tạm xử lý theo quy tắc thông báo hiện hành. Sau khi bật chỉ thông báo từ các thư mới đến.',
            'Ở đây chỉ cấu hình email nhận của kênh Email, không làm mọi email thường tự gửi.',
            'Ở đây chỉ cấu hình kênh thông báo Telegram. Email thường phải bật thông báo trong danh sách tài khoản mới được gửi qua Telegram; email tạm xử lý theo quy tắc thông báo hiện hành.',
            'Kiểm tra kênh thông báo Telegram hiện tại đã cấu hình đúng chưa',
            'Thông báo',
            'Tham gia thông báo của email này',
            'Bật tham gia thông báo cho email này',
            'Tham gia thông báo của email này (đã bật)',
            'Tham gia thông báo của email này: đã bật',
            'Tham gia thông báo của email này: đã tắt',
            'Bấm để tắt tham gia thông báo của email này',
            'Khi tắt (mặc định) chỉ xác thực bằng API Key; khi bật sẽ thêm danh sách IP cho phép, giới hạn tần suất, tắt endpoint rủi ro cao…',
            'Nên đặt 30 ngày để Token không hết hạn do 90 ngày không dùng',
            "默认分组",
            'Hãy chọn một tài khoản email ở bên trái',
            'Chọn một email tạm để xem thư',
            'Biểu thức hợp lệ',
            'Lần chạy tiếp theo:',
            'Kiểm tra thất bại:',
            'Tự phân nhóm theo loại',
            'Hãy chọn nhãn...',
            'Hãy chọn nhóm...',
            'Đang dò thư',
            'Nhập mật khẩu mới (để trống là giữ nguyên)',
            'X-API-Key dùng cho /api/external/*',
            'Mỗi dòng một IP hoặc CIDR, ví dụ 192.168.1.0/24',
            'Nhập Bot Token',
            'Nhập Chat ID',
            'http://host:port hoặc socks5://user:pass@host:port',
            'Cấp quyền xong, trình duyệt sẽ chuyển đến một trang trống; hãy sao chép toàn bộ URL trên thanh địa chỉ và dán vào đây',
            'Làm mới Token của tất cả tài khoản?',
            'Xóa nhãn này?',
            'Biểu thức Cron',
            '📨 Hộp thư đến',
            '⚠️ Thư rác',
            '🔔 Đẩy',
            "QQ邮箱",
            "163邮箱",
            "126邮箱",
            "阿里云邮箱",
            "自定义IMAP",
            'Nhóm này chưa có email',
            'Hộp thư đến trống',
            'Chưa có thư',
            'Không rõ người gửi',
            'Nếu chọn, tài khoản Outlook/IMAP mới nhập sẽ vào kho email với trạng thái `available` ; không chọn thì để ngoài kho.',
            '(thời gian chờ giữa mỗi lần làm mới email)',
            'Mở kho mã GitHub',
            'Thông báo Webhook',
            'Bật thông báo Webhook',
            "Webhook URL",
            'Webhook Token (tùy chọn)',
            'Kiểm tra Webhook',
            'Kiểm tra Webhook thành công',
            'Kiểm tra Webhook thất bại',
            'Tạo ngẫu nhiên',
            'Đã có API Key, ghi đè?',
        ]:
            self.assertIn(text, js)

    def test_frontend_success_toasts_use_pick_api_message_on_key_paths(self):
        client = self.app.test_client()
        accounts_js = self._get_text(client, "/static/js/features/accounts.js")
        groups_js = self._get_text(client, "/static/js/features/groups.js")
        main_js = self._get_text(client, "/static/js/main.js")
        self.assertIn("pickApiMessage(result, result.message", accounts_js)
        self.assertIn("pickApiMessage(data, data.message", groups_js)
        self.assertIn("pickApiMessage(data, data.message", main_js)

    def test_frontend_dynamic_options_and_placeholders_use_i18n_helpers(self):
        client = self.app.test_client()
        accounts_js = self._get_text(client, "/static/js/features/accounts.js")
        main_js = self._get_text(client, "/static/js/main.js")
        groups_js = self._get_text(client, "/static/js/features/groups.js")
        emails_js = self._get_text(client, "/static/js/features/emails.js")
        temp_emails_js = self._get_text(client, "/static/js/features/temp_emails.js")
        self.assertIn("translateAppTextLocal('Tự phân nhóm theo loại')", accounts_js)
        self.assertIn("translateAppTextLocal('Hỗ trợ định dạng hỗn hợp, mỗi dòng một tài khoản", accounts_js)
        self.assertIn("translateAppTextLocal('Hãy chọn nhãn...')", main_js)
        self.assertIn("translateAppTextLocal('Hãy chọn nhóm...')", main_js)
        self.assertIn("translateAppTextLocal('Thông báo')", groups_js)
        self.assertIn("translateAppTextLocal('Bấm để tắt tham gia thông báo của email này')", groups_js)
        self.assertIn(
            "translateAppTextLocal(notificationEnabled ? 'Tham gia thông báo của email này (đã bật)' : 'Bật tham gia thông báo cho email này')",
            groups_js,
        )
        self.assertIn("translateAppTextLocal('Hộp thư đến trống')", emails_js)
        self.assertIn("translateAppTextLocal('Chưa có thư')", temp_emails_js)

    def test_frontend_email_list_sorting_fallback_is_present_on_all_key_paths(self):
        client = self.app.test_client()
        emails_js = self._get_text(client, "/static/js/features/emails.js")
        main_js = self._get_text(client, "/static/js/main.js")

        # helper contract: timestamp fallback chain + stable newest-first sort
        self.assertIn("function resolveEmailSortTimestamp(email)", emails_js)
        self.assertIn(
            "const rawDate = email && (email.receivedDateTime || email.date || email.created_at || email.received_at);",
            emails_js,
        )
        self.assertIn("return Number.isFinite(parsed) ? parsed : Number.NEGATIVE_INFINITY;", emails_js)
        self.assertIn("function sortEmailsByNewestFirst(list)", emails_js)
        self.assertIn(".sort((a, b) => (b.timestamp - a.timestamp) || (a.index - b.index))", emails_js)
        self.assertIn("window.sortEmailsByNewestFirst = sortEmailsByNewestFirst;", emails_js)

        # loadEmails(): fetch path + cache recovery path
        self.assertIn("const sortedEmails = sortEmailsByNewestFirst(data.emails || []);", emails_js)
        self.assertIn("currentEmails = sortEmailsByNewestFirst(cache.emails || []);", emails_js)

        # loadMoreEmails(): merged pagination fallback in main.js
        self.assertIn("currentEmails = (typeof sortEmailsByNewestFirst === 'function')", main_js)
        self.assertIn("? sortEmailsByNewestFirst(mergedEmails)", main_js)

        # switchFolder(): cache recovery fallback in main.js
        self.assertIn("? sortEmailsByNewestFirst(cache.emails || [])", main_js)

        # selectAccount() in accounts.js: cache recovery must also sort
        accounts_js = self._get_text(client, "/static/js/features/accounts.js")
        self.assertIn("? sortEmailsByNewestFirst(cache.emails || [])", accounts_js)

    def test_notification_copy_matches_channel_vs_account_model(self):
        client = self.app.test_client()
        self._login(client)
        index_html = self._get_text(client, "/")
        groups_js = self._get_text(client, "/static/js/features/groups.js")

        self.assertIn('✉️ Thông báo Email', index_html)
        self.assertIn('📬 Thông báo Telegram', index_html)
        self.assertIn(
            'Ở đây chỉ cấu hình kênh thông báo Email. Email thường phải bật thông báo trong danh sách tài khoản mới được gửi qua Email; email tạm xử lý theo quy tắc thông báo hiện hành. Sau khi bật chỉ thông báo từ các thư mới đến.',
            index_html,
        )
        self.assertIn('Ở đây chỉ cấu hình email nhận của kênh Email, không làm mọi email thường tự gửi.', index_html)
        self.assertIn(
            'Ở đây chỉ cấu hình kênh thông báo Telegram. Email thường phải bật thông báo trong danh sách tài khoản mới được gửi qua Telegram; email tạm xử lý theo quy tắc thông báo hiện hành.',
            index_html,
        )
        self.assertNotIn(
            'Áp dụng toàn cục cho cả email thường và email tạm; chỉ thông báo thư mới đến sau khi bật.',
            index_html,
        )
        self.assertNotIn(
            'Chỉ cần điền email nhận, không lộ cấu hình cổng thư phức tạp. Tắt thông báo vẫn giữ được email này.',
            index_html,
        )
        self.assertIn("acc.notification_enabled !== undefined", groups_js)
        self.assertIn(
            "currentAccountSearchQuery = String(query || '').trim();",
            groups_js,
        )
        self.assertIn(
            "await loadAccountsByGroup(currentGroupId, true, 1);",
            groups_js,
        )

    def test_frontend_import_and_export_error_contract_helpers_are_consumed(self):
        client = self.app.test_client()
        accounts_js = self._get_text(client, "/static/js/features/accounts.js")
        main_js = self._get_text(client, "/static/js/main.js")
        self.assertIn("buildImportFailureToastMessage", accounts_js)
        self.assertIn("data.summary || Array.isArray(data.errors)", accounts_js)
        self.assertIn("if (verifyData.need_verify)", accounts_js)
        self.assertIn("if (data.need_verify)", accounts_js)
        self.assertIn("translateAppTextLocal('【Thông báo lỗi cho người dùng】')", main_js)
        self.assertIn("translateAppTextLocal('【Chi tiết lỗi】')", main_js)
        self.assertIn("translateAppTextLocal('【Stack/chi tiết kỹ thuật】')", main_js)

    def test_frontend_polling_settings_preserve_zero_value(self):
        client = self.app.test_client()
        self._login(client)
        main_js = self._get_text(client, "/static/js/main.js")
        index_html = self._get_text(client, "/")

        self.assertIn("function parseIntegerSetting(value, fallback)", main_js)
        self.assertIn("let autoPollingEnabled = false;", main_js)
        self.assertIn("function applyPollingSettings(settings, { restart = false", main_js)
        # [Phase 3 兼容] 使用两个字段的或运算
        self.assertIn(
            "autoPollingEnabled = isAutoPollingEnabledSetting(settings.enable_auto_polling)",
            main_js,
        )
        self.assertIn(
            "|| isAutoPollingEnabledSetting(settings.enable_compact_auto_poll);",
            main_js,
        )
        self.assertIn("String(parseIntegerSetting(data.settings.polling_count, 5))", main_js)
        self.assertIn("maxPollingCount = parseIntegerSetting(settings.polling_count, 5);", main_js)
        self.assertIn("applyPollingSettings(settings, { restart: true });", main_js)
        self.assertNotIn("data.settings.polling_count || '5'", main_js)
        self.assertNotIn("parseInt(data.settings.polling_count) || 5", main_js)
        self.assertIn('id="pollingCount" min="0" max="100" value="5"', index_html)
        self.assertIn('Phạm vi: 0-100 lần, đặt 0 là dò liên tục', index_html)

    def test_frontend_auto_polling_uses_shared_runtime_state_for_account_selection_and_email_load(
        self,
    ):
        """Phase 2: 轮询触发从'选中账号自动启动'改为'复制邮箱启动'，由统一引擎处理"""
        client = self.app.test_client()
        main_js = self._get_text(client, "/static/js/main.js")
        accounts_js = self._get_text(client, "/static/js/features/accounts.js")
        emails_js = self._get_text(client, "/static/js/features/emails.js")
        poll_engine_js = self._get_text(client, "/static/js/features/poll-engine.js")
        compact_js = self._get_text(client, "/static/js/features/mailbox_compact.js")

        # 统一引擎包含核心轮询逻辑
        self.assertIn("function startPoll(email, opts)", poll_engine_js)
        self.assertIn("function stopPoll(email, toastMsg, toastType)", poll_engine_js)
        self.assertIn("function stopAllPolls()", poll_engine_js)
        # email-copied 事件监听在 compact 适配层（现支持标准和简洁两种模式）
        self.assertIn("email-copied", compact_js)
        # 标准模式选中账号不再自动启动轮询（已删除 syncPollingForCurrentAccount）
        self.assertNotIn("syncPollingForCurrentAccount", accounts_js)
        self.assertNotIn("syncPollingForCurrentAccount", emails_js)
        # 临时邮箱切换使用统一引擎停止
        self.assertNotIn("fetch('/api/settings')", emails_js)

    def test_account_panel_density_sync_runs_on_init_and_mailbox_navigation(self):
        client = self.app.test_client()
        main_js = self._get_text(client, "/static/js/main.js")

        self.assertIn("let accountPanelDensitySyncHandle = null;", main_js)
        self.assertIn("function syncAccountPanelDensityIfVisible()", main_js)
        self.assertIn("function scheduleAccountPanelDensitySync()", main_js)
        self.assertIn("syncAccountPanelDensityIfVisible();", main_js)
        self.assertIn("scheduleAccountPanelDensitySync();", main_js)
        self.assertIn(
            "window.addEventListener('resize', scheduleAccountPanelDensitySync, { passive: true });",
            main_js,
        )
        self.assertIn("if (page === 'mailbox') {", main_js)

    def test_external_pool_settings_are_exposed_in_settings_page_and_saved_by_frontend(
        self,
    ):
        client = self.app.test_client()
        self._login(client)
        main_js = self._get_text(client, "/static/js/main.js")
        index_html = self._get_text(client, "/")

        self.assertIn(
            "const poolExternalEnabledEl = document.getElementById('poolExternalEnabled');",
            main_js,
        )
        self.assertIn("data.settings.pool_external_enabled === true", main_js)
        self.assertIn("settings.pool_external_enabled = poolExternalEnabledEl.checked", main_js)
        self.assertIn(
            "settings.external_api_disable_pool_claim_random = disablePoolClaimRandomEl.checked",
            main_js,
        )
        self.assertIn(
            "settings.external_api_disable_pool_claim_release = disablePoolClaimReleaseEl.checked",
            main_js,
        )
        self.assertIn(
            "settings.external_api_disable_pool_claim_complete = disablePoolClaimCompleteEl.checked",
            main_js,
        )
        self.assertIn(
            "settings.external_api_disable_pool_stats = disablePoolStatsEl.checked",
            main_js,
        )
        self.assertIn('id="poolExternalEnabled"', index_html)
        self.assertIn('id="externalApiDisablePoolClaimRandom"', index_html)
        self.assertIn('id="externalApiDisablePoolClaimRelease"', index_html)
        self.assertIn('id="externalApiDisablePoolClaimComplete"', index_html)
        self.assertIn('id="externalApiDisablePoolStats"', index_html)
        self.assertIn('Bật endpoint external pool', index_html)
        self.assertIn("Chỉ đặt API Key bên ngoài không tự mở API kho email cho bên ngoài", index_html)
        self.assertIn("function generateExternalApiKey()", main_js)
        self.assertIn("function copyExternalApiKey()", main_js)
        self.assertIn("window.crypto.getRandomValues", main_js)
        self.assertIn("const bytes = new Uint8Array(64)", main_js)
        self.assertIn("async function testWebhookNotification()", main_js)
        self.assertIn("/api/settings/webhook-test", main_js)

    def test_account_edit_uses_conditional_outlook_credential_validation(self):
        client = self.app.test_client()
        accounts_js = self._get_text(client, "/static/js/features/accounts.js")
        self.assertIn("clientIdInput.dataset.originalValue = acc.client_id || '';", accounts_js)
        self.assertIn(
            "const wantsToUpdateOutlookCredentials = !isImap && (hasClientIdChanged || !!refreshToken);",
            accounts_js,
        )
        self.assertIn(
            "if (wantsToUpdateOutlookCredentials && (!data.client_id || !data.refresh_token))",
            accounts_js,
        )
        self.assertNotIn("if (!isImap && (!data.client_id || !data.refresh_token))", accounts_js)

    def test_collapsed_sidebar_hides_github_label_to_avoid_overlap(self):
        client = self.app.test_client()
        css = self._get_text(client, "/static/css/main.css")
        i18n_js = self._get_text(client, "/static/js/i18n.js")
        self.assertIn(".sidebar-collapsed .btn-github span { display: none; }", css)
        self.assertIn(".sidebar-collapsed .btn-github {", css)
        self.assertIn(".sidebar-collapsed #globalLanguageSwitcher.switcher-docked", i18n_js)

    def test_scroll_is_not_globally_locked_on_html_body(self):
        client = self.app.test_client()
        css = self._get_text(client, "/static/css/main.css")
        normalized = css.replace("\r\n", "\n")
        self.assertNotRegex(
            normalized,
            re.compile(r"html\\s*\\{[^}]*overflow:\\s*hidden;", re.MULTILINE),
        )
        self.assertNotRegex(
            normalized,
            re.compile(r"body\\s*\\{[^}]*overflow:\\s*hidden;", re.MULTILINE),
        )

    def test_watchtower_i18n_keys_present(self):
        """验证 Watchtower/Docker API 更新相关新增的 i18n 翻译键存在"""
        client = self.app.test_client()
        i18n_js = self._get_text(client, "/static/js/i18n.js")
        main_js = self._get_text(client, "/static/js/main.js")

        # i18n.js 中应包含新增的翻译条目
        self.assertIn(
            "'Watchtower đã kiểm tra xong, đang là phiên bản mới nhất': 'Watchtower check complete, already up to date'",
            i18n_js,
        )
        self.assertIn("'✅ Kết nối bình thường': '✅ Connection OK'", i18n_js)
        self.assertIn("'⏳ Đang kiểm tra…': '⏳ Testing...'", i18n_js)
        self.assertIn("'Cơ bản': 'Basic'", i18n_js)
        self.assertIn("'临时邮箱': 'Temp Mailboxes'", i18n_js)
        self.assertIn("'Bảo mật API': 'API Security'", i18n_js)
        self.assertIn("'Tự động hóa': 'Automation'", i18n_js)

        # main.js 中应使用 translateAppTextLocal 翻译 Watchtower 结果
        self.assertIn("translateAppTextLocal('✅ Kết nối bình thường')", main_js)
        self.assertIn("translateAppTextLocal('⏳ Đang kiểm tra…')", main_js)
