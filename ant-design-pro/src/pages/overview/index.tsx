import {
  PageContainer,
  ProCard,
  StatisticCard,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import {
  Alert,
  Button,
  Col,
  Empty,
  Progress,
  Row,
  Space,
  Table,
  Tabs,
  Tag,
  Typography,
} from 'antd';
import React, { useMemo, useState } from 'react';
import {
  fetchOverviewActivity,
  fetchOverviewExternalApi,
  fetchOverviewPerformance,
  fetchOverviewPool,
  fetchOverviewSummary,
  fetchOverviewVerification,
  type OverviewActivity,
  type OverviewExternalApi,
  type OverviewPool,
  type OverviewSummary,
  type OverviewVerification,
} from '@/services/outlook/overview';
import PerformancePane from './PerformancePane';
import {
  channelLabel,
  formatDurationMs,
  formatDurationSeconds,
  formatNumber,
  formatPercent,
  formatTime,
} from './utils';
import { history, useIntl } from '@umijs/max';

type TabKey =
  | 'summary'
  | 'verification'
  | 'external-api'
  | 'pool'
  | 'performance'
  | 'activity';

const TAB_KEYS = new Set<TabKey>([
  'summary',
  'verification',
  'external-api',
  'pool',
  'performance',
  'activity',
]);

function getInitialTab(): TabKey {
  const requested = new URLSearchParams(history.location.search).get('tab') as
    | TabKey
    | null;
  return requested && TAB_KEYS.has(requested) ? requested : 'summary';
}

function ProgressList({
  items,
}: {
  items: Array<{
    label: string;
    value: number;
    total: number;
    suffix?: string;
    status?: 'success' | 'exception' | 'normal' | 'active';
  }>;
}) {
  if (!items.length) {
    return <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Chưa có dữ liệu" />;
  }
  return (
    <Space direction="vertical" style={{ width: '100%' }} size={12}>
      {items.map((item) => {
        const percent =
          item.total > 0
            ? Math.min(100, Math.round((item.value / item.total) * 100))
            : 0;
        return (
          <div key={item.label}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginBottom: 4,
              }}
            >
              <Typography.Text>{item.label}</Typography.Text>
              <Typography.Text type="secondary">
                {item.suffix ||
                  `${formatNumber(item.value)} / ${formatNumber(item.total)}`}
              </Typography.Text>
            </div>
            <Progress
              percent={percent}
              size="small"
              status={item.status || 'active'}
              showInfo={false}
            />
          </div>
        );
      })}
    </Space>
  );
}

const SummaryPane: React.FC<{ data?: OverviewSummary; loading: boolean }> = ({
  data,
  loading,
}) => {
  const account = data?.account_status || {};
  const pool = data?.pool_snapshot || {};
  const refresh = data?.refresh_health || {};
  const kpi = data?.kpi || {};

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Tổng số tài khoản',
              value: account.total || 0,
              description: `Đang hoạt động ${formatNumber(account.active || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Kho email khả dụng',
              value: pool.available || 0,
              description: `Đang chiếm dụng ${formatNumber(pool.in_use || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Trích mã xác minh hôm nay',
              value: kpi.verification_extracted || 0,
              description: `Email tạm ${formatNumber(kpi.temp_emails_active || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Tỷ lệ làm mới thành công gần đây',
              value: formatPercent(refresh.success_rate_7d || 0),
              description: `Thất bại ${formatNumber(refresh.last_fail_count || 0)}`,
            }}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <ProCard title="Phân bố trạng thái tài khoản" variant="outlined" loading={loading}>
            <ProgressList
              items={[
                {
                  label: 'Đang hoạt động',
                  value: account.active || 0,
                  total: account.total || 0,
                  status: 'success',
                },
                {
                  label: 'Hết hạn',
                  value: account.expired || 0,
                  total: account.total || 0,
                  status: 'exception',
                },
                {
                  label: 'Chờ làm mới',
                  value: account.pending_refresh || 0,
                  total: account.total || 0,
                },
                {
                  label: 'Bất thường',
                  value: account.error || 0,
                  total: account.total || 0,
                  status: 'exception',
                },
              ]}
            />
          </ProCard>
        </Col>
        <Col xs={24} md={12}>
          <ProCard title="Tổng quan nhanh kho email" variant="outlined" loading={loading}>
            <ProgressList
              items={[
                {
                  label: 'Khả dụng',
                  value: pool.available || 0,
                  total: pool.total || 0,
                  status: 'success',
                },
                {
                  label: 'Đang chiếm dụng',
                  value: pool.in_use || 0,
                  total: pool.total || 0,
                },
                {
                  label: 'Đang chờ nguội',
                  value: pool.cooldown || 0,
                  total: pool.total || 0,
                },
                {
                  label: 'Đã dùng',
                  value: pool.used || 0,
                  total: pool.total || 0,
                },
              ]}
            />
          </ProCard>
        </Col>
        <Col xs={24} md={12}>
          <ProCard title="Tình trạng làm mới" variant="outlined" loading={loading}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div className="ov-kv">
                Lần chạy gần nhất: <strong>{formatTime(refresh.last_run_at)}</strong>
              </div>
              <div>
                Số thành công gần nhất: 
                <strong>{formatNumber(refresh.last_success_count || 0)}</strong>
              </div>
              <div>
                Số thất bại gần nhất: 
                <strong>{formatNumber(refresh.last_fail_count || 0)}</strong>
              </div>
              <div>
                Thời gian chạy gần nhất: 
                <strong>
                  {formatDurationSeconds(refresh.last_duration_s || 0)}
                </strong>
              </div>
            </Space>
          </ProCard>
        </Col>
        <Col xs={24} md={12}>
          <ProCard title="Tổng quan hôm nay" variant="outlined" loading={loading}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>
                Thư nhận hôm nay: 
                <strong>{formatNumber(kpi.emails_received || 0)}</strong>
              </div>
              <div>
                Lượt trích mã xác minh: 
                <strong>
                  {formatNumber(kpi.verification_extracted || 0)}
                </strong>
              </div>
              <div>
                Email tạm đang hoạt động: 
                <strong>{formatNumber(kpi.temp_emails_active || 0)}</strong>
              </div>
            </Space>
          </ProCard>
        </Col>
      </Row>
    </Space>
  );
};

const VerificationPane: React.FC<{
  data?: OverviewVerification;
  loading: boolean;
}> = ({ data, loading }) => {
  const kpi = data?.kpi || {};
  const channels = data?.channel_stats || [];
  const recent = data?.recent || [];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Số lần trích xuất trong 7 ngày',
              value: kpi.total_count || 0,
              description: `Thành công ${formatNumber(kpi.success_count || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Tỷ lệ thành công chung',
              value: formatPercent(kpi.success_rate || 0),
              description: `Thất bại ${formatNumber(kpi.fail_count || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Số lần AI dự phòng',
              value: kpi.ai_used_count || 0,
              description: `Tỷ lệ AI thành công ${formatPercent(kpi.ai_success_rate || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Thời gian trung bình',
              value: formatDurationMs(kpi.avg_duration_ms || 0),
              description: `P95 ${formatDurationMs(kpi.p95_duration_ms || 0)}`,
            }}
          />
        </Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <ProCard title="Tỷ lệ thành công theo kênh" variant="outlined" loading={loading}>
            <ProgressList
              items={channels.map((item) => ({
                label: channelLabel(item.channel, item.label),
                value: item.success_count || 0,
                total: item.count || 0,
                suffix: `${formatPercent(item.success_rate || 0)} · ${formatNumber(item.count || 0)} lần`,
              }))}
            />
          </ProCard>
        </Col>
        <Col xs={24} md={12}>
          <ProCard title="Thời gian trung bình theo kênh" variant="outlined" loading={loading}>
            <ProgressList
              items={channels.map((item) => {
                const max = Math.max(
                  ...channels.map((row) => Number(row.avg_duration_ms || 0)),
                  1,
                );
                return {
                  label: channelLabel(item.channel, item.label),
                  value: item.avg_duration_ms || 0,
                  total: max,
                  suffix: formatDurationMs(item.avg_duration_ms || 0),
                };
              })}
            />
          </ProCard>
        </Col>
      </Row>
      <ProCard title="Lượt trích xuất gần đây" variant="outlined" loading={loading}>
        <Table
          size="small"
          rowKey={(_, index) => String(index)}
          pagination={false}
          dataSource={recent}
          locale={{ emptyText: 'Chưa có bản ghi' }}
          columns={[
            {
              title: 'Thời gian',
              dataIndex: 'started_at',
              render: (v) => formatTime(v),
            },
            {
              title: 'Tài khoản',
              dataIndex: 'account_email',
              render: (v) => v || '--',
            },
            {
              title: 'Kênh',
              render: (_, row) =>
                channelLabel(row.channel, row.channel_label),
            },
            {
              title: 'Kết quả',
              dataIndex: 'code_found',
              render: (v) => v || '--',
            },
            {
              title: 'Thời lượng',
              dataIndex: 'duration_ms',
              render: (v) => formatDurationMs(v),
            },
            {
              title: 'Trạng thái',
              dataIndex: 'result_type',
              render: (v, row) => (
                <Tag color={v && v !== 'none' ? 'success' : 'error'}>
                  {v || row.error_code || 'none'}
                </Tag>
              ),
            },
          ]}
        />
      </ProCard>
    </Space>
  );
};

const ExternalApiPane: React.FC<{
  data?: OverviewExternalApi;
  loading: boolean;
}> = ({ data, loading }) => {
  const kpi = data?.kpi || {};
  const byEndpoint = data?.by_endpoint || [];
  const callerRank = data?.caller_rank || [];
  const daily = data?.daily_series || [];
  const maxDaily = Math.max(...daily.map((d) => Number(d.count || 0)), 1);

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Lượt gọi hôm nay',
              value: kpi.today_calls || 0,
              description: `7 ngày: ${formatNumber(kpi.week_calls || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Biến động lượt gọi',
              value: formatPercent(kpi.today_vs_yesterday_rate || 0),
              description: 'So với hôm qua',
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Tỷ lệ thành công 7 ngày',
              value: formatPercent(kpi.success_rate || 0),
              description: `Lỗi ${formatNumber(kpi.error_count || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Bên gọi đang hoạt động',
              value: kpi.active_callers || 0,
              description: 'Có gọi trong 7 ngày qua',
            }}
          />
        </Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <ProCard title="Xu hướng gọi trong 7 ngày" variant="outlined" loading={loading}>
            {daily.length ? (
              <Space direction="vertical" style={{ width: '100%' }}>
                {daily.map((item) => (
                  <div key={String(item.date)}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                      }}
                    >
                      <span>{item.date || '--'}</span>
                      <span>{formatNumber(item.count || 0)}</span>
                    </div>
                    <Progress
                      percent={Math.round(
                        ((item.count || 0) / maxDaily) * 100,
                      )}
                      showInfo={false}
                      size="small"
                    />
                  </div>
                ))}
              </Space>
            ) : (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} />
            )}
          </ProCard>
        </Col>
        <Col xs={24} md={12}>
          <ProCard title="Tỷ trọng theo API" variant="outlined" loading={loading}>
            <ProgressList
              items={byEndpoint.map((item) => ({
                label: item.endpoint || '--',
                value: item.count || 0,
                total: kpi.week_calls || 0,
                suffix: `${formatNumber(item.count || 0)} · ${formatPercent(item.rate || 0)}`,
              }))}
            />
          </ProCard>
        </Col>
      </Row>
      <ProCard title="Xếp hạng bên gọi" variant="outlined" loading={loading}>
        <Table
          size="small"
          rowKey={(_, i) => String(i)}
          pagination={false}
          dataSource={callerRank}
          locale={{ emptyText: 'Chưa có bên gọi' }}
          columns={[
            {
              title: 'Bên gọi',
              render: (_, row) => row.key_name || row.caller_id || '--',
            },
            {
              title: 'Hôm nay',
              dataIndex: 'today_calls',
              render: (v) => formatNumber(v || 0),
            },
            {
              title: '7 ngày:',
              dataIndex: 'week_calls',
              render: (v) => formatNumber(v || 0),
            },
            {
              title: 'Tỷ lệ thành công',
              dataIndex: 'success_rate',
              render: (v) => formatPercent(v || 0),
            },
            {
              title: 'Lần gọi gần nhất',
              dataIndex: 'last_used_at',
              render: (v) => v || '--',
            },
          ]}
        />
      </ProCard>
    </Space>
  );
};

const PoolPane: React.FC<{ data?: OverviewPool; loading: boolean }> = ({
  data,
  loading,
}) => {
  const kpi = data?.kpi || {};
  const dist = data?.operation_distribution || {};
  const distTotal = Object.values(dist).reduce(
    (sum, n) => sum + Number(n || 0),
    0,
  );
  const topProjects = data?.project_top5 || [];
  const recent = data?.recent_operations || [];

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Tài khoản khả dụng',
              value: kpi.available || 0,
              description: `Đang chiếm dụng ${formatNumber(kpi.in_use || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Đang chờ nguội',
              value: kpi.cooldown || 0,
              description: `Đã dùng ${formatNumber(kpi.used || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Lượt nhận trong 7 ngày',
              value: kpi.claim_count_7d || 0,
              description: `Tỷ lệ hoàn tất ${formatPercent(kpi.complete_success_rate || 0)}`,
            }}
          />
        </Col>
        <Col xs={24} sm={12} md={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Chiếm dụng lâu nhất',
              value: formatDurationSeconds(kpi.max_claimed_duration_s || 0),
              description: 'Đang chiếm dụng hiện tại',
            }}
          />
        </Col>
      </Row>
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <ProCard title="Phân bố thao tác" variant="outlined" loading={loading}>
            <ProgressList
              items={[
                {
                  label: 'Nhận',
                  value: dist.claim || 0,
                  total: distTotal,
                },
                {
                  label: 'Hoàn tất',
                  value: dist.complete || 0,
                  total: distTotal,
                  status: 'success',
                },
                {
                  label: 'Giải phóng',
                  value: dist.release || 0,
                  total: distTotal,
                },
                {
                  label: 'Thu hồi quá hạn',
                  value: dist.expire || 0,
                  total: distTotal,
                  status: 'exception',
                },
              ]}
            />
          </ProCard>
        </Col>
        <Col xs={24} md={12}>
          <ProCard title="Top 5 dự án" variant="outlined" loading={loading}>
            <Table
              size="small"
              pagination={false}
              rowKey={(_, i) => String(i)}
              dataSource={topProjects}
              locale={{ emptyText: 'Chưa có dự án' }}
              columns={[
                {
                  title: 'Dự án',
                  dataIndex: 'project_key',
                  render: (v) => v || '--',
                },
                {
                  title: 'Số tài khoản',
                  dataIndex: 'account_count',
                  render: (v) => formatNumber(v || 0),
                },
                {
                  title: 'Số thành công',
                  dataIndex: 'success_count',
                  render: (v) => formatNumber(v || 0),
                },
                {
                  title: 'Tỷ lệ tái sử dụng',
                  dataIndex: 'reuse_rate',
                  render: (v) => formatPercent(v || 0),
                },
              ]}
            />
          </ProCard>
        </Col>
      </Row>
      <ProCard title="Thao tác kho email gần đây" variant="outlined" loading={loading}>
        <Table
          size="small"
          pagination={false}
          rowKey={(_, i) => String(i)}
          dataSource={recent}
          locale={{ emptyText: 'Chưa có thao tác' }}
          columns={Object.keys(recent[0] || { action: 1, created_at: 1 }).map(
            (key) => ({
              title: key,
              dataIndex: key,
              render: (v: any) =>
                typeof v === 'object' ? JSON.stringify(v) : String(v ?? '--'),
            }),
          )}
        />
      </ProCard>
    </Space>
  );
};

const ACTIVITY_KPI_LABELS: Record<string, string> = {
  audit_ops_24h: 'Thao tác kiểm tra (24h)',
  notification_total_24h: 'Thông báo đã đẩy (24h)',
  verification_events_24h: 'Trích mã xác minh (24h)',
};

const ActivityPane: React.FC<{
  data?: OverviewActivity;
  loading: boolean;
}> = ({ data, loading }) => {
  // 后端契约: kpi + notification_stats + op_type_dist + timeline（兼容 recent/items/by_action）
  const timeline = (data?.timeline || data?.recent || data?.items || []) as Array<
    Record<string, any>
  >;
  const opRows = (data?.op_type_dist || data?.by_action || []) as Array<
    Record<string, any>
  >;
  const notificationRows = Object.entries(data?.notification_stats || {}).map(
    ([channel, stats]) => ({ channel, ...((stats || {}) as Record<string, any>) }),
  );
  const kpiEntries = Object.entries(data?.kpi || {});

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      {kpiEntries.length ? (
        <Row gutter={[16, 16]}>
          {kpiEntries.slice(0, 4).map(([key, value]) => (
            <Col xs={24} sm={12} md={6} key={key}>
              <StatisticCard
                loading={loading}
                statistic={{
                  title: ACTIVITY_KPI_LABELS[key] || key,
                  value:
                    typeof value === 'number'
                      ? value
                      : String(value ?? '--'),
                }}
              />
            </Col>
          ))}
        </Row>
      ) : null}
      <Row gutter={[16, 16]}>
        <Col xs={24} md={12}>
          <ProCard title="Đẩy thông báo" loading={loading}>
            <Table
              size="small"
              pagination={false}
              rowKey="channel"
              dataSource={notificationRows}
              locale={{ emptyText: 'Chưa có dữ liệu thông báo' }}
              columns={[
                { title: 'Kênh', dataIndex: 'channel', render: (v) => channelLabel(v) },
                { title: 'Tổng số', dataIndex: 'count', render: (v) => formatNumber(v || 0) },
                {
                  title: 'Thành công',
                  dataIndex: 'success_count',
                  render: (v) => formatNumber(v || 0),
                },
                {
                  title: 'Tỷ lệ thành công',
                  dataIndex: 'success_rate',
                  render: (v) => formatPercent(v || 0),
                },
              ]}
            />
          </ProCard>
        </Col>
        <Col xs={24} md={12}>
          <ProCard title="Phân bố loại thao tác" loading={loading}>
            <Table
              size="small"
              pagination={false}
              rowKey={(row, i) => String(row.action_group || row.action || i)}
              dataSource={opRows}
              locale={{ emptyText: 'Chưa có dữ liệu thao tác' }}
              columns={[
                {
                  title: 'Loại',
                  dataIndex: 'action_group',
                  render: (_, row) => row.action_group || row.action || '--',
                },
                { title: 'Số lượng', dataIndex: 'count', render: (v) => formatNumber(v || 0) },
              ]}
            />
          </ProCard>
        </Col>
      </Row>
      <ProCard title="Dòng thời gian hoạt động hệ thống" variant="outlined" loading={loading}>
        {timeline.length ? (
          <Table
            size="small"
            pagination={{ pageSize: 20, hideOnSinglePage: true }}
            rowKey={(row, i) => String(row.time || i)}
            dataSource={timeline}
            columns={[
              { title: 'Thời gian', dataIndex: 'time', width: 180, render: (v) => formatTime(v) },
              { title: 'Hành động', dataIndex: 'action', ellipsis: true, render: (v) => v || '--' },
              {
                title: 'Trạng thái',
                dataIndex: 'status',
                width: 100,
                render: (v) => {
                  const status = String(v || '').toLowerCase();
                  const color =
                    status === 'success' || status === 'sent' || status === 'ok'
                      ? 'success'
                      : status === 'failed' || status === 'error'
                        ? 'error'
                        : 'default';
                  return <Tag color={color}>{v || '--'}</Tag>;
                },
              },
              { title: 'Tài nguyên', dataIndex: 'resource_type', width: 120, render: (v) => v || '--' },
              { title: 'Người thao tác', dataIndex: 'operator', render: (v) => v || '--' },
              {
                title: 'Kênh',
                dataIndex: 'channel',
                render: (v) => (v ? channelLabel(v) : '--'),
              },
              {
                title: 'Mã xác minh',
                dataIndex: 'code_found',
                render: (v) => (v != null && v !== '' ? String(v) : '--'),
              },
              {
                title: 'Thời lượng',
                dataIndex: 'duration_ms',
                render: (v) => (v ? formatDurationMs(Number(v)) : '--'),
              },
            ]}
          />
        ) : (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description={loading ? 'Đang tải…' : 'Chưa có dữ liệu hoạt động'}
          />
        )}
      </ProCard>
    </Space>
  );
};

const OverviewPage: React.FC = () => {
  const intl = useIntl();
  const [activeTab, setActiveTab] = useState<TabKey>(getInitialTab);

  const summaryQuery = useQuery({
    queryKey: ['overview', 'summary'],
    queryFn: fetchOverviewSummary,
    enabled: activeTab === 'summary',
  });
  const verificationQuery = useQuery({
    queryKey: ['overview', 'verification'],
    queryFn: fetchOverviewVerification,
    enabled: activeTab === 'verification',
  });
  const externalQuery = useQuery({
    queryKey: ['overview', 'external-api'],
    queryFn: fetchOverviewExternalApi,
    enabled: activeTab === 'external-api',
  });
  const poolQuery = useQuery({
    queryKey: ['overview', 'pool'],
    queryFn: fetchOverviewPool,
    enabled: activeTab === 'pool',
  });
  const activityQuery = useQuery({
    queryKey: ['overview', 'activity'],
    queryFn: fetchOverviewActivity,
    enabled: activeTab === 'activity',
  });
  const performanceQuery = useQuery({
    queryKey: ['overview', 'performance'],
    queryFn: fetchOverviewPerformance,
    enabled: activeTab === 'performance',
    refetchInterval: activeTab === 'performance' ? 30_000 : false,
  });

  const activeMeta = useMemo(() => {
    const map: Record<
      TabKey,
      {
        error: unknown;
        isFetching: boolean;
        dataUpdatedAt: number;
        refetch: () => void;
      }
    > = {
      summary: {
        error: summaryQuery.error,
        isFetching: summaryQuery.isFetching,
        dataUpdatedAt: summaryQuery.dataUpdatedAt,
        refetch: () => {
          void summaryQuery.refetch();
        },
      },
      verification: {
        error: verificationQuery.error,
        isFetching: verificationQuery.isFetching,
        dataUpdatedAt: verificationQuery.dataUpdatedAt,
        refetch: () => {
          void verificationQuery.refetch();
        },
      },
      'external-api': {
        error: externalQuery.error,
        isFetching: externalQuery.isFetching,
        dataUpdatedAt: externalQuery.dataUpdatedAt,
        refetch: () => {
          void externalQuery.refetch();
        },
      },
      pool: {
        error: poolQuery.error,
        isFetching: poolQuery.isFetching,
        dataUpdatedAt: poolQuery.dataUpdatedAt,
        refetch: () => {
          void poolQuery.refetch();
        },
      },
      activity: {
        error: activityQuery.error,
        isFetching: activityQuery.isFetching,
        dataUpdatedAt: activityQuery.dataUpdatedAt,
        refetch: () => {
          void activityQuery.refetch();
        },
      },
      performance: {
        error: performanceQuery.error,
        isFetching: performanceQuery.isFetching,
        dataUpdatedAt: performanceQuery.dataUpdatedAt,
        refetch: () => {
          void performanceQuery.refetch();
        },
      },
    };
    return map[activeTab];
  }, [
    activeTab,
    summaryQuery.error,
    summaryQuery.isFetching,
    summaryQuery.dataUpdatedAt,
    summaryQuery.refetch,
    verificationQuery.error,
    verificationQuery.isFetching,
    verificationQuery.dataUpdatedAt,
    verificationQuery.refetch,
    externalQuery.error,
    externalQuery.isFetching,
    externalQuery.dataUpdatedAt,
    externalQuery.refetch,
    poolQuery.error,
    poolQuery.isFetching,
    poolQuery.dataUpdatedAt,
    poolQuery.refetch,
    activityQuery.error,
    activityQuery.isFetching,
    activityQuery.dataUpdatedAt,
    activityQuery.refetch,
    performanceQuery.error,
    performanceQuery.isFetching,
    performanceQuery.dataUpdatedAt,
    performanceQuery.refetch,
  ]);

  const lastRefresh =
    activeMeta.dataUpdatedAt > 0
      ? new Date(activeMeta.dataUpdatedAt).toLocaleString('zh-CN')
      : '--';

  const activeError = activeMeta.error as any;

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.overview.title',
        defaultMessage: 'Tổng quan dữ liệu',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.overview.subtitle',
        defaultMessage: 'Xem tình hình tài khoản, mã xác minh và kho email',
      })}
      extra={
        <Space>
          <Typography.Text type="secondary">
            Làm mới gần nhất: {lastRefresh}
          </Typography.Text>
          <Button loading={activeMeta.isFetching} onClick={activeMeta.refetch}>
            Làm mới
          </Button>
        </Space>
      }
    >
      {activeError ? (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          message="Không tải được dữ liệu tổng quan"
          description={
            activeError?.message ||
            activeError?.info?.errorMessage ||
            'Hãy kiểm tra bạn đã đăng nhập và backend đang hoạt động'
          }
        />
      ) : null}

      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key as TabKey)}
        items={[
          {
            key: 'summary',
            label: 'Tổng quát',
            children: (
              <SummaryPane
                data={summaryQuery.data}
                loading={summaryQuery.isLoading}
              />
            ),
          },
          {
            key: 'verification',
            label: 'Trích mã xác minh',
            children: (
              <VerificationPane
                data={verificationQuery.data}
                loading={verificationQuery.isLoading}
              />
            ),
          },
          {
            key: 'external-api',
            label: 'API bên ngoài',
            children: (
              <ExternalApiPane
                data={externalQuery.data}
                loading={externalQuery.isLoading}
              />
            ),
          },
          {
            key: 'pool',
            label: 'Kho email',
            children: (
              <PoolPane data={poolQuery.data} loading={poolQuery.isLoading} />
            ),
          },
          {
            key: 'activity',
            label: 'Hoạt động hệ thống',
            children: (
              <ActivityPane
                data={activityQuery.data}
                loading={activityQuery.isLoading}
              />
            ),
          },
          {
            key: 'performance',
            label: 'Hiệu năng',
            children: (
              <PerformancePane
                data={performanceQuery.data}
                loading={performanceQuery.isLoading}
              />
            ),
          },
        ]}
      />
    </PageContainer>
  );
};

export default OverviewPage;
