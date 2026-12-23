import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  THEME_STORAGE_KEY,
  loadPersistedNavTheme,
  persistNavTheme,
} from './ThemeToggle';

describe('ThemeToggle persistence (ZER-658)', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('Không có giá trị lưu thì quay về giao diện sáng mặc định', () => {
    expect(loadPersistedNavTheme()).toBe('light');
    expect(loadPersistedNavTheme('realDark')).toBe('realDark');
  });

  it('Đọc lại được tùy chọn giao diện tối sau khi lưu', () => {
    persistNavTheme('realDark');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('realDark');
    expect(loadPersistedNavTheme()).toBe('realDark');
  });

  it('Giá trị lưu không hợp lệ thì quay về mặc định', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'purple');
    expect(loadPersistedNavTheme()).toBe('light');
  });

  it('Tự quay về mặc định khi localStorage không khả dụng', () => {
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw new Error('unavailable');
    });
    expect(loadPersistedNavTheme()).toBe('light');

    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw new Error('unavailable');
    });
    expect(() => persistNavTheme('realDark')).not.toThrow();
  });
});
