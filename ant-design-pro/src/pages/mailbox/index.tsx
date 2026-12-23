import {
  AppstoreOutlined,
  ColumnWidthOutlined,
  CopyOutlined,
  DeleteOutlined,
  KeyOutlined,
  MailOutlined,
  ReloadOutlined,
  UnorderedListOutlined,
} from '@ant-design/icons';
import { PageContainer, ProCard } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { history, useIntl, useLocation, useModel } from '@umijs/max';
import type { MenuProps, TableProps } from 'antd';
import {
  Alert,
  App,
  Badge,
  Button,
  Checkbox,
  Collapse,
  Empty,
  Input,
  List,
  Menu,
  Popconfirm,
  Segmented,
  Select,
  Space,
  Spin,
  Switch,
  Table,
  Tag,
  Tooltip,
  Typography,
  theme,
} from 'antd';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import ResizableWorkbench from '@/components/MailboxLayout/ResizableWorkbench';
import MailboxFolderSwitch, {
  getMailboxFolderLabel,
} from '@/components/MailboxFolderSwitch';
import { usePollingSettingsDraft } from '@/hooks/usePollingSettingsDraft';
import { summarizeDualFolderPull } from '@/utils/mailboxPull';
import { type AccountItem, fetchAccounts } from '@/services/outlook/accounts';
import {
  deleteEmails,
  type EmailDetail,
  type EmailFolder,
  type EmailListItem,
  extractEmailVerification,
  fetchEmailDetail,
  fetchEmails,
  normalizeMethodParam,
  pickEmailsErrorMessage,
} from '@/services/outlook/emails';
import {
  fetchGroups,
  type GroupItem,
  isTempMailboxGroup,
} from '@/services/outlook/groups';
import {
  applyPollSettings,
  getPollSettings,
  getPollSnapshot,
  getPollSnapshots,
  isPolling,
  loadPollSettingsFromServer,
  type PollSnapshot,
  startPoll,
  stopPoll,
  subscribePoll,
} from '@/services/outlook/pollEngine';
import {
  normalizePollingSettings,
  pickSettingsError,
  updatePollingSettings,
} from '@/services/outlook/settings';
import { buildEmailSrcDoc, sortEmailsByNewestFirst } from '@/utils/emailHtml';
import {
  loadViewMode,
  type MailboxViewMode,
  saveViewMode,
} from '@/utils/mailboxLayout';


const PAGE_SIZE = 20;

type ReadFilter = 'all' | 'unread' | 'read';

function useMailboxQuery() {
  const location = useLocation();
  return useMemo(() => {
    const params = new URLSearchParams(location.search || '');
    return {
      account:
        (params.get('account') || params.get('email') || '').trim() ||
        undefined,
      folder: (params.get('folder') || 'inbox') as EmailFolder,
      skip: Math.max(0, Number(params.get('skip') || 0) || 0),
      group: params.get('group') ? Number(params.get('group')) : undefined,
    };
  }, [location.search]);
}

function formatDate(value?: string) {
  if (!value) return '--';
  try {
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleString();
  } catch {
    return value;
  }
}

function syncMailboxUrl(opts: {
  account?: string;
  folder?: string;
  skip?: number;
  group?: number;
}) {
  const params = new URLSearchParams();
  if (opts.account) params.set('account', opts.account);
  if (opts.folder && opts.folder !== 'inbox') params.set('folder', opts.folder);
  if (opts.skip && opts.skip > 0) params.set('skip', String(opts.skip));
  if (opts.group) params.set('group', String(opts.group));
  const qs = params.toString();
  history.replace(qs ? `/mailbox?${qs}` : '/mailbox');
}

const MailboxPage: React.FC = () => {
  const { message, modal } = App.useApp();
  const { token } = theme.useToken();
  const intl = useIntl();
  const query = useMailboxQuery();
  const { initialState } = useModel('@@initialState');
  const layoutUserId =
    (initialState as any)?.currentUser?.userid ||
    (initialState as any)?.currentUser?.name ||
    'guest';

  const [viewMode, setViewMode] = useState<MailboxViewMode>(() =>
    loadViewMode(),
  );
  const [layoutResetToken, setLayoutResetToken] = useState(0);
  const [groupId, setGroupId] = useState<number | undefined>(query.group);
  const [selectedEmail, setSelectedEmail] = useState<string | undefined>(
    query.account,
  );
  const [folder, setFolder] = useState<EmailFolder>(query.folder || 'inbox');
  const [method, setMethod] = useState<string>('graph');
  const [skip, setSkip] = useState(query.skip || 0);
  const [emails, setEmails] = useState<EmailListItem[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [listError, setListError] = useState<string | null>(null);
  const [listErrorDetails, setListErrorDetails] = useState<any>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [detail, setDetail] = useState<EmailDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [extracting, setExtracting] = useState(false);
  const [extractingEmail, setExtractingEmail] = useState<string | null>(null);
  const [lastVerification, setLastVerification] = useState<string | null>(null);
  const [trusted, setTrusted] = useState(false);
  const [readFilter, setReadFilter] = useState<ReadFilter>('all');
  const [listSearch, setListSearch] = useState('');
  const [pollSnap, setPollSnap] = useState<PollSnapshot | undefined>();
  const [allPollSnaps, setAllPollSnaps] = useState<PollSnapshot[]>([]);
  // 后端「自动轮询」总开关（enable_auto_polling），对齐旧前端 pollEnabled
  const [autoPollEnabled, setAutoPollEnabled] = useState<boolean>(
    () => getPollSettings().enabled,
  );
  const loadPollSettingsWithFlag = useCallback(async () => {
    const s = await loadPollSettingsFromServer();
    setAutoPollEnabled(s.enabled);
    return s;
  }, []);
  const {
    interval: pollInterval,
    maxCount: pollMaxCount,
    acceptSettings: acceptPollSettings,
  } = usePollingSettingsDraft(getPollSettings(), loadPollSettingsWithFlag);
  const [compactSearch, setCompactSearch] = useState('');
  const [compactSelected, setCompactSelected] = useState<number[]>([]);
  const [pullingEmails, setPullingEmails] = useState<Record<string, boolean>>(
    {},
  );
  const listRequestIdRef = useRef(0);
  const detailRequestIdRef = useRef(0);

  const groupsQuery = useQuery({
    queryKey: ['mailbox-groups'],
    queryFn: fetchGroups,
    staleTime: 60_000,
    refetchOnWindowFocus: false,
  });

  const accountsQuery = useQuery({
    queryKey: ['mailbox-accounts', groupId],
    queryFn: () =>
      fetchAccounts({
        page: 1,
        page_size: 200,
        group_id: groupId,
        sort_by: 'refresh_time',
        sort_order: 'asc',
      }),
    staleTime: 30_000,
    refetchOnWindowFocus: false,
  });

  const groups = useMemo(
    () =>
      (groupsQuery.data?.groups || []).filter(
        (g: GroupItem) => !isTempMailboxGroup(g),
      ),
    [groupsQuery.data],
  );

  const accounts = useMemo(
    () => accountsQuery.data?.accounts || [],
    [accountsQuery.data],
  );

  const filteredCompactAccounts = useMemo(() => {
    const q = compactSearch.trim().toLowerCase();
    if (!q) return accounts;
    return accounts.filter((a) => {
      const hay =
        `${a.email || ''} ${a.remark || ''} ${a.group_name || ''}`.toLowerCase();
      return hay.includes(q);
    });
  }, [accounts, compactSearch]);

  useEffect(() => {
    return subscribePoll((snaps) => {
      setAllPollSnaps(snaps);
      if (selectedEmail) setPollSnap(getPollSnapshot(selectedEmail));
    });
  }, [selectedEmail]);

  useEffect(() => {
    if (query.account) setSelectedEmail(query.account);
    if (query.folder) setFolder(query.folder);
    if (query.group) setGroupId(query.group);
  }, [query.account, query.folder, query.group]);

  useEffect(() => {
    if (selectedEmail) return;
    const first = accounts[0]?.email;
    if (first) setSelectedEmail(first);
  }, [accounts, selectedEmail]);

  const loadEmails = useCallback(
    async (opts?: { append?: boolean; nextSkip?: number }) => {
      if (!selectedEmail) return;
      const requestId = ++listRequestIdRef.current;
      const append = !!opts?.append;
      const nextSkip = opts?.nextSkip ?? 0;
      setListLoading(true);
      setListError(null);
      setListErrorDetails(null);
      try {
        const res = await fetchEmails(selectedEmail, {
          method: normalizeMethodParam(method),
          folder,
          skip: nextSkip,
          top: PAGE_SIZE,
        });
        if (requestId !== listRequestIdRef.current) return;
        if (res?.success) {
          const list = sortEmailsByNewestFirst(res.emails || []);
          setEmails((prev) =>
            append ? sortEmailsByNewestFirst([...prev, ...list]) : list,
          );
          setHasMore(!!res.has_more);
          setSkip(nextSkip);
          syncMailboxUrl({
            account: selectedEmail,
            folder,
            skip: nextSkip,
            group: groupId,
          });
          if (res.method) setMethod(normalizeMethodParam(res.method));
          if (!append) {
            setActiveId(null);
            setDetail(null);
            setSelectedIds([]);
            setTrusted(false);
          }
        } else {
          if (!append) {
            setEmails([]);
            setHasMore(false);
          }
          setListError(pickEmailsErrorMessage(res));
          setListErrorDetails(res?.details || res?.error?.details || null);
        }
      } catch (error: any) {
        if (requestId !== listRequestIdRef.current) return;
        const data = error?.response?.data || error?.data || error?.info;
        if (!append) {
          setEmails([]);
          setHasMore(false);
        }
        setListError(
          pickEmailsErrorMessage(data, error?.message || 'Không lấy được thư'),
        );
        setListErrorDetails(data?.details || data?.error?.details || null);
      } finally {
        if (requestId === listRequestIdRef.current) {
          setListLoading(false);
        }
      }
    },
    [selectedEmail, folder, method, groupId],
  );

  useEffect(() => {
    if (!selectedEmail || viewMode !== 'standard') return;
    void loadEmails({ append: false, nextSkip: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedEmail, folder, viewMode]);

  // 对齐旧前端：开启「自动轮询」后，标准模式选中账号即自动开始监听
  useEffect(() => {
    if (!autoPollEnabled || viewMode !== 'standard' || !selectedEmail) return;
    if (isPolling(selectedEmail)) return;
    void startPoll(selectedEmail);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPollEnabled, viewMode, selectedEmail]);

  // 监听发现新邮件/验证码后：刷新账号摘要与当前邮件列表，避免摘要停留在旧内容
  const pollStatusRef = React.useRef<Map<string, PollSnapshot['status']>>(
    new Map(),
  );
  const pollInitRef = React.useRef(false);
  useEffect(() => {
    const prev = pollStatusRef.current;
    const next = new Map<string, PollSnapshot['status']>();
    let foundEmail: string | null = null;
    let foundCode: string | null = null;
    allPollSnaps.forEach((s) => {
      next.set(s.email, s.status);
      const wasKnown = pollInitRef.current && prev.has(s.email);
      if (
        s.status === 'found' &&
        (!wasKnown || prev.get(s.email) !== 'found')
      ) {
        foundEmail = s.email;
        if (s.verification) foundCode = s.verification;
      }
    });
    pollStatusRef.current = next;
    pollInitRef.current = true;
    if (!foundEmail) return;
    void accountsQuery.refetch();
    if (foundCode) setLastVerification(foundCode);
    if (foundEmail === selectedEmail && viewMode === 'standard') {
      void loadEmails({ append: false, nextSkip: 0 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [allPollSnaps]);

  const filteredEmails = useMemo(() => {
    let list = emails;
    if (readFilter === 'unread') {
      list = list.filter((e) => e.is_read === false);
    } else if (readFilter === 'read') {
      list = list.filter((e) => e.is_read !== false);
    }
    const q = listSearch.trim().toLowerCase();
    if (q) {
      list = list.filter((e) => {
        const hay =
          `${e.subject || ''} ${e.from || ''} ${e.body_preview || ''}`.toLowerCase();
        return hay.includes(q);
      });
    }
    return list;
  }, [emails, readFilter, listSearch]);

  const openDetail = async (item: EmailListItem) => {
    if (!selectedEmail || !item?.id) return;
    const requestId = ++detailRequestIdRef.current;
    setActiveId(item.id);
    setDetailLoading(true);
    setDetail(null);
    setTrusted(false);
    try {
      const res = await fetchEmailDetail(selectedEmail, item.id, {
        method: normalizeMethodParam(method),
        folder,
      });
      if (requestId !== detailRequestIdRef.current) return;
      if (res?.success && res.email) {
        setDetail(res.email);
      } else {
        message.error(pickEmailsErrorMessage(res, 'Không lấy được nội dung thư'));
      }
    } catch (error: any) {
      if (requestId !== detailRequestIdRef.current) return;
      const data = error?.response?.data;
      message.error(
        pickEmailsErrorMessage(data, error?.message || 'Không lấy được nội dung thư'),
      );
    } finally {
      if (requestId === detailRequestIdRef.current) {
        setDetailLoading(false);
      }
    }
  };

  const onAccountChange = (email: string) => {
    listRequestIdRef.current += 1;
    detailRequestIdRef.current += 1;
    setSelectedEmail(email);
    setSkip(0);
    setEmails([]);
    setHasMore(false);
    setListLoading(false);
    setActiveId(null);
    setDetail(null);
    setDetailLoading(false);
    setSelectedIds([]);
    setTrusted(false);
    syncMailboxUrl({ account: email, folder, skip: 0, group: groupId });
  };

  const onGroupChange = (gid?: number) => {
    listRequestIdRef.current += 1;
    detailRequestIdRef.current += 1;
    setGroupId(gid);
    setSelectedEmail(undefined);
    setEmails([]);
    setHasMore(false);
    setListLoading(false);
    setActiveId(null);
    setDetail(null);
    setDetailLoading(false);
    setSelectedIds([]);
    setTrusted(false);
    syncMailboxUrl({
      account: undefined,
      folder,
      skip: 0,
      group: gid,
    });
  };

  const onFolderChange = (v: EmailFolder) => {
    if (v === folder) return;
    listRequestIdRef.current += 1;
    detailRequestIdRef.current += 1;
    setFolder(v);
    setSkip(0);
    setEmails([]);
    setHasMore(false);
    setListLoading(false);
    setListError(null);
    setListErrorDetails(null);
    setActiveId(null);
    setDetail(null);
    setDetailLoading(false);
    setSelectedIds([]);
    setTrusted(false);
    syncMailboxUrl({
      account: selectedEmail,
      folder: v,
      skip: 0,
      group: groupId,
    });
  };

  const onViewModeChange = (mode: MailboxViewMode | string) => {
    const next: MailboxViewMode = mode === 'compact' ? 'compact' : 'standard';
    setViewMode(next);
    saveViewMode(next);
  };

  const onDeleteSelected = async () => {
    if (!selectedEmail || !selectedIds.length) return;
    try {
      const res = await deleteEmails(selectedEmail, selectedIds);
      if (res?.success === false) {
        message.error(pickEmailsErrorMessage(res, 'Xóa thất bại'));
        return;
      }
      message.success(`Đã xóa ${selectedIds.length} thư`);
      setSelectedIds([]);
      setDetail(null);
      setActiveId(null);
      await loadEmails({ append: false, nextSkip: 0 });
    } catch (error: any) {
      const data = error?.response?.data;
      message.error(pickEmailsErrorMessage(data, error?.message || 'Xóa thất bại'));
    }
  };

  // 对齐旧前端 copyEmail：优先 Clipboard API，失败回退 textarea + execCommand，
  // 覆盖 HTTP 非安全上下文 / 剪贴板权限被拒的场景（否则复制失败连带自动监听不触发）
  const copyText = async (text: string) => {
    try {
      if (navigator.clipboard?.writeText && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.setAttribute('readonly', 'readonly');
      textarea.style.position = 'fixed';
      textarea.style.top = '-9999px';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(textarea);
      return copied;
    } catch {
      return false;
    }
  };

  const extractForEmail = async (email: string) => {
    setExtracting(true);
    setExtractingEmail(email);
    try {
      const res = await extractEmailVerification(email);
      if (res?.success && res.data) {
        const text =
          res.data.formatted ||
          res.data.verification_code ||
          res.data.code ||
          res.data.verification_link ||
          '';
        if (!text) {
          message.info(res.message || 'Không trích được mã xác minh hoặc liên kết');
          return;
        }
        setLastVerification(String(text));
        const ok = await copyText(String(text));
        message.success(ok ? `Đã sao chép: ${text}` : `Mã xác minh: ${text}`);
        // 提取成功后同步后端已更新的账号摘要（最新邮件/验证码），避免展示旧内容
        void accountsQuery.refetch();
        if (viewMode === 'standard' && email === selectedEmail) {
          void loadEmails({ append: false, nextSkip: 0 });
        }
        return;
      }
      message.error(pickEmailsErrorMessage(res, 'Không tìm thấy mã xác minh hoặc liên kết'));
    } catch (error: any) {
      message.error(
        pickEmailsErrorMessage(
          error?.response?.data,
          error?.message || 'Trích mã xác minh thất bại',
        ),
      );
    } finally {
      setExtracting(false);
      setExtractingEmail(null);
    }
  };

  const onExtractVerification = async () => {
    if (!selectedEmail) {
      message.error('Vui lòng chọn tài khoản trước');
      return;
    }
    await extractForEmail(selectedEmail);
  };

  const onToggleTrust = (checked: boolean) => {
    if (checked) {
      modal.confirm({
        title: 'Bật chế độ tin cậy?',
        content:
          'Chế độ tin cậy hiển thị HTML gốc của thư (vẫn trong iframe sandbox), có thể chứa nội dung không an toàn. Tiếp tục?',
        okText: 'Bật',
        cancelText: 'Hủy',
        onOk: () => setTrusted(true),
      });
      return;
    }
    setTrusted(false);
  };

  const persistPollSettings = async (announce: boolean) => {
    const current = getPollSettings();
    const normalized = normalizePollingSettings(pollInterval, pollMaxCount);
    const interval = normalized.polling_interval;
    const maxCount = normalized.polling_count;
    const changed =
      current.interval !== interval || current.maxCount !== maxCount;
    if (!changed) {
      if (announce) message.info('Tham số theo dõi đã là mới nhất');
      return true;
    }

    try {
      const res = await updatePollingSettings(interval, maxCount);
      if (res?.success === false) {
        message.error(pickSettingsError(res, 'Lưu tham số theo dõi thất bại'));
        return false;
      }
      applyPollSettings({ interval, maxCount });
      acceptPollSettings({ interval, maxCount });
      message.success(
        announce
          ? `Đã lưu và áp dụng: chu kỳ ${interval}s / số lần ${maxCount || 'không giới hạn'}`
          : 'Đã lưu tham số theo dõi',
      );
      return true;
    } catch (error: any) {
      message.error(
        pickSettingsError(
          error?.data || error?.info || error?.response?.data,
          error?.message || 'Lưu tham số theo dõi thất bại',
        ),
      );
      return false;
    }
  };

  const onTogglePoll = async (email?: string) => {
    const target = email || selectedEmail;
    if (!target) return;
    if (isPolling(target)) {
      stopPoll(target, 'Đã dừng theo dõi');
      message.info('Đã dừng theo dõi');
      if (target === selectedEmail) setPollSnap(undefined);
      return;
    }
    if (!(await persistPollSettings(false))) return;
    const savedSettings = getPollSettings();
    await startPoll(target, {
      force: true,
      interval: savedSettings.interval,
      maxCount: savedSettings.maxCount,
    });
    message.success('Đã bắt đầu theo dõi thư mới');
    if (target === selectedEmail) setPollSnap(getPollSnapshot(target));
  };

  const pullAccountSummary = async (account: AccountItem) => {
    const email = account.email;
    if (!email) return;
    setPullingEmails((m) => ({ ...m, [email]: true }));
    try {
      const results = await Promise.allSettled([
        fetchEmails(email, {
          method: 'graph',
          folder: 'inbox',
          skip: 0,
          top: 10,
        }),
        fetchEmails(email, {
          method: 'graph',
          folder: 'junkemail',
          skip: 0,
          top: 10,
        }),
      ]);
      const summary = summarizeDualFolderPull(results);
      if (summary.status === 'success') {
        message.success(`Đã tải ${email} (Hộp thư đến + Thư rác)`);
      } else if (summary.status === 'partial') {
        message.warning(
          `Tải được một phần: ${email}; đã xong: ${summary.succeededFolders.join(
            '、',
          )}; thất bại: ${summary.failedFolders.join(', ')}`,
        );
      } else {
        message.error(
          `Tải thất bại: ${email} (${summary.failedFolders.join(', ')})`,
        );
      }
      // 任一文件夹成功后，刷新当前选中的邮件列表。
      if (
        summary.status !== 'failure' &&
        selectedEmail === email &&
        viewMode === 'standard'
      ) {
        await loadEmails({ append: false, nextSkip: 0 });
      }
    } catch (error: any) {
      message.error(error?.message || 'Tải thư thất bại');
    } finally {
      setPullingEmails((m) => {
        const next = { ...m };
        delete next[email];
        return next;
      });
    }
  };

  const bodyHtml = useMemo(() => {
    if (!detail?.body) return '';
    return buildEmailSrcDoc({
      body: detail.body,
      bodyType: detail.body_type,
      inlineResources: detail.inline_resources,
      trusted,
    });
  }, [detail, trusted]);

  const polling = !!(selectedEmail && isPolling(selectedEmail));
  const pollSnapMap = useMemo(() => {
    const m = new Map<string, PollSnapshot>();
    allPollSnaps.forEach((s) => {
      m.set(s.email, s);
    });
    // 保证订阅外也能读到最新
    getPollSnapshots().forEach((s) => {
      m.set(s.email, s);
    });
    return m;
  }, [allPollSnaps]);

  const groupMenuItems = useMemo<MenuProps['items']>(
    () => [
      { key: 'all', label: 'Tất cả nhóm' },
      ...groups.map((g) => ({
        key: String(g.id),
        icon: (
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              background: g.color || token.colorTextQuaternary,
              display: 'inline-block',
            }}
          />
        ),
        label: (
          <div style={{ lineHeight: 1.35, minWidth: 0 }}>
            <Typography.Text ellipsis>{g.name}</Typography.Text>
            <div>
              <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                {g.account_count != null
                  ? `${g.account_count} tài khoản`
                  : g.description || ''}
              </Typography.Text>
            </div>
          </div>
        ),
      })),
    ],
    [groups, token.colorTextQuaternary],
  );

  // 复制邮箱地址（对齐旧前端 copyEmail：点击即复制）
  const copyAccountEmail = async (email: string) => {
    if (!email) return;
    const ok = await copyText(email);
    if (ok) {
      message.success('Đã sao chép địa chỉ');
      // 对齐旧前端 email-copied 监听：复制地址通常意味着要去注册，
      // 开启自动轮询时立即开始监听该账号新邮件（验证码）
      if (autoPollEnabled && accounts.some((a) => a.email === email)) {
        void startPoll(email);
      }
    } else {
      message.error('Sao chép thất bại, hãy sao chép thủ công');
    }
  };

  const renderAccountTags = (account: AccountItem) => {
    const providerText = (
      account.provider ||
      account.account_type ||
      'outlook'
    ).toUpperCase();
    const isActive =
      String(account.status || '').toLowerCase() === 'active' ||
      !account.status;
    const isFailed =
      String(account.last_refresh_status || '').toLowerCase() === 'failed';
    const userTags = (account.tags || [])
      .map((t) => (typeof t === 'string' ? t : t?.name))
      .filter(Boolean) as string[];
    return (
      <Space size={4} wrap>
        <Tag color="default" variant="outlined" style={{ marginInlineEnd: 0 }}>
          {providerText}
        </Tag>
        <Tag
          color={isFailed ? 'error' : isActive ? 'success' : 'default'}
          variant="outlined"
          style={{ marginInlineEnd: 0 }}
        >
          {isFailed ? 'Làm mới lỗi' : account.status || 'active'}
        </Tag>
        {isPolling(account.email) ? (
          <Badge status="processing" text="Đang theo dõi" />
        ) : null}
        {userTags.map((name) => (
          <Tag key={name} style={{ marginInlineEnd: 0 }}>
            {name}
          </Tag>
        ))}
      </Space>
    );
  };

  // ── 左栏：分组 ──
  const groupsPane = (
    <Spin spinning={groupsQuery.isLoading}>
      <Menu
        mode="inline"
        selectable
        selectedKeys={[groupId == null ? 'all' : String(groupId)]}
        items={groupMenuItems}
        onClick={({ key }) =>
          onGroupChange(key === 'all' ? undefined : Number(key))
        }
        style={{ borderInlineEnd: 0, background: 'transparent' }}
      />
    </Spin>
  );

  // ── 中栏：账号（对齐旧前端账号卡片：完整邮箱可点击复制 + 快捷操作）──
  const accountsPane = (
    <div>
      <div style={{ padding: '0 8px 8px' }}>
        <Input.Search
          size="small"
          allowClear
          placeholder="Lọc tài khoản"
          onSearch={setCompactSearch}
          onChange={(e) => {
            if (!e.target.value) setCompactSearch('');
          }}
        />
      </div>
      <Spin spinning={accountsQuery.isLoading}>
        {filteredCompactAccounts.length === 0 ? (
          <Empty
            image={Empty.PRESENTED_IMAGE_SIMPLE}
            description="Nhóm này chưa có tài khoản"
            style={{ margin: '24px 0' }}
          />
        ) : (
          <div style={{ padding: '0 4px 4px' }}>
            {filteredCompactAccounts.map((account: AccountItem) => {
              const active = selectedEmail === account.email;
              const poll = isPolling(account.email);
              const snap = pollSnapMap.get(account.email);
              const extractingThis =
                extracting && extractingEmail === account.email;
              return (
                <div
                  key={account.id}
                  onClick={() => onAccountChange(account.email)}
                  style={{
                    border: `1px solid ${
                      active ? token.colorPrimary : token.colorBorderSecondary
                    }`,
                    background: active
                      ? token.colorPrimaryBg
                      : token.colorBgContainer,
                    borderRadius: 8,
                    padding: '8px 10px',
                    margin: '0 4px 8px',
                    cursor: 'pointer',
                  }}
                >
                  <Typography.Text
                    strong
                    copyable={{
                      text: account.email,
                      tooltips: ['Bấm để sao chép địa chỉ', 'Đã sao chép'],
                    }}
                    style={{
                      wordBreak: 'break-all',
                      display: 'block',
                    }}
                    onClick={(e) => {
                      // 点击邮箱文本本身也复制（对齐旧前端），不触发选中
                      e?.stopPropagation();
                      void copyAccountEmail(account.email);
                    }}
                  >
                    {account.email}
                  </Typography.Text>
                  <div style={{ marginTop: 4 }}>
                    {renderAccountTags(account)}
                  </div>
                  {account.remark ? (
                    <Typography.Text
                      type="secondary"
                      style={{ display: 'block', fontSize: 12, marginTop: 4 }}
                      ellipsis={{ tooltip: account.remark }}
                    >
                      📝 {account.remark}
                    </Typography.Text>
                  ) : null}
                  {snap?.lastMessage ? (
                    <Typography.Text
                      type={snap.status === 'found' ? 'success' : 'secondary'}
                      style={{ display: 'block', fontSize: 12, marginTop: 4 }}
                    >
                      {snap.lastMessage}
                      {snap.verification ? ` · ${snap.verification}` : ''}
                    </Typography.Text>
                  ) : null}
                  <div
                    style={{
                      marginTop: 6,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 4,
                      flexWrap: 'wrap',
                    }}
                  >
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      🕐{' '}
                      {account.last_refresh_at
                        ? formatDate(account.last_refresh_at)
                        : 'Chưa từng làm mới'}
                    </Typography.Text>
                    <Space
                      size={4}
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <Button
                        size="small"
                        icon={<KeyOutlined />}
                        loading={extractingThis}
                        onClick={() => void extractForEmail(account.email)}
                      >
                        Mã xác minh
                      </Button>
                      <Button
                        size="small"
                        icon={<CopyOutlined />}
                        onClick={() => void copyAccountEmail(account.email)}
                      >
                        Sao chép
                      </Button>
                      <Button
                        size="small"
                        type={poll ? 'primary' : 'default'}
                        danger={poll}
                        onClick={() => void onTogglePoll(account.email)}
                      >
                        {poll ? 'Dừng' : 'Theo dõi'}
                      </Button>
                    </Space>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Spin>
    </div>
  );

  // ── 右栏：邮件列表 + 详情 ──
  const emailWorkbench = (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'minmax(260px, 360px) 1fr',
        gap: 0,
        height: '100%',
        minHeight: 0,
      }}
    >
      <div
        style={{
          minHeight: 0,
          overflow: 'auto',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            padding: '8px 10px',
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          <MailboxFolderSwitch
            disabled={!selectedEmail}
            value={folder}
            onChange={onFolderChange}
          />
        </div>
        <div
          style={{
            padding: '8px 10px',
            borderBottom: '1px solid rgba(5,5,5,0.04)',
            display: 'flex',
            gap: 8,
            flexWrap: 'wrap',
            alignItems: 'center',
          }}
        >
          <MailOutlined />
          <Typography.Text strong>Danh sách thư</Typography.Text>
          <Tag
            color={
              folder === 'junkemail'
                ? 'warning'
                : folder === 'deleteditems'
                  ? 'default'
                  : 'processing'
            }
          >
            {getMailboxFolderLabel(folder)}
          </Tag>
          {method ? (
            <Tag color="default" variant="outlined">
              {method}
            </Tag>
          ) : null}
          {polling ? <Badge status="processing" text="Đang theo dõi" /> : null}
          <Select
            size="small"
            style={{ width: 100 }}
            value={readFilter}
            options={[
              { label: 'Tất cả', value: 'all' },
              { label: 'Chưa đọc', value: 'unread' },
              { label: 'Đã đọc', value: 'read' },
            ]}
            onChange={setReadFilter}
          />
          <Input.Search
            size="small"
            allowClear
            placeholder="Tìm trong hộp thư"
            style={{ width: 120 }}
            onSearch={setListSearch}
            onChange={(e) => {
              if (!e.target.value) setListSearch('');
            }}
          />
        </div>
        <div style={{ flex: 1, overflow: 'auto' }}>
          {!selectedEmail ? (
            <Empty style={{ margin: 48 }} description="Vui lòng chọn tài khoản trước" />
          ) : (
            <Spin spinning={listLoading}>
              {filteredEmails.length === 0 && !listLoading ? (
                <Empty
                  style={{ margin: 48 }}
                  description={
                    listError
                      ? 'Tải thất bại'
                      : `${getMailboxFolderLabel(folder)}Chưa có thư`
                  }
                />
              ) : (
                <List
                  dataSource={filteredEmails}
                  rowKey={(item) => item.id}
                  renderItem={(item) => {
                    const active = item.id === activeId;
                    const unread = item.is_read === false;
                    return (
                      <List.Item
                        style={{
                          padding: '10px 12px',
                          cursor: 'pointer',
                          background: active ? token.colorPrimaryBg : undefined,
                        }}
                        onClick={() => void openDetail(item)}
                        actions={[
                          <Checkbox
                            key="cb"
                            checked={selectedIds.includes(item.id)}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              setSelectedIds((prev) =>
                                e.target.checked
                                  ? [...prev, item.id]
                                  : prev.filter((id) => id !== item.id),
                              );
                            }}
                          />,
                        ]}
                      >
                        <List.Item.Meta
                          title={
                            <Typography.Text strong={unread} ellipsis>
                              {item.subject || '(Không tiêu đề)'}
                            </Typography.Text>
                          }
                          description={
                            <Space
                              direction="vertical"
                              size={0}
                              style={{ width: '100%' }}
                            >
                              <Typography.Text type="secondary" ellipsis>
                                {item.from || 'Không rõ người gửi'}
                              </Typography.Text>
                              <Typography.Text
                                type="secondary"
                                style={{ fontSize: 12 }}
                              >
                                {formatDate(item.date)}
                              </Typography.Text>
                            </Space>
                          }
                        />
                      </List.Item>
                    );
                  }}
                />
              )}
              {hasMore ? (
                <div style={{ padding: 12, textAlign: 'center' }}>
                  <Button
                    loading={listLoading}
                    onClick={() =>
                      void loadEmails({
                        append: true,
                        nextSkip: skip + PAGE_SIZE,
                      })
                    }
                  >
                    Tải thêm
                  </Button>
                </div>
              ) : null}
            </Spin>
          )}
        </div>
      </div>

      <div style={{ minHeight: 0, overflow: 'auto', padding: 12 }}>
        <Spin spinning={detailLoading}>
          {!detail ? (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="Chọn một thư để xem"
              style={{ marginTop: 80 }}
            />
          ) : (
            <Space direction="vertical" size={12} style={{ width: '100%' }}>
              <Typography.Title level={5} style={{ margin: 0 }}>
                {detail.subject || '(Không tiêu đề)'}
              </Typography.Title>
              <Space wrap>
                <Button
                  type="primary"
                  size="small"
                  icon={<KeyOutlined />}
                  loading={extracting}
                  onClick={() => void onExtractVerification()}
                >
                  Trích và sao chép mã xác minh
                </Button>
                {lastVerification ? (
                  <Button
                    size="small"
                    icon={<CopyOutlined />}
                    onClick={async () => {
                      const ok = await copyText(lastVerification);
                      message.success(
                        ok ? `Đã sao chép: ${lastVerification}` : lastVerification,
                      );
                    }}
                  >
                    Sao chép lại
                  </Button>
                ) : null}
                <Typography.Text type="secondary">
                  Tin cậy HTML gốc
                </Typography.Text>
                <Switch checked={trusted} onChange={onToggleTrust} />
              </Space>
              {lastVerification ? (
                <Alert
                  type="success"
                  showIcon
                  message="Kết quả trích gần nhất"
                  description={
                    <Typography.Paragraph copyable style={{ marginBottom: 0 }}>
                      {lastVerification}
                    </Typography.Paragraph>
                  }
                />
              ) : null}
              <div>
                <Typography.Text type="secondary">Người gửi: </Typography.Text>
                <Typography.Text>{detail.from || '--'}</Typography.Text>
              </div>
              {detail.to ? (
                <div>
                  <Typography.Text type="secondary">Người nhận: </Typography.Text>
                  <Typography.Text>{detail.to}</Typography.Text>
                </div>
              ) : null}
              <div>
                <Typography.Text type="secondary">Thời gian: </Typography.Text>
                <Typography.Text>{formatDate(detail.date)}</Typography.Text>
              </div>
              <div
                style={{
                  borderTop: '1px solid rgba(0,0,0,0.06)',
                  paddingTop: 12,
                }}
              >
                <iframe
                  title="email-body"
                  sandbox={
                    trusted
                      ? 'allow-same-origin allow-popups allow-popups-to-escape-sandbox'
                      : 'allow-same-origin'
                  }
                  srcDoc={bodyHtml}
                  style={{
                    width: '100%',
                    minHeight: 360,
                    border: 'none',
                    background: '#fff',
                  }}
                />
              </div>
            </Space>
          )}
        </Spin>
      </div>
    </div>
  );

  const compactGroupOptions = useMemo(
    () => [
      { label: 'Tất cả', value: 'all' },
      ...groups.map((g) => ({
        label:
          g.account_count != null ? `${g.name} (${g.account_count})` : g.name,
        value: String(g.id),
      })),
    ],
    [groups],
  );

  // ── Compact 列（对齐旧前端 mail-row 横向长条：选择|邮箱|验证码|最新邮件|分组标签|操作）──
  // 不做 useMemo：列内按钮依赖最新 poll/extract 状态，避免闭包捕获旧值
  const compactColumns: TableProps<AccountItem>['columns'] = [
    {
      title: '',
      key: 'select',
      width: 44,
      render: (_: unknown, account: AccountItem) => (
        <Checkbox
          checked={compactSelected.includes(account.id)}
          onChange={(e) => {
            setCompactSelected((prev) =>
              e.target.checked
                ? [...prev, account.id]
                : prev.filter((id) => id !== account.id),
            );
          }}
        />
      ),
    },
    {
      title: 'Email',
      key: 'email',
      width: 260,
      render: (_: unknown, account: AccountItem) => (
        <Space direction="vertical" size={2}>
          <Typography.Text
            strong
            copyable={{
              text: account.email,
              tooltips: ['Bấm để sao chép địa chỉ', 'Đã sao chép'],
            }}
            style={{ wordBreak: 'break-all' }}
          >
            {account.email}
          </Typography.Text>
          {renderAccountTags(account)}
        </Space>
      ),
    },
    {
      title: 'Mã xác minh',
      key: 'code',
      width: 140,
      render: (_: unknown, account: AccountItem) => {
        const snap = pollSnapMap.get(account.email);
        const code =
          snap?.verification || account.latest_verification_code || '';
        const extractingThis = extracting && extractingEmail === account.email;
        return (
          <Button
            size="small"
            icon={<KeyOutlined />}
            loading={extractingThis}
            title={code ? 'Sao chép mã trong bản tóm tắt' : 'Trích mã từ thư khi tóm tắt không có'}
            onClick={() => {
              if (code) {
                void copyText(code).then((ok) =>
                  ok
                    ? message.success(`Đã sao chép: ${code}`)
                    : message.info(`Mã xác minh: ${code}`),
                );
              } else {
                void extractForEmail(account.email);
              }
            }}
          >
            {code || 'Trích'}
          </Button>
        );
      },
    },
    {
      title: 'Thư mới nhất',
      key: 'latest',
      render: (_: unknown, account: AccountItem) => {
        const subject = account.latest_email_subject || 'Chưa có thư';
        const meta = [
          account.latest_email_from,
          account.latest_email_folder,
          account.latest_email_received_at
            ? formatDate(account.latest_email_received_at)
            : '',
        ]
          .filter(Boolean)
          .join(' · ');
        return (
          <Space direction="vertical" size={0} style={{ maxWidth: 320 }}>
            <Typography.Text ellipsis={{ tooltip: subject }}>
              {subject}
            </Typography.Text>
            <Typography.Text
              type="secondary"
              style={{ fontSize: 12 }}
              ellipsis={{ tooltip: meta }}
            >
              {meta || 'Chưa có tóm tắt thư'}
            </Typography.Text>
          </Space>
        );
      },
    },
    {
      title: 'Nhóm / Nhãn',
      key: 'group',
      width: 180,
      render: (_: unknown, account: AccountItem) => {
        const userTags = (account.tags || [])
          .map((t) => (typeof t === 'string' ? t : t?.name))
          .filter(Boolean) as string[];
        return (
          <Space size={4} wrap>
            <Tag style={{ marginInlineEnd: 0 }}>
              {account.group_name || '--'}
            </Tag>
            {userTags.map((name) => (
              <Tag key={name} color="blue" style={{ marginInlineEnd: 0 }}>
                {name}
              </Tag>
            ))}
          </Space>
        );
      },
    },
    {
      title: 'Thao tác',
      key: 'actions',
      width: 210,
      render: (_: unknown, account: AccountItem) => {
        const snap = pollSnapMap.get(account.email);
        const isPoll = isPolling(account.email);
        const pulling = !!pullingEmails[account.email];
        return (
          <Space size={4} wrap>
            <Button
              size="small"
              loading={pulling}
              onClick={() => void pullAccountSummary(account)}
            >
              Tải thư
            </Button>
            <Button
              size="small"
              type={isPoll ? 'primary' : 'default'}
              danger={isPoll}
              onClick={() => void onTogglePoll(account.email)}
            >
              {isPoll
                ? `Dừng ${snap?.remaining != null ? snap.remaining : ''}`.trim()
                : 'Theo dõi'}
            </Button>
            <Button
              size="small"
              type="link"
              onClick={() => {
                onAccountChange(account.email);
                onViewModeChange('standard');
              }}
            >
              Mở
            </Button>
          </Space>
        );
      },
    },
  ];

  // ── Compact 视图 ──
  const compactView = (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <Space wrap style={{ width: '100%' }} align="center">
        <Typography.Text type="secondary">Nhóm</Typography.Text>
        <Segmented
          size="small"
          value={groupId == null ? 'all' : String(groupId)}
          options={compactGroupOptions}
          onChange={(value) =>
            onGroupChange(value === 'all' ? undefined : Number(value))
          }
        />
        <Input.Search
          allowClear
          placeholder="Tìm tài khoản"
          style={{ width: 220, marginLeft: 'auto' }}
          onSearch={setCompactSearch}
          onChange={(e) => {
            if (!e.target.value) setCompactSearch('');
          }}
        />
      </Space>

      <ProCard
        variant="borderless"
        title={
          <Space>
            <span>Danh sách tài khoản rút gọn</span>
            <Typography.Text type="secondary">
              {filteredCompactAccounts.length} tài khoản
              {compactSelected.length
                ? ` · Đã chọn ${compactSelected.length}`
                : ''}
            </Typography.Text>
          </Space>
        }
        extra={
          <Space>
            <Button
              size="small"
              disabled={!compactSelected.length}
              onClick={() => {
                compactSelected.forEach((id) => {
                  const acc = accounts.find((a) => a.id === id);
                  if (acc?.email) void onTogglePoll(acc.email);
                });
              }}
            >
              Bật/tắt theo dõi hàng loạt
            </Button>
            <Button size="small" onClick={() => setCompactSelected([])}>
              Bỏ chọn
            </Button>
          </Space>
        }
        styles={{ body: { padding: 0 } }}
      >
        <Spin spinning={accountsQuery.isLoading}>
          {filteredCompactAccounts.length === 0 ? (
            <Empty style={{ margin: 48 }} description="Nhóm này chưa có tài khoản" />
          ) : (
            <Table<AccountItem>
              size="small"
              dataSource={filteredCompactAccounts}
              columns={compactColumns}
              rowKey={(a) => a.id}
              pagination={false}
              scroll={{ x: 960 }}
              rowClassName={(account) =>
                compactSelected.includes(account.id)
                  ? 'mailbox-compact-row-selected'
                  : ''
              }
            />
          )}
        </Spin>
      </ProCard>
    </Space>
  );

  return (
    <PageContainer
      title={intl.formatMessage({
        id: 'outlook.mailbox.title',
        defaultMessage: 'Email',
      })}
      subTitle={intl.formatMessage({
        id: 'outlook.mailbox.subtitle',
        defaultMessage: 'Đọc và quản lý thư của tài khoản đã chọn',
      })}
      extra={
        <Space wrap>
          <Segmented
            value={viewMode}
            onChange={onViewModeChange}
            options={[
              {
                label: (
                  <Space size={4}>
                    <ColumnWidthOutlined />
                    Ba cột
                  </Space>
                ),
                value: 'standard',
              },
              {
                label: (
                  <Space size={4}>
                    <AppstoreOutlined />
                    Rút gọn
                  </Space>
                ),
                value: 'compact',
              },
            ]}
          />
          {viewMode === 'standard' ? (
            <Tooltip title="Khôi phục bố cục ba cột mặc định">
              <Button
                icon={<UnorderedListOutlined />}
                onClick={() => setLayoutResetToken((n) => n + 1)}
              >
                Đặt lại bố cục
              </Button>
            </Tooltip>
          ) : null}

          <Button
            icon={<ReloadOutlined />}
            loading={listLoading || accountsQuery.isFetching}
            onClick={() => {
              void accountsQuery.refetch();
              if (viewMode === 'standard') {
                void loadEmails({ append: false, nextSkip: 0 });
              }
            }}
          >
            Làm mới
          </Button>
          {viewMode === 'standard' ? (
            <>
              <Button
                type={polling ? 'default' : 'primary'}
                onClick={() => void onTogglePoll()}
                disabled={!selectedEmail}
              >
                {polling
                  ? `Dừng theo dõi${
                      pollSnap?.remaining != null
                        ? ` (${pollSnap.remaining})`
                        : ''
                    }`
                  : 'Bắt đầu theo dõi'}
              </Button>
              <Button
                type="primary"
                icon={<KeyOutlined />}
                loading={extracting}
                onClick={() => void onExtractVerification()}
                disabled={!selectedEmail}
              >
                Sao chép mã
              </Button>
              {selectedIds.length > 0 ? (
                <Popconfirm
                  title={`Xóa vĩnh viễn ${selectedIds.length} thư đã chọn?`}
                  onConfirm={() => void onDeleteSelected()}
                >
                  <Button danger icon={<DeleteOutlined />}>
                    Xóa mục chọn
                  </Button>
                </Popconfirm>
              ) : null}
            </>
          ) : null}
        </Space>
      }
    >
      {listError && viewMode === 'standard' ? (
        <Alert
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
          message={listError}
          description={
            <Space direction="vertical" size={8} style={{ width: '100%' }}>
              <Typography.Text type="secondary">
                Kiểm tra quyền tài khoản hoặc proxy, hoặc cấp quyền lại tại công cụ Token.
              </Typography.Text>
              {listErrorDetails ? (
                <Collapse
                  ghost
                  size="small"
                  items={[
                    {
                      key: 'tech',
                      label: 'Chi tiết kỹ thuật',
                      children: (
                        <Typography.Paragraph
                          type="secondary"
                          copyable
                          style={{
                            marginBottom: 0,
                            whiteSpace: 'pre-wrap',
                            fontSize: 12,
                            fontFamily: 'monospace',
                          }}
                        >
                          {typeof listErrorDetails === 'string'
                            ? listErrorDetails
                            : JSON.stringify(listErrorDetails, null, 2)}
                        </Typography.Paragraph>
                      ),
                    },
                  ]}
                />
              ) : null}
            </Space>
          }
          action={
            <Button
              size="small"
              onClick={() => void loadEmails({ append: false, nextSkip: 0 })}
            >
              Thử lại
            </Button>
          }
        />
      ) : null}

      {pollSnap?.lastMessage && viewMode === 'standard' ? (
        <Alert
          type={pollSnap.status === 'found' ? 'success' : 'info'}
          showIcon
          closable
          style={{ marginBottom: 16 }}
          message={pollSnap.lastMessage}
          description={
            pollSnap.verification ? (
              <Typography.Text copyable>
                {pollSnap.verification}
              </Typography.Text>
            ) : null
          }
        />
      ) : null}

      {viewMode === 'compact' ? (
        compactView
      ) : (
        <ResizableWorkbench
          userId={String(layoutUserId)}
          resetToken={layoutResetToken}
          groups={groupsPane}
          accounts={accountsPane}
          emails={emailWorkbench}
        />
      )}
    </PageContainer>
  );
};

export default MailboxPage;
