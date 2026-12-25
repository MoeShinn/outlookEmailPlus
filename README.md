# Outlook Email Plus (bản tiếng Việt)

Ứng dụng quản lý nhiều tài khoản thư Outlook và IMAP: đọc thư, trích mã xác minh, email tạm, kho email và thông báo.

## Bản gốc có gì

Đây là các chức năng có sẵn của outlookEmailPlus 2.9.10, không phải do bản này thêm vào:

- Quản lý nhiều tài khoản Outlook và IMAP, chia nhóm, gắn nhãn, nhập/xuất hàng loạt.
- Đọc thư qua Graph API và IMAP, trích mã xác minh và liên kết xác minh, có AI dự phòng.
- Email tạm (GPTMail, Cloudflare Temp Email) và tiện ích provider.
- Kho email kèm API cho ứng dụng bên ngoài.
- Công cụ lấy OAuth Token, làm mới token theo lịch, nhật ký làm mới và kiểm tra.
- Thông báo qua email, Telegram, Webhook.
- Giao diện web mới và cũ, tiện ích trình duyệt, chạy bằng Docker.
- Ngôn ngữ chính là tiếng Trung.

## Bản này đã cập nhật

- Việt hóa giao diện mới, giao diện cũ, thông báo backend và tiện ích trình duyệt.
- Chỉnh phần so khớp thông báo lỗi và test cho khớp bản dịch.
- Ứng dụng Windows mở trong cửa sổ riêng (pywebview), không cần mở trình duyệt.
- Lần mở đầu tự đặt mật khẩu, thay cho mật khẩu ngẫu nhiên trong file txt.
- Build dạng thư mục, có `build_desktop.bat` để build trên máy và GitHub Actions để tự tạo Release.

## Lưu ý

- Một số tên nhóm lưu trong database (ví dụ `默认分组`, `临时邮箱`) và dữ liệu cũ vẫn là tiếng Trung.
- Cần Microsoft Edge WebView2 (Windows 10/11 thường có sẵn). App chưa ký số nên Windows SmartScreen có thể cảnh báo.
- Đây là bản Việt hóa không chính thức, giấy phép Apache 2.0 theo dự án gốc.

## Tải bản dựng sẵn

Vào mục **Releases** của repository, tải file zip Windows, giải nén và chạy `OutlookEmailPlus.exe`.
Lần mở đầu, app hỏi bạn đặt mật khẩu. Đổi sau này ở **Cài đặt → Bảo mật → Đổi mật khẩu đăng nhập**.

Hãy sao lưu file `.env` và thư mục `data`: mất `SECRET_KEY` trong `.env` thì không giải mã được dữ liệu cũ.

## Tạo Release bằng GitHub Actions

1. Đẩy toàn bộ thư mục này lên repository, gồm cả `.github`.
2. Mở tab **Actions** → **Build app** → **Run workflow**. Có thể để trống ô tag, khi đó tag là `v<phiên bản>-vi`.
3. Khi chạy xong, Release kèm file zip xuất hiện ở mục **Releases**.

Đẩy một tag dạng `v*` cũng tạo Release. Trước mỗi bản mới, hãy sửa `RELEASE_NOTES.md`.
Chạy lại với tag đã có sẽ cập nhật Release đó. Nếu repository để Private thì chỉ người được cấp quyền mới thấy Release.

## Build trên máy Windows

Cần Python 3.12 và Node.js 22 (nếu chưa có `ant-design-pro/dist`):

```bat
cd ant-design-pro
npm ci
npm run build
cd ..
build_desktop.bat
```

Kết quả nằm ở `dist\OutlookEmailPlus`. Xem thêm [HUONG-DAN-DESKTOP.md](HUONG-DAN-DESKTOP.md).

## Chạy bằng Docker

Workflow cũng đẩy image lên GitHub Container Registry:

```bash
docker run -d -p 5000:5000 -v ./data:/app/data \
  -e SECRET_KEY=chuoi-ngau-nhien-dai -e LOGIN_PASSWORD=mat-khau-cua-ban \
  ghcr.io/<ten-github-viet-thuong>/outlook-email-plus:latest
```

Không nên bật cập nhật một chạm: nó có thể kéo image của bản gốc và ghi đè bản tiếng Việt.

## Chạy từ mã nguồn

```bash
pip install -r requirements.txt
python start.py
```

Giấy phép: xem [LICENSE](LICENSE). Lịch sử thay đổi của bản gốc: [CHANGELOG.md](CHANGELOG.md).
