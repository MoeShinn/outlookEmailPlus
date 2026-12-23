import {
  ApiOutlined,
  DeleteOutlined,
  DownloadOutlined,
  ReloadOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import {
  ModalForm,
  PageContainer,
  ProFormText,
  ProTable,
  type ActionType,
  type ProColumns,
} from '@ant-design/pro-components';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  App,
  Button,
  Form,
  Input,
  Modal,
  Popconfirm,
  Space,
  Tag,
  Typography,
} from 'antd';
import React, { useRef, useState } from 'react';
import {
  fetchPluginConfig,
  fetchPluginConfigSchema,
  fetchPlugins,
  installPlugin,
  pickPluginErrorMessage,
  reloadPlugins,
  savePluginConfig,
  testPluginConnection,
  uninstallPlugin,
  type PluginItem,
} from '@/services/outlook/plugins';
import { useIntl } from '@umijs/max';

const statusTag = (status?: string) => {
  if (status === 'installed') return <Tag color="success">Đã cài đặt</Tag>;
  if (status === 'load_failed') return <Tag color="error">Tải thất bại</Tag>;
  return <Tag color="processing">Có thể cài đặt</Tag>;
};

const PluginsPage: React.FC = () => {
  const { message } = App.useApp();
  const intl = useIntl();
  const queryClient = useQueryClient();
  const actionRef = useRef<ActionType>(null);
  const [customOpen, setCustomOpen] = useState(false);
  const [configPlugin, setConfigPlugin] = useState<PluginItem | null>(null);
  const [configFields, setConfigFields] = useState<
    Array<{ key: string; label?: string; type?: string; required?: boolean }>
  >([]);
  const [configLoading, setConfigLoading] = useState(false);
  const [configForm] = Form.useForm();

  const pluginsQuery = useQuery({
    queryKey: ['plugins'],
    queryFn: fetchPlugins,
  });

  const plugins = pluginsQuery.data?.data?.plugins || [];
  const installedCount = pluginsQuery.data?.data?.installed_count ?? 0;

  const reload = async () => {
    await queryClient.invalidateQueries({ queryKey: ['plugins'] });
    actionRef.current?.reload();
  };

  const openConfig = async (plugin: PluginItem) => {
    setConfigPlugin(plugin);
    setConfigLoading(true);
    try {
      const [schemaRes, configRes] = await Promise.all([
        fetchPluginConfigSchema(plugin.name),
        fetchPluginConfig(plugin.name),
      ]);
      if (schemaRes?.success === false) {
        message.error(pickPluginErrorMessage(schemaRes, 'Đọc schema thất bại'));
        setConfigPlugin(null);
        return;
      }
      if (configRes?.success === false) {
        message.error(pickPluginErrorMessage(configRes, 'Đọc cấu hình thất bại'));
        setConfigPlugin(null);
        return;
      }
      // 后端: data.config_schema.fields / data.config（见 temp_mail_plugin_manager）
      const fields =
        schemaRes?.data?.config_schema?.fields ||
        schemaRes?.data?.fields ||
        [];
      setConfigFields(fields);
      configForm.setFieldsValue(
        configRes?.data?.config || configRes?.data || {},
      );
    } catch (error: any) {
      message.error(
        pickPluginErrorMessage(error?.response?.data, error?.message || 'Tải cấu hình thất bại'),
      );
      setConfigPlugin(null);
    } finally {
      setConfigLoading(false);
    }
  };

  const columns: ProColumns<PluginItem>[] = [
    {
      title: 'Tên',
      dataIndex: 'display_name',
      render: (_, row) => (
        <Space direction="vertical" size={0}>
          <Typography.Text strong>{row.display_name || row.name}</Typography.Text>
          <Typography.Text type="secondary" style={{ fontSize: 12 }}>
            {row.name}
          </Typography.Text>
        </Space>
      ),
    },
    {
      title: 'Phiên bản',
      dataIndex: 'version',
      width: 100,
      search: false,
      render: (v) => v || '--',
    },
    {
      title: 'Tác giả',
      dataIndex: 'author',
      width: 120,
      search: false,
      render: (v) => v || '--',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      width: 110,
      search: false,
      render: (_, row) => statusTag(row.status),
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
      ellipsis: true,
      search: false,
      render: (v) => v || '--',
    },
    {
      title: 'Thao tác',
      valueType: 'option',
      width: 280,
      render: (_, row) => {
        const actions: React.ReactNode[] = [];
        if (row.status === 'available') {
          actions.push(
            <Button
              key="install"
              type="link"
              icon={<DownloadOutlined />}
              onClick={async () => {
                try {
                  const res = await installPlugin({ name: row.name });
                  if (res?.success === false) {
                    message.error(pickPluginErrorMessage(res, 'Cài đặt thất bại'));
                    return;
                  }
                  message.success(res.message || 'Cài đặt thành công');
                  await reload();
                } catch (error: any) {
                  message.error(
                    pickPluginErrorMessage(
                      error?.response?.data,
                      error?.message || 'Cài đặt thất bại',
                    ),
                  );
                }
              }}
            >
              Cài đặt
            </Button>,
          );
        }
        if (row.status === 'installed' || row.status === 'load_failed') {
          if (row.status === 'installed') {
            actions.push(
              <Button
                key="cfg"
                type="link"
                icon={<SettingOutlined />}
                onClick={() => void openConfig(row)}
              >
                Cấu hình
              </Button>,
            );
            actions.push(
              <Button
                key="test"
                type="link"
                icon={<ApiOutlined />}
                onClick={async () => {
                  try {
                    const res = await testPluginConnection(row.name);
                    if (res?.success === false) {
                      message.error(pickPluginErrorMessage(res, 'Kết nối thất bại'));
                      return;
                    }
                    message.success(res.message || 'Kết nối thành công');
                  } catch (error: any) {
                    message.error(
                      pickPluginErrorMessage(
                        error?.response?.data,
                        error?.message || 'Kết nối thất bại',
                      ),
                    );
                  }
                }}
              >
                Kiểm thử
              </Button>,
            );
          }
          actions.push(
            <Popconfirm
              key="uninstall"
              title={`Xác nhận gỡ cài đặt ${row.display_name || row.name}?`}
              onConfirm={async () => {
                try {
                  const res = await uninstallPlugin(row.name, false);
                  if (res?.success === false) {
                    message.error(pickPluginErrorMessage(res, 'Gỡ cài đặt thất bại'));
                    return;
                  }
                  message.success(res.message || 'Đã gỡ cài đặt');
                  await reload();
                } catch (error: any) {
                  message.error(
                    pickPluginErrorMessage(
                      error?.response?.data,
                      error?.message || 'Gỡ cài đặt thất bại',
                    ),
                  );
                }
              }}
            >
              <Button type="link" danger icon={<DeleteOutlined />}>
                Gỡ cài đặt
              </Button>
            </Popconfirm>,
          );
        }
        return actions;
      },
    },
  ];

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.plugins.title',
        defaultMessage: 'Quản lý tiện ích',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.plugins.subtitle',
        defaultMessage: 'Cài đặt và quản lý tiện ích mở rộng',
      })}
      extra={
        <Space>
          <Typography.Text type="secondary">
            Đã cài đặt {installedCount}
          </Typography.Text>
          <Button
            icon={<ReloadOutlined />}
            loading={pluginsQuery.isFetching}
            onClick={() => void reload()}
          >
            Làm mới
          </Button>
          <Button onClick={() => setCustomOpen(true)}>Cài đặt tùy chỉnh</Button>
          <Button
            type="primary"
            onClick={async () => {
              try {
                const res = await reloadPlugins();
                if (res?.success === false) {
                  message.error(pickPluginErrorMessage(res, 'Áp dụng thay đổi thất bại'));
                  return;
                }
                message.success(res.message || 'Đã áp dụng thay đổi');
                await reload();
              } catch (error: any) {
                message.error(
                  pickPluginErrorMessage(
                    error?.response?.data,
                    error?.message || 'Áp dụng thay đổi thất bại',
                  ),
                );
              }
            }}
          >
            Áp dụng thay đổi
          </Button>
        </Space>
      }
    >
      <ProTable<PluginItem>
        rowKey="name"
        actionRef={actionRef}
        columns={columns}
        search={false}
        loading={pluginsQuery.isLoading || pluginsQuery.isFetching}
        dataSource={plugins}
        pagination={{ pageSize: 20 }}
        options={false}
        toolBarRender={false}
        expandable={{
          expandedRowRender: (row) =>
            row.error ? (
              <Typography.Text type="danger">Tải thất bại: {row.error}</Typography.Text>
            ) : (
              <Typography.Text type="secondary">
                {row.description || 'Không có thông tin thêm'}
              </Typography.Text>
            ),
          rowExpandable: (row) => !!row.error || !!row.description,
        }}
      />

      <ModalForm
        title="Cài đặt tiện ích tùy chỉnh"
        open={customOpen}
        modalProps={{ destroyOnHidden: true, onCancel: () => setCustomOpen(false) }}
        onOpenChange={setCustomOpen}
        onFinish={async (values) => {
          try {
            const res = await installPlugin({
              name: values.name,
              url: values.url,
            });
            if (res?.success === false) {
              message.error(pickPluginErrorMessage(res, 'Cài đặt thất bại'));
              return false;
            }
            message.success(res.message || 'Cài đặt thành công');
            await reload();
            return true;
          } catch (error: any) {
            message.error(
              pickPluginErrorMessage(
                error?.response?.data,
                error?.message || 'Cài đặt thất bại',
              ),
            );
            return false;
          }
        }}
      >
        <ProFormText
          name="name"
          label="Tên tiện ích"
          rules={[{ required: true, message: 'Hãy nhập tên tiện ích' }]}
        />
        <ProFormText name="url" label="URL tải về" placeholder="Tùy chọn, thay nguồn mặc định" />
      </ModalForm>

      <Modal
        title={`Cấu hình · ${configPlugin?.display_name || configPlugin?.name || ''}`}
        open={!!configPlugin}
        confirmLoading={configLoading}
        destroyOnHidden
        onCancel={() => {
          setConfigPlugin(null);
          configForm.resetFields();
        }}
        onOk={async () => {
          if (!configPlugin) return;
          try {
            const values = await configForm.validateFields();
            const res = await savePluginConfig(configPlugin.name, values);
            if (res?.success === false) {
              message.error(pickPluginErrorMessage(res, 'Lưu thất bại'));
              return;
            }
            message.success(res.message || 'Đã lưu cấu hình');
            setConfigPlugin(null);
            configForm.resetFields();
          } catch (error: any) {
            if (error?.errorFields) return;
            message.error(
              pickPluginErrorMessage(
                error?.response?.data,
                error?.message || 'Lưu thất bại',
              ),
            );
          }
        }}
      >
        <Form form={configForm} layout="vertical" disabled={configLoading}>
          {configFields.length === 0 ? (
            <Typography.Text type="secondary">
              {configLoading ? 'Đang tải…' : 'Tiện ích này không có mục cấu hình'}
            </Typography.Text>
          ) : (
            configFields.map((field) => {
              const sensitive = /key|token|secret|password/i.test(field.key);
              return (
                <Form.Item
                  key={field.key}
                  name={field.key}
                  label={field.label || field.key}
                  rules={
                    field.required
                      ? [
                          {
                            required: true,
                            message: `Hãy điền ${field.label || field.key}`,
                          },
                        ]
                      : undefined
                  }
                >
                  {sensitive ? <Input.Password /> : <Input />}
                </Form.Item>
              );
            })
          )}
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default PluginsPage;
