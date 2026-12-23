import {
  DeleteOutlined,
  MailOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import { Segmented, Space } from 'antd';
import React from 'react';
import type { EmailFolder } from '@/services/outlook/emails';

export const MAILBOX_FOLDERS: Array<{
  label: string;
  value: EmailFolder;
}> = [
  { label: 'Hộp thư đến', value: 'inbox' },
  { label: 'Thư rác', value: 'junkemail' },
  { label: 'Đã xóa', value: 'deleteditems' },
];

export function getMailboxFolderLabel(folder: EmailFolder) {
  return MAILBOX_FOLDERS.find((item) => item.value === folder)?.label || folder;
}

export type MailboxFolderSwitchProps = {
  value: EmailFolder;
  disabled?: boolean;
  onChange: (folder: EmailFolder) => void;
};

const MailboxFolderSwitch: React.FC<MailboxFolderSwitchProps> = ({
  value,
  disabled,
  onChange,
}) => (
  <Segmented
    aria-label="Thư mục thư"
    block
    disabled={disabled}
    value={value}
    options={[
      {
        label: (
          <Space size={4}>
            <MailOutlined />
            Hộp thư đến
          </Space>
        ),
        value: 'inbox',
      },
      {
        label: (
          <Space size={4}>
            <WarningOutlined />
            Thư rác
          </Space>
        ),
        value: 'junkemail',
      },
      {
        label: (
          <Space size={4}>
            <DeleteOutlined />
            Đã xóa
          </Space>
        ),
        value: 'deleteditems',
      },
    ]}
    onChange={(next) => onChange(String(next) as EmailFolder)}
  />
);

export default MailboxFolderSwitch;
