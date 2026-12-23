import {
  DeleteOutlined,
  EditOutlined,
  PlusOutlined,
  ReloadOutlined,
} from '@ant-design/icons';
import {
  ModalForm,
  PageContainer,
  ProFormText,
  ProFormTextArea,
  ProTable,
  type ActionType,
  type ProColumns,
} from '@ant-design/pro-components';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { App, Button, Popconfirm, Space, Tag, Typography } from 'antd';
import React, { useRef, useState } from 'react';
import {
  createGroup,
  deleteGroup,
  fetchGroups,
  isTempMailboxGroup,
  updateGroup,
  type GroupItem,
} from '@/services/outlook/groups';
import { useIntl } from '@umijs/max';

const GroupsPage: React.FC = () => {
  const { message } = App.useApp();
  const intl = useIntl();
  const queryClient = useQueryClient();
  const actionRef = useRef<ActionType>(null);
  const [editing, setEditing] = useState<GroupItem | null>(null);
  const [createOpen, setCreateOpen] = useState(false);

  const groupsQuery = useQuery({
    queryKey: ['groups'],
    queryFn: fetchGroups,
  });

  const dataSource = (groupsQuery.data?.groups || []).filter(
    (g) => !isTempMailboxGroup(g),
  );

  const reload = async () => {
    await queryClient.invalidateQueries({ queryKey: ['groups'] });
    actionRef.current?.reload();
  };

  const columns: ProColumns<GroupItem>[] = [
    {
      title: 'Tên',
      dataIndex: 'name',
      ellipsis: true,
      width: 220,
      render: (_, row) => (
        <Space
          size={8}
          style={{ maxWidth: '100%', minWidth: 0 }}
        >
          <span
            style={{
              width: 10,
              height: 10,
              borderRadius: '50%',
              background: row.color || '#666',
              display: 'inline-block',
              flexShrink: 0,
            }}
          />
          <Typography.Text ellipsis={{ tooltip: row.name }}>
            {row.name}
          </Typography.Text>
          {Number(row.is_system) === 1 ? (
            <Tag color="default" variant="outlined">
              Hệ thống
            </Tag>
          ) : null}
        </Space>
      ),
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      ellipsis: true,
      render: (v) => v || '--',
    },
    {
      title: 'Số tài khoản',
      dataIndex: 'account_count',
      width: 100,
      search: false,
    },
    {
      title: 'Màu',
      dataIndex: 'color',
      width: 120,
      search: false,
      render: (_, row) =>
        row.color ? (
          <Space size={8}>
            <span
              style={{
                width: 16,
                height: 16,
                borderRadius: 4,
                background: row.color,
                display: 'inline-block',
                border: '1px solid rgba(0,0,0,0.12)',
              }}
            />
            <Typography.Text type="secondary" style={{ fontSize: 12 }}>
              {row.color}
            </Typography.Text>
          </Space>
        ) : (
          '--'
        ),
    },
    {
      title: 'Thao tác',
      valueType: 'option',
      width: 160,
      render: (_, row) => [
        <Button
          key="edit"
          type="link"
          icon={<EditOutlined />}
          onClick={() => setEditing(row)}
        >
          Sửa
        </Button>,
        <Popconfirm
          key="delete"
          title="Xóa nhóm này?"
          description="Tài khoản trong nhóm sẽ chuyển về nhóm mặc định; không thể xóa nhóm hệ thống."
          onConfirm={async () => {
            try {
              const res = await deleteGroup(row.id);
              if (res?.success === false) {
                message.error(
                  (typeof res.error === 'object' && res.error?.message) ||
                    res.message ||
                    'Xóa thất bại',
                );
                return;
              }
              message.success('Đã xóa');
              await reload();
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

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.groups.title',
        defaultMessage: 'Quản lý nhóm',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.groups.subtitle',
        defaultMessage: 'Quản lý nhóm tài khoản và màu nhận diện',
      })}
      extra={
        <Space>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => {
              void reload();
            }}
            loading={groupsQuery.isFetching}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setCreateOpen(true)}
          >
            Tạo nhóm
          </Button>
        </Space>
      }
    >
      <ProTable<GroupItem>
        rowKey="id"
        actionRef={actionRef}
        columns={columns}
        search={false}
        loading={groupsQuery.isLoading || groupsQuery.isFetching}
        dataSource={dataSource}
        pagination={{ pageSize: 20 }}
        options={false}
        toolBarRender={false}
      />

      <ModalForm
        title="Tạo nhóm"
        open={createOpen}
        modalProps={{ destroyOnHidden: true, onCancel: () => setCreateOpen(false) }}
        onOpenChange={setCreateOpen}
        initialValues={{ color: '#B85C38' }}
        onFinish={async (values) => {
          try {
            const res = await createGroup({
              name: values.name,
              description: values.description,
              color: values.color,
              proxy_url: values.proxy_url,
            });
            if (res?.success === false) {
              message.error(
                (typeof res.error === 'object' && res.error?.message) ||
                  res.message ||
                  'Tạo thất bại',
              );
              return false;
            }
            message.success('Đã tạo');
            await reload();
            return true;
          } catch (error: any) {
            message.error(error?.message || 'Tạo thất bại');
            return false;
          }
        }}
      >
        <ProFormText
          name="name"
          label="Tên"
          rules={[{ required: true, message: 'Vui lòng nhập tên nhóm' }]}
        />
        <ProFormTextArea name="description" label="Mô tả" />
        <ProFormText name="color" label="Màu" placeholder="#B85C38" />
        <ProFormText name="proxy_url" label="URL proxy" />
      </ModalForm>

      <ModalForm
        title="Sửa nhóm"
        open={!!editing}
        key={editing?.id || 'edit'}
        modalProps={{
          destroyOnHidden: true,
          onCancel: () => setEditing(null),
        }}
        onOpenChange={(open) => {
          if (!open) setEditing(null);
        }}
        initialValues={{
          name: editing?.name,
          description: editing?.description || '',
          color: editing?.color || '#B85C38',
          proxy_url: editing?.proxy_url || '',
        }}
        onFinish={async (values) => {
          if (!editing) return false;
          try {
            const res = await updateGroup(editing.id, {
              name: values.name,
              description: values.description,
              color: values.color,
              proxy_url: values.proxy_url,
            });
            if (res?.success === false) {
              message.error(
                (typeof res.error === 'object' && res.error?.message) ||
                  res.message ||
                  'Cập nhật thất bại',
              );
              return false;
            }
            message.success('Đã cập nhật');
            setEditing(null);
            await reload();
            return true;
          } catch (error: any) {
            message.error(error?.message || 'Cập nhật thất bại');
            return false;
          }
        }}
      >
        <ProFormText
          name="name"
          label="Tên"
          rules={[{ required: true, message: 'Vui lòng nhập tên nhóm' }]}
        />
        <ProFormTextArea name="description" label="Mô tả" />
        <ProFormText name="color" label="Màu" />
        <ProFormText name="proxy_url" label="URL proxy" />
      </ModalForm>
    </PageContainer>
  );
};

export default GroupsPage;
