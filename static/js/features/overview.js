let __overviewBound = false;
const __overviewState = {
    activeTab: 'summary',
    cache: {},
    loading: {}
};

function ovT(text) {
    if (text === null || text === undefined || text === '') return '';
    if (typeof translateAppTextLocal === 'function') return translateAppTextLocal(text);
    if (window.translateAppText) return window.translateAppText(text);
    return String(text);
}

function ovLocale() {
    return (window.getCurrentUiLanguage && window.getCurrentUiLanguage() === 'en') ? 'en-US' : 'vi-VN';
}

function ovLabelValue(label, value) {
    return `${ovT(label)} ${value}`;
}

function initOverview() {
    const page = document.getElementById('page-dashboard');
    if (!page) return;
    syncOverviewStaticText();

    if (!__overviewBound) {
        document.querySelectorAll('.ov-tab').forEach((button) => {
            button.addEventListener('click', () => switchOverviewTab(button.dataset.tab || 'summary'));
        });

        const refreshBtn = document.getElementById('ov-refresh-btn');
        if (refreshBtn) {
            refreshBtn.addEventListener('click', refreshOverview);
        }

        window.addEventListener('ui-language-changed', () => {
            syncOverviewStaticText();
            updateOverviewRefreshTime();
            if (__overviewState.cache[__overviewState.activeTab]) {
                renderOverviewTab(__overviewState.activeTab, __overviewState.cache[__overviewState.activeTab]);
            }
        });

        window.addEventListener('overview-data-changed', (event) => {
            const detail = event && event.detail ? event.detail : {};
            invalidateOverviewCache(detail.tabs);

            const pageIsActive = !page.classList.contains('page-hidden');
            if (pageIsActive) {
                loadOverviewTab(__overviewState.activeTab || 'summary', true);
            }
        });
        __overviewBound = true;
    }

    const activeTab = __overviewState.activeTab || 'summary';
    switchOverviewTab(activeTab);
    loadOverviewTab(activeTab, true);
    updateOverviewRefreshTime();
}

function switchOverviewTab(tabId) {
    const targetTab = tabId || 'summary';
    __overviewState.activeTab = targetTab;

    document.querySelectorAll('.ov-tab').forEach((button) => {
        button.classList.toggle('active', button.dataset.tab === targetTab);
    });
    document.querySelectorAll('.ov-tab-pane').forEach((pane) => {
        pane.classList.toggle('active', pane.dataset.tab === targetTab);
    });

    if (__overviewState.cache[targetTab]) {
        renderOverviewTab(targetTab, __overviewState.cache[targetTab]);
        return;
    }
    loadOverviewTab(targetTab);
}

function refreshOverview() {
    invalidateOverviewCache();
    loadOverviewTab(__overviewState.activeTab || 'summary', true);
    updateOverviewRefreshTime();
}

function invalidateOverviewCache(tabIds) {
    const targets = Array.isArray(tabIds) && tabIds.length
        ? tabIds.map((item) => String(item || '').trim()).filter(Boolean)
        : Object.keys(__overviewState.cache);

    if (!targets.length) {
        __overviewState.cache = {};
        return;
    }

    targets.forEach((tabId) => {
        delete __overviewState.cache[tabId];
    });
}

async function loadOverviewTab(tabId, forceReload = false) {
    if (__overviewState.loading[tabId]) return;
    if (!forceReload && __overviewState.cache[tabId]) {
        renderOverviewTab(tabId, __overviewState.cache[tabId]);
        return;
    }

    const endpointMap = {
        summary: '/api/overview/summary',
        verification: '/api/overview/verification',
        'external-api': '/api/overview/external-api',
        pool: '/api/overview/pool',
        activity: '/api/overview/activity'
    };
    const endpoint = endpointMap[tabId];
    if (!endpoint) return;

    __overviewState.loading[tabId] = true;
    renderOverviewLoading(tabId);
    try {
        const response = await fetch(endpoint);
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }
        const data = await response.json();
        __overviewState.cache[tabId] = data || {};
        renderOverviewTab(tabId, data || {});
        updateOverviewRefreshTime();
    } catch (error) {
        renderOverviewError(tabId, error);
    } finally {
        __overviewState.loading[tabId] = false;
    }
}

function renderOverviewTab(tabId, data) {
    const renderers = {
        summary: renderOverviewSummary,
        verification: renderVerificationStats,
        'external-api': renderExternalApiStats,
        pool: renderPoolStats,
        activity: renderActivityStats
    };
    const renderer = renderers[tabId];
    if (renderer) renderer(data || {});
}

function renderOverviewLoading(tabId) {
    const container = getOverviewContainer(tabId);
    if (!container) return;
    container.innerHTML = `<div class="ov-empty">${esc(ovT('Đang tải…'))}</div>`;
}

function renderOverviewError(tabId) {
    const container = getOverviewContainer(tabId);
    if (!container) return;
    container.innerHTML = `<div class="ov-empty">${esc(ovT('Tải thất bại'))}</div>`;
}

function syncOverviewStaticText() {
    const textMap = {
        'ov-page-eyebrow': 'Bảng tổng quan kiểu kính mờ',
        'ov-page-badge': 'Giao diện thẻ tinh gọn',
        'ov-page-subtitle': 'Một bảng chung cho tài khoản, mã xác minh, API bên ngoài, kho email và hoạt động hệ thống',
        'ov-refresh-label': 'Làm mới gần nhất: '
    };
    Object.keys(textMap).forEach((id) => {
        const el = document.getElementById(id);
        if (el) {
            el.textContent = ovT(textMap[id]);
        }
    });

    const titleEl = document.getElementById('ov-page-title');
    if (titleEl) {
        titleEl.textContent = `📊 ${ovT('Tổng quan dữ liệu')}`;
    }

    const refreshBtn = document.getElementById('ov-refresh-btn');
    if (refreshBtn) {
        refreshBtn.textContent = `⟳ ${ovT('Làm mới')}`;
    }

    const tabLabels = {
        summary: 'Tổng quát',
        verification: 'Trích mã xác minh',
        'external-api': 'API bên ngoài',
        pool: 'Kho email',
        activity: 'Hoạt động hệ thống'
    };
    document.querySelectorAll('.ov-tab').forEach((button) => {
        const labelEl = button.querySelector('.ov-tab-label');
        const tabId = button.dataset.tab || '';
        if (labelEl && tabLabels[tabId]) {
            labelEl.textContent = ovT(tabLabels[tabId]);
        }
    });
}

function getOverviewContainer(tabId) {
    return document.getElementById(`ov-${tabId}-body`);
}

function renderOverviewSummary(data) {
    const container = getOverviewContainer('summary');
    if (!container) return;

    const accountStatus = data.account_status || {};
    const pool = data.pool_snapshot || {};
    const refresh = data.refresh_health || {};
    const kpi = data.kpi || {};

    container.innerHTML = `
        <div class="kpi-row">
            ${renderKpiCard('Tổng số tài khoản', formatNumber(accountStatus.total || 0), ovLabelValue('Đang hoạt động', formatNumber(accountStatus.active || 0)), 'kpi-primary', 'Xem nhanh quy mô kho tài khoản và tỷ lệ tài khoản đang thực sự hoạt động.')}
            ${renderKpiCard('Kho email khả dụng', formatNumber(pool.available || 0), ovLabelValue('Đang chiếm dụng', formatNumber(pool.in_use || 0)), 'kpi-success', 'Thẻ này hợp để theo dõi nguồn cung trực tiếp, tránh số khả dụng cạn đột ngột lúc cao điểm nhận.')}
            ${renderKpiCard('Trích mã xác minh hôm nay', formatNumber(kpi.verification_extracted || 0), ovLabelValue('Email tạm', formatNumber(kpi.temp_emails_active || 0)), 'kpi-accent', 'Dùng để đánh giá nhanh mức hoạt động thật của luồng xác minh hôm nay và phía email tạm có theo kịp không.')}
            ${renderKpiCard('Tỷ lệ làm mới thành công gần đây', formatPercent(refresh.success_rate_7d || 0), ovLabelValue('Thất bại', formatNumber(refresh.last_fail_count || 0)), 'kpi-warn', 'Khi thẻ này giảm liên tục, hãy ưu tiên kiểm tra tác vụ làm mới, thông tin đăng nhập và độ ổn định mạng.')}
        </div>
        <div class="two-col">
            ${renderDataCard({
                title: 'Phân bố trạng thái tài khoản',
                icon: '◔',
                badge: 'Trực tiếp',
                hoverNote: 'Theo dõi xem số làm mới và bất thường có tăng liên tục không, tránh để lỗi tồn đọng ở cấp tài khoản.',
                body: renderProgressBlock([
                    { label: 'Đang hoạt động', value: accountStatus.active || 0, total: accountStatus.total || 0, tone: 'jade' },
                    { label: 'Hết hạn', value: accountStatus.expired || 0, total: accountStatus.total || 0, tone: 'danger' },
                    { label: 'Chờ làm mới', value: accountStatus.pending_refresh || 0, total: accountStatus.total || 0, tone: 'warn' },
                    { label: 'Bất thường', value: accountStatus.error || 0, total: accountStatus.total || 0, tone: 'primary' }
                ])
            })}
            ${renderDataCard({
                title: 'Tổng quan nhanh kho email',
                icon: '◌',
                badge: 'Nguồn cung',
                hoverNote: 'Thẻ này hợp để đánh giá kho có khỏe không, nhất là cân bằng giữa khả dụng, chiếm dụng và chờ nguội.',
                body: renderProgressBlock([
                    { label: 'Khả dụng', value: pool.available || 0, total: pool.total || 0, tone: 'jade' },
                    { label: 'Đang chiếm dụng', value: pool.in_use || 0, total: pool.total || 0, tone: 'primary' },
                    { label: 'Đang chờ nguội', value: pool.cooldown || 0, total: pool.total || 0, tone: 'warn' },
                    { label: 'Đã dùng', value: pool.used || 0, total: pool.total || 0, tone: 'accent' }
                ])
            })}
            ${renderDataCard({
                title: 'Tình trạng làm mới',
                icon: '↻',
                badge: 'Tác vụ',
                hoverNote: 'Khi thời gian chạy và số thất bại cùng tăng, thường là luồng làm mới bắt đầu kém ổn định.',
                body: `
                    <div class="ov-kv"><span>${esc(ovT('Lần chạy gần nhất'))}</span><strong>${formatTime(refresh.last_run_at)}</strong></div>
                    <div class="ov-kv"><span>${esc(ovT('Số thành công gần nhất'))}</span><strong>${formatNumber(refresh.last_success_count || 0)}</strong></div>
                    <div class="ov-kv"><span>${esc(ovT('Số thất bại gần nhất'))}</span><strong>${formatNumber(refresh.last_fail_count || 0)}</strong></div>
                    <div class="ov-kv"><span>${esc(ovT('Thời gian chạy gần nhất'))}</span><strong>${formatDurationSeconds(refresh.last_duration_s || 0)}</strong></div>
                `
            })}
            ${renderDataCard({
                title: 'Số liệu nhanh hôm nay',
                icon: '✦',
                badge: 'Trong ngày',
                hoverNote: 'Số liệu tức thời của hôm nay, nên đối chiếu với đỉnh lưu lượng bên ngoài.',
                body: `
                    <div class="ov-kv"><span>${esc(ovT('Thư nhận hôm nay'))}</span><strong>${formatNumber(kpi.emails_received || 0)}</strong></div>
                    <div class="ov-kv"><span>${esc(ovT('Trích mã xác minh'))}</span><strong>${formatNumber(kpi.verification_extracted || 0)}</strong></div>
                    <div class="ov-kv"><span>${esc(ovT('Email tạm đang hoạt động'))}</span><strong>${formatNumber(kpi.temp_emails_active || 0)}</strong></div>
                `
            })}
        </div>
    `;
}

function renderVerificationStats(data) {
    const container = getOverviewContainer('verification');
    if (!container) return;

    const kpi = data.kpi || {};
    const channelStats = Array.isArray(data.channel_stats) ? data.channel_stats : [];
    const recent = Array.isArray(data.recent) ? data.recent : [];

    container.innerHTML = `
        <div class="kpi-row">
            ${renderKpiCard('Số lần trích xuất trong 7 ngày', formatNumber(kpi.total_count || 0), ovLabelValue('Thành công', formatNumber(kpi.success_count || 0)), 'kpi-primary', 'Cho biết thông lượng của luồng mã xác minh; khi dao động mạnh, hãy xem cùng lượt gọi ngoài và lượng thư nhận.')}
            ${renderKpiCard('Tỷ lệ thành công chung', formatPercent(kpi.success_rate || 0), ovLabelValue('Thất bại', formatNumber(kpi.fail_count || 0)), 'kpi-success', 'Nếu tỷ lệ thành công giảm nhanh, ưu tiên kiểm tra khả năng truy cập kênh, tỷ lệ khớp quy tắc và thông tin đăng nhập.')}
            ${renderKpiCard('Số lần AI dự phòng', formatNumber(kpi.ai_used_count || 0), ovLabelValue('Tỷ lệ AI thành công', formatPercent(kpi.ai_success_rate || 0)), 'kpi-warn', 'Cho thấy trích theo quy tắc có yếu đi và AI dự phòng có đang gánh chính không.')}
            ${renderKpiCard('Thời gian trung bình', formatDurationMs(kpi.avg_duration_ms || 0), `P95 ${formatDurationMs(kpi.p95_duration_ms || 0)}`, 'kpi-accent', 'Giá trị trung bình phản ánh cảm nhận chung, P95 hợp để bắt độ trễ đuôi.')}
        </div>
        <div class="two-col">
            ${renderDataCard({
                title: 'Tỷ lệ thành công theo kênh',
                icon: '◎',
                badge: 'Hiệu quả',
                hoverNote: 'Chênh lệch tỷ lệ thành công giữa các kênh càng lớn thì chiến lược định tuyến hoặc độ ổn định nguồn càng cần tinh chỉnh.',
                body: renderProgressBlock(channelStats.map((item) => ({
                    label: formatChannelLabel(item.label || item.channel || 'unknown'),
                    value: item.success_count || 0,
                    total: item.count || 0,
                    tone: 'jade',
                    suffix: `${formatPercent(item.success_rate || 0)} · ${formatNumber(item.count || 0)} ${ovT('lần')}`
                })))
            })}
            ${renderDataCard({
                title: 'Thời gian trung bình theo kênh',
                icon: '◷',
                badge: 'Hiệu năng',
                hoverNote: 'Nếu thời gian một kênh tăng mà tỷ lệ thành công không giảm, thường là đường truyền chậm chứ chưa hỏng.',
                body: renderProgressBlock(channelStats.map((item) => ({
                    label: formatChannelLabel(item.label || item.channel || 'unknown'),
                    value: item.avg_duration_ms || 0,
                    total: Math.max(...channelStats.map((row) => Number(row.avg_duration_ms || 0)), 1),
                    tone: 'accent',
                    suffix: formatDurationMs(item.avg_duration_ms || 0)
                })))
            })}
        </div>
        ${renderDataCard({
            title: 'Lượt trích xuất gần đây',
            icon: '⌁',
            badge: 'Chi tiết',
            hoverNote: 'Giúp xác nhận nhanh lỗi gần đây có dồn vào tài khoản, kênh hay loại kết quả nào không.',
            className: 'ov-mt',
            body: renderTable(
                ['Thời gian', 'Tài khoản', 'Kênh', 'Kết quả', 'Thời lượng', 'Trạng thái'],
                recent.map((item) => [
                    formatTime(item.started_at),
                    esc(item.account_email || '--'),
                    esc(formatChannelLabel(item.channel_label || item.channel || '--')),
                    esc(item.code_found || '--'),
                    formatDurationMs(item.duration_ms || 0),
                    renderResultBadge(item.result_type, item.error_code)
                ]),
                6
            )
        })}
    `;
}

function renderExternalApiStats(data) {
    const container = getOverviewContainer('external-api');
    if (!container) return;

    const kpi = data.kpi || {};
    const dailySeries = Array.isArray(data.daily_series) ? data.daily_series : [];
    const callerRank = Array.isArray(data.caller_rank) ? data.caller_rank : [];
    const byEndpoint = Array.isArray(data.by_endpoint) ? data.by_endpoint : [];

    container.innerHTML = `
        <div class="kpi-row">
            ${renderKpiCard('Lượt gọi hôm nay', formatNumber(kpi.today_calls || 0), ovLabelValue('7 ngày', formatNumber(kpi.week_calls || 0)), 'kpi-primary', 'Đo độ nóng tức thời của API bên ngoài trong ngày và mức lệch so với đường cơ sở 7 ngày.')}
            ${renderKpiCard('Biến động lượt gọi', formatPercent(kpi.today_vs_yesterday_rate || 0), 'So với hôm qua', 'kpi-accent', 'Giá trị dương là tăng, âm là giảm; nên đối chiếu với nhịp triển khai nghiệp vụ.')}
            ${renderKpiCard('Tỷ lệ thành công 7 ngày', formatPercent(kpi.success_rate || 0), ovLabelValue('Lỗi', formatNumber(kpi.error_count || 0)), 'kpi-success', 'Xem tỷ lệ thành công cùng số lỗi sẽ dễ phát hiện API lỗi cục bộ hơn.')}
            ${renderKpiCard('Bên gọi đang hoạt động', formatNumber(kpi.active_callers || 0), 'Có gọi trong 7 ngày qua', 'kpi-warn', 'Con số này càng tập trung thì càng phải cảnh giác một bên gọi kéo đỉnh tải của hệ thống.')}
        </div>
        <div class="two-col">
            ${renderDataCard({
                title: 'Xu hướng gọi trong 7 ngày',
                icon: '⌁',
                badge: 'Xu hướng',
                hoverNote: 'Rê chuột lên từng cột để xem lượt gọi theo ngày, tiện tìm đỉnh và điểm giảm.',
                body: `<div id="ov-external-chart"></div>`
            })}
            ${renderDataCard({
                title: 'Tỷ trọng theo API',
                icon: '◫',
                badge: 'Phân bố',
                hoverNote: 'Nếu một API chiếm tỷ trọng quá cao, thường là điểm vào nghiệp vụ đang dồn vào một chỗ.',
                body: renderProgressBlock(byEndpoint.map((item) => ({
                    label: item.endpoint || '--',
                    value: item.count || 0,
                    total: kpi.week_calls || 0,
                    tone: 'primary',
                    suffix: `${formatNumber(item.count || 0)} · ${formatPercent(item.rate || 0)}`
                })))
            })}
        </div>
            ${renderDataCard({
                title: 'Xếp hạng bên gọi',
                icon: '◉',
                badge: 'Xếp hạng',
                hoverNote: 'Dùng để nắm nguồn lưu lượng chính, nên xem cùng tỷ trọng API để đánh giá cơ cấu tải.',
                className: 'ov-mt',
                body: renderTable(
                ['Bên gọi', 'Hôm nay', '7 ngày', 'Tỷ lệ thành công', 'Lần gọi gần nhất'],
                callerRank.map((item) => [
                    esc(item.key_name || item.caller_id || '--'),
                    formatNumber(item.today_calls || 0),
                    formatNumber(item.week_calls || 0),
                    formatPercent(item.success_rate || 0),
                    esc(item.last_used_at || '--')
                ]),
                5
            )
        })}
    `;
    renderBarChart(document.getElementById('ov-external-chart'), dailySeries);
}

function renderPoolStats(data) {
    const container = getOverviewContainer('pool');
    if (!container) return;

    const kpi = data.kpi || {};
    const dist = data.operation_distribution || {};
    const recent = Array.isArray(data.recent_operations) ? data.recent_operations : [];
    const topProjects = Array.isArray(data.project_top5) ? data.project_top5 : [];

    container.innerHTML = `
        <div class="kpi-row">
            ${renderKpiCard('Tài khoản khả dụng', formatNumber(kpi.available || 0), ovLabelValue('Đang chiếm dụng', formatNumber(kpi.in_use || 0)), 'kpi-primary', 'So khả dụng với chiếm dụng để biết nhanh kho có đang bị rút cạn liên tục không.')}
            ${renderKpiCard('Đang chờ nguội', formatNumber(kpi.cooldown || 0), ovLabelValue('Đã dùng', formatNumber(kpi.used || 0)), 'kpi-warn', 'Chờ nguội cao nghĩa là quay vòng chậm, đã dùng cao nghĩa là kho tiêu hao nhanh.')}
            ${renderKpiCard('Lượt nhận trong 7 ngày', formatNumber(kpi.claim_count_7d || 0), ovLabelValue('Tỷ lệ hoàn tất', formatPercent(kpi.complete_success_rate || 0)), 'kpi-success', 'Nhận nhiều nhưng tỷ lệ hoàn tất thấp thì ưu tiên kiểm tra luồng hoàn tất tác vụ hoặc chất lượng sử dụng bên ngoài.')}
            ${renderKpiCard('Chiếm dụng lâu nhất', formatDurationSeconds(kpi.max_claimed_duration_s || 0), 'Đang chiếm dụng hiện tại', 'kpi-accent', 'Lâu không giải phóng thường là tác vụ bên ngoài bị kẹt, hãy theo dõi thẻ này.')}
        </div>
        <div class="two-col">
            ${renderDataCard({
                title: 'Phân bố thao tác',
                icon: '◑',
                badge: 'Kho',
                hoverNote: 'Tương quan giữa Claim, Complete, Release, Expire nói lên tình trạng vận hành kho rõ hơn từng con số riêng.',
                body: renderProgressBlock([
                    { label: 'Nhận', value: dist.claim || 0, total: totalValues(dist), tone: 'primary' },
                    { label: 'Hoàn tất', value: dist.complete || 0, total: totalValues(dist), tone: 'jade' },
                    { label: 'Giải phóng', value: dist.release || 0, total: totalValues(dist), tone: 'accent' },
                    { label: 'Thu hồi quá hạn', value: dist.expire || 0, total: totalValues(dist), tone: 'danger' }
                ])
            })}
            ${renderDataCard({
                title: 'Top 5 dự án',
                icon: '◈',
                badge: 'Dự án',
                hoverNote: 'Xem dự án nào dùng kho nhiều, và việc tái sử dụng có dồn vào ít dự án không.',
                body: renderTable(
                    ['Dự án', 'Số tài khoản', 'Số thành công', 'Tỷ lệ tái sử dụng'],
                    topProjects.map((item) => [
                        esc(item.project_key || '--'),
                        formatNumber(item.account_count || 0),
                        formatNumber(item.success_count || 0),
                        formatPercent(item.reuse_rate || 0)
                    ]),
                    4
                )
            })}
        </div>
        ${renderDataCard({
            title: 'Thao tác kho email gần đây',
            icon: '⌘',
            badge: 'Luân chuyển',
            hoverNote: 'Tiện để kiểm tra bằng mắt việc nhận, giải phóng, hoàn tất gần đây có đúng nhịp mong đợi không.',
            className: 'ov-mt',
            body: renderTable(
                ['Thời gian', 'Tài khoản', 'Hành động', 'Bên gọi', 'Dự án', 'Kết quả'],
                recent.map((item) => [
                    esc(item.time || '--'),
                    esc(item.account_email || '--'),
                    esc(formatPoolActionLabel(item.action || '--')),
                    esc(item.caller_id || '--'),
                    esc(item.project_key || '--'),
                    esc(formatTimelineStatus(item.result || '--'))
                ]),
                6
            )
        })}
    `;
}

function renderActivityStats(data) {
    const container = getOverviewContainer('activity');
    if (!container) return;

    const kpi = data.kpi || {};
    const notificationStats = data.notification_stats || {};
    const timeline = Array.isArray(data.timeline) ? data.timeline : [];

    container.innerHTML = `
        <div class="kpi-row">
            ${renderKpiCard('Thao tác kiểm tra 24h', formatNumber(kpi.audit_ops_24h || 0), 'Hoạt động hệ thống', 'kpi-primary', 'Thẻ này cho biết hệ thống có đột ngột hoạt động mạnh không, nhất là thao tác quản trị tăng bất thường.')}
            ${renderKpiCard('Thông báo đã gửi 24h', formatNumber(kpi.notification_total_24h || 0), 'Mọi kênh', 'kpi-success', 'Khi gửi nhiều mà tình trạng thông báo kém, thường là kênh phía sau bắt đầu chập chờn.')}
            ${renderKpiCard('Sự kiện trích xuất 24h', formatNumber(kpi.verification_events_24h || 0), 'Luồng mã xác minh', 'kpi-accent', 'Thẻ độ nóng hoạt động của phía mã xác minh, nên xem cùng tỷ lệ thành công.')}
        </div>
        <div class="two-col">
            ${renderDataCard({
                title: 'Tình trạng thông báo',
                icon: '✳',
                badge: 'Kênh',
                hoverNote: 'Nên xem đồng thời lượng gửi và tỷ lệ thành công để thấy nhanh kênh thông báo nào đang kéo lùi.',
                body: renderProgressBlock(Object.keys(notificationStats).map((channel) => ({
                    label: formatChannelLabel(channel),
                    value: notificationStats[channel].success_count || 0,
                    total: notificationStats[channel].count || 0,
                    tone: 'jade',
                    suffix: `${formatNumber(notificationStats[channel].count || 0)} · ${formatPercent(notificationStats[channel].success_rate || 0)}`
                })))
            })}
            ${renderDataCard({
                title: 'Hoạt động hệ thống gần đây',
                icon: '☰',
                badge: 'Dòng thời gian',
                hoverNote: 'Dòng cập nhật toàn cục, giúp biết nhanh hệ thống vừa có gì xảy ra.',
                body: `<div id="ov-activity-timeline"></div>`
            })}
        </div>
    `;
    renderTimeline(document.getElementById('ov-activity-timeline'), timeline);
}

function renderKpiCard(label, value, note, tone, hoverNote = '') {
    return `
        <div class="kpi-card ${tone || ''} ov-hover-card">
            ${renderHoverNote(hoverNote)}
            <div class="kpi-head">
                <span class="kpi-icon">${esc(pickToneGlyph(tone))}</span>
                <div class="kpi-label">${esc(ovT(label))}</div>
            </div>
            <div class="kpi-value">${esc(value)}</div>
            <div class="kpi-note">${esc(ovT(note))}</div>
        </div>
    `;
}

function renderDataCard(options) {
    const config = options || {};
    return `
        <div class="data-card ov-hover-card ${esc(config.className || '')}">
            ${renderHoverNote(config.hoverNote)}
            <div class="data-card-header">
                <div class="ov-card-header-main">
                    <span class="ov-card-icon">${esc(config.icon || '◌')}</span>
                    <span class="ov-card-title">${esc(ovT(config.title || ''))}</span>
                </div>
                ${config.badge ? `<span class="ov-card-badge">${esc(ovT(config.badge))}</span>` : ''}
            </div>
            <div class="data-card-body">${config.body || ''}</div>
        </div>
    `;
}

function renderHoverNote(text) {
    if (!text) return '';
    return `<div class="ov-hover-note">${esc(ovT(text))}</div>`;
}

function renderProgressBlock(items) {
    const safeItems = Array.isArray(items) ? items.filter(Boolean) : [];
    if (!safeItems.length) {
        return `<div class="ov-empty">${esc(ovT('Chưa có dữ liệu'))}</div>`;
    }
    return safeItems.map((item) => {
        const total = Number(item.total || 0);
        const value = Number(item.value || 0);
        const percent = total > 0 ? Math.max(0, Math.min(100, (value / total) * 100)) : 0;
        const suffix = item.suffix || `${formatNumber(value)} / ${formatNumber(total)}`;
        return `
            <div class="prog-row">
                <div class="prog-label">
                    <span class="prog-name">${esc(ovT(item.label || '--'))}</span>
                    <span class="prog-val">${esc(suffix)}</span>
                </div>
                <div class="prog-track"><div class="prog-fill ${esc(item.tone || 'primary')}" style="width:${percent}%"></div></div>
            </div>
        `;
    }).join('');
}

function renderTable(headers, rows, colCount) {
    if (!rows || !rows.length) {
        return `<div class="ov-empty">${esc(ovT('Chưa có dữ liệu'))}</div>`;
    }
    return `
        <div class="data-table-shell">
            <table class="data-table">
                <thead><tr>${headers.map((header) => `<th>${esc(ovT(header))}</th>`).join('')}</tr></thead>
                <tbody>
                    ${rows.map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}
                </tbody>
            </table>
        </div>
    `;
}

function renderBarChart(container, data) {
    if (!container) return;
    const series = Array.isArray(data) ? data : [];
    if (!series.length) {
        container.innerHTML = `<div class="ov-empty">${esc(ovT('Chưa có dữ liệu'))}</div>`;
        return;
    }
    const maxValue = Math.max(...series.map((item) => Number(item.count || 0)), 1);
    container.innerHTML = `
        <div class="bar-chart">
            ${series.map((item) => {
                const count = Number(item.count || 0);
                const height = Math.max((count / maxValue) * 100, count > 0 ? 6 : 2);
                return `
                    <div class="bar-item">
                        <div class="bar-popover">${esc(item.date || '--')} · ${formatNumber(count)} ${esc(ovT('lần'))}</div>
                        <div class="bar-col" style="height:${height}%"></div>
                        <div class="bar-value">${formatNumber(count)}</div>
                        <div class="bar-label">${esc((item.date || '').slice(5) || '--')}</div>
                    </div>
                `;
            }).join('')}
        </div>
    `;
}

function renderTimeline(container, events) {
    if (!container) return;
    const items = Array.isArray(events) ? events : [];
    if (!items.length) {
        container.innerHTML = `<div class="ov-empty">${esc(ovT('Chưa có dữ liệu'))}</div>`;
        return;
    }
    container.innerHTML = `
        <div class="timeline">
            ${items.map((item) => `
                <div class="tl-item">
                    <div class="tl-icon">${pickTimelineIcon(item.action)}</div>
                    <div class="tl-content">
                        <div class="tl-title">${esc(formatTimelineAction(item.action || '--'))}</div>
                        <div class="tl-meta">${esc(item.time || '--')} · ${esc(formatTimelineStatus(item.status || '--'))}</div>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

function renderResultBadge(resultType, errorCode) {
    if (resultType === 'code' || resultType === 'link') {
        return `<span class="badge-pill badge-success">${esc(ovT('Thành công'))}</span>`;
    }
    return `<span class="badge-pill badge-danger">${esc(errorCode || ovT('Thất bại'))}</span>`;
}

function formatNumber(value) {
    return Number(value || 0).toLocaleString(ovLocale());
}

function formatPercent(value) {
    return `${(Number(value || 0) * 100).toFixed(1)}%`;
}

function formatDurationMs(value) {
    const ms = Number(value || 0);
    if (ms >= 1000) return `${(ms / 1000).toFixed(1)}s`;
    return `${ms}ms`;
}

function formatDurationSeconds(value) {
    const seconds = Number(value || 0);
    if (seconds >= 3600) return `${(seconds / 3600).toFixed(1)}h`;
    if (seconds >= 60) return `${(seconds / 60).toFixed(1)}m`;
    return `${seconds}s`;
}

function formatTime(value) {
    if (value === null || value === undefined || value === '') return '--';
    if (typeof value === 'number') {
        try {
            return new Date(value * 1000).toLocaleString(ovLocale(), { hour12: false });
        } catch (error) {
            return String(value);
        }
    }
    return String(value);
}

function esc(value) {
    if (typeof escapeHtml === 'function') {
        return escapeHtml(String(value === null || value === undefined ? '' : value));
    }
    return String(value === null || value === undefined ? '' : value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function totalValues(values) {
    return Object.keys(values || {}).reduce((sum, key) => sum + Number(values[key] || 0), 0);
}

function formatChannelLabel(value) {
    const raw = String(value || '').trim();
    const normalized = raw.toLowerCase();
    const mapped = {
        unknown: 'Kênh không xác định',
        'graph inbox': 'Hộp thư đến (Graph)',
        'graph junk': 'Thư rác (Graph)',
        'imap new': 'Luồng IMAP mới',
        'imap old': 'Luồng IMAP cũ',
        'temp mail': 'Kênh email tạm',
        'ai fallback': 'Kênh AI dự phòng',
        graph: 'Kênh Graph',
        imap: 'Kênh IMAP',
        telegram: 'Telegram',
        email: 'Email',
        webhook: 'Webhook',
        graph_inbox: 'Hộp thư đến (Graph)',
        graph_junk: 'Thư rác (Graph)',
        imap_new: 'Luồng IMAP mới',
        imap_old: 'Luồng IMAP cũ',
        temp_mail: 'Kênh email tạm',
        ai_fallback: 'Kênh AI dự phòng',
        graph_delta: 'Kênh Graph',
        imap_ssl: 'Kênh IMAP'
    };
    return ovT(mapped[normalized] || raw || '--');
}

function formatTimelineAction(value) {
    const raw = String(value || '').trim();
    const normalized = raw.toLowerCase();
    if (normalized === 'verification_extract') {
        return ovT('Sự kiện trích mã xác minh');
    }
    if (normalized.startsWith('notification:')) {
        const channel = raw.includes(':') ? raw.slice(raw.indexOf(':') + 1) : '';
        return ovT(`Thông báo: ${formatChannelLabel(channel)}`);
    }
    return ovT(raw || '--');
}

function formatTimelineStatus(value) {
    const raw = String(value || '').trim();
    const normalized = raw.toLowerCase();
    const mapped = {
        success: 'Thành công',
        successful: 'Thành công',
        sent: 'Đã gửi',
        ok: 'Bình thường',
        failed: 'Thất bại',
        error: 'Thất bại',
        fail: 'Thất bại'
    };
    return ovT(mapped[normalized] || raw || '--');
}

function formatPoolActionLabel(value) {
    const raw = String(value || '').trim();
    const normalized = raw.toLowerCase();
    const mapped = {
        claim: 'Nhận',
        complete: 'Hoàn tất',
        release: 'Giải phóng',
        expire: 'Thu hồi quá hạn'
    };
    return ovT(mapped[normalized] || raw || '--');
}

function pickTimelineIcon(action) {
    const text = String(action || '').toLowerCase();
    if (text.includes('verification')) return '🔑';
    if (text.includes('notification')) return '📣';
    if (text.includes('external')) return '🌐';
    if (text.includes('pool') || text.includes('claim') || text.includes('release') || text.includes('complete')) return '🎱';
    return '📋';
}

function pickToneGlyph(tone) {
    const key = String(tone || '').toLowerCase();
    if (key.includes('success')) return '◉';
    if (key.includes('accent')) return '✦';
    if (key.includes('warn')) return '◔';
    if (key.includes('danger')) return '◆';
    return '◎';
}

function updateOverviewRefreshTime() {
    const el = document.getElementById('ov-last-refresh');
    if (el) {
        el.textContent = new Date().toLocaleString(ovLocale(), { hour12: false });
    }
}

window.notifyOverviewDataChanged = function notifyOverviewDataChanged(tabIds, reason) {
    window.dispatchEvent(new CustomEvent('overview-data-changed', {
        detail: {
            tabs: Array.isArray(tabIds) ? tabIds : [],
            reason: reason || ''
        }
    }));
};
