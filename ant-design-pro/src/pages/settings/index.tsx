import {
  CopyOutlined,
  KeyOutlined,
  MoreOutlined,
  ReloadOutlined,
  SaveOutlined,
  SyncOutlined,
  UndoOutlined,
} from '@ant-design/icons';
import { PageContainer, ProCard } from '@ant-design/pro-components';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useIntl } from '@umijs/max';
import {
  Alert,
  App,
  AutoComplete,
  Button,
  Collapse,
  Descriptions,
  Divider,
  Dropdown,
  Form,
  Input,
  InputNumber,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tabs,
  Tag,
  Typography,
  theme,
} from 'antd';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  type UnsavedChangesDecision,
  useUnsavedChangesGuard,
} from '@/hooks/useUnsavedChangesGuard';
import {
  createExternalApiKey,
  type CreateExternalApiKeyResponse,
  type ExternalApiKeyItem,
  fetchDeploymentInfo,
  fetchSettings,
  fetchVerificationAiModels,
  type VerificationAiTestResponse,
  type WebhookTestResponse,
  normalizePollingSettings,
  POLLING_COUNT_MAX,
  POLLING_COUNT_MIN,
  POLLING_INTERVAL_MAX,
  POLLING_INTERVAL_MIN,
  pickSettingsError,
  syncCfWorkerDomains,
  testEmailNotification,
  testTelegram,
  testVerificationAi,
  testWebhook,
  triggerSystemUpdate,
  updateSettings,
  validateCron,
} from '@/services/outlook/settings';
import { fetchTempEmailOptions } from '@/services/outlook/tempEmails';
import {
  formatJsonSetting,
  getDomainNames,
  getInitialSettingsTab,
  parseDomainSetting,
  parseObjectSetting,
} from './tempMailSettings';
import {
  API_KEY_EXPIRY_OPTIONS,
  getApiKeyExpiryLabel,
  getApiKeyStatus,
  getInvalidEmailScope,
  parseEmailScope,
} from '@/utils/apiKey';

type KeyRow = ExternalApiKeyItem & { _localId: string };

const newLocalId = () =>
  `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

const describeAiError = (error?: string) =>
  ({
    config_incomplete: 'Cấu hình chưa đầy đủ, hãy kiểm tra Base URL, API Key và mô hình.',
    request_failed: 'Lỗi mạng, DNS hoặc quá thời gian chờ, hãy chắc chắn máy chủ truy cập được địa chỉ dịch vụ.',
    http_error: 'Dịch vụ trả về lỗi, hãy kiểm tra API Key, tên mô hình, hạn mức và URL.',
    invalid_response_format: 'Truy cập được dịch vụ nhưng định dạng phản hồi không tương thích OpenAI.',
    invalid_ai_output: 'Truy cập được dịch vụ nhưng kết quả phân tích mã xác minh không đúng định dạng quy ước.',
  })[error || ''] || 'Kết nối thất bại, hãy xem trạng thái và thông tin endpoint bên dưới.';

const isAiProbeSuccessful = (result?: VerificationAiTestResponse | null) =>
  Boolean(result?.ok && result?.contract_ok !== false);

const buildAiTestFailureResult = (error: any): VerificationAiTestResponse => {
  const payload =
    error?.data ||
    error?.info ||
    error?.response?.data ||
    {};
  const serverError = payload?.error;
  const message =
    (typeof serverError === 'object' && serverError?.message) ||
    (typeof serverError === 'string' && serverError) ||
    payload?.message ||
    error?.message ||
    'Kiểm tra kết nối AI thất bại';
  const model = String(payload?.model || '').trim();
  const endpoint = String(payload?.endpoint || '').trim();

  return {
    success: false,
    ok: false,
    connectivity_ok: false,
    contract_ok: false,
    probe: {
      error: 'request_failed',
      message,
      model,
      endpoint,
      http_status: Number(payload?.status || error?.status || 0) || undefined,
    },
  };
};

const SettingsPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const intl = useIntl();
  const queryClient = useQueryClient();
  const { token } = theme.useToken();
  const [form] = Form.useForm();
  const [keyForm] = Form.useForm();
  const [activeTab, setActiveTab] = useState(() =>
    getInitialSettingsTab(
      typeof window === 'undefined' ? '' : window.location.search,
    ),
  );
  const selectedTempMailProvider = Form.useWatch('temp_mail_provider', form);
  const [saving, setSaving] = useState(false);
  const [creatingKey, setCreatingKey] = useState(false);
  const [createKeyOpen, setCreateKeyOpen] = useState(false);
  const [createdKey, setCreatedKey] =
    useState<CreateExternalApiKeyResponse | null>(null);
  const [dirty, setDirty] = useState(false);
  const [keyRows, setKeyRows] = useState<KeyRow[]>([]);
  const [keyDetail, setKeyDetail] = useState<KeyRow | null>(null);
  const [originalKeysCanonical, setOriginalKeysCanonical] = useState('[]');
  const [deployment, setDeployment] = useState<Record<string, any> | null>(
    null,
  );
  const [deploymentLoading, setDeploymentLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [cfSyncLoading, setCfSyncLoading] = useState(false);
  const [aiModels, setAiModels] = useState<string[]>([]);
  const [aiModelsLoading, setAiModelsLoading] = useState(false);
  const [aiTestLoading, setAiTestLoading] = useState(false);
  const [aiTestResult, setAiTestResult] =
    useState<VerificationAiTestResponse | null>(null);
  const [webhookTestLoading, setWebhookTestLoading] = useState(false);
  const [webhookTestResult, setWebhookTestResult] =
    useState<WebhookTestResponse | null>(null);

  const settingsQuery = useQuery({
    queryKey: ['settings'],
    queryFn: fetchSettings,
  });
  const tempMailOptionsQuery = useQuery({
    queryKey: ['temp-email-options', 'settings'],
    queryFn: () => fetchTempEmailOptions(),
  });
  const tempMailProviderOptions = useMemo(() => {
    const catalog = tempMailOptionsQuery.data?.options?.providers || [];
    const options = catalog
      .map((provider) => ({
        label: provider.label || provider.name || '',
        value: provider.name || '',
      }))
      .filter((provider) => provider.value);
    if (
      selectedTempMailProvider &&
      !options.some((provider) => provider.value === selectedTempMailProvider)
    ) {
      options.unshift({
        label: `${selectedTempMailProvider} (cấu hình hiện tại)`,
        value: selectedTempMailProvider,
      });
    }
    return options;
  }, [selectedTempMailProvider, tempMailOptionsQuery.data]);

  const confirmUnsavedNavigation = useCallback(
    ({ proceed, stay }: UnsavedChangesDecision) => {
      modal.confirm({
        title: 'Bỏ thay đổi chưa lưu và rời đi?',
        content: 'Rời trang cài đặt hệ thống sẽ mất các thay đổi chưa lưu trong biểu mẫu.',
        okText: 'Bỏ và rời đi',
        okButtonProps: { danger: true },
        cancelText: 'Tiếp tục sửa',
        onOk: proceed,
        onCancel: stay,
      });
    },
    [modal],
  );
  useUnsavedChangesGuard(dirty, confirmUnsavedNavigation);

  // 后端 GET 返回脱敏占位；PUT 时若值仍等于脱敏串则视为未修改（后端会跳过）
  const [secretMasks, setSecretMasks] = useState<Record<string, string>>({});

  useEffect(() => {
    if (dirty) return;
    const s = settingsQuery.data?.settings;
    if (!s) return;
    const masks: Record<string, string> = {
      telegram_bot_token: String(s.telegram_bot_token || ''),
      webhook_notification_token: String(s.webhook_notification_token || ''),
      verification_ai_api_key: String(s.verification_ai_api_key_masked || ''),
      temp_mail_api_key: String(s.temp_mail_api_key_masked || ''),
      external_api_key: String(s.external_api_key_masked || ''),
      cf_worker_admin_key: String(s.cf_worker_admin_key_masked || ''),
      watchtower_token: String(s.watchtower_token || ''),
    };
    setSecretMasks(masks);

    const keys: KeyRow[] = (
      Array.isArray(s.external_api_keys) ? s.external_api_keys : []
    ).map((item: ExternalApiKeyItem) => ({
      ...item,
      api_key: item.api_key || item.api_key_masked || '',
      allowed_emails: Array.isArray(item.allowed_emails)
        ? item.allowed_emails
        : typeof item.allowed_emails === 'string' && item.allowed_emails
          ? item.allowed_emails
              .split(/[\n,]/)
              .map((x) => x.trim())
              .filter(Boolean)
          : [],
      _localId: item.id != null ? `id_${item.id}` : newLocalId(),
    }));
    setKeyRows(keys);
    setOriginalKeysCanonical(
      JSON.stringify(
        keys.map((k) => ({
          id: k.id,
          name: k.name || '',
          api_key: k.api_key || '',
          enabled: k.enabled !== false,
          pool_access: !!k.pool_access,
          allowed_emails: k.allowed_emails || [],
          expires_at: k.expires_at || '',
        })),
      ),
    );

    const whitelist = Array.isArray(s.external_api_ip_whitelist)
      ? s.external_api_ip_whitelist.join('\n')
      : typeof s.external_api_ip_whitelist === 'string'
        ? s.external_api_ip_whitelist
        : '';

    const pollingSettings = normalizePollingSettings(
      Number(s.polling_interval ?? 10),
      Number(s.polling_count ?? 5),
    );

    form.setFieldsValue({
      enable_scheduled_refresh:
        s.enable_scheduled_refresh === 'true' ||
        s.enable_scheduled_refresh === true,
      use_cron_schedule:
        s.use_cron_schedule === 'true' || s.use_cron_schedule === true,
      refresh_cron: s.refresh_cron || '0 2 * * *',
      refresh_interval_days: Number(s.refresh_interval_days || 30),
      refresh_delay_seconds: Number(s.refresh_delay_seconds || 5),
      enable_auto_polling: !!s.enable_auto_polling,
      polling_interval: pollingSettings.polling_interval,
      polling_count: pollingSettings.polling_count,
      email_notification_enabled: !!s.email_notification_enabled,
      email_notification_recipient: s.email_notification_recipient || '',
      webhook_notification_enabled: !!s.webhook_notification_enabled,
      webhook_notification_url: s.webhook_notification_url || '',
      webhook_notification_token: masks.webhook_notification_token,
      telegram_bot_token: masks.telegram_bot_token,
      telegram_chat_id: s.telegram_chat_id || '',
      telegram_poll_interval: Number(s.telegram_poll_interval || 600),
      telegram_proxy_url: s.telegram_proxy_url || '',
      verification_ai_enabled: !!s.verification_ai_enabled,
      verification_ai_base_url: s.verification_ai_base_url || '',
      verification_ai_model: s.verification_ai_model || '',
      verification_ai_api_key: masks.verification_ai_api_key,
      temp_mail_provider: s.temp_mail_provider || '',
      temp_mail_api_base_url: s.temp_mail_api_base_url || '',
      temp_mail_api_key: masks.temp_mail_api_key,
      temp_mail_domains_text: formatJsonSetting(s.temp_mail_domains, []),
      temp_mail_default_domain: s.temp_mail_default_domain || '',
      temp_mail_prefix_rules_text: formatJsonSetting(
        s.temp_mail_prefix_rules,
        {},
      ),
      cf_worker_base_url: s.cf_worker_base_url || '',
      cf_worker_admin_key: masks.cf_worker_admin_key,
      cf_worker_prefix_rules_text: formatJsonSetting(
        s.cf_worker_prefix_rules,
        {},
      ),
      external_api_public_mode: !!s.external_api_public_mode,
      external_api_rate_limit_per_minute: Number(
        s.external_api_rate_limit_per_minute || 60,
      ),
      external_api_key: masks.external_api_key,
      external_api_ip_whitelist_text: whitelist,
      external_api_disable_raw_content: !!s.external_api_disable_raw_content,
      external_api_disable_wait_message: !!s.external_api_disable_wait_message,
      external_api_disable_pool_claim_random:
        !!s.external_api_disable_pool_claim_random,
      external_api_disable_pool_claim_release:
        !!s.external_api_disable_pool_claim_release,
      external_api_disable_pool_claim_complete:
        !!s.external_api_disable_pool_claim_complete,
      external_api_disable_pool_stats: !!s.external_api_disable_pool_stats,
      pool_external_enabled: !!s.pool_external_enabled,
      watchtower_url: s.watchtower_url || '',
      watchtower_token: masks.watchtower_token,
      update_method: s.update_method || 'watchtower',
      login_password: '',
    });
    setDirty(false);
  }, [dirty, settingsQuery.data, form]);

  const buildKeysPayload = (): ExternalApiKeyItem[] | null => {
    const normalized = keyRows.map((k) => ({
      id: k.id,
      name: String(k.name || '').trim(),
      api_key: String(k.api_key || '').trim(),
      enabled: k.enabled !== false,
      pool_access: !!k.pool_access,
      expires_at: k.expires_at || '',
      allowed_emails: Array.isArray(k.allowed_emails)
        ? k.allowed_emails
        : String(k.allowed_emails || '')
            .split(/[\n,]/)
            .map((x) => x.trim())
            .filter(Boolean),
    }));
    const canonical = JSON.stringify(normalized);
    if (canonical === originalKeysCanonical) {
      return null; // 未改动，不提交
    }
    for (const [i, item] of normalized.entries()) {
      if (!item.name) {
        throw new Error(`Tên của Key thứ ${i + 1} không được để trống`);
      }
      if (item.id == null && !item.api_key) {
        throw new Error(`Hãy dùng quy trình “Tạo Key” để thêm “${item.name}”`);
      }
    }
    return normalized;
  };

  const onSave = async () => {
    const values = await form.validateFields().catch(() => null);
    if (!values) return;
    setSaving(true);
    try {
      const payload: Record<string, any> = {
        ...values,
        enable_scheduled_refresh: values.enable_scheduled_refresh
          ? 'true'
          : 'false',
        use_cron_schedule: values.use_cron_schedule ? 'true' : 'false',
      };

      // 敏感字段：仍等于脱敏占位时不提交；Webhook Token 留空表示清空
      const secretKeys = [
        'telegram_bot_token',
        'webhook_notification_token',
        'verification_ai_api_key',
        'temp_mail_api_key',
        'external_api_key',
        'cf_worker_admin_key',
        'watchtower_token',
        'login_password',
      ] as const;
      for (const key of secretKeys) {
        const raw = String(values[key] ?? '').trim();
        const mask = String(secretMasks[key] || '');
        if (key === 'webhook_notification_token' && !raw) {
          payload[key] = '';
        } else if (!raw || (mask && raw === mask)) {
          delete payload[key];
        }
      }

      try {
        payload.temp_mail_domains = parseDomainSetting(
          values.temp_mail_domains_text,
          'Tên miền email tạm khả dụng',
        );
        payload.temp_mail_prefix_rules = parseObjectSetting(
          values.temp_mail_prefix_rules_text,
          'Quy tắc tiền tố email tạm',
        );
        payload.cf_worker_prefix_rules = parseObjectSetting(
          values.cf_worker_prefix_rules_text,
          'Quy tắc tiền tố Cloudflare Worker',
        );
      } catch (error: any) {
        message.error(error?.message || 'Định dạng cấu hình email tạm không hợp lệ');
        return;
      }
      delete payload.temp_mail_domains_text;
      delete payload.temp_mail_prefix_rules_text;
      delete payload.cf_worker_prefix_rules_text;

      // IP 白名单：文本 → string[]
      const wlText = String(values.external_api_ip_whitelist_text || '');
      payload.external_api_ip_whitelist = wlText
        .split('\n')
        .map((l: string) => l.trim())
        .filter(Boolean);
      delete payload.external_api_ip_whitelist_text;

      try {
        const keysPayload = buildKeysPayload();
        if (keysPayload) {
          payload.external_api_keys = keysPayload;
        }
      } catch (e: any) {
        message.error(e?.message || 'Cấu hình API Key không hợp lệ');
        return;
      }

      const res = await updateSettings(payload);
      if (res?.success === false) {
        message.error(pickSettingsError(res, 'Lưu thất bại'));
        return;
      }
      message.success(res.message || 'Đã lưu cài đặt');
      form.setFieldValue('login_password', '');
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
      setDirty(false);
    } catch (error: any) {
      message.error(
        pickSettingsError(
          error?.data || error?.info || error?.response?.data,
          error?.message || 'Lưu thất bại',
        ),
      );
    } finally {
      setSaving(false);
    }
  };

  const getVerificationAiPayload = () => ({
    enabled: form.getFieldValue('verification_ai_enabled'),
    base_url: String(
      form.getFieldValue('verification_ai_base_url') || '',
    ).trim(),
    model: String(form.getFieldValue('verification_ai_model') || '').trim(),
    api_key: String(
      form.getFieldValue('verification_ai_api_key') || '',
    ).trim(),
  });

  const loadVerificationAiModels = async () => {
    const payload = getVerificationAiPayload();
    if (!payload.base_url || !payload.api_key) {
      message.error('Hãy điền Base URL và API Key trước');
      return;
    }
    setAiModelsLoading(true);
    try {
      const res = await fetchVerificationAiModels(payload);
      if (!res?.ok) {
        message.error(res?.message || 'Không tải được danh sách mô hình');
        return;
      }
      setAiModels(res.models || []);
      message.success(res.message || 'Đã tải danh sách mô hình');
    } catch (error: any) {
      message.error(error?.message || 'Không tải được danh sách mô hình');
    } finally {
      setAiModelsLoading(false);
    }
  };

  const testVerificationAiConnection = async () => {
    const payload = getVerificationAiPayload();
    if (!payload.base_url || !payload.api_key || !payload.model) {
      message.error('Hãy điền Base URL, API Key và mô hình trước');
      return;
    }
    setAiTestLoading(true);
    setAiTestResult(null);
    try {
      const res = await testVerificationAi(payload);
      setAiTestResult(res);
      if (isAiProbeSuccessful(res)) {
        message.success('Kết nối AI bình thường');
      } else if (res?.connectivity_ok) {
        message.warning(
          res?.probe?.message || describeAiError(res?.probe?.error),
        );
      } else {
        message.error(res?.probe?.message || describeAiError(res?.probe?.error));
      }
    } catch (error: any) {
      const failure = buildAiTestFailureResult(error);
      setAiTestResult(failure);
      message.error(
        failure.probe?.message || describeAiError(failure.probe?.error),
      );
    } finally {
      setAiTestLoading(false);
    }
  };

  const runTest = async (
    fn: () => Promise<any>,
    okText = 'Kiểm tra thành công',
    failText = 'Kiểm tra thất bại',
  ) => {
    try {
      const res = await fn();
      if (res?.success === false) {
        message.error(pickSettingsError(res, failText));
        return;
      }
      message.success(res?.message || okText);
    } catch (error: any) {
      message.error(
        pickSettingsError(
          error?.data || error?.info || error?.response?.data,
          error?.message || failText,
        ),
      );
    }
  };

  const testSavedWebhook = async () => {
    if (dirty) {
      message.warning('Hãy lưu cấu hình Webhook hiện tại trước khi kiểm tra cấu hình đã lưu');
      return;
    }
    if (!form.getFieldValue('webhook_notification_enabled')) {
      message.warning('Hãy bật Webhook và lưu cấu hình trước khi kiểm tra');
      return;
    }
    setWebhookTestLoading(true);
    setWebhookTestResult(null);
    try {
      const result = await testWebhook({});
      setWebhookTestResult(result);
      if (result?.success === false) {
        message.error(pickSettingsError(result, 'Kiểm tra Webhook thất bại'));
      } else {
        message.success(result?.message || 'Kiểm tra Webhook thành công');
      }
    } catch (error: any) {
      const payload =
        error?.data ||
        error?.info ||
        error?.response?.data || {
          error: error?.message || 'Kiểm tra Webhook thất bại',
        };
      const diagnostics = {
        status_code: payload?.status_code,
        duration_ms: payload?.duration_ms,
        attempts: payload?.attempts,
      };
      const normalized: WebhookTestResponse = {
        success: false,
        ...diagnostics,
        error:
          payload?.error && typeof payload.error === 'object'
            ? { ...payload.error, ...diagnostics }
            : {
                message: payload?.error || payload?.message || 'Kiểm tra Webhook thất bại',
                ...diagnostics,
              },
      };
      setWebhookTestResult(normalized);
      message.error(pickSettingsError(normalized, 'Kiểm tra Webhook thất bại'));
    } finally {
      setWebhookTestLoading(false);
    }
  };

  const loadDeployment = async () => {
    setDeploymentLoading(true);
    try {
      const res = await fetchDeploymentInfo();
      if (res?.success === false) {
        message.error(pickSettingsError(res, 'Không lấy được thông tin triển khai'));
        return;
      }
      setDeployment(res.deployment || null);
    } catch (error: any) {
      message.error(error?.message || 'Không lấy được thông tin triển khai');
    } finally {
      setDeploymentLoading(false);
    }
  };

  const onTriggerUpdate = () => {
    const method = form.getFieldValue('update_method') || 'watchtower';
    modal.confirm({
      title: 'Xác nhận kích hoạt cập nhật hệ thống?',
      content: `Sẽ kích hoạt cập nhật hệ thống bằng phương thức “${method}”`,
      onOk: async () => {
        setUpdateLoading(true);
        try {
          const res = await triggerSystemUpdate(String(method));
          if (res?.success === false) {
            message.error(pickSettingsError(res, 'Kích hoạt cập nhật thất bại'));
            return;
          }
          message.success(res.message || 'Đã kích hoạt cập nhật');
          await loadDeployment();
        } catch (error: any) {
          message.error(error?.message || 'Kích hoạt cập nhật thất bại');
        } finally {
          setUpdateLoading(false);
        }
      },
    });
  };

  const onSyncCfDomains = async () => {
    setCfSyncLoading(true);
    try {
      const res = await syncCfWorkerDomains();
      if (res?.success === false) {
        message.error(pickSettingsError(res, 'Đồng bộ tên miền CF thất bại'));
        return;
      }
      message.success(res.message || 'Đồng bộ tên miền CF thành công');
      await queryClient.invalidateQueries({ queryKey: ['settings'] });
    } catch (error: any) {
      message.error(error?.message || 'Đồng bộ tên miền CF thất bại');
    } finally {
      setCfSyncLoading(false);
    }
  };

  const updateKeyRow = (localId: string, patch: Partial<KeyRow>) => {
    setKeyRows((rows) =>
      rows.map((r) => (r._localId === localId ? { ...r, ...patch } : r)),
    );
    setDirty(true);
  };

  const toggleKeyStatus = (row: KeyRow) => {
    const status = getApiKeyStatus(row);
    if (status === 'expired') {
      message.warning('Không thể bật trực tiếp Key đã hết hạn, hãy tạo lại');
      return;
    }
    const enabled = row.enabled === false;
    updateKeyRow(row._localId, { enabled });
    setKeyDetail((current) =>
      current?._localId === row._localId ? { ...current, enabled } : current,
    );
  };

  const deleteKeyRow = (row: KeyRow) => {
    modal.confirm({
      title: 'Xóa “' + (row.name || 'Key chưa đặt tên') + '”?',
      content: 'Sau khi xóa, Key này không còn gọi được; có hiệu lực ngay khi lưu cài đặt.',
      okText: 'Xóa',
      okButtonProps: { danger: true },
      cancelText: 'Hủy',
      onOk: () => {
        setKeyRows((rows) =>
          rows.filter((item) => item._localId !== row._localId),
        );
        setKeyDetail((current) =>
          current?._localId === row._localId ? null : current,
        );
        setDirty(true);
      },
    });
  };

  const openCreateKey = () => {
    if (dirty) {
      message.warning('Hãy lưu hoặc bỏ các thay đổi hiện tại trước khi tạo API Key');
      return;
    }
    keyForm.resetFields();
    keyForm.setFieldsValue({
      expires_in_days: 90,
      allowed_emails_text: '',
      pool_access: false,
      enabled: true,
    });
    setCreateKeyOpen(true);
  };

  const onCreateKey = async () => {
    const values = await keyForm.validateFields().catch(() => null);
    if (!values) return;

    setCreatingKey(true);
    try {
      const result = await createExternalApiKey({
        name: String(values.name || '').trim(),
        expires_in_days:
          Number(values.expires_in_days) > 0
            ? Number(values.expires_in_days)
            : null,
        allowed_emails: parseEmailScope(values.allowed_emails_text),
        pool_access: !!values.pool_access,
        enabled: values.enabled !== false,
      });
      if (result?.success === false || !result?.api_key || !result?.item) {
        message.error(pickSettingsError(result, 'Tạo API Key thất bại'));
        return;
      }
      setCreateKeyOpen(false);
      setCreatedKey(result);
      await settingsQuery.refetch();
    } catch (error: any) {
      message.error(
        pickSettingsError(
          error?.data || error?.info || error?.response?.data,
          error?.message || 'Tạo API Key thất bại',
        ),
      );
    } finally {
      setCreatingKey(false);
    }
  };

  const copyCreatedKey = async () => {
    if (!createdKey?.api_key) return;
    try {
      await navigator.clipboard.writeText(createdKey.api_key);
      message.success('Đã sao chép API Key');
    } catch {
      message.error('Sao chép thất bại, hãy chọn và sao chép thủ công');
    }
  };

  const reloadSettings = async () => {
    try {
      const result = await settingsQuery.refetch();
      if (result.error) throw result.error;
      setDirty(false);
      message.success('Đã tải lại cài đặt từ máy chủ');
    } catch (error: any) {
      message.error(error?.message || 'Tải lại thất bại');
    }
  };

  const onReload = () => {
    if (!dirty) {
      void reloadSettings();
      return;
    }
    modal.confirm({
      title: 'Bỏ thay đổi chưa lưu?',
      content: 'Tải lại sẽ ghi đè biểu mẫu bằng cài đặt trên máy chủ, không thể hoàn tác.',
      okText: 'Bỏ và tải lại',
      okButtonProps: { danger: true },
      cancelText: 'Tiếp tục sửa',
      onOk: reloadSettings,
    });
  };

  const sMeta = settingsQuery.data?.settings || {};
  const aiTestSuccessful = isAiProbeSuccessful(aiTestResult);

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.settings.title',
        defaultMessage: 'Cài đặt hệ thống',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.settings.subtitle',
        defaultMessage: 'Cấu hình khóa truy cập, danh sách trắng và tùy chọn triển khai',
      })}
      extra={
        <Space>
          <Typography.Text type={dirty ? 'warning' : 'secondary'}>
            {dirty ? 'Có thay đổi chưa lưu' : 'Đã lưu mọi thay đổi'}
          </Typography.Text>
          <Button
            icon={<ReloadOutlined />}
            loading={settingsQuery.isFetching}
            onClick={onReload}
          >
            Tải lại
          </Button>
          <Button
            type="primary"
            icon={<SaveOutlined />}
            loading={saving}
            disabled={!dirty}
            onClick={() => void onSave()}
          >
            Lưu
          </Button>
        </Space>
      }
    >
      <Form
        form={form}
        layout="vertical"
        disabled={settingsQuery.isLoading}
        onValuesChange={() => setDirty(true)}
      >
        {dirty ? (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 16 }}
            message="Trang này có thay đổi chưa lưu"
            description="Chuyển tab vẫn giữ nội dung đã nhập; bạn sẽ được hỏi xác nhận trước khi rời trang, làm mới hoặc tải lại."
          />
        ) : null}
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={[
            {
              key: 'refresh',
              label: 'Làm mới Token',
              children: (
                <ProCard variant="outlined">
                  <Form.Item
                    name="enable_scheduled_refresh"
                    label="Bật làm mới theo lịch"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="use_cron_schedule"
                    label="Dùng biểu thức Cron"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    noStyle
                    shouldUpdate={(previous, current) =>
                      previous.use_cron_schedule !== current.use_cron_schedule
                    }
                  >
                    {({ getFieldValue }) =>
                      getFieldValue('use_cron_schedule') ? (
                        <Form.Item name="refresh_cron" label="Cron">
                          <Input
                            addonAfter={
                              <Button
                                type="link"
                                size="small"
                                onClick={async () => {
                                  const cron =
                                    form.getFieldValue('refresh_cron');
                                  await runTest(
                                    () => validateCron(String(cron || '')),
                                    'Cron hợp lệ',
                                    'Cron không hợp lệ',
                                  );
                                }}
                              >
                                Kiểm tra
                              </Button>
                            }
                          />
                        </Form.Item>
                      ) : (
                        <Form.Item
                          name="refresh_interval_days"
                          label="Chu kỳ làm mới (ngày)"
                        >
                          <InputNumber
                            min={1}
                            max={365}
                            style={{ width: '100%' }}
                          />
                        </Form.Item>
                      )
                    }
                  </Form.Item>
                  <Form.Item
                    name="refresh_delay_seconds"
                    label="Độ trễ giữa các tài khoản (giây)"
                  >
                    <InputNumber min={0} max={3600} style={{ width: '100%' }} />
                  </Form.Item>
                </ProCard>
              ),
            },
            {
              key: 'polling',
              label: 'Tự động dò thư',
              children: (
                <ProCard variant="outlined">
                  <Alert
                    type="info"
                    showIcon
                    style={{ marginBottom: 16 }}
                    message="Tham số dò thư dùng chung một cấu hình được lưu"
                    description="Trang này và trang hộp thư dùng chung cài đặt backend. Trang hộp thư sẽ lưu thay đổi trước khi bắt đầu theo dõi nên không mất khi tải lại trang."
                  />
                  <Form.Item
                    name="enable_auto_polling"
                    label="Tự động dò thư (cấu hình backend)"
                    valuePropName="checked"
                    extra="Cài đặt được lưu; khi bật, chọn tài khoản ở trang hộp thư sẽ tự theo dõi, sao chép địa chỉ email cũng kích hoạt theo dõi"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="polling_interval"
                    label="Khoảng cách (giây)"
                    rules={[
                      {
                        type: 'number',
                        min: POLLING_INTERVAL_MIN,
                        max: POLLING_INTERVAL_MAX,
                        message: `Hãy nhập từ ${POLLING_INTERVAL_MIN}-${POLLING_INTERVAL_MAX} giây`,
                      },
                    ]}
                  >
                    <InputNumber
                      min={POLLING_INTERVAL_MIN}
                      max={POLLING_INTERVAL_MAX}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                  <Form.Item
                    name="polling_count"
                    label="Số lần tối đa (0 = không giới hạn)"
                    rules={[
                      {
                        type: 'number',
                        min: POLLING_COUNT_MIN,
                        max: POLLING_COUNT_MAX,
                        message: `Hãy nhập từ ${POLLING_COUNT_MIN}-${POLLING_COUNT_MAX} lần`,
                      },
                    ]}
                  >
                    <InputNumber
                      min={POLLING_COUNT_MIN}
                      max={POLLING_COUNT_MAX}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                </ProCard>
              ),
            },
            {
              key: 'notify',
              label: 'Thông báo',
              children: (
                <ProCard variant="outlined">
                  <Typography.Title level={5}>Email</Typography.Title>
                  <Form.Item
                    name="email_notification_enabled"
                    label="Bật thông báo qua email"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item name="email_notification_recipient" label="Người nhận">
                    <Input />
                  </Form.Item>
                  <Button
                    style={{ marginBottom: 16 }}
                    onClick={() =>
                      void runTest(testEmailNotification, 'Gửi email thử thành công')
                    }
                  >
                    Gửi email thử
                  </Button>

                  <Typography.Title level={5}>Webhook</Typography.Title>
                  <Form.Item
                    name="webhook_notification_enabled"
                    label="Bật Webhook"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="webhook_notification_url"
                    label="Webhook URL"
                  >
                    <Input />
                  </Form.Item>
                  <Form.Item
                    name="webhook_notification_token"
                    label="Webhook Token"
                    extra="Hiển thị giá trị đã che; chỉ cập nhật khi sửa rồi lưu, để trống sẽ xóa Token"
                  >
                    <Input.Password
                      visibilityToggle
                      placeholder="Hiển thị dạng che / nhập Token mới"
                    />
                  </Form.Item>
                  <Button
                    style={{ marginBottom: 16 }}
                    loading={webhookTestLoading}
                    onClick={() => void testSavedWebhook()}
                  >
                    Kiểm tra cấu hình đã lưu
                  </Button>
                  <Typography.Paragraph
                    type="secondary"
                    style={{ margin: '-8px 0 16px' }}
                  >
                    Kiểm tra chỉ dùng URL và Token đã lưu trên máy chủ; nếu vừa sửa các ô phía trên, hãy bấm “Lưu” ở đầu hoặc cuối trang trước.
                  </Typography.Paragraph>
                  {webhookTestResult && (
                    <Alert
                      showIcon
                      style={{ marginBottom: 16 }}
                      type={webhookTestResult.success ? 'success' : 'error'}
                      message={
                        webhookTestResult.success
                          ? 'Đã gửi Webhook thử'
                          : pickSettingsError(
                              { error: webhookTestResult.error },
                              'Kiểm tra Webhook thất bại',
                            )
                      }
                      description={
                        webhookTestResult.success ? (
                          <Space direction="vertical" size={2}>
                            <Typography.Text>
                              Đích: {webhookTestResult.url || 'Máy chủ không trả về'}
                            </Typography.Text>
                            <Typography.Text>
                              HTTP phía đích: 
                              {webhookTestResult.status_code ?? 'Không trả về'}
                            </Typography.Text>
                            <Typography.Text>
                              Thời lượng: 
                              {webhookTestResult.duration_ms != null
                                ? webhookTestResult.duration_ms + ' ms'
                                : 'Máy chủ không trả về thời gian gửi'}
                            </Typography.Text>
                            <Typography.Text>
                              Số lần thử: 
                              {webhookTestResult.attempts ?? 'Máy chủ không trả về'}
                            </Typography.Text>
                          </Space>
                        ) : (
                          <Space direction="vertical" size={2}>
                            <Typography.Text>
                              HTTP phía đích: 
                              {webhookTestResult.status_code ??
                                webhookTestResult.error?.status_code ??
                                'Không trả về'}
                            </Typography.Text>
                            <Typography.Text>
                              Thời lượng: 
                              {(webhookTestResult.duration_ms ??
                                webhookTestResult.error?.duration_ms) != null
                                ? `${webhookTestResult.duration_ms ?? webhookTestResult.error.duration_ms} ms`
                                : 'Không trả về'}
                            </Typography.Text>
                            <Typography.Text>
                              Số lần thử: 
                              {webhookTestResult.attempts ??
                                webhookTestResult.error?.attempts ??
                                'Không trả về'}
                            </Typography.Text>
                            <Typography.Text>
                              Mã lỗi: 
                              {webhookTestResult.error?.code || 'Không trả về'}
                            </Typography.Text>
                            {webhookTestResult.error?.details && (
                              <Typography.Text type="secondary">
                                Chi tiết từ máy chủ: 
                                {String(webhookTestResult.error.details)}
                              </Typography.Text>
                            )}
                          </Space>
                        )
                      }
                    />
                  )}

                  <Typography.Title level={5}>Telegram</Typography.Title>
                  <Form.Item
                    name="telegram_bot_token"
                    label="Bot Token"
                    extra="Backend trả về giá trị đã che (**** và 4 ký tự cuối); chỉ cập nhật khi nhập giá trị mới"
                  >
                    <Input.Password visibilityToggle placeholder="****xxxx" />
                  </Form.Item>
                  <Form.Item name="telegram_chat_id" label="Chat ID">
                    <Input />
                  </Form.Item>
                  <Form.Item
                    name="telegram_poll_interval"
                    label="Chu kỳ dò thư (giây)"
                  >
                    <InputNumber
                      min={10}
                      max={86400}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                  <Form.Item name="telegram_proxy_url" label="URL proxy">
                    <Input />
                  </Form.Item>
                  <Button
                    onClick={() =>
                      void runTest(testTelegram, 'Kiểm tra Telegram thành công')
                    }
                  >
                    Kiểm tra Telegram
                  </Button>
                </ProCard>
              ),
            },
            {
              key: 'ai',
              label: 'AI đọc mã xác minh',
              children: (
                <ProCard variant="outlined">
                  <Form.Item
                    name="verification_ai_enabled"
                    label="Bật hỗ trợ AI"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="verification_ai_base_url"
                    label="Base URL"
                    extra="Nhập địa chỉ gốc API tương thích (ví dụ https://api.openai.com/v1); hệ thống tự dùng /models và /chat/completions. Cũng có thể nhập thẳng địa chỉ /chat/completions đầy đủ."
                  >
                    <Input placeholder="https://api.openai.com/v1" />
                  </Form.Item>
                  <Form.Item name="verification_ai_model" label="Mô hình">
                    <AutoComplete
                      options={aiModels.map((model) => ({
                        label: model,
                        value: model,
                      }))}
                      placeholder="Nhập tên mô hình hoặc tải danh sách từ máy chủ"
                      filterOption={(inputValue, option) =>
                        String(option?.value || '')
                          .toLowerCase()
                          .includes(inputValue.toLowerCase())
                      }
                    />
                  </Form.Item>
                  <Form.Item
                    name="verification_ai_api_key"
                    label="API Key"
                    extra={
                      sMeta.verification_ai_api_key_set
                        ? `Đã đặt: ${sMeta.verification_ai_api_key_masked || ''}`
                        : 'Chưa đặt'
                    }
                  >
                    <Input.Password
                      visibilityToggle
                      placeholder="Nhập Key mới để cập nhật"
                    />
                  </Form.Item>
                  <Space wrap>
                    <Button
                      icon={<ReloadOutlined />}
                      loading={aiModelsLoading}
                      onClick={() => void loadVerificationAiModels()}
                    >
                      Tải mô hình
                    </Button>
                    <Button
                      type="primary"
                      loading={aiTestLoading}
                      onClick={() => void testVerificationAiConnection()}
                    >
                      Kiểm tra AI
                    </Button>
                  </Space>
                  {aiTestResult && (
                    <Alert
                      showIcon
                      style={{ marginTop: 16 }}
                      type={aiTestSuccessful ? 'success' : 'error'}
                      message={
                        aiTestSuccessful
                          ? 'Kết nối thành công'
                          : aiTestResult.probe?.message ||
                            describeAiError(aiTestResult.probe?.error)
                      }
                      description={
                        <Space direction="vertical" size={2}>
                          {!aiTestSuccessful && (
                            <Typography.Text>
                              {describeAiError(aiTestResult.probe?.error)}
                            </Typography.Text>
                          )}
                          <Typography.Text>
                            Kết nối: 
                            {aiTestResult.connectivity_ok ? 'Bình thường' : 'Thất bại'}
                            {'; '}Định dạng: 
                            {aiTestResult.contract_ok ? 'Đạt' : 'Thất bại'}
                          </Typography.Text>
                          <Typography.Text>
                            Mô hình: {aiTestResult.probe?.model || 'Không trả về'}
                          </Typography.Text>
                          <Typography.Text>
                            Độ trễ: 
                            {aiTestResult.probe?.latency_ms != null
                              ? `${aiTestResult.probe.latency_ms} ms`
                              : 'Không trả về'}
                          </Typography.Text>
                          <Typography.Text>
                            HTTP: 
                            {aiTestResult.probe?.http_status ?? 'Không trả về'}
                          </Typography.Text>
                          <Typography.Text code>
                            {aiTestResult.probe?.endpoint || 'Chưa tạo endpoint yêu cầu'}
                          </Typography.Text>
                        </Space>
                      }
                    />
                  )}
                </ProCard>
              ),
            },
            {
              key: 'temp-mail',
              label: 'Email tạm',
              children: (
                <ProCard variant="outlined">
                  <Alert
                    type="info"
                    showIcon
                    message="Cấu hình dịch vụ email tạm"
                    description="Cấu hình tại đây ảnh hưởng trực tiếp đến việc tạo email tạm, chọn tên miền và kiểm tra tiền tố. Tham số riêng của tiện ích được chỉnh ở trang quản lý tiện ích."
                    style={{ marginBottom: 20 }}
                  />
                  <Form.Item
                    name="temp_mail_provider"
                    label="Provider email tạm dùng chung"
                    rules={[{ required: true, message: 'Hãy chọn Provider email tạm' }]}
                  >
                    <Select
                      showSearch
                      loading={tempMailOptionsQuery.isLoading}
                      options={tempMailProviderOptions}
                      placeholder="Hãy chọn Provider"
                      optionFilterProp="label"
                    />
                  </Form.Item>
                  <Form.Item
                    name="temp_mail_api_base_url"
                    label="API Base URL của email tạm"
                    extra="Địa chỉ Legacy Bridge hoặc dịch vụ email tạm tùy chỉnh."
                  >
                    <Input placeholder="https://mail.example.com" />
                  </Form.Item>
                  <Form.Item
                    name="temp_mail_api_key"
                    label="API Key email tạm"
                    extra={
                      sMeta.temp_mail_api_key_set
                        ? `Đã đặt: ${sMeta.temp_mail_api_key_masked || ''}`
                        : 'Chưa đặt'
                    }
                  >
                    <Input.Password
                      visibilityToggle
                      placeholder="Nhập khóa mới để cập nhật; để trống là giữ nguyên"
                    />
                  </Form.Item>
                  <Form.Item
                    name="temp_mail_domains_text"
                    label="Tên miền khả dụng (JSON)"
                    extra="Hỗ trợ mảng chuỗi hoặc mảng đối tượng { name, enabled } { name, enabled } ."
                  >
                    <Input.TextArea
                      rows={5}
                      style={{ fontFamily: 'monospace' }}
                      placeholder={'[\n  {"name": "mail.example.com", "enabled": true}\n]'}
                    />
                  </Form.Item>
                  <Form.Item name="temp_mail_default_domain" label="Tên miền mặc định">
                    <Input placeholder="mail.example.com" />
                  </Form.Item>
                  <Form.Item
                    name="temp_mail_prefix_rules_text"
                    label="Quy tắc tiền tố (JSON)"
                  >
                    <Input.TextArea
                      rows={5}
                      style={{ fontFamily: 'monospace' }}
                      placeholder={'{\n  "min_length": 1,\n  "max_length": 32,\n  "pattern": "^[a-z0-9][a-z0-9._-]*$"\n}'}
                    />
                  </Form.Item>

                  <Divider>Cloudflare Worker</Divider>
                  <Form.Item
                    name="cf_worker_base_url"
                    label="Địa chỉ triển khai Worker"
                  >
                    <Input placeholder="https://mail.example.workers.dev" />
                  </Form.Item>
                  <Form.Item
                    name="cf_worker_admin_key"
                    label="Khóa Admin của Worker"
                    extra={
                      sMeta.cf_worker_admin_key_set
                        ? `Đã đặt: ${sMeta.cf_worker_admin_key_masked || ''}`
                        : 'Chưa đặt'
                    }
                  >
                    <Input.Password
                      visibilityToggle
                      placeholder="Nhập khóa quản trị mới để cập nhật; để trống là giữ nguyên"
                    />
                  </Form.Item>
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Button
                      icon={<SyncOutlined />}
                      loading={cfSyncLoading}
                      onClick={() => void onSyncCfDomains()}
                    >
                      Đồng bộ tên miền từ Cloudflare Worker
                    </Button>
                    <Typography.Text type="secondary">
                      Tên miền khả dụng: 
                      {getDomainNames(sMeta.cf_worker_domains).join(', ') ||
                        'Chưa đồng bộ'}
                    </Typography.Text>
                    <Typography.Text type="secondary">
                      Tên miền mặc định: {sMeta.cf_worker_default_domain || 'Chưa đồng bộ'}
                    </Typography.Text>
                  </Space>
                  <Form.Item
                    name="cf_worker_prefix_rules_text"
                    label="Quy tắc tiền tố Cloudflare Worker (JSON)"
                    style={{ marginTop: 20 }}
                  >
                    <Input.TextArea
                      rows={5}
                      style={{ fontFamily: 'monospace' }}
                      placeholder={'{\n  "min_length": 1,\n  "max_length": 32,\n  "pattern": "^[a-z0-9][a-z0-9._-]*$"\n}'}
                    />
                  </Form.Item>
                </ProCard>
              ),
            },
            {
              key: 'external',
              label: 'API ngoài / Kho',
              children: (
                <div>
                  <Form.Item
                    name="external_api_public_mode"
                    label="Chế độ công khai Internet"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="external_api_rate_limit_per_minute"
                    label="Giới hạn mỗi phút"
                  >
                    <InputNumber
                      min={1}
                      max={10000}
                      style={{ width: '100%' }}
                    />
                  </Form.Item>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: 16,
                      marginBottom: 16,
                    }}
                  >
                    <div>
                      <Typography.Title level={4} style={{ margin: 0 }}>
                        API Keys
                      </Typography.Title>
                      <Typography.Paragraph
                        type="secondary"
                        style={{ margin: '4px 0 0' }}
                      >
                        Danh sách được giữ gọn; quyền và phạm vi email chỉ chọn khi tạo, muốn đổi hãy tạo Key mới.
                      </Typography.Paragraph>
                    </div>
                    <Button
                      type="primary"
                      icon={<KeyOutlined />}
                      onClick={openCreateKey}
                    >
                      Tạo Key
                    </Button>
                  </div>

                  {keyRows.length ? (
                    <Table<KeyRow>
                      rowKey="_localId"
                      size="small"
                      dataSource={keyRows}
                      pagination={false}
                      style={{ marginBottom: 20 }}
                      columns={[
                        {
                          title: 'Tên',
                          key: 'name',
                          render: (_: unknown, row: KeyRow) => (
                            <Space size={8}>
                              <KeyOutlined />
                              <Typography.Text strong>
                                {row.name || 'Key chưa đặt tên'}
                              </Typography.Text>
                            </Space>
                          ),
                        },
                        {
                          title: 'Trạng thái',
                          key: 'status',
                          render: (_: unknown, row: KeyRow) => {
                            const status = getApiKeyStatus(row);
                            const statusLabel =
                              status === 'active'
                                ? 'Bật'
                                : status === 'expired'
                                  ? 'Đã hết hạn'
                                  : 'Đã tắt';
                            const statusColor =
                              status === 'active'
                                ? 'success'
                                : status === 'expired'
                                  ? 'error'
                                  : 'default';
                            return <Tag color={statusColor}>{statusLabel}</Tag>;
                          },
                        },
                        {
                          title: 'Token',
                          key: 'token',
                          render: (_: unknown, row: KeyRow) => (
                            <Typography.Text code>
                              {row.api_key_masked || row.api_key || '••••••••'}
                            </Typography.Text>
                          ),
                        },
                        {
                          title: 'Thao tác',
                          key: 'actions',
                          align: 'right' as const,
                          render: (_: unknown, row: KeyRow) => {
                            const status = getApiKeyStatus(row);
                            return (
                              <Dropdown
                                trigger={['click']}
                                menu={{
                                  items: [
                                    { key: 'detail', label: 'Xem chi tiết' },
                                    status === 'expired'
                                      ? {
                                          key: 'toggle',
                                          label: 'Đã hết hạn, cần tạo lại',
                                          disabled: true,
                                        }
                                      : {
                                          key: 'toggle',
                                          label:
                                            status === 'active'
                                              ? 'Tắt Key'
                                              : 'Bật Key',
                                        },
                                    { type: 'divider' },
                                    {
                                      key: 'delete',
                                      label: 'Xóa Key',
                                      danger: true,
                                    },
                                  ],
                                  onClick: ({ key }) => {
                                    if (key === 'detail') {
                                      setKeyDetail(row);
                                    } else if (key === 'toggle') {
                                      toggleKeyStatus(row);
                                    } else if (key === 'delete') {
                                      deleteKeyRow(row);
                                    }
                                  },
                                }}
                              >
                                <Button
                                  type="text"
                                  icon={<MoreOutlined />}
                                  aria-label={'Thao tác ' + (row.name || 'Key chưa đặt tên')}
                                />
                              </Dropdown>
                            );
                          },
                        },
                      ]}
                    />
                  ) : (
                    <Alert
                      type="info"
                      showIcon
                      message="Chưa tạo API Key nào"
                      description="Danh sách chỉ hiện tên, trạng thái và Token đã che; quyền và phạm vi email chọn khi tạo, muốn đổi hãy tạo Key mới."
                      style={{ marginBottom: 20 }}
                    />
                  )}

                  <Form.Item
                    name="external_api_key"
                    label="Key tương thích bản cũ"
                    extra={
                      sMeta.external_api_key_set
                        ? `Chỉ dành cho client cũ, giá trị hiện tại: ${sMeta.external_api_key_masked || ''}`
                        : 'Chỉ dành cho client cũ còn dùng cấu hình một Key; tích hợp mới hãy dùng quy trình tạo ở trên.'
                    }
                  >
                    <Input.Password
                      visibilityToggle
                      placeholder="Nhập giá trị mới để cập nhật Key bản cũ"
                    />
                  </Form.Item>

                  <Form.Item
                    name="external_api_ip_whitelist_text"
                    label="Danh sách IP cho phép"
                    extra="Mỗi dòng một IP / CIDR; để trống là không giới hạn"
                  >
                    <Input.TextArea
                      rows={4}
                      placeholder="127.0.0.1&#10;10.0.0.0/8"
                    />
                  </Form.Item>

                  <Typography.Title level={5}>Công tắc endpoint nhạy cảm</Typography.Title>
                  <Form.Item
                    name="external_api_disable_raw_content"
                    label="Tắt raw content"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="external_api_disable_wait_message"
                    label="Tắt wait message"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="external_api_disable_pool_claim_random"
                    label="Tắt pool claim random"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="external_api_disable_pool_claim_release"
                    label="Tắt pool claim release"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="external_api_disable_pool_claim_complete"
                    label="Tắt pool claim complete"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                  <Form.Item
                    name="external_api_disable_pool_stats"
                    label="Tắt pool stats"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>

                  <Form.Item
                    name="pool_external_enabled"
                    label="Bật kho email cho bên ngoài"
                    valuePropName="checked"
                  >
                    <Switch />
                  </Form.Item>
                </div>
              ),
            },
            {
              key: 'security',
              label: 'Bảo mật',
              children: (
                <ProCard variant="outlined">
                  <Form.Item
                    name="login_password"
                    label="Đổi mật khẩu đăng nhập"
                    extra={
                      sMeta.allow_login_password_change === false
                        ? 'Trang này đã tắt đổi mật khẩu (ALLOW_LOGIN_PASSWORD_CHANGE)'
                        : sMeta.login_password_set
                          ? 'Đã đặt mật khẩu đăng nhập; để trống là giữ nguyên'
                          : 'Chưa đặt mật khẩu đăng nhập'
                    }
                  >
                    <Input.Password
                      visibilityToggle
                      disabled={sMeta.allow_login_password_change === false}
                      placeholder="Tối thiểu 8 ký tự; để trống là giữ nguyên"
                    />
                  </Form.Item>
                </ProCard>
              ),
            },
            {
              key: 'update',
              label: 'Cập nhật / Triển khai',
              children: (
                <ProCard variant="outlined">
                  <Form.Item name="update_method" label="Phương thức cập nhật">
                    <Select
                      options={[
                        { label: 'watchtower', value: 'watchtower' },
                        { label: 'docker_api', value: 'docker_api' },
                      ]}
                    />
                  </Form.Item>
                  <Form.Item name="watchtower_url" label="Watchtower URL">
                    <Input />
                  </Form.Item>
                  <Form.Item
                    name="watchtower_token"
                    label="Watchtower Token"
                    extra="Hiển thị giá trị đã che; chỉ cập nhật khi sửa rồi lưu"
                  >
                    <Input.Password visibilityToggle placeholder="****xxxx" />
                  </Form.Item>
                  <Space wrap style={{ marginBottom: 16 }}>
                    <Button
                      loading={deploymentLoading}
                      onClick={() => void loadDeployment()}
                    >
                      Làm mới thông tin triển khai
                    </Button>
                    <Button
                      type="primary"
                      danger
                      loading={updateLoading}
                      onClick={onTriggerUpdate}
                    >
                      Kích hoạt cập nhật
                    </Button>
                  </Space>
                  {deployment ? (
                    <Space direction="vertical" style={{ width: '100%' }}>
                      <div>
                        <Typography.Text type="secondary">
                          Image: 
                        </Typography.Text>{' '}
                        {String(deployment.image || 'unknown')}
                      </div>
                      <div>
                        <Typography.Text type="secondary">
                          Tự cập nhật được: 
                        </Typography.Text>{' '}
                        {deployment.can_auto_update ? (
                          <Tag color="success">Có</Tag>
                        ) : (
                          <Tag>Không</Tag>
                        )}
                        <Typography.Text
                          type="secondary"
                          style={{ marginLeft: 12 }}
                        >
                          Đề xuất: 
                        </Typography.Text>{' '}
                        {String(deployment.recommended_method || '--')}
                      </div>
                      <div>
                        <Typography.Text type="secondary">
                          Watchtower: 
                        </Typography.Text>{' '}
                        {deployment.watchtower_reachable == null
                          ? '--'
                          : deployment.watchtower_reachable
                            ? 'Truy cập được'
                            : 'Không truy cập được'}
                        <Typography.Text
                          type="secondary"
                          style={{ marginLeft: 12 }}
                        >
                          Docker API: 
                        </Typography.Text>{' '}
                        {deployment.docker_api_available ? 'Khả dụng' : 'Không khả dụng'}
                      </div>
                      {Array.isArray(deployment.warnings) &&
                      deployment.warnings.length ? (
                        <Alert
                          type="warning"
                          showIcon
                          message="Cảnh báo triển khai"
                          description={
                            <ul style={{ margin: 0, paddingLeft: 18 }}>
                              {deployment.warnings.map((w: any) => (
                                <li key={String(w)}>{String(w)}</li>
                              ))}
                            </ul>
                          }
                        />
                      ) : null}
                    </Space>
                  ) : (
                    <Typography.Text type="secondary">
                      Bấm “Làm mới thông tin triển khai” để xem trạng thái hiện tại
                    </Typography.Text>
                  )}
                </ProCard>
              ),
            },
          ]}
        />
        <div
          style={{
            position: 'sticky',
            bottom: 16,
            zIndex: 20,
            marginTop: 16,
            padding: '12px 16px',
            border: `1px solid ${token.colorBorderSecondary}`,
            borderRadius: 8,
            background: token.colorBgContainer,
            boxShadow: token.boxShadowSecondary,
          }}
        >
          <Space
            wrap
            style={{ width: '100%', justifyContent: 'space-between' }}
          >
            <Typography.Text type={dirty ? 'warning' : 'secondary'}>
              {dirty ? 'Có thay đổi chưa lưu' : 'Cài đặt hiện tại đã lưu'}
            </Typography.Text>
            <Space>
              <Button
                icon={<UndoOutlined />}
                disabled={!dirty || saving}
                onClick={onReload}
              >
                Bỏ thay đổi
              </Button>
              <Button
                type="primary"
                icon={<SaveOutlined />}
                loading={saving}
                disabled={!dirty}
                onClick={() => void onSave()}
              >
                Lưu thay đổi
              </Button>
            </Space>
          </Space>
        </div>
      </Form>

      <Modal
        title="Chi tiết API Key"
        open={!!keyDetail}
        destroyOnHidden
        footer={<Button onClick={() => setKeyDetail(null)}>Đóng</Button>}
        onCancel={() => setKeyDetail(null)}
      >
        {keyDetail && (
          <>
            <Descriptions size="small" column={1}>
              <Descriptions.Item label="Tên">
                {keyDetail.name || 'Key chưa đặt tên'}
              </Descriptions.Item>
              <Descriptions.Item label="Trạng thái">
                <Tag
                  color={
                    getApiKeyStatus(keyDetail) === 'active'
                      ? 'success'
                      : getApiKeyStatus(keyDetail) === 'expired'
                        ? 'error'
                        : 'default'
                  }
                >
                  {getApiKeyStatus(keyDetail) === 'active'
                    ? 'Bật'
                    : getApiKeyStatus(keyDetail) === 'expired'
                      ? 'Đã hết hạn'
                      : 'Đã tắt'}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Token">
                <Typography.Text code>
                  {keyDetail.api_key_masked ||
                    keyDetail.api_key ||
                    '••••••••'}
                </Typography.Text>
              </Descriptions.Item>
              <Descriptions.Item label="Thời điểm hết hạn">
                {getApiKeyExpiryLabel(keyDetail)}
              </Descriptions.Item>
              <Descriptions.Item label="Dùng lần cuối">
                {keyDetail.last_used_at
                  ? String(keyDetail.last_used_at).slice(0, 10)
                  : 'Chưa sử dụng'}
              </Descriptions.Item>
              <Descriptions.Item label="Quyền">
                {keyDetail.pool_access ? 'API + Kho email' : 'Chỉ API'}
              </Descriptions.Item>
              <Descriptions.Item label="Phạm vi email">
                {parseEmailScope(keyDetail.allowed_emails).length
                  ? parseEmailScope(keyDetail.allowed_emails).join(', ')
                  : 'Tất cả email'}
              </Descriptions.Item>
              <Descriptions.Item label="Thời điểm tạo">
                {keyDetail.created_at
                  ? String(keyDetail.created_at).slice(0, 10)
                  : '—'}
              </Descriptions.Item>
            </Descriptions>
            <Alert
              type="info"
              showIcon
              message="Quyền được cố định khi tạo"
              description="Muốn đổi quyền hoặc phạm vi email, hãy tạo API Key mới; danh sách chỉ giữ thông tin cần thiết."
              style={{ marginTop: 16 }}
            />
          </>
        )}
      </Modal>

      <Modal
        title="Tạo API Key"
        open={createKeyOpen}
        okText="Tạo Key"
        cancelText="Hủy"
        confirmLoading={creatingKey}
        destroyOnHidden
        onOk={() => void onCreateKey()}
        onCancel={() => setCreateKeyOpen(false)}
      >
        <Typography.Paragraph type="secondary">
          Chỉ cần nhập tên và thời hạn. Key được hệ thống tạo an toàn và hiển thị một lần sau khi tạo.
        </Typography.Paragraph>
        <Form form={keyForm} layout="vertical" requiredMark="optional">
          <Form.Item
            name="name"
            label="Tên Key"
            rules={[
              { required: true, whitespace: true, message: 'Hãy nhập tên Key' },
              { max: 100, message: 'Tên Key không quá 100 ký tự' },
            ]}
          >
            <Input autoFocus placeholder="Ví dụ: Tự động hóa production" />
          </Form.Item>
          <Form.Item
            name="expires_in_days"
            label="Thời điểm hết hạn"
            rules={[{ required: true, message: 'Hãy chọn thời hạn' }]}
          >
            <Select options={API_KEY_EXPIRY_OPTIONS} />
          </Form.Item>
          <Collapse
            ghost
            items={[
              {
                key: 'scope',
                label: 'Phạm vi truy cập (tùy chọn)',
                children: (
                  <>
                    <Form.Item
                      name="allowed_emails_text"
                      label="Phạm vi email"
                      extra="Mỗi dòng một email; để trống là tất cả email"
                      rules={[
                        {
                          validator: async (_, value) => {
                            const invalid = getInvalidEmailScope(value);
                            if (invalid.length) {
                              throw new Error(`Địa chỉ email không hợp lệ: ${invalid[0]}`);
                            }
                          },
                        },
                      ]}
                    >
                      <Input.TextArea
                        rows={3}
                        placeholder="user@example.com"
                      />
                    </Form.Item>
                    <Space size="large">
                      <Form.Item
                        name="pool_access"
                        label="Quyền kho email"
                        valuePropName="checked"
                      >
                        <Switch />
                      </Form.Item>
                      <Form.Item
                        name="enabled"
                        label="Bật ngay sau khi tạo"
                        valuePropName="checked"
                      >
                        <Switch />
                      </Form.Item>
                    </Space>
                  </>
                ),
              },
            ]}
          />
        </Form>
      </Modal>

      <Modal
        title="Đã tạo API Key"
        open={!!createdKey}
        maskClosable={false}
        destroyOnHidden
        onCancel={() => setCreatedKey(null)}
        footer={[
          <Button
            key="copy"
            type="primary"
            icon={<CopyOutlined />}
            onClick={() => void copyCreatedKey()}
          >
            Sao chép Key
          </Button>,
          <Button key="done" onClick={() => setCreatedKey(null)}>
            Hoàn tất
          </Button>,
        ]}
      >
        <Alert
          type="warning"
          showIcon
          message="Hãy sao chép ngay và cất giữ cẩn thận"
          description="Sau khi đóng sẽ không xem lại được Key đầy đủ; danh sách chỉ giữ giá trị đã che."
          style={{ marginBottom: 16 }}
        />
        <ProCard variant="outlined">
          <Descriptions size="small" column={1}>
            <Descriptions.Item label="Tên">
              {createdKey?.item?.name || '—'}
            </Descriptions.Item>
            <Descriptions.Item label="Thời điểm hết hạn">
              {getApiKeyExpiryLabel(createdKey?.item || {})}
            </Descriptions.Item>
            <Descriptions.Item label="Quyền">
              {createdKey?.item?.pool_access ? 'API + Kho email' : 'Chỉ API'}
            </Descriptions.Item>
            <Descriptions.Item label="Phạm vi email">
              {Array.isArray(createdKey?.item?.allowed_emails) &&
              createdKey.item.allowed_emails.length
                ? createdKey.item.allowed_emails.join(', ')
                : 'Tất cả email'}
            </Descriptions.Item>
          </Descriptions>
          <Divider style={{ margin: '12px 0' }} />
          <Input.Password
            value={createdKey?.api_key || ''}
            readOnly
            visibilityToggle
          />
        </ProCard>
      </Modal>
    </PageContainer>
  );
};

export default SettingsPage;
