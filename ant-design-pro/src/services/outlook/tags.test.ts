import { beforeEach, describe, expect, it, vi } from 'vitest';

import {
  batchManageAccountTags,
  createTag,
  deleteTag,
  fetchTags,
  serializeTagIds,
} from './tags';

const requestMock = vi.hoisted(() => vi.fn());

vi.mock('./request', () => ({
  outlookRequest: requestMock,
}));

describe('tags service (ZER-653)', () => {
  beforeEach(() => {
    requestMock.mockReset();
    requestMock.mockResolvedValue({ success: true });
  });

  it('fetchTags gọi GET /api/tags', async () => {
    await fetchTags();
    expect(requestMock).toHaveBeenCalledWith('/api/tags', { method: 'GET' });
  });

  it('createTag gửi tên và màu', async () => {
    await createTag('Quan trọng', '#ff4d4f');
    expect(requestMock).toHaveBeenCalledWith('/api/tags', {
      method: 'POST',
      data: { name: 'Quan trọng', color: '#ff4d4f' },
    });
  });

  it('deleteTag gọi DELETE /api/tags/:id', async () => {
    await deleteTag(7);
    expect(requestMock).toHaveBeenCalledWith('/api/tags/7', {
      method: 'DELETE',
    });
  });

  it('batchManageAccountTags gửi danh sách tài khoản và hành động', async () => {
    await batchManageAccountTags([1, 2, 3], 5, 'add');
    expect(requestMock).toHaveBeenCalledWith('/api/accounts/tags', {
      method: 'POST',
      data: { account_ids: [1, 2, 3], tag_id: 5, action: 'add' },
    });
  });

  it('serializeTagIds xuất chuỗi ngăn bằng dấu phẩy, đầu vào rỗng trả về undefined', () => {
    expect(serializeTagIds([1, 2, 3])).toBe('1,2,3');
    expect(serializeTagIds([])).toBeUndefined();
    expect(serializeTagIds(undefined)).toBeUndefined();
  });
});
