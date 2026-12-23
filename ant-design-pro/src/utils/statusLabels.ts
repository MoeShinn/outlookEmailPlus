/** 业务状态枚举 → 中文展示（小映射，避免页面硬编码散落） */

const ACCOUNT_STATUS: Record<string, string> = {
  active: 'Bình thường',
  inactive: 'Ngừng dùng',
  expired: 'Hết hạn',
  error: 'Lỗi',
  failed: 'Thất bại',
  disabled: 'Đã tắt',
  pending: 'Chờ xử lý',
};

const REFRESH_STATUS: Record<string, string> = {
  success: 'Thành công',
  failed: 'Thất bại',
  error: 'Thất bại',
  pending: 'Đang chạy',
  running: 'Đang chạy',
  skipped: 'Đã bỏ qua',
};

const POOL_STATUS: Record<string, string> = {
  available: 'Sẵn dùng',
  ready: 'Sẵn sàng',
  claimed: 'Đã nhận',
  frozen: 'Đã đóng băng',
  cooldown: 'Đang chờ nguội',
  retired: 'Đã loại bỏ',
  disabled: 'Đã tắt',
};

const PROVIDER_LABEL: Record<string, string> = {
  outlook: 'Outlook',
  imap_generic: 'IMAP',
  custom: 'Tùy chỉnh',
};

function mapLabel(dict: Record<string, string>, raw?: string | null): string {
  if (raw == null || raw === '') return '--';
  const key = String(raw).toLowerCase();
  return dict[key] || String(raw);
}

export function accountStatusLabel(status?: string | null): string {
  return mapLabel(ACCOUNT_STATUS, status);
}

export function refreshStatusLabel(status?: string | null): string {
  return mapLabel(REFRESH_STATUS, status);
}

export function poolStatusLabel(status?: string | null): string {
  return mapLabel(POOL_STATUS, status);
}

export function providerLabel(provider?: string | null): string {
  return mapLabel(PROVIDER_LABEL, provider);
}

export const ACCOUNT_STATUS_OPTIONS = [
  { label: 'Bình thường', value: 'active' },
  { label: 'Ngừng dùng', value: 'inactive' },
  { label: 'Hết hạn', value: 'expired' },
  { label: 'Lỗi', value: 'error' },
];

export const POOL_STATUS_FILTER_OPTIONS = [
  { label: 'Sẵn dùng', value: 'available' },
  { label: 'Đã nhận', value: 'claimed' },
  { label: 'Đã đóng băng', value: 'frozen' },
  { label: 'Đang chờ nguội', value: 'cooldown' },
  { label: 'Đã loại bỏ', value: 'retired' },
];

export const PROVIDER_FILTER_OPTIONS = [
  { label: 'Outlook', value: 'outlook' },
  { label: 'IMAP', value: 'imap_generic' },
  { label: 'Tùy chỉnh', value: 'custom' },
];
