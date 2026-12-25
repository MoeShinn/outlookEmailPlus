# Bản desktop (cửa sổ riêng)

## Build trên Windows
1. Cài Python 3.12 (từ python.org).
2. Chạy `build_desktop.bat`.
3. Mở `dist\OutlookEmailPlus\OutlookEmailPlus.exe`. Giữ nguyên cả thư mục, không tách riêng file exe.

Giao diện đã build sẵn trong `ant-design-pro/dist`, không cần Node. Nếu sửa giao diện thì build lại:
`cd ant-design-pro`, `npm ci`, `npm run build`.

## Giữ dữ liệu cũ
Chép cả file `.env` và thư mục `data` từ bản cũ vào cạnh file exe **trước khi mở lần đầu**.
`.env` chứa khóa giải mã dữ liệu, mất file này là không đọc lại được tài khoản đã lưu.

Lưu ý: build lại sẽ xóa thư mục `dist\OutlookEmailPlus`, hãy sao lưu `.env` và `data` trước.

## Mật khẩu
Lần đầu mở, ứng dụng hỏi bạn đặt mật khẩu. Đổi sau này: Cài đặt → Bảo mật → Đổi mật khẩu đăng nhập.

Cần Microsoft Edge WebView2 (Windows 10/11 thường có sẵn). Nhật ký lỗi: `data\app.log`.
