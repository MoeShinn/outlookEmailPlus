import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import MailboxFolderSwitch, { getMailboxFolderLabel } from './index';

describe('MailboxFolderSwitch', () => {
  it('shows the inbox and junk folders as explicit modes', () => {
    const onChange = vi.fn();
    const { container } = render(
      <MailboxFolderSwitch value="inbox" onChange={onChange} />,
    );

    expect(screen.getByText('Hộp thư đến')).toBeInTheDocument();
    expect(screen.getByText('Thư rác')).toBeInTheDocument();
    expect(screen.getByText('Đã xóa')).toBeInTheDocument();
    expect(
      container.querySelector('[aria-label="Thư mục thư"]'),
    ).toBeInTheDocument();

    fireEvent.click(screen.getByText('Thư rác'));

    expect(onChange).toHaveBeenCalledWith('junkemail');
  });

  it('can disable folder changes while no account is selected', () => {
    const onChange = vi.fn();
    render(
      <MailboxFolderSwitch disabled value="inbox" onChange={onChange} />,
    );

    fireEvent.click(screen.getByText('Thư rác'));

    expect(onChange).not.toHaveBeenCalled();
  });

  it('returns a stable label for known and future folders', () => {
    expect(getMailboxFolderLabel('inbox')).toBe('Hộp thư đến');
    expect(getMailboxFolderLabel('junkemail')).toBe('Thư rác');
    expect(getMailboxFolderLabel('deleteditems')).toBe('Đã xóa');
    expect(getMailboxFolderLabel('archive')).toBe('archive');
  });
});
