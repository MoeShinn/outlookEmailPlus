import { ProCard, StatisticCard } from '@ant-design/pro-components';
import { Alert, Col, Empty, Row, Space, Table, Tag, Typography } from 'antd';
import type {
  OverviewPerformance,
  PerformanceMetricSummary,
} from '@/services/outlook/overview';
import { formatDurationMs, formatNumber } from './utils';

const metricValue = (metric?: PerformanceMetricSummary) =>
  metric?.count ? formatDurationMs(metric.p95_ms || 0) : '--';

const metricDescription = (metric?: PerformanceMetricSummary) =>
  metric?.count
    ? `${formatNumber(metric.count)} lần · tỷ lệ lỗi ${(metric.error_rate || 0).toFixed(1)}%`
    : 'Đang chờ thu thập mẫu';

const severityColor = (severity?: string) => {
  if (severity === 'high') return 'error';
  if (severity === 'medium') return 'warning';
  return 'default';
};

export default function PerformancePane({
  data,
  loading,
}: {
  data?: OverviewPerformance;
  loading: boolean;
}) {
  const summary = data?.summary || {};
  const windowMinutes = Math.round((data?.window?.seconds || 3600) / 60);
  const endpointColumns = [
    {
      title: 'API',
      dataIndex: 'name',
      ellipsis: true,
      render: (value: string, row: { method?: string }) => (
        <Space size={6}>
          {row.method ? <Tag>{row.method}</Tag> : null}
          <Typography.Text code>{value}</Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Mẫu',
      dataIndex: 'count',
      width: 80,
      render: (value: number) => formatNumber(value || 0),
    },
    {
      title: 'Trung bình',
      dataIndex: 'avg_ms',
      width: 110,
      render: (value: number) => formatDurationMs(value || 0),
    },
    {
      title: 'P95',
      dataIndex: 'p95_ms',
      width: 110,
      render: (value: number) => formatDurationMs(value || 0),
    },
    {
      title: 'Tỷ lệ lỗi',
      dataIndex: 'error_rate',
      width: 90,
      render: (value: number) => `${(value || 0).toFixed(1)}%`,
    },
  ];

  return (
    <Space
      direction="vertical"
      size={16}
      style={{ width: '100%', paddingRight: 48, boxSizing: 'border-box' }}
    >
      <Alert
        type="info"
        showIcon
        message={`Cửa sổ trượt ${windowMinutes} phút gần nhất`}
        description="Số liệu máy chủ lấy từ tiến trình ứng dụng hiện tại; số liệu trình duyệt được gửi theo lô trong phiên đăng nhập. Chỉ ghi mẫu route, thời lượng, mã trạng thái và trace ID."
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'API backend P95',
              value: metricValue(summary.backend_api),
              description: metricDescription(summary.backend_api),
            }}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Thời gian trang ổn định P95',
              value: metricValue(summary.page),
              description: metricDescription(summary.page),
            }}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Luồng xử lý thư P95',
              value: metricValue(summary.mail),
              description: metricDescription(summary.mail),
            }}
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatisticCard
            loading={loading}
            statistic={{
              title: 'Gọi AI P95',
              value: metricValue(summary.ai),
              description: metricDescription(summary.ai),
            }}
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={12}>
          <ProCard title="Thời gian phản hồi API phía máy chủ" variant="outlined" loading={loading}>
            <Table
              size="small"
              pagination={false}
              rowKey={(row) => `${row.method || ''}-${row.name}`}
              dataSource={data?.endpoints || []}
              columns={endpointColumns}
              locale={{ emptyText: 'Chưa có mẫu yêu cầu phía máy chủ' }}
              scroll={{ x: 640 }}
            />
          </ProCard>
        </Col>
        <Col xs={24} xl={12}>
          <ProCard title="Thời gian API đầu cuối trên trình duyệt" variant="outlined" loading={loading}>
            <Table
              size="small"
              pagination={false}
              rowKey="name"
              dataSource={data?.client_endpoints || []}
              columns={endpointColumns}
              locale={{ emptyText: 'Chưa có mẫu yêu cầu từ trình duyệt' }}
              scroll={{ x: 640 }}
            />
          </ProCard>
        </Col>
      </Row>

      <ProCard title="Tải và chuyển trang" variant="outlined" loading={loading}>
        <Table
          size="small"
          pagination={false}
          rowKey="name"
          dataSource={data?.pages || []}
          columns={endpointColumns.filter((column) => column.dataIndex !== 'error_rate')}
          locale={{ emptyText: 'Chưa có mẫu hiệu năng trang' }}
          scroll={{ x: 540 }}
        />
      </ProCard>

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={14}>
          <ProCard title="Đánh giá điểm nghẽn" variant="outlined" loading={loading}>
            {data?.bottlenecks?.length ? (
              <Space direction="vertical" size={12} style={{ width: '100%' }}>
                {data.bottlenecks.map((item) => (
                  <Alert
                    key={`${item.layer}-${item.title}`}
                    type={item.severity === 'high' ? 'error' : 'warning'}
                    showIcon
                    message={
                      <Space size={8}>
                        <Tag color={severityColor(item.severity)}>{item.layer}</Tag>
                        <span>{item.title}</span>
                      </Space>
                    }
                    description={item.evidence}
                  />
                ))}
              </Space>
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={loading ? 'Đang phân tích…' : 'Không thấy điểm nghẽn rõ rệt trong cửa sổ hiện tại'}
              />
            )}
          </ProCard>
        </Col>
        <Col xs={24} xl={10}>
          <ProCard title="Đề xuất tối ưu" variant="outlined" loading={loading}>
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              {(data?.recommendations || []).map((item, index) => (
                <Typography.Paragraph key={item} style={{ marginBottom: 0 }}>
                  <Typography.Text type="secondary">{index + 1}.</Typography.Text>{' '}
                  {item}
                </Typography.Paragraph>
              ))}
            </Space>
          </ProCard>
        </Col>
      </Row>
    </Space>
  );
}
