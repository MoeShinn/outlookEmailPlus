import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { TempMailStatus } from './TempMailStatus';

describe('TempMailStatus', () => {
  it('keeps the ready state compact while retaining provider context', () => {
    render(
      <TempMailStatus
        availability={{
          state: 'ready',
          enabled: true,
          canGenerate: true,
          message: 'Dịch vụ email tạm đã bật',
        }}
        options={{
          provider_label: 'Cloudflare Worker',
          provider_kind: 'builtin',
        }}
        actions={<button type="button">Cài đặt</button>}
      />,
    );

    expect(screen.getByText('Dịch vụ email tạm')).toBeInTheDocument();
    expect(screen.getByText('Đã bật')).toBeInTheDocument();
    expect(screen.getByText('Cloudflare Worker')).toBeInTheDocument();
    expect(screen.getByText('Tích hợp sẵn')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cài đặt' })).toBeInTheDocument();
    expect(screen.queryByText('Tạo hộp thư')).not.toBeInTheDocument();

    expect(screen.getByRole('alert')).toHaveStyle({
      display: 'inline-flex',
      padding: '6px 12px',
    });
  });

  it('shows the reason when the service needs attention', () => {
    render(
      <TempMailStatus
        availability={{
          state: 'not_configured',
          enabled: true,
          canGenerate: false,
          message: 'Hãy cấu hình API email tạm trước',
        }}
      />,
    );

    expect(screen.getByText('Cần cấu hình')).toBeInTheDocument();
    expect(screen.getByText('Hãy cấu hình API email tạm trước')).toBeInTheDocument();
  });
});
