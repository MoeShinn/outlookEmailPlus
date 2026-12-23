import { ReloadOutlined } from '@ant-design/icons';
import {
  PageContainer,
  ProTable,
  type ActionType,
  type ProColumns,
} from '@ant-design/pro-components';
import { App, Button, Segmented, Space, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import {
  fetchFailedRefreshLogs,
  fetchRefreshLogs,
  type RefreshLogItem,
} from '@/services/outlook/refreshLogs';
import { refreshStatusLabel } from '@/utils/statusLabels';
import { useIntl } from '@umijs/max';

const RefreshLogPage: React.FC = () => {
  const { message } = App.useApp();
  const intl = useIntl();
  const actionRef = useRef<ActionType>(null);
  const [mode, setMode] = useState<'all' | 'failed'>('all');

  const columns: ProColumns<RefreshLogItem>[] = [
    {
      title: 'Thời gian',
      dataIndex: 'created_at',
      width: 180,
      search: false,
      render: (v) => v || '--',
    },
    {
      title: 'Email',
      dataIndex: 'account_email',
      ellipsis: true,
      copyable: true,
      search: false,
      render: (_, row) => row.account_email || row.email || '--',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 120,
      search: false,
      render: (_, row) => {
        const s = String(row.status || '').toLowerCase();
        const color =
          s.includes('success') || s === 'ok'
            ? 'success'
            : s.includes('fail') || s.includes('error')
              ? 'error'
              : 'default';
        return <Tag color={color}>{refreshStatusLabel(row.status)}</Tag>;
      },
    },
    {
      title: 'Thông báo',
      dataIndex: 'error_message',
      ellipsis: true,
      search: false,
      render: (_, row) => row.error_message || row.message || row.error || '--',
    },
  ];

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.refreshLog.title',
        defaultMessage: 'Nhật ký làm mới',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.refreshLog.subtitle',
        defaultMessage: 'Xem lịch sử làm mới token của tài khoản',
      })}
      extra={
        <Space>
          <Segmented
            value={mode}
            options={[
              { label: 'Tất cả', value: 'all' },
              { label: 'Thất bại', value: 'failed' },
            ]}
            onChange={(v) => {
              setMode(v as 'all' | 'failed');
              actionRef.current?.reload();
            }}
          />
          <Button
            icon={<ReloadOutlined />}
            onClick={() => actionRef.current?.reload()}
          >
            Làm mới
          </Button>
        </Space>
      }
    >
      <ProTable<RefreshLogItem>
        rowKey={(row) =>
          String(
            row.id ?? `${row.created_at}-${row.account_email || row.email}-${row.status}`,
          )
        }
        actionRef={actionRef}
        columns={columns}
        search={false}
        cardBordered
        options={false}
        request={async () => {
          try {
            const res =
              mode === 'failed'
                ? await fetchFailedRefreshLogs()
                : await fetchRefreshLogs({ limit: 200 });
            if (res?.success === false) {
              message.error('Không tải được nhật ký làm mới');
              return { data: [], success: false };
            }
            return {
              data: res.logs || [],
              success: true,
            };
          } catch (error: any) {
            message.error(error?.message || 'Không tải được nhật ký làm mới');
            return { data: [], success: false };
          }
        }}
        pagination={{ pageSize: 50 }}
      />
    </PageContainer>
  );
};

export default RefreshLogPage;
