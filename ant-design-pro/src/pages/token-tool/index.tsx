import { PageContainer, ProCard } from '@ant-design/pro-components';
import {
  App,
  Button,
  Checkbox,
  Collapse,
  Form,
  Input,
  Modal,
  Radio,
  Select,
  Space,
  Typography,
} from 'antd';
import React, { useEffect, useState } from 'react';
import TokenToolGuide from './TokenToolGuide';
import {
  exchangeToken,
  fetchTokenToolAccounts,
  fetchTokenToolConfig,
  pickTokenToolError,
  prepareOAuth,
  saveTokenToAccount,
  saveTokenToolConfig,
  type TokenResult,
  type TokenToolConfig,
} from '@/services/outlook/tokenTool';
import { useIntl } from '@umijs/max';

const DEFAULT_SCOPE =
  'https://graph.microsoft.com/Mail.Read offline_access openid profile';

const SCOPE_PRESETS = {
  graph: 'offline_access https://graph.microsoft.com/.default',
  imap: 'offline_access https://outlook.office.com/IMAP.AccessAsUser.All',
} as const;

const TokenToolPage: React.FC = () => {
  const { message } = App.useApp();
  const intl = useIntl();
  const [configForm] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [authorizeUrl, setAuthorizeUrl] = useState('');
  const [callbackUrl, setCallbackUrl] = useState('');
  const [tokenResult, setTokenResult] = useState<TokenResult | null>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const [saveMode, setSaveMode] = useState<'update' | 'create'>('update');
  const [accounts, setAccounts] = useState<
    Array<{ id: number; email: string; status?: string }>
  >([]);
  const [accountId, setAccountId] = useState<number | undefined>();
  const [newEmail, setNewEmail] = useState('');

  const loadConfig = async () => {
    setLoading(true);
    try {
      const res = await fetchTokenToolConfig();
      if (res?.success === false) {
        message.error(pickTokenToolError(res, 'Tải cấu hình thất bại'));
        return;
      }
      const cfg = res.data || {};
      configForm.setFieldsValue({
        client_id: cfg.client_id || '',
        redirect_uri:
          cfg.redirect_uri || `${window.location.origin}/token-tool/callback`,
        scope: cfg.scope || DEFAULT_SCOPE,
        prompt_consent: !!cfg.prompt_consent,
      });
    } catch (error: any) {
      message.error(
        pickTokenToolError(
          error?.response?.data,
          error?.message || 'Tải cấu hình thất bại',
        ),
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const collectConfig = (): TokenToolConfig => {
    const values = configForm.getFieldsValue();
    return {
      client_id: values.client_id?.trim() || '',
      client_secret: '',
      redirect_uri: values.redirect_uri?.trim() || '',
      scope: values.scope?.trim() || DEFAULT_SCOPE,
      tenant: 'consumers',
      prompt_consent: !!values.prompt_consent,
    };
  };

  const onSaveConfig = async () => {
    try {
      const res = await saveTokenToolConfig(collectConfig());
      if (res?.success === false) {
        message.error(pickTokenToolError(res, 'Lưu thất bại'));
        return;
      }
      message.success(res.message || 'Đã lưu cấu hình');
    } catch (error: any) {
      message.error(
        pickTokenToolError(error?.response?.data, error?.message || 'Lưu thất bại'),
      );
    }
  };

  const onPrepare = async () => {
    setLoading(true);
    try {
      const res = await prepareOAuth(collectConfig());
      if (res?.success === false) {
        message.error(pickTokenToolError(res, 'Tạo liên kết cấp quyền thất bại'));
        return;
      }
      const url = res.data?.authorize_url || '';
      setAuthorizeUrl(url);
      if (!url) {
        message.error('Địa chỉ cấp quyền bị trống');
        return;
      }
      message.success('Đã tạo liên kết cấp quyền');
    } catch (error: any) {
      message.error(
        pickTokenToolError(error?.response?.data, error?.message || 'Tạo thất bại'),
      );
    } finally {
      setLoading(false);
    }
  };

  const onExchange = async () => {
    if (!callbackUrl.trim()) {
      message.error('Hãy dán URL callback');
      return;
    }
    setLoading(true);
    try {
      const res = await exchangeToken(callbackUrl.trim());
      if (res?.success === false) {
        message.error(pickTokenToolError(res, 'Đổi Token thất bại'));
        return;
      }
      setTokenResult(res.data || null);
      message.success('Đổi Token thành công');
    } catch (error: any) {
      message.error(
        pickTokenToolError(error?.response?.data, error?.message || 'Đổi thất bại'),
      );
    } finally {
      setLoading(false);
    }
  };

  const openSave = async () => {
    if (!tokenResult?.refresh_token) {
      message.error('Hãy đổi Token thành công trước');
      return;
    }
    setSaveOpen(true);
    try {
      const res = await fetchTokenToolAccounts();
      if (res?.success) {
        setAccounts(res.data || []);
      }
    } catch {
      // ignore
    }
  };

  const confirmSave = async () => {
    if (!tokenResult?.refresh_token) return;
    try {
      const body: any = {
        mode: saveMode,
        refresh_token: tokenResult.refresh_token,
        client_id:
          tokenResult.client_id || configForm.getFieldValue('client_id'),
      };
      if (saveMode === 'update') {
        if (!accountId) {
          message.error('Hãy chọn tài khoản');
          return;
        }
        body.account_id = accountId;
      } else {
        if (!newEmail.trim()) {
          message.error('Hãy nhập email cho tài khoản mới');
          return;
        }
        body.email = newEmail.trim();
      }
      const res = await saveTokenToAccount(body);
      if (res?.success === false) {
        message.error(pickTokenToolError(res, 'Ghi thất bại'));
        return;
      }
      message.success(res.message || 'Đã ghi Token vào tài khoản');
      setSaveOpen(false);
    } catch (error: any) {
      message.error(
        pickTokenToolError(error?.response?.data, error?.message || 'Ghi thất bại'),
      );
    }
  };

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.tokenTool.title',
        defaultMessage: 'Công cụ OAuth Token',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.tokenTool.subtitle',
        defaultMessage: 'Lấy và làm mới token cấp quyền email',
      })}
    >
      <Space direction="vertical" size={16} style={{ width: '100%' }}>
        <Collapse
          defaultActiveKey={['guide']}
          items={[
            {
              key: 'guide',
              label: 'Hướng dẫn nhanh đăng ký ứng dụng Azure',
              children: <TokenToolGuide />,
            },
          ]}
        />

        <ProCard title="Cấu hình OAuth" variant="outlined" loading={loading && !authorizeUrl}>
          <Form
            form={configForm}
            layout="vertical"
            initialValues={{ scope: DEFAULT_SCOPE }}
          >
            <Form.Item
              name="client_id"
              label="Client ID"
              rules={[{ required: true, message: 'Hãy nhập Client ID' }]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="redirect_uri" label="Redirect URI">
              <Input />
            </Form.Item>
            <Form.Item name="scope" label="Scope">
              <Input.TextArea rows={2} />
            </Form.Item>
            <Space wrap style={{ marginBottom: 16 }}>
              <Typography.Text type="secondary">Mẫu: </Typography.Text>
              <Button
                size="small"
                onClick={() =>
                  configForm.setFieldValue('scope', SCOPE_PRESETS.graph)
                }
              >
                Thư Graph
              </Button>
              <Button
                size="small"
                onClick={() =>
                  configForm.setFieldValue('scope', SCOPE_PRESETS.imap)
                }
              >
                IMAP
              </Button>
            </Space>
            <Typography.Paragraph type="secondary" style={{ marginTop: -8 }}>
              Nên ưu tiên mẫu Thư Graph (luồng đọc thư mặc định của hệ thống); nếu cần giao thức IMAP,
              hãy chuyển sang mẫu IMAP.
            </Typography.Paragraph>
            <Form.Item
              name="prompt_consent"
              valuePropName="checked"
              label="Buộc hiện màn hình đồng ý"
            >
              <Checkbox>prompt=consent</Checkbox>
            </Form.Item>
            <Space wrap>
              <Button onClick={() => void onSaveConfig()}>Lưu cấu hình</Button>
              <Button type="primary" loading={loading} onClick={() => void onPrepare()}>
                Tạo liên kết cấp quyền
              </Button>
            </Space>
          </Form>
        </ProCard>

        {authorizeUrl ? (
          <ProCard title="Liên kết cấp quyền" variant="outlined">
            <Input.TextArea rows={3} value={authorizeUrl} readOnly />
            <Space style={{ marginTop: 12 }}>
              <Button
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(authorizeUrl);
                    message.success('Đã sao chép');
                  } catch {
                    message.error('Sao chép thất bại');
                  }
                }}
              >
                Sao chép
              </Button>
              <Button type="primary" href={authorizeUrl} target="_blank">
                Mở
              </Button>
            </Space>
          </ProCard>
        ) : null}

        <ProCard title="Dán URL callback để đổi Token" variant="outlined">
          <Input.TextArea
            rows={3}
            placeholder="Dán URL callback trên thanh địa chỉ trình duyệt vào đây"
            value={callbackUrl}
            onChange={(e) => setCallbackUrl(e.target.value)}
          />
          <Button
            type="primary"
            style={{ marginTop: 12 }}
            loading={loading}
            onClick={() => void onExchange()}
          >
            Đổi Token
          </Button>
        </ProCard>

        {tokenResult ? (
          <ProCard
            title="Kết quả Token"
            variant="outlined"
            extra={
              <Button type="primary" onClick={() => void openSave()}>
                Ghi vào tài khoản
              </Button>
            }
          >
            {(
              [
                ['refresh_token', tokenResult.refresh_token],
                ['access_token', tokenResult.access_token],
                ['client_id', tokenResult.client_id],
                ['granted_scope', tokenResult.granted_scope],
                ['expires_in', String(tokenResult.expires_in || '')],
              ] as Array<[string, string | undefined]>
            ).map(([key, value]) => (
              <div key={key} style={{ marginBottom: 8 }}>
                <Typography.Text type="secondary">{key}</Typography.Text>
                <Input.TextArea
                  rows={key.includes('token') ? 2 : 1}
                  value={value || ''}
                  readOnly
                />
              </div>
            ))}
          </ProCard>
        ) : null}
      </Space>

      <Modal
        title="Ghi vào tài khoản"
        open={saveOpen}
        onCancel={() => setSaveOpen(false)}
        onOk={() => void confirmSave()}
        destroyOnHidden
      >
        <Radio.Group
          value={saveMode}
          onChange={(e) => setSaveMode(e.target.value)}
          style={{ marginBottom: 16 }}
        >
          <Radio.Button value="update">Cập nhật tài khoản có sẵn</Radio.Button>
          <Radio.Button value="create">Tạo tài khoản mới</Radio.Button>
        </Radio.Group>
        {saveMode === 'update' ? (
          <Select
            style={{ width: '100%' }}
            placeholder="Chọn tài khoản"
            value={accountId}
            onChange={setAccountId}
            options={accounts.map((a) => ({
              label: `${a.email} (${a.status || 'active'})`,
              value: a.id,
            }))}
          />
        ) : (
          <Input
            placeholder="Email tài khoản mới"
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
          />
        )}
      </Modal>
    </PageContainer>
  );
};

export default TokenToolPage;
