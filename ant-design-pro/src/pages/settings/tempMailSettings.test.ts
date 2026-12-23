import { describe, expect, it } from 'vitest';
import {
  formatJsonSetting,
  getDomainNames,
  getInitialSettingsTab,
  parseDomainSetting,
  parseObjectSetting,
} from './tempMailSettings';

describe('temporary mail settings helpers', () => {
  it('opens the requested settings tab and rejects unknown tabs', () => {
    expect(getInitialSettingsTab('?tab=temp-mail')).toBe('temp-mail');
    expect(getInitialSettingsTab('?tab=unknown')).toBe('refresh');
  });

  it('round-trips domain and prefix JSON fields', () => {
    const domains = [{ name: 'mail.example.com', enabled: true }];
    expect(parseDomainSetting(formatJsonSetting(domains, []), 'Tên miền')).toEqual(
      domains,
    );
    expect(
      parseObjectSetting(
        '{"min_length":1,"max_length":32}',
        'Quy tắc tiền tố',
      ),
    ).toEqual({ min_length: 1, max_length: 32 });
  });

  it('rejects invalid field shapes with actionable messages', () => {
    expect(() => parseDomainSetting('{}', 'Tên miền khả dụng')).toThrow(
      'Tên miền khả dụng phải là mảng',
    );
    expect(() => parseObjectSetting('[]', 'Quy tắc tiền tố')).toThrow(
      'Quy tắc tiền tố phải là đối tượng',
    );
    expect(() => parseObjectSetting('{', 'Quy tắc tiền tố')).toThrow(
      'Quy tắc tiền tố phải là JSON hợp lệ',
    );
  });

  it('renders both string and object domain records', () => {
    expect(
      getDomainNames([
        'one.example.com',
        { name: 'two.example.com', enabled: true },
      ]),
    ).toEqual(['one.example.com', 'two.example.com']);
  });
});
