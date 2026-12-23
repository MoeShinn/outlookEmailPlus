import { Typography } from 'antd';
import React from 'react';

const guideSteps = [
  {
    title: 'Đăng ký ứng dụng',
    content: (
      <>
        <p>
          Vào{' '}
          <a
            href="https://portal.azure.com/#blade/Microsoft_AAD_RegisteredApps/ApplicationsListBlade"
            target="_blank"
            rel="noopener noreferrer"
          >
            Azure Portal → App registrations
          </a>
          , bấm “New registration”.
        </p>
        <ul>
          <li>Name: đặt tùy ý (ví dụ &quot;OutlookEmailPlus&quot;)</li>
          <li>
            Supported account types: chọn “
            <strong>
              Accounts in any organizational directory and personal Microsoft
              accounts
            </strong>
            ” (mọi thư mục + tài khoản cá nhân)
          </li>
          <li>
            ⚠️ Không chọn “Personal Microsoft accounts only”, nếu không sẽ gặp lỗi AADSTS9002331
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Bật luồng public client',
    content: (
      <>
        <p>
          Vào ứng dụng → “Authentication” → mục “Advanced settings” cuối trang → đặt “Allow public client flows” thành “Yes”.
        </p>
        <Typography.Text type="secondary">
          ⚠️ Bước này dễ bị bỏ sót nhất! Thiếu nó sẽ gây lỗi <code>unauthorized_client</code> <code>unauthorized_client</code> .
        </Typography.Text>
      </>
    ),
  },
  {
    title: 'Cấu hình quyền API',
    content: (
      <>
        <p>
          Vào ứng dụng → “API permissions” → “Add a permission” → chọn “Microsoft Graph” → “Delegated permissions”, thêm các quyền sau:
        </p>
        <ul>
          <li>
            <code>offline_access</code> (bắt buộc, để lấy refresh_token)
          </li>
          <li>
            <code>Mail.Read</code> (đọc thư)
          </li>
          <li>
            <code>User.Read</code> (đọc thông tin người dùng)
          </li>
        </ul>
        <Typography.Text type="secondary">
          💡 Nên dùng giao thức Graph (luồng đọc thư mặc định của hệ thống), chỉ cần chọn mẫu “Thư Graph”.
        </Typography.Text>
      </>
    ),
  },
  {
    title: 'Cấu hình Redirect URI',
    content: (
      <>
        <p>
          Ở trang “Authentication”, thêm một Redirect URI cho nền tảng “Web” và điền địa chỉ callback hiển thị ở công cụ này.
        </p>
        <ul>
          <li>
            Triển khai cục bộ: 
            <code>http://localhost:5001/token-tool/callback</code>（端口号根据实际调整）
          </li>
          <li>
            Triển khai Docker/từ xa: có thể điền <code>http://localhost</code> <code>http://localhost</code>
            , sau khi cấp quyền hãy tự sao chép URL trên thanh địa chỉ và dán lại vào công cụ này
          </li>
        </ul>
      </>
    ),
  },
  {
    title: 'Lấy Client ID',
    content: (
      <p>
        Quay lại trang “Overview” của ứng dụng, sao chép “Application (client) ID” và dán vào ô Client ID của phần cấu hình OAuth
        bên dưới.
      </p>
    ),
  },
];

const TokenToolGuide: React.FC = () => {
  return (
    <div>
      <Typography.Paragraph type="secondary" style={{ marginBottom: 16 }}>
        Nếu dùng lần đầu, hãy đăng ký một ứng dụng trên Azure Portal, lấy Client ID rồi điền cấu hình bên dưới.
      </Typography.Paragraph>
      {guideSteps.map((step, index) => (
        <div
          key={step.title}
          style={{
            display: 'flex',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div
            style={{
              width: 24,
              height: 24,
              borderRadius: '50%',
              background: 'rgba(184, 92, 56, 0.12)',
              color: '#B85C38',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {index + 1}
          </div>
          <div style={{ minWidth: 0 }}>
            <Typography.Text strong>{step.title}</Typography.Text>
            <div style={{ marginTop: 4 }}>{step.content}</div>
          </div>
        </div>
      ))}
      <Typography.Paragraph style={{ marginBottom: 0 }}>
        📖 Hướng dẫn chi tiết:{' '}
        <a
          href="https://real-caption-6d1.notion.site/OutlooKMailplus-token-344463aed7e680099380dc324ecdf1c9?source=copy_link"
          target="_blank"
          rel="noopener noreferrer"
        >
          Hướng dẫn Token OutlookMailPlus
        </a>
      </Typography.Paragraph>
    </div>
  );
};

export default TokenToolGuide;
