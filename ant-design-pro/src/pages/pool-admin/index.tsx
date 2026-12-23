import { ReloadOutlined } from '@ant-design/icons';
import {
  PageContainer,
  ProTable,
  type ActionType,
  type ProColumns,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import { App, Button, Select, Space, Tag } from 'antd';
import React, { useMemo, useRef, useState } from 'react';
import { fetchGroups, type GroupItem } from '@/services/outlook/groups';
import {
  actionsForPoolRow,
  applyPoolAction,
  batchPoolAction,
  fetchPoolAccounts,
  pickPoolError,
  type PoolAccountItem,
} from '@/services/outlook/poolAdmin';
import {
  POOL_STATUS_FILTER_OPTIONS,
  PROVIDER_FILTER_OPTIONS,
  poolStatusLabel,
  providerLabel,
} from '@/utils/statusLabels';

const statusColor = (status?: string) => {
  const s = String(status || '').toLowerCase();
  if (s === 'available' || s === 'ready') return 'success';
  if (s === 'claimed') return 'processing';
  if (s === 'frozen' || s === 'cooldown') return 'warning';
  if (s === 'retired' || s === 'disabled') return 'default';
  return 'default';
};

const BATCH_ACTIONS = [
  { label: 'Đưa vào kho', value: 'move_into_pool' },
  { label: 'Đưa ra khỏi kho', value: 'move_out_of_pool' },
  { label: 'Khôi phục khả dụng', value: 'restore_available' },
  { label: 'Đóng băng', value: 'freeze' },
  { label: 'Ngừng sử dụng', value: 'retire' },
  { label: 'Buộc giải phóng lượt nhận', value: 'force_release' },
];

const PoolAdminPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const intl = useIntl();
  const actionRef = useRef<ActionType>(null);
  // 后端 in_pool 仅接受 true | false | all（见 pool_admin_repo.list_accounts）
  const [inPool, setInPool] = useState<string>('all');
  const [poolStatus, setPoolStatus] = useState<string | undefined>();
  const [groupId, setGroupId] = useState<number | undefined>();
  const [provider, setProvider] = useState<string | undefined>();
  const [selectedRows, setSelectedRows] = useState<PoolAccountItem[]>([]);

  const groupsQuery = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });

  const groupOptions = useMemo(
    () =>
      (groupsQuery.data?.groups || []).map((g: GroupItem) => ({
        label: g.name,
        value: g.id,
      })),
    [groupsQuery.data],
  );

  const selectedIds = selectedRows.map((r) => r.id);

  const runAction = async (row: PoolAccountItem, action: string) => {
    try {
      const res = await applyPoolAction(row.id, action);
      if (res?.success === false) {
        message.error(pickPoolError(res, 'Thao tác thất bại'));
        return;
      }
      message.success(res.message || 'Thao tác thành công');
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(
        pickPoolError(
          error?.data || error?.info || error?.response?.data,
          error?.message || 'Thao tác thất bại',
        ),
      );
    }
  };

  const runBatch = (action: string) => {
    if (!selectedIds.length) {
      message.warning('Hãy đánh dấu tài khoản trước');
      return;
    }
    const claimedOnlyForce = selectedRows.some(
      (r) =>
        String(r.pool_status || '').toLowerCase() === 'claimed' &&
        action !== 'force_release',
    );
    if (claimedOnlyForce) {
      message.warning(
        'Mục đã chọn có tài khoản “đã được nhận”: trạng thái này chỉ cho phép “Buộc giải phóng lượt nhận”, hãy chọn lại hoặc lọc rồi thử lại',
      );
      return;
    }
    const label =
      BATCH_ACTIONS.find((a) => a.value === action)?.label || action;
    modal.confirm({
      title: `Với ${selectedIds.length} mục đã chọn, thực hiện “${label}”?`,
      content: 'Một số tài khoản có thể thất bại, kết quả sẽ được tổng hợp',
      onOk: async () => {
        const result = await batchPoolAction(selectedIds, action);
        if (result.fail === 0) {
          message.success(`Thành công toàn bộ (${result.ok})`);
        } else {
          message.warning(
            `Thành công ${result.ok} / Thất bại ${result.fail}${
              result.errors[0] ? `: ${result.errors[0]}` : ''
            }`,
          );
        }
        setSelectedRows([]);
        actionRef.current?.reload();
      },
    });
  };

  const columns: ProColumns<PoolAccountItem>[] = [
    {
      title: 'Email',
      dataIndex: 'email',
      copyable: true,
      ellipsis: true,
      fieldProps: { placeholder: 'Tìm email' },
    },
    {
      title: 'Trạng thái kho',
      dataIndex: 'pool_status',
      width: 120,
      search: false,
      render: (_, row) => (
        <Tag color={statusColor(row.pool_status)}>
          {poolStatusLabel(row.pool_status)}
        </Tag>
      ),
    },
    {
      title: 'Trong kho',
      dataIndex: 'pool_status',
      width: 80,
      search: false,
      // 后端无 in_pool 字段：pool_status 非空即在池内
      render: (_, row) => (row.pool_status ? 'Có' : 'Không'),
    },
    {
      title: 'Nhóm',
      dataIndex: 'group_name',
      width: 140,
      search: false,
      render: (v) => v || '--',
    },
    {
      title: 'Nguồn',
      dataIndex: 'provider',
      width: 120,
      search: false,
      render: (_, row) => providerLabel(row.provider),
    },
    {
      title: 'Bên nhận',
      dataIndex: 'claimed_by',
      width: 140,
      search: false,
      render: (v) => v || '--',
    },
    {
      title: 'Thao tác',
      valueType: 'option',
      width: 220,
      render: (_, row) => (
        <Select
          placeholder="Chọn hành động"
          style={{ width: 180 }}
          options={actionsForPoolRow(row)}
          onChange={(value) => void runAction(row, value)}
        />
      ),
    },
  ];

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.pool.title',
        defaultMessage: 'Quản lý kho email',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.pool.subtitle',
        defaultMessage: 'Quản lý trạng thái kho email và lượt nhận',
      })}
      extra={
        <Button
          icon={<ReloadOutlined />}
          onClick={() => actionRef.current?.reload()}
        >
          Làm mới
        </Button>
      }
    >
      <ProTable<PoolAccountItem>
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        cardBordered
        options={{ density: true, reload: true, setting: true }}
        form={{ syncToUrl: false }}
        rowSelection={{
          selectedRowKeys: selectedIds,
          onChange: (_keys, rows) => setSelectedRows(rows),
        }}
        tableAlertOptionRender={() => (
          <Space wrap>
            {BATCH_ACTIONS.map((a) => (
              <Button
                key={a.value}
                size="small"
                danger={a.value === 'retire' || a.value === 'force_release'}
                onClick={() => runBatch(a.value)}
              >
                {a.label}
              </Button>
            ))}
          </Space>
        )}
        toolbar={{
          search: false,
          actions: [
            <Select
              key="in_pool"
              style={{ width: 140 }}
              value={inPool}
              options={[
                { label: 'Tất cả', value: 'all' },
                { label: 'Trong kho', value: 'true' },
                { label: 'Ngoài kho', value: 'false' },
              ]}
              onChange={(v) => {
                setInPool(v);
                actionRef.current?.reload();
              }}
            />,
            <Select
              key="status"
              allowClear
              placeholder="Trạng thái kho"
              style={{ width: 140 }}
              value={poolStatus}
              options={POOL_STATUS_FILTER_OPTIONS}
              onChange={(v) => {
                setPoolStatus(v);
                actionRef.current?.reload();
              }}
            />,
            <Select
              key="provider"
              allowClear
              showSearch
              placeholder="Nguồn"
              style={{ width: 160 }}
              value={provider}
              options={PROVIDER_FILTER_OPTIONS}
              onChange={(v) => {
                setProvider(v);
                actionRef.current?.reload();
              }}
            />,
            <Select
              key="group"
              allowClear
              placeholder="Nhóm"
              style={{ width: 180 }}
              options={groupOptions}
              loading={groupsQuery.isLoading}
              value={groupId}
              onChange={(v) => {
                setGroupId(v);
                actionRef.current?.reload();
              }}
            />,
          ],
        }}
        request={async (params) => {
          try {
            const res = await fetchPoolAccounts({
              page: params.current || 1,
              page_size: params.pageSize || 50,
              search: (params.email as string) || undefined,
              in_pool: inPool,
              pool_status: poolStatus,
              group_id: groupId,
              provider,
            });
            // 后端形状：{ items, total, page, page_size, total_pages }
            const list = res.items || res.accounts || [];
            const total =
              res.total ??
              res.pagination?.total_count ??
              res.pagination?.total ??
              list.length;
            return {
              data: list,
              success: res.success !== false,
              total,
            };
          } catch (error: any) {
            message.error(error?.message || 'Không tải được kho email');
            return { data: [], success: false, total: 0 };
          }
        }}
        pagination={{ defaultPageSize: 50, showSizeChanger: true }}
        headerTitle={
          <Space>
            <span>Tài khoản trong kho</span>
          </Space>
        }
      />
    </PageContainer>
  );
};

export default PoolAdminPage;
