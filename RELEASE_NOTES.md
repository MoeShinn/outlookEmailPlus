## Tải và chạy (Windows)

Tải file `OutlookEmailPlus-...-windows.zip` bên dưới, giải nén cả thư mục và chạy `OutlookEmailPlus.exe`.

**Nâng cấp từ bản cũ:** chép file `.env` và thư mục `data` cũ vào cạnh file exe trước khi mở.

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
