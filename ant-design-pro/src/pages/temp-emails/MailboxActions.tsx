import {
  ClearOutlined,
  DeleteOutlined,
  KeyOutlined,
} from '@ant-design/icons';
import { Button, Popconfirm, Space, Tooltip } from 'antd';
import type { MouseEvent } from 'react';
import type { TempEmailCapabilities } from '@/services/outlook/tempEmails';
import { isMailboxCapabilityEnabled } from './utils';

type MailboxActionsProps = {
  capabilities?: TempEmailCapabilities;
  onExtractVerification: () => void;
  onClearMessages: () => void;
  onDeleteMailbox: () => void;
};

export function MailboxActions({
  capabilities = {},
  onExtractVerification,
  onClearMessages,
  onDeleteMailbox,
}: MailboxActionsProps) {
  const canExtractVerification =
    isMailboxCapabilityEnabled(capabilities, 'list_messages') &&
    isMailboxCapabilityEnabled(capabilities, 'get_message_detail');
  const canClearMessages = isMailboxCapabilityEnabled(
    capabilities,
    'clear_messages',
  );

  const stopPropagation = (event: MouseEvent<HTMLElement>) => {
    event.stopPropagation();
  };

  return (
    <Space size={0}>
      <Tooltip
        title={
          canExtractVerification
            ? 'Trích mã xác minh'
            : 'Provider hiện tại không hỗ trợ đọc thư'
        }
      >
        <Button
          type="text"
          size="small"
          aria-label="Trích mã xác minh"
          icon={<KeyOutlined />}
          disabled={!canExtractVerification}
          onClick={(event) => {
            stopPropagation(event);
            onExtractVerification();
          }}
        />
      </Tooltip>
      <Popconfirm
        title="Xóa toàn bộ thư của hộp thư này?"
        disabled={!canClearMessages}
        onConfirm={onClearMessages}
      >
        <Tooltip
          title={
            canClearMessages ? 'Xóa hết thư' : 'Provider hiện tại không hỗ trợ xóa hết thư'
          }
        >
          <Button
            type="text"
            size="small"
            aria-label="Xóa hết thư"
            icon={<ClearOutlined />}
            disabled={!canClearMessages}
            onClick={stopPropagation}
          />
        </Tooltip>
      </Popconfirm>
      <Popconfirm title="Xác nhận xóa email tạm này?" onConfirm={onDeleteMailbox}>
        <Tooltip title="Gỡ hộp thư">
          <Button
            type="text"
            size="small"
            danger
            aria-label="Gỡ hộp thư"
            icon={<DeleteOutlined />}
            onClick={stopPropagation}
          />
        </Tooltip>
      </Popconfirm>
    </Space>
  );
}
