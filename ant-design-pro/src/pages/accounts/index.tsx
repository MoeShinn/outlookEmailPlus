import {
  DeleteOutlined,
  EditOutlined,
  ExportOutlined,
  KeyOutlined,
  LoadingOutlined,
  MailOutlined,
  PlusOutlined,
  ReloadOutlined,
  SyncOutlined,
  TagsOutlined,
} from '@ant-design/icons';
import {
  ModalForm,
  PageContainer,
  ProFormDigit,
  ProFormSelect,
  ProFormSwitch,
  ProFormText,
  ProFormTextArea,
  ProTable,
  type ActionType,
  type ProColumns,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import {
  App,
  Button,
  Dropdown,
  Form,
  Input,
  Modal,
  Popconfirm,
  Select,
  Space,
  Switch,
  Tag,
  Typography,
} from 'antd';
import React, { useMemo, useRef, useState } from 'react';
import {
  batchDeleteAccounts,
  batchNotificationToggle,
  batchUpdateAccountGroup,
  batchUpdateAccountStatus,
  createAccount,
  deleteAccount,
  downloadBlob,
  exportSelectedGroups,
  fetchAccount,
  fetchAccounts,
  fetchProviders,
  pickAccountErrorMessage,
  refreshAllAccounts,
  refreshSelectedAccounts,
  toggleAccountTelegram,
  updateAccount,
  verifyExportPassword,
  type AccountItem,
  type RefreshAllEvent,
  type RefreshSelectedEvent,
} from '@/services/outlook/accounts';
import {
  fetchGroups,
  isTempMailboxGroup,
  type GroupItem,
} from '@/services/outlook/groups';
import { extractEmailVerification } from '@/services/outlook/emails';
import {
  batchManageAccountTags,
  createTag,
  deleteTag as deleteTagApi,
  fetchTags,
  serializeTagIds,
  type TagItem,
} from '@/services/outlook/tags';
import {
  ACCOUNT_STATUS_OPTIONS,
  accountStatusLabel,
  refreshStatusLabel,
} from '@/utils/statusLabels';

const statusColor = (status?: string) => {
  const s = String(status || '').toLowerCase();
  if (s === 'active') return 'success';
  if (s === 'expired' || s === 'inactive' || s === 'disabled') return 'default';
  if (s === 'error' || s === 'failed') return 'error';
  return 'processing';
};

/** 把后端 tags 字段归一化成 TagItem[]（兼容字符串形态） */
const normalizeTags = (
  tags?: Array<{ id?: number; name?: string; color?: string } | string>,
): TagItem[] =>
  (tags || []).map((t) =>
    typeof t === 'string' ? { id: 0, name: t } : {
      id: Number(t.id || 0),
      name: String(t.name || ''),
      color: t.color,
    },
  );

const AccountsPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const intl = useIntl();
  const actionRef = useRef<ActionType>(null);
  const [groupId, setGroupId] = useState<number | undefined>(undefined);
  const [importOpen, setImportOpen] = useState(false);
  const [editing, setEditing] = useState<AccountItem | null>(null);
  const [editAccountType, setEditAccountType] = useState<string>('outlook');
  const [editLoading, setEditLoading] = useState(false);
  const [editForm] = Form.useForm();
  const [importProvider, setImportProvider] = useState<string>('outlook');
  const [selectedRows, setSelectedRows] = useState<AccountItem[]>([]);
  const [exportOpen, setExportOpen] = useState(false);
  const [exportGroupIds, setExportGroupIds] = useState<number[]>([]);
  const [exportPassword, setExportPassword] = useState('');
  const [exporting, setExporting] = useState(false);
  const [refreshAllRunning, setRefreshAllRunning] = useState(false);
  const refreshAllRunningRef = useRef(false);
  const [tagManagerOpen, setTagManagerOpen] = useState(false);
  const [newTagName, setNewTagName] = useState('');
  const [newTagColor, setNewTagColor] = useState('#1677ff');
  const [tagCreating, setTagCreating] = useState(false);
  // 行内验证码提取状态（ZER-660）：key 为账号 id
  const [extractingIds, setExtractingIds] = useState<Set<number>>(new Set());
  const [extractResult, setExtractResult] = useState<{
    email: string;
    code?: string;
    link?: string;
    raw?: any;
  } | null>(null);

  const groupsQuery = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });
  const providersQuery = useQuery({
    queryKey: ['providers'],
    queryFn: fetchProviders,
  });
  const tagsQuery = useQuery({
    queryKey: ['tags'],
    queryFn: fetchTags,
  });
  const tags: TagItem[] = useMemo(
    () => tagsQuery.data?.tags || [],
    [tagsQuery.data],
  );
  const tagOptions = useMemo(
    () =>
      tags.map((t) => ({
        label: t.name,
        value: t.id,
      })),
    [tags],
  );

  const normalGroups = useMemo(() => {
    return (groupsQuery.data?.groups || []).filter(
      (g: GroupItem) => !isTempMailboxGroup(g),
    );
  }, [groupsQuery.data]);

  const groupOptions = useMemo(
    () =>
      normalGroups.map((g) => ({
        label: `${g.name} (${g.account_count || 0})`,
        value: g.id,
      })),
    [normalGroups],
  );

  const providerOptions = useMemo(() => {
    const list = providersQuery.data?.providers || [];
    if (!list.length) {
      return [
        { label: 'Outlook', value: 'outlook' },
        { label: 'Tự nhận diện (nhập hỗn hợp)', value: 'auto' },
        { label: 'IMAP tùy chỉnh', value: 'custom' },
      ];
    }
    return list.map((p) => ({
      label: p.label || p.key,
      value: p.key,
    }));
  }, [providersQuery.data]);

  const openEdit = async (row: AccountItem) => {
    setEditing(row);
    setEditAccountType(row.account_type || 'outlook');
    setEditLoading(true);
    try {
      const res = await fetchAccount(row.id);
      if (res?.success === false || !res.account) {
        message.error(pickAccountErrorMessage(res, 'Tải tài khoản thất bại'));
        setEditing(null);
        return;
      }
      const acc = res.account;
      setEditAccountType(acc.account_type || 'outlook');
      editForm.setFieldsValue({
        email: acc.email,
        password: '',
        client_id: acc.client_id || '',
        refresh_token: '',
        group_id: acc.group_id || undefined,
        remark: acc.remark || '',
        status: acc.status || 'active',
        account_type: acc.account_type || 'outlook',
      });
    } catch (error: any) {
      message.error(error?.message || 'Tải tài khoản thất bại');
      setEditing(null);
    } finally {
      setEditLoading(false);
    }
  };

  const columns: ProColumns<AccountItem>[] = [
    {
      title: 'Email',
      dataIndex: 'email',
      copyable: true,
      ellipsis: true,
      fieldProps: { placeholder: 'Tìm email' },
    },
    {
      title: 'Nhóm',
      dataIndex: 'group_name',
      search: false,
      render: (_, row) => (
        <Space size={6}>
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: row.group_color || '#666',
              display: 'inline-block',
            }}
          />
          {row.group_name || '--'}
        </Space>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 110,
      search: false,
      render: (_, row) => (
        <Tag
          color={statusColor(row.status)}
          style={{ cursor: 'pointer' }}
          onClick={() => void onToggleStatus(row)}
        >
          {accountStatusLabel(row.status)}
        </Tag>
      ),
    },
    {
      title: 'Loại',
      dataIndex: 'account_type',
      width: 100,
      search: false,
      render: (_, row) => row.account_type || row.provider || '--',
    },
    {
      title: 'Thông báo',
      dataIndex: 'telegram_push_enabled',
      width: 90,
      search: false,
      render: (_, row) => (
        <Switch
          size="small"
          checked={!!(row.telegram_push_enabled ?? row.notification_enabled)}
          onChange={(checked) => void onToggleTelegram(row, checked)}
        />
      ),
    },
    {
      title: 'Nhãn',
      dataIndex: 'tags',
      width: 180,
      search: false,
      render: (_, row) => {
        const list = normalizeTags(row.tags);
        if (!list.length) return '--';
        return (
          <Space size={4} wrap>
            {list.map((t, idx) => (
              <Tag key={t.id || `${t.name}-${idx}`} color={t.color}>
                {t.name}
              </Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: 'Lọc theo nhãn',
      dataIndex: 'tag_ids',
      valueType: 'select',
      hideInTable: true,
      fieldProps: {
        mode: 'multiple',
        placeholder: 'Lọc theo nhãn',
        options: tagOptions,
        loading: tagsQuery.isLoading,
      },
    },
    {
      title: 'Ghi chú',
      dataIndex: 'remark',
      ellipsis: true,
      search: false,
      render: (v) => v || '--',
    },
    {
      title: 'Làm mới gần nhất',
      dataIndex: 'last_refresh_at',
      width: 180,
      search: false,
      render: (_, row) => (
        <Space direction="vertical" size={0}>
          <Typography.Text>{row.last_refresh_at || '--'}</Typography.Text>
          {row.last_refresh_status ? (
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {refreshStatusLabel(row.last_refresh_status)}
            </Typography.Text>
          ) : null}
        </Space>
      ),
    },
    {
      title: 'Thao tác',
      valueType: 'option',
      width: 400,
      render: (_, row) => [
        <Button
          key="extract-code"
          type="link"
          icon={
            extractingIds.has(row.id) ? <LoadingOutlined /> : <KeyOutlined />
          }
          disabled={extractingIds.has(row.id)}
          onClick={() => void onExtractCode(row)}
        >
          Mã xác minh
        </Button>,
        <Select
          key="move-group"
          size="small"
          placeholder="Chuyển nhóm"
          style={{ width: 110 }}
          value={null}
          options={groupOptions}
          onChange={(gid) => {
            if (gid != null) void onMoveGroup(row, Number(gid));
          }}
        />,
        <Button
          key="mailbox"
          type="link"
          icon={<MailOutlined />}
          href={`/mailbox?account=${encodeURIComponent(row.email)}`}
        >
          Thư
        </Button>,
        <Dropdown
          key="tags"
          menu={{
            items: tags.length
              ? tags.map((t) => {
                  const has = normalizeTags(row.tags).some(
                    (x) => x.id === t.id,
                  );
                  return {
                    key: String(t.id),
                    label: `${has ? '✓ ' : '+ '}${t.name}`,
                    onClick: () => void onToggleRowTag(row, t),
                  };
                })
              : [{ key: 'empty', label: 'Chưa có nhãn, hãy tạo trong Quản lý nhãn', disabled: true }],
          }}
        >
          <Button type="link" icon={<TagsOutlined />}>
            Gắn nhãn
          </Button>
        </Dropdown>,
        <Button
          key="edit"
          type="link"
          icon={<EditOutlined />}
          onClick={() => void openEdit(row)}
        >
          Sửa
        </Button>,
        <Popconfirm
          key="delete"
          title="Xóa tài khoản này?"
          onConfirm={async () => {
            try {
              const res = await deleteAccount(row.id);
              if (res?.success === false) {
                message.error(
                  pickAccountErrorMessage(res, res.message || 'Xóa thất bại'),
                );
                return;
              }
              message.success('Đã xóa');
              actionRef.current?.reload();
            } catch (error: any) {
              message.error(error?.message || 'Xóa thất bại');
            }
          }}
        >
          <Button type="link" danger icon={<DeleteOutlined />}>
            Xóa
          </Button>
        </Popconfirm>,
      ],
    },
  ];

  const selectedIds = selectedRows.map((r) => r.id);

  const onToggleStatus = async (row: AccountItem) => {
    const next =
      String(row.status || '').toLowerCase() === 'active' ? 'inactive' : 'active';
    try {
      const res = await batchUpdateAccountStatus([row.id], next);
      if (res?.success === false) {
        message.error(pickAccountErrorMessage(res, 'Cập nhật trạng thái thất bại'));
        return;
      }
      message.success(res.message || `Đã đặt thành ${accountStatusLabel(next)}`);
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(error?.message || 'Cập nhật trạng thái thất bại');
    }
  };

  const onToggleTelegram = async (row: AccountItem, enabled: boolean) => {
    try {
      const res = await toggleAccountTelegram(row.id, enabled);
      if (res?.success === false) {
        message.error(pickAccountErrorMessage(res, 'Đổi thông báo thất bại'));
        return;
      }
      message.success(res.message || (enabled ? 'Đã bật thông báo' : 'Đã tắt thông báo'));
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(error?.message || 'Đổi thông báo thất bại');
    }
  };

  // 行内打标：已有该标签则移除，没有则添加
  const onToggleRowTag = async (row: AccountItem, tag: TagItem) => {
    const has = normalizeTags(row.tags).some((t) => t.id === tag.id);
    try {
      const res = await batchManageAccountTags(
        [row.id],
        tag.id,
        has ? 'remove' : 'add',
      );
      if (res?.success === false) {
        message.error(pickAccountErrorMessage(res, 'Thao tác nhãn thất bại'));
        return;
      }
      message.success(res.message || (has ? 'Đã gỡ nhãn' : 'Đã thêm nhãn'));
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(error?.message || 'Thao tác nhãn thất bại');
    }
  };

  const runBatchTag = async (tagId: number, action: 'add' | 'remove') => {
    const tag = tags.find((t) => t.id === tagId);
    if (!tag) return;
    await runBatch(
      `${action === 'add' ? 'Thêm cho tài khoản đã chọn ' : 'Gỡ khỏi tài khoản đã chọn '}nhãn “${tag.name}”?`,
      async () => {
        const res = await batchManageAccountTags(selectedIds, tagId, action);
        if (res?.success === false) {
          throw new Error(pickAccountErrorMessage(res, 'Thao tác nhãn thất bại'));
        }
        message.success(res.message || 'Đã xử lý nhãn');
      },
    );
  };

  const onCreateTag = async () => {
    const name = newTagName.trim();
    if (!name) {
      message.warning('Vui lòng nhập tên nhãn');
      return;
    }
    setTagCreating(true);
    try {
      const res = await createTag(name, newTagColor);
      if (res?.success === false) {
        message.error(pickAccountErrorMessage(res, 'Tạo nhãn thất bại'));
        return;
      }
      message.success(res.message || 'Đã tạo nhãn');
      setNewTagName('');
      await tagsQuery.refetch();
    } catch (error: any) {
      message.error(error?.message || 'Tạo nhãn thất bại');
    } finally {
      setTagCreating(false);
    }
  };

  const onDeleteTag = async (tagId: number) => {
    try {
      const res = await deleteTagApi(tagId);
      if (res?.success === false) {
        message.error(pickAccountErrorMessage(res, 'Xóa nhãn thất bại'));
        return;
      }
      message.success(res.message || 'Đã xóa nhãn');
      await tagsQuery.refetch();
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(error?.message || 'Xóa nhãn thất bại');
    }
  };

  // 行内验证码提取（ZER-660）：与旧站简洁模式验证码 chip 对齐
  const onExtractCode = async (row: AccountItem) => {
    if (extractingIds.has(row.id)) return;
    setExtractingIds((prev) => new Set(prev).add(row.id));
    try {
      const res = await extractEmailVerification(row.email);
      if (res?.success === false || (!res?.data && !res?.message)) {
        message.error(res?.message || 'Không trích được mã xác minh');
        return;
      }
      const data = res?.data || {};
      const code = data.verification_code || data.code || data.formatted || '';
      const link = data.verification_link || data.link || '';
      if (!code && !link) {
        message.warning(res?.message || 'Không thấy mã xác minh trong thư mới nhất');
        return;
      }
      setExtractResult({ email: row.email, code, link, raw: res });
    } catch (error: any) {
      message.error(error?.message || 'Trích mã xác minh thất bại');
    } finally {
      setExtractingIds((prev) => {
        const next = new Set(prev);
        next.delete(row.id);
        return next;
      });
    }
  };

  // 行内快速移动分组（ZER-660）：对齐旧站简洁模式行内「移动分组」
  const onMoveGroup = async (row: AccountItem, gid: number) => {
    try {
      const res = await batchUpdateAccountGroup([row.id], gid);
      if (res?.success === false) {
        message.error(pickAccountErrorMessage(res, 'Chuyển nhóm thất bại'));
        return;
      }
      message.success(res.message || 'Đã chuyển nhóm');
      actionRef.current?.reload();
    } catch (error: any) {
      message.error(error?.message || 'Chuyển nhóm thất bại');
    }
  };

  const runBatch = async (
    title: string,
    runner: () => Promise<void>,
  ) => {
    if (!selectedIds.length) {
      message.warning('Vui lòng đánh dấu tài khoản trước');
      return;
    }
    modal.confirm({
      title,
      onOk: async () => {
        try {
          await runner();
          setSelectedRows([]);
          actionRef.current?.reload();
        } catch (error: any) {
          message.error(error?.message || 'Thao tác hàng loạt thất bại');
        }
      },
    });
  };

  const onRefreshAll = () => {
    if (refreshAllRunningRef.current) {
      message.warning('Đang làm mới toàn bộ Token, đừng bấm lại');
      return;
    }

    modal.confirm({
      title: 'Làm mới toàn bộ Token?',
      content:
        'Làm mới Token của mọi tài khoản Outlook đủ điều kiện; có thể lâu do số lượng và giới hạn tốc độ. Đừng chạy lại khi đang xử lý.',
      okText: 'Làm mới tất cả ngay',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: async () => {
        if (refreshAllRunningRef.current) {
          message.warning('Đang làm mới toàn bộ Token, đừng bấm lại');
          return;
        }

        refreshAllRunningRef.current = true;
        setRefreshAllRunning(true);
        const loadingKey = 'refresh-all-token';
        message.loading({
          content: 'Đang bắt đầu làm mới toàn bộ Token…',
          key: loadingKey,
          duration: 0,
        });

        try {
          const res = await refreshAllAccounts({
            onEvent: (event: RefreshAllEvent) => {
              if (event.type === 'start') {
                message.loading({
                  content: `Đang làm mới toàn bộ Token… 0 / ${event.total} (thành công 0, lỗi 0, bỏ qua 0)`,
                  key: loadingKey,
                  duration: 0,
                });
              } else if (event.type === 'progress') {
                message.loading({
                  content: `Đang làm mới toàn bộ Token… ${event.current} / ${event.total} (thành công ${event.success_count || 0}, lỗi ${event.failed_count || 0}, bỏ qua 0)`,
                  key: loadingKey,
                  duration: 0,
                });
              } else if (event.type === 'delay') {
                message.loading({
                  content: `Bị giới hạn tốc độ, chờ khoảng ${Math.ceil(event.seconds)} giây…`,
                  key: loadingKey,
                  duration: 0,
                });
              }
            },
          });

          actionRef.current?.reload();
          message.destroy(loadingKey);
          modal.confirm({
            title: 'Đã làm mới toàn bộ Token',
            content: `Thành công ${res.success_count}, lỗi ${res.failed_count}, bỏ qua ${res.skipped_count}. Xem chi tiết trong nhật ký làm mới.`,
            okText: 'Xem nhật ký làm mới',
            cancelText: 'Ở lại trang này',
            onOk: () => {
              window.location.assign('/refresh-log');
            },
          });
        } catch (error: any) {
          message.error({
            content: error?.message || 'Làm mới toàn bộ Token thất bại',
            key: loadingKey,
          });
        } finally {
          refreshAllRunningRef.current = false;
          setRefreshAllRunning(false);
        }
      },
    });
  };

  const onExport = async () => {
    if (!exportGroupIds.length) {
      message.warning('Vui lòng chọn nhóm cần xuất');
      return;
    }
    if (!exportPassword) {
      message.warning('Nhập mật khẩu đăng nhập để xác minh lại');
      return;
    }
    setExporting(true);
    try {
      const verify = await verifyExportPassword(exportPassword);
      if (verify?.success === false || !verify.verify_token) {
        message.error(pickAccountErrorMessage(verify, 'Xác minh mật khẩu thất bại'));
        return;
      }
      const { blob, filename } = await exportSelectedGroups(
        exportGroupIds,
        verify.verify_token,
      );
      downloadBlob(blob, filename);
      message.success('Xuất thành công');
      setExportOpen(false);
      setExportPassword('');
    } catch (error: any) {
      message.error(error?.message || 'Xuất thất bại');
    } finally {
      setExporting(false);
    }
  };

  const isImapEdit = String(editAccountType || '').toLowerCase() === 'imap';

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.accounts.title',
        defaultMessage: 'Quản lý tài khoản',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.accounts.subtitle',
        defaultMessage: 'Quản lý các tài khoản thư đã kết nối',
      })}
      extra={
        <Space wrap>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => actionRef.current?.reload()}
          >
            Làm mới
          </Button>
          <Button
            icon={<ExportOutlined />}
            onClick={() => {
              setExportGroupIds(groupOptions.map((g) => g.value));
              setExportOpen(true);
            }}
          >
            Xuất
          </Button>
          <Button
            danger
            icon={<SyncOutlined />}
            loading={refreshAllRunning}
            disabled={refreshAllRunning}
            onClick={onRefreshAll}
          >
            Làm mới toàn bộ Token
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setImportProvider('outlook');
              setImportOpen(true);
            }}
          >
            Thêm tài khoản
          </Button>
        </Space>
      }
    >
      <ProTable<AccountItem>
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
            <Button
              size="small"
              onClick={() =>
                void runBatch('Đặt hàng loạt thành Bình thường?', async () => {
                  const res = await batchUpdateAccountStatus(
                    selectedIds,
                    'active',
                  );
                  if (res?.success === false) {
                    throw new Error(
                      pickAccountErrorMessage(res, 'Đổi trạng thái hàng loạt thất bại'),
                    );
                  }
                  message.success(res.message || 'Đã kích hoạt hàng loạt');
                })
              }
            >
              Bật hàng loạt
            </Button>
            <Button
              size="small"
              onClick={() =>
                void runBatch('Đặt hàng loạt thành Ngừng dùng?', async () => {
                  const res = await batchUpdateAccountStatus(
                    selectedIds,
                    'inactive',
                  );
                  if (res?.success === false) {
                    throw new Error(
                      pickAccountErrorMessage(res, 'Đổi trạng thái hàng loạt thất bại'),
                    );
                  }
                  message.success(res.message || 'Đã ngừng dùng hàng loạt');
                })
              }
            >
              Ngừng hàng loạt
            </Button>
            <Button
              size="small"
              onClick={() =>
                void runBatch('Bật thông báo hàng loạt?', async () => {
                  const res = await batchNotificationToggle(selectedIds, true);
                  if (res?.success === false) {
                    throw new Error(
                      pickAccountErrorMessage(res, 'Đổi thông báo hàng loạt thất bại'),
                    );
                  }
                  message.success(res.message || 'Đã bật thông báo');
                })
              }
            >
              Bật thông báo
            </Button>
            <Button
              size="small"
              onClick={() =>
                void runBatch('Tắt thông báo hàng loạt?', async () => {
                  const res = await batchNotificationToggle(selectedIds, false);
                  if (res?.success === false) {
                    throw new Error(
                      pickAccountErrorMessage(res, 'Đổi thông báo hàng loạt thất bại'),
                    );
                  }
                  message.success(res.message || 'Đã tắt thông báo');
                })
              }
            >
              Tắt thông báo
            </Button>
            <Select
              size="small"
              placeholder="Thêm nhãn"
              style={{ width: 140 }}
              options={tagOptions}
              value={null}
              onChange={(tagId: number | undefined) => {
                if (tagId != null) void runBatchTag(tagId, 'add');
              }}
            />
            <Select
              size="small"
              placeholder="Gỡ nhãn"
              style={{ width: 140 }}
              options={tagOptions}
              value={null}
              onChange={(tagId: number | undefined) => {
                if (tagId != null) void runBatchTag(tagId, 'remove');
              }}
            />
            <Button
              size="small"
              icon={<SyncOutlined />}
              onClick={() =>
                void runBatch('Làm mới Token của tài khoản đã chọn?', async () => {
                  const loadingKey = 'refresh-selected-token';
                  message.loading({
                    content: 'Đang làm mới Token…',
                    key: loadingKey,
                    duration: 0,
                  });
                  try {
                    const res = await refreshSelectedAccounts(selectedIds, {
                      onEvent: (event: RefreshSelectedEvent) => {
                        if (event.type === 'start') {
                          message.loading({
                            content: `Đang làm mới Token… 0 / ${event.total}`,
                            key: loadingKey,
                            duration: 0,
                          });
                        } else if (event.type === 'progress') {
                          const done =
                            event.result === 'processing'
                              ? Math.max(0, (event.current || 1) - 1)
                              : event.current;
                          message.loading({
                            content: `Đang làm mới Token… ${done} / ${event.total}`,
                            key: loadingKey,
                            duration: 0,
                          });
                        } else if (event.type === 'delay') {
                          message.loading({
                            content: `Chờ do giới hạn tốc độ khoảng ${Math.ceil(event.seconds)} giây…`,
                            key: loadingKey,
                            duration: 0,
                          });
                        }
                      },
                    });
                    if (res.failed_count > 0) {
                      const detail =
                        res.failed_list
                          ?.slice(0, 5)
                          .map(
                            (f) =>
                              `${f.email || f.id || '?'}: ${f.error || 'Thất bại'}`,
                          )
                          .join('；') || '';
                      message.warning({
                        content: detail
                          ? `${res.message}（${detail}${
                              res.failed_list.length > 5 ? '…' : ''
                            }）`
                          : res.message,
                        key: loadingKey,
                      });
                    } else {
                      message.success({
                        content: res.message || 'Đã làm mới Token',
                        key: loadingKey,
                      });
                    }
                  } catch (error) {
                    message.destroy(loadingKey);
                    throw error;
                  }
                })
              }
            >
              Làm mới Token
            </Button>
            <Select
              size="small"
              placeholder="Chuyển tới nhóm"
              style={{ width: 160 }}
              options={groupOptions}
              onChange={(gid) =>
                void runBatch(`Chuyển hàng loạt sang nhóm #${gid}?`, async () => {
                  const res = await batchUpdateAccountGroup(selectedIds, gid);
                  if (res?.success === false) {
                    throw new Error(
                      pickAccountErrorMessage(res, 'Chuyển nhóm hàng loạt thất bại'),
                    );
                  }
                  message.success(res.message || 'Đã chuyển nhóm');
                })
              }
            />
            <Button
              size="small"
              danger
              onClick={() =>
                void runBatch(`Xóa ${selectedIds.length} tài khoản đã chọn?`, async () => {
                  const res = await batchDeleteAccounts(selectedIds);
                  if (res?.success === false) {
                    throw new Error(
                      pickAccountErrorMessage(res, 'Xóa hàng loạt thất bại'),
                    );
                  }
                  message.success(res.message || 'Đã xóa');
                })
              }
            >
              Xóa hàng loạt
            </Button>
          </Space>
        )}
        toolbar={{
          search: false,
          actions: [
            <Select
              key="group"
              allowClear
              placeholder="Lọc theo nhóm"
              style={{ width: 220 }}
              options={groupOptions}
              loading={groupsQuery.isLoading}
              value={groupId}
              onChange={(value) => {
                setGroupId(value);
                actionRef.current?.reload();
              }}
            />,
            <Button
              key="tag-manager"
              icon={<TagsOutlined />}
              onClick={() => setTagManagerOpen(true)}
            >
              Quản lý nhãn
            </Button>,
          ],
        }}
        request={async (params) => {
          try {
            const res = await fetchAccounts({
              page: params.current || 1,
              page_size: params.pageSize || 20,
              search: (params.email as string) || undefined,
              group_id: groupId,
              tag_ids: serializeTagIds(
                Array.isArray(params.tag_ids) ? params.tag_ids : undefined,
              ),
              sort_by: 'refresh_time',
              sort_order: 'asc',
            });
            return {
              data: res.accounts || [],
              success: !!res.success,
              total: res.pagination?.total_count || 0,
            };
          } catch (error: any) {
            message.error(error?.message || 'Tải tài khoản thất bại');
            return { data: [], success: false, total: 0 };
          }
        }}
        pagination={{
          defaultPageSize: 20,
          showSizeChanger: true,
        }}
      />

      <ModalForm
        title="Thêm / Nhập tài khoản"
        open={importOpen}
        modalProps={{
          destroyOnHidden: true,
          onCancel: () => setImportOpen(false),
        }}
        onOpenChange={setImportOpen}
        initialValues={{
          provider: 'outlook',
          group_id: groupId,
          add_to_pool: false,
          duplicate_strategy: 'skip',
          imap_port: 993,
        }}
        onValuesChange={(changed) => {
          if (Object.hasOwn(changed, 'provider')) {
            setImportProvider(String(changed.provider || 'outlook'));
          }
        }}
        onFinish={async (values) => {
          try {
            const provider = String(values.provider || 'outlook').toLowerCase();
            const payload: Record<string, any> = {
              account_string: String(values.account_string || '').trim(),
              add_to_pool: !!values.add_to_pool,
            };
            if (!payload.account_string) {
              message.error('Vui lòng nhập thông tin tài khoản');
              return false;
            }
            if (provider === 'auto') {
              payload.provider = 'auto';
              payload.group_id = null;
              payload.duplicate_strategy = values.duplicate_strategy || 'skip';
              if (values.imap_host) {
                payload.imap_host = values.imap_host;
                payload.imap_port = values.imap_port || 993;
              }
            } else {
              payload.provider = provider;
              payload.group_id = values.group_id;
              if (provider === 'custom') {
                if (values.imap_host) {
                  payload.imap_host = values.imap_host;
                  payload.imap_port = values.imap_port || 993;
                }
              } else if (provider !== 'outlook' && values.imap_host) {
                payload.imap_host = values.imap_host;
                payload.imap_port = values.imap_port || 993;
              }
            }

            const res = await createAccount(payload);
            if (res?.success === false) {
              message.error(pickAccountErrorMessage(res, 'Nhập thất bại'));
              return false;
            }
            let msg = res.message || 'Nhập thành công';
            const summary = res.summary;
            if (summary?.mode === 'auto' && summary.by_provider) {
              const parts = Object.entries(summary.by_provider as Record<string, any>)
                .map(([prov, stats]) => {
                  const s = stats || {};
                  return `${prov}: thành công ${s.imported || 0}${
                    s.skipped ? `, bỏ qua ${s.skipped}` : ''
                  }${s.failed ? `, lỗi ${s.failed}` : ''}`;
                })
                .join('；');
              if (parts) msg = `${msg}（${parts}）`;
            }
            message.success(msg);
            actionRef.current?.reload();
            return true;
          } catch (error: any) {
            message.error(
              pickAccountErrorMessage(
                error?.response?.data,
                error?.message || 'Nhập thất bại',
              ),
            );
            return false;
          }
        }}
      >
        <ProFormSelect
          name="provider"
          label="Nhà cung cấp"
          options={providerOptions}
          rules={[{ required: true, message: 'Vui lòng chọn nhà cung cấp' }]}
          fieldProps={{ loading: providersQuery.isLoading }}
        />
        {importProvider !== 'auto' ? (
          <ProFormSelect
            name="group_id"
            label="Nhóm đích"
            options={groupOptions}
            rules={[{ required: true, message: 'Vui lòng chọn nhóm' }]}
            fieldProps={{ loading: groupsQuery.isLoading }}
          />
        ) : (
          <ProFormSelect
            name="duplicate_strategy"
            label="Khi trùng tài khoản"
            options={[
              { label: 'Bỏ qua', value: 'skip' },
              { label: 'Ghi đè', value: 'overwrite' },
            ]}
          />
        )}
        <ProFormTextArea
          name="account_string"
          label="Danh sách tài khoản"
          placeholder={
            importProvider === 'outlook'
              ? 'Mỗi dòng: email----mật_khẩu----client_id----refresh_token'
              : importProvider === 'auto'
                ? 'Hỗ trợ định dạng hỗn hợp, mỗi dòng một tài khoản…\nOutlook: email----mật_khẩu----client_id----refresh_token\nIMAP: email----mã_ủy_quyền----provider\nEmail tạm: chỉ địa chỉ email'
                : 'Mỗi dòng: email----mã ủy quyền IMAP / mật khẩu ứng dụng'
          }
          rules={[{ required: true, message: 'Vui lòng nhập thông tin tài khoản' }]}
          fieldProps={{ rows: 8 }}
        />
        {(importProvider === 'custom' ||
          importProvider === 'auto' ||
          (importProvider !== 'outlook' && importProvider !== 'auto')) && (
          <>
            <ProFormText
              name="imap_host"
              label={
                importProvider === 'auto'
                  ? 'Máy chủ IMAP dự phòng (tùy chọn)'
                  : 'Máy chủ IMAP'
              }
              placeholder={
                importProvider === 'custom'
                  ? 'Bắt buộc, hoặc ghi máy chủ/cổng trên từng dòng'
                  : 'Tùy chọn'
              }
            />
            <ProFormDigit
              name="imap_port"
              label="Cổng IMAP"
              min={1}
              max={65535}
              fieldProps={{ precision: 0 }}
            />
          </>
        )}
        <ProFormSwitch name="add_to_pool" label="Đồng thời thêm vào kho email" />
      </ModalForm>

      <Modal
        title={`Sửa tài khoản · ${editing?.email || ''}`}
        open={!!editing}
        confirmLoading={editLoading}
        destroyOnHidden
        width={640}
        onCancel={() => {
          setEditing(null);
          setEditAccountType('outlook');
          editForm.resetFields();
        }}
        onOk={async () => {
          if (!editing) return;
          try {
            const values = await editForm.validateFields();
            const body: Record<string, any> = {
              email: String(values.email || '').trim(),
              group_id: values.group_id,
              remark: values.remark || '',
              status: values.status || 'active',
            };
            if (values.password) body.password = values.password;
            if (values.client_id) body.client_id = values.client_id;
            if (values.refresh_token) body.refresh_token = values.refresh_token;

            const res = await updateAccount(editing.id, body);
            if (res?.success === false) {
              message.error(pickAccountErrorMessage(res, 'Cập nhật thất bại'));
              return;
            }
            message.success(res.message || 'Đã cập nhật tài khoản');
            setEditing(null);
            editForm.resetFields();
            actionRef.current?.reload();
          } catch (error: any) {
            if (error?.errorFields) return;
            message.error(
              pickAccountErrorMessage(
                error?.response?.data,
                error?.message || 'Cập nhật thất bại',
              ),
            );
          }
        }}
      >
        <Form form={editForm} layout="vertical" disabled={editLoading}>
          <Form.Item name="account_type" hidden>
            <Input />
          </Form.Item>
          <Form.Item
            name="email"
            label="Email"
            rules={[{ required: true, message: 'Email không được để trống' }]}
          >
            <Input />
          </Form.Item>
          <Form.Item
            name="password"
            label={isImapEdit ? 'Mã ủy quyền / Mật khẩu ứng dụng' : 'Mật khẩu'}
            extra="Để trống nếu không đổi"
          >
            <Input.Password placeholder="Để trống nếu không đổi" />
          </Form.Item>
          {!isImapEdit ? (
            <>
              <Form.Item name="client_id" label="Client ID">
                <Input />
              </Form.Item>
              <Form.Item
                name="refresh_token"
                label="Refresh Token"
                extra="Để trống nếu không đổi; bắt buộc khi đổi Client ID"
              >
                <Input.Password placeholder="Để trống nếu không đổi" />
              </Form.Item>
            </>
          ) : null}
          <Form.Item
            name="group_id"
            label="Nhóm"
            rules={[{ required: true, message: 'Vui lòng chọn nhóm' }]}
          >
            <Select options={groupOptions} loading={groupsQuery.isLoading} />
          </Form.Item>
          <Form.Item name="status" label="Trạng thái">
            <Select options={ACCOUNT_STATUS_OPTIONS} />
          </Form.Item>
          <Form.Item name="remark" label="Ghi chú">
            <Input.TextArea rows={2} maxLength={200} showCount />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="Quản lý nhãn"
        open={tagManagerOpen}
        footer={null}
        onCancel={() => setTagManagerOpen(false)}
        width={520}
      >
        <Space direction="vertical" style={{ width: '100%' }} size={16}>
          <Space size={4} wrap>
            {tags.length ? (
              tags.map((t) => (
                <Popconfirm
                  key={t.id}
                  title={`Xóa nhãn “${t.name}”? Nhãn sẽ bị gỡ khỏi mọi tài khoản.`}
                  onConfirm={() => void onDeleteTag(t.id)}
                >
                  <Tag color={t.color} style={{ cursor: 'pointer' }}>
                    {t.name} ×
                  </Tag>
                </Popconfirm>
              ))
            ) : (
              <Typography.Text type="secondary">Chưa có nhãn</Typography.Text>
            )}
          </Space>
          <Space.Compact style={{ width: '100%' }}>
            <Input
              placeholder="Tên nhãn mới"
              value={newTagName}
              maxLength={50}
              onChange={(e) => setNewTagName(e.target.value)}
              onPressEnter={() => void onCreateTag()}
              style={{ width: '60%' }}
            />
            <input
              type="color"
              aria-label="Màu nhãn"
              value={newTagColor}
              onChange={(e) => setNewTagColor(e.target.value)}
              style={{
                width: 48,
                height: 32,
                border: '1px solid #d9d9d9',
                borderRadius: 6,
                background: '#fff',
                padding: 2,
                cursor: 'pointer',
              }}
            />
            <Button
              type="primary"
              loading={tagCreating}
              onClick={() => void onCreateTag()}
            >
              Tạo nhãn
            </Button>
          </Space.Compact>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            Bấm nhãn để xóa; dùng “Gắn nhãn” trong danh sách để thêm hoặc gỡ.
          </Typography.Text>
        </Space>
      </Modal>

      <Modal
        title={`Mã xác minh · ${extractResult?.email || ''}`}
        open={!!extractResult}
        onCancel={() => setExtractResult(null)}
        footer={[
          <Button key="close" onClick={() => setExtractResult(null)}>
            Đóng
          </Button>,
        ]}
      >
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          {extractResult?.code ? (
            <div>
              <Typography.Text type="secondary">Mã xác minh</Typography.Text>
              <Typography.Paragraph
                copyable={{ text: extractResult.code }}
                style={{ fontSize: 20, marginBottom: 0, fontWeight: 600 }}
              >
                {extractResult.code}
              </Typography.Paragraph>
            </div>
          ) : null}
          {extractResult?.link ? (
            <div>
              <Typography.Text type="secondary">Liên kết xác minh</Typography.Text>
              <Typography.Paragraph
                copyable={{ text: extractResult.link }}
                ellipsis={{ rows: 2 }}
                style={{ marginBottom: 0 }}
              >
                {extractResult.link}
              </Typography.Paragraph>
            </div>
          ) : null}
          <Button
            type="link"
            icon={<MailOutlined />}
            href={`/mailbox?account=${encodeURIComponent(
              extractResult?.email || '',
            )}`}
          >
            Mở hộp thư để xem
          </Button>
        </Space>
      </Modal>

      <Modal
        title="Xuất tài khoản (xác minh lại)"
        open={exportOpen}
        confirmLoading={exporting}
        onCancel={() => {
          setExportOpen(false);
          setExportPassword('');
        }}
        onOk={() => void onExport()}
        okText="Xác minh và xuất"
      >
        <Space direction="vertical" style={{ width: '100%' }} size={12}>
          <div>
            <Typography.Text>Chọn nhóm</Typography.Text>
            <Select
              mode="multiple"
              style={{ width: '100%', marginTop: 8 }}
              options={groupOptions}
              value={exportGroupIds}
              onChange={setExportGroupIds}
              placeholder="Chọn nhóm cần xuất"
            />
          </div>
          <div>
            <Typography.Text>Mật khẩu đăng nhập</Typography.Text>
            <Input.Password
              style={{ marginTop: 8 }}
              value={exportPassword}
              onChange={(e) => setExportPassword(e.target.value)}
              placeholder="Xác minh lại để tránh xuất nhầm thông tin nhạy cảm"
            />
          </div>
        </Space>
      </Modal>
    </PageContainer>
  );
};

export default AccountsPage;
