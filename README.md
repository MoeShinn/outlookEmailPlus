# Outlook Email Plus

Ứng dụng web quản lý nhiều tài khoản thư Outlook và IMAP: đọc thư, trích mã xác minh, email tạm, kho email và thông báo.

## Tạo app bằng GitHub Actions

1. Tạo một repository trên GitHub (nên để **Private**) và đẩy toàn bộ thư mục này lên, gồm cả `.github`.
2. Mở tab **Actions** → **Build app** → **Run workflow**.
3. Khi chạy xong, tải **OutlookEmailPlus-windows** ở mục *Artifacts*.
4. Giải nén, chạy `OutlookEmailPlus.exe`. Trình duyệt sẽ mở `http://127.0.0.1:5000`.

Lần chạy đầu, app tạo mật khẩu ngẫu nhiên trong `mat-khau-dang-nhap.txt` cạnh file exe.
Hãy sao lưu file `.env` và thư mục `data`: mất `SECRET_KEY` trong `.env` thì không giải mã được dữ liệu cũ.

Đẩy tag dạng `v2.9.10` sẽ tạo thêm một bản Release đính kèm file zip.

## Chạy bằng Docker

Workflow cũng đẩy image lên GitHub Container Registry:

```bash
docker run -d -p 5000:5000 -v ./data:/app/data \
  -e SECRET_KEY=chuoi-ngau-nhien-dai -e LOGIN_PASSWORD=mat-khau-cua-ban \
  ghcr.io/<ten-github-viet-thuong>/outlook-email-plus:latest
```

## Chạy từ mã nguồn

```bash
pip install -r requirements.txt
python start.py
```

Giấy phép: xem [LICENSE](LICENSE). Lịch sử thay đổi: [CHANGELOG.md](CHANGELOG.md).
