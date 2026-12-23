(function () {
    const STORAGE_KEY = 'ui_language';
    const exactMap = {
        '临时邮箱': 'Temp Mailboxes',
        'Email QQ': 'QQ Mail',
        'Email 163': '163 Mail',
        'Email 126': '126 Mail',
        'Email Alibaba': 'Aliyun Mail',
        'IMAP tùy chỉnh': 'Custom IMAP',
        'Đăng nhập - Quản lý thư Outlook': 'Login - Outlook Email Management',
        'Quản lý thư Outlook': 'Outlook Email Management',
        'Đăng nhập an toàn để quản lý tài khoản email của bạn': 'Secure sign-in to manage your mail accounts',
        'Mật khẩu đăng nhập': 'Login Password',
        'Hãy nhập mật khẩu': 'Please enter your password',
        'Đăng nhập': 'Sign In',
        'Đang đăng nhập...': 'Signing in...',
        '⏳ Đang gửi…': '⏳ Sending...',
        'Đăng nhập thất bại': 'Login failed',
        'Lỗi mạng, hãy thử lại': 'Network error. Please try again.',
        'Công cụ quản lý thư Outlook · Truy cập an toàn': 'Outlook Email Management Tool · Secure Access',
        'Thư Outlook': 'Outlook Mail',
        'Tổng quan': 'Overview',
        'Bảng điều khiển': 'Dashboard',
        'Tổng quan dữ liệu': 'Overview',
        'Quản lý hộp thư': 'Mailbox',
        'Quản lý tài khoản': 'Accounts',
        'Email tạm': 'Temp Mailboxes',
        'Token': 'Token',
        'Nhật ký làm mới': 'Refresh Logs',
        'Hệ thống': 'System',
        'Cài đặt hệ thống': 'Settings',
        'Nhật ký kiểm tra': 'Audit Logs',
        '⚙️ Cài đặt hệ thống': '⚙️ Settings',
        '🔄 Nhật ký làm mới': '🔄 Refresh Logs',
        '🔄 Làm mới gần đây': '🔄 Recent Refreshes',
        'Quản trị viên': 'Administrator',
        'Quản trị Outlook': 'Outlook Admin',
        'GitHub': 'GitHub',
        '☀ Giao diện sáng': '☀ Light Mode',
        '☾ Giao diện tối': '☾ Dark Mode',
        'Đăng xuất': 'Logout',
        'Tổng quan hệ thống': 'System overview',
        'Bảng số liệu vận hành': 'Operations Dashboard',
        'Quản lý tài khoản email và xem thư': 'Manage accounts and read emails',
        'Bảng tổng quan kiểu kính mờ': 'Glass Overview Panel',
        'Giao diện thẻ tinh gọn': 'Refined Card View',
        'Một bảng chung cho tài khoản, mã xác minh, API bên ngoài, kho email và hoạt động hệ thống': 'Unified dashboard for accounts, verification, external API, mailbox pool, and system activity',
        'Làm mới gần nhất: ': 'Last refresh: ',
        'Tổng quát': 'Overview',
        'API bên ngoài': 'External API',
        'Kho email': 'Mailbox Pool',
        'Làm mới': 'Refresh',
        'Xem tóm tắt tài khoản và mã xác minh theo nhóm': 'View account summaries and verification codes by group',
        'Tạo và quản lý email tạm': 'Create and manage temp mailboxes',
        'Lịch sử làm mới Token': 'Token refresh history',
        'Cấu hình tham số hệ thống': 'Configure system settings',
        'Lịch sử thao tác hệ thống': 'System activity logs',
        'Quản lý kho email': 'Pool Admin',
        '🎱 Quản lý kho email': '🎱 Pool Admin',
        '🔧 Cấu hình GPTMail': '🔧 GPTMail Configuration',
        '🧩 Cấu hình Provider của tiện ích': '🧩 Plugin Provider Configuration',
        'Quản lý tiện ích': 'Plugin Management',
        '🔐 Cài đặt bảo mật API': '🔐 API Security Settings',
        'Duy trì trạng thái và điều phối kho email': 'Mailbox pool status maintenance and scheduling',
        'Trong kho': 'In Pool',
        'Ngoài kho': 'Out of Pool',
        'Tất cả': 'All',
        'Mọi trạng thái': 'All Statuses',
        'Khả dụng': 'Available',
        'Đang chiếm dụng': 'In Use',
        'Đang chờ nguội': 'Cooling Down',
        'Đã dùng': 'Used',
        'Đóng băng': 'Frozen',
        'Ngừng sử dụng': 'Retired',
        'Mọi loại': 'All Types',
        'Mọi nhóm': 'All Groups',
        'Đưa vào kho': 'Move Into Pool',
        'Đưa ra khỏi kho': 'Move Out of Pool',
        'Khôi phục khả dụng': 'Restore Available',
        'Buộc giải phóng': 'Force Release',
        'Đưa vào hàng loạt': 'Bulk Move In',
        'Đưa ra hàng loạt': 'Bulk Move Out',
        'Đã chọn': 'Selected',
        'mục': '',
        'bản ghi': 'records',
        'Áp dụng cho': 'Confirm action on',
        'thao tác': 'execute',
        '?': '?',
        'Thành công': 'success',
        'Thất bại': 'failed',
        'Hoàn tất': 'Done',
        'Loại': 'Type',
        'Trạng thái kho': 'Pool Status',
        'Kết quả gần nhất': 'Last Result',
        'Thao tác': 'Actions',
        'Trạng thái hiện tại': 'Current Status',
        'Thao tác thành công': 'Operation successful',
        'Thao tác thất bại': 'Operation failed',
        'Yêu cầu thất bại': 'Request failed',
        'Tải thất bại': 'Load failed',
        'Đang tải…': 'Loading...',
        'Chưa có dữ liệu': 'No data',
        'Tìm email…': 'Search email...',
        'Bên chiếm dụng': 'Claimed by',
        'Mọi nhóm': 'All Groups',
        'Tổng': 'Total',
        'trang': 'page',
        'Thứ': 'Page',
        'Tổng số tài khoản': 'Total Accounts',
        'Kho email khả dụng': 'Available in Pool',
        'Trích mã xác minh hôm nay': 'Verification Extracts Today',
        'Tỷ lệ làm mới thành công gần đây': 'Recent Refresh Success Rate',
        'Phân bố trạng thái tài khoản': 'Account Status Distribution',
        'Trực tiếp': 'Live',
        'Đang hoạt động': 'Active',
        'Hết hạn': 'Expired',
        'Chờ làm mới': 'Pending Refresh',
        'Bất thường': 'Error',
        'Tổng quan nhanh kho email': 'Mailbox Pool Snapshot',
        'Nguồn cung': 'Supply',
        'Khả dụng': 'Available',
        'Đang chiếm dụng': 'In Use',
        'Đang chiếm dụng': 'In Use',
        'Đang chờ nguội': 'Cooling Down',
        'Đã dùng': 'Used',
        'Tình trạng làm mới': 'Refresh Health',
        'Tác vụ': 'Jobs',
        'Lần chạy gần nhất': 'Last Start',
        'Số thành công gần nhất': 'Last Success Count',
        'Số thất bại gần nhất': 'Last Failure Count',
        'Thời gian chạy gần nhất': 'Last Duration',
        'Số liệu nhanh hôm nay': 'Today Snapshot',
        'Trong ngày': 'Today',
        'Thư nhận hôm nay': 'Emails Received Today',
        'Trích mã xác minh': 'Verification Extracts',
        'Email tạm đang hoạt động': 'Active Temp Mailboxes',
        'Số lần trích xuất trong 7 ngày': 'Extracts in Last 7 Days',
        'Tỷ lệ thành công chung': 'Overall Success Rate',
        'Số lần AI dự phòng': 'AI Fallback Count',
        'Tỷ lệ AI thành công': 'AI Success Rate',
        'Thời gian trung bình': 'Average Duration',
        'Tỷ lệ thành công theo kênh': 'Success Rate by Channel',
        'Hiệu quả': 'Efficiency',
        'Thời gian trung bình theo kênh': 'Average Duration by Channel',
        'Hiệu năng': 'Performance',
        'Lượt trích xuất gần đây': 'Recent Extraction Records',
        'Chi tiết': 'Details',
        'Thời gian': 'Time',
        'Kênh': 'Channel',
        'Kết quả': 'Result',
        'Tỷ lệ thành công': 'Success Rate',
        'Thời lượng': 'Duration',
        'Trạng thái': 'Status',
        'Lượt gọi hôm nay': 'Calls Today',
        '7 ngày': '7 Days',
        'Biến động lượt gọi': 'Call Delta',
        'So với hôm qua': 'vs Yesterday',
        'Tỷ lệ thành công 7 ngày': '7-Day Success Rate',
        'Lỗi': 'Errors',
        'Bên gọi đang hoạt động': 'Active Callers',
        'Có gọi trong 7 ngày qua': 'Called in Last 7 Days',
        'Xu hướng gọi trong 7 ngày': '7-Day Call Trend',
        'Xu hướng': 'Trend',
        'Tỷ trọng theo API': 'Endpoint Share',
        'Phân bố': 'Distribution',
        'Xếp hạng bên gọi': 'Caller Ranking',
        'Xếp hạng': 'Top',
        'Hôm nay': 'Today',
        'Lần gọi gần nhất': 'Last Call',
        'Tài khoản khả dụng': 'Available Accounts',
        'Lượt nhận trong 7 ngày': 'Claims in Last 7 Days',
        'Tỷ lệ hoàn tất': 'Completion Rate',
        'Chiếm dụng lâu nhất': 'Longest Claim Duration',
        'Đang chiếm dụng hiện tại': 'Currently Claimed',
        'Phân bố thao tác': 'Operation Distribution',
        'Kho': 'Pool',
        'Nhận': 'Claim',
        'Hoàn tất': 'Complete',
        'Giải phóng': 'Release',
        'Thu hồi quá hạn': 'Expire',
        'Top 5 dự án': 'Top 5 Projects',
        'Dự án': 'Project',
        'Số tài khoản': 'Accounts',
        'Số thành công': 'Successes',
        'Tỷ lệ tái sử dụng': 'Reuse Rate',
        'Thao tác kho email gần đây': 'Recent Pool Operations',
        'Luân chuyển': 'Flow',
        'Hành động': 'Action',
        'Bên gọi': 'Caller',
        'Thao tác kiểm tra 24h': '24h Audit Operations',
        'Hoạt động hệ thống': 'System Activity',
        'Thông báo đã gửi 24h': '24h Notification Deliveries',
        'Mọi kênh': 'All Channels',
        'Sự kiện trích xuất 24h': '24h Extraction Events',
        'Luồng mã xác minh': 'Verification Pipeline',
        'Tình trạng thông báo': 'Notification Health',
        'Hoạt động hệ thống gần đây': 'Recent System Activity',
        'Dòng thời gian': 'Timeline',
        'Chưa có dữ liệu': 'No data',
        'Tải thất bại': 'Load failed',
        'Claim': 'Claim',
        'Complete': 'Complete',
        'Release': 'Release',
        'Expire': 'Expire',
        'Kênh không xác định': 'Unknown',
        'Hộp thư đến (Graph)': 'Graph Inbox',
        'Thư rác (Graph)': 'Graph Junk',
        'Luồng IMAP mới': 'IMAP New',
        'Luồng IMAP cũ': 'IMAP Old',
        'Kênh email tạm': 'Temp Mail',
        'Kênh AI dự phòng': 'AI Fallback',
        'Kênh Graph': 'Graph',
        'Kênh IMAP': 'IMAP',
        'Sự kiện trích mã xác minh': 'Verification Extract',
        'Thông báo: Telegram': 'Notification: Telegram',
        'Thông báo: Email': 'Notification: Email',
        'Thông báo: Webhook': 'Notification: Webhook',
        'Thông báo: kênh không xác định': 'Notification: Unknown',
        'Đã gửi': 'Sent',
        'Bình thường': 'OK',
        'Xem nhanh quy mô kho tài khoản và tỷ lệ tài khoản đang thực sự hoạt động.': 'Quickly gauge the account pool size and how many accounts are truly active right now.',
        'Thẻ này hợp để theo dõi nguồn cung trực tiếp, tránh số khả dụng cạn đột ngột lúc cao điểm nhận.': 'Use this card to watch live supply and avoid running out of available accounts during claim spikes.',
        'Dùng để đánh giá nhanh mức hoạt động thật của luồng xác minh hôm nay và phía email tạm có theo kịp không.': 'Use this to quickly judge real verification activity today and whether temp mail activity is keeping up.',
        'Khi thẻ này giảm liên tục, hãy ưu tiên kiểm tra tác vụ làm mới, thông tin đăng nhập và độ ổn định mạng.': 'If this card keeps trending down, first check refresh jobs, credential validity, and network stability.',
        'Theo dõi xem số làm mới và bất thường có tăng liên tục không, tránh để lỗi tồn đọng ở cấp tài khoản.': 'Focus on whether refresh and error states keep rising, so issues do not pile up at the account layer.',
        'Thẻ này hợp để đánh giá kho có khỏe không, nhất là cân bằng giữa khả dụng, chiếm dụng và chờ nguội.': 'This card is best for judging pool health, especially the balance between available, in-use, and cooldown states.',
        'Khi thời gian chạy và số thất bại cùng tăng, thường là luồng làm mới bắt đầu kém ổn định.': 'When duration and failures rise together, the refresh pipeline is usually becoming fragile.',
        'Số liệu tức thời của hôm nay, nên đối chiếu với đỉnh lưu lượng bên ngoài.': 'These are instant readings for today and are useful to compare against external traffic peaks.',
        'Cho biết thông lượng của luồng mã xác minh; khi dao động mạnh, hãy xem cùng lượt gọi ngoài và lượng thư nhận.': 'Use this to gauge total verification throughput; when it swings sharply, compare it with external traffic and incoming mail volume.',
        'Nếu tỷ lệ thành công giảm nhanh, ưu tiên kiểm tra khả năng truy cập kênh, tỷ lệ khớp quy tắc và thông tin đăng nhập.': 'If success rate drops quickly, first check channel reachability, rule matching, and credential health.',
        'Cho thấy trích theo quy tắc có yếu đi và AI dự phòng có đang gánh chính không.': 'This shows whether rule-based extraction is weakening and whether AI fallback is starting to carry the load.',
        'Giá trị trung bình phản ánh cảm nhận chung, P95 hợp để bắt độ trễ đuôi.': 'The average reflects overall feel, while P95 is better for spotting long-tail slowdowns.',
        'Chênh lệch tỷ lệ thành công giữa các kênh càng lớn thì chiến lược định tuyến hoặc độ ổn định nguồn càng cần tinh chỉnh.': 'The larger the success-rate gap between channels, the more room there is to tune routing strategy or upstream stability.',
        'Nếu thời gian một kênh tăng mà tỷ lệ thành công không giảm, thường là đường truyền chậm chứ chưa hỏng.': 'If a channel gets slower without losing success rate, the pipeline is usually degrading rather than failing outright.',
        'Giúp xác nhận nhanh lỗi gần đây có dồn vào tài khoản, kênh hay loại kết quả nào không.': 'Use this to quickly confirm whether recent anomalies are concentrated on a specific account, channel, or result type.',
        'Đo độ nóng tức thời của API bên ngoài trong ngày và mức lệch so với đường cơ sở 7 ngày.': 'Use this to measure same-day external API intensity and whether it clearly deviates from the 7-day baseline.',
        'Giá trị dương là tăng, âm là giảm; nên đối chiếu với nhịp triển khai nghiệp vụ.': 'Positive means traffic is growing, negative means it is cooling down; great for comparing against campaign rhythm.',
        'Xem tỷ lệ thành công cùng số lỗi sẽ dễ phát hiện API lỗi cục bộ hơn.': 'Looking at success rate together with error count makes it easier to detect localized endpoint issues than success rate alone.',
        'Con số này càng tập trung thì càng phải cảnh giác một bên gọi kéo đỉnh tải của hệ thống.': 'The more concentrated this number is, the more you should watch for a single caller driving system peaks.',
        'Rê chuột lên từng cột để xem lượt gọi theo ngày, tiện tìm đỉnh và điểm giảm.': 'Hover each bar to quickly inspect daily call volume and spot peaks and drop-offs.',
        'Nếu một API chiếm tỷ trọng quá cao, thường là điểm vào nghiệp vụ đang dồn vào một chỗ.': 'If one endpoint dominates too much, traffic is usually becoming concentrated on a single entry path.',
        'Dùng để nắm nguồn lưu lượng chính, nên xem cùng tỷ trọng API để đánh giá cơ cấu tải.': 'Use this to identify the primary traffic sources and evaluate load structure together with endpoint share.',
        'So khả dụng với chiếm dụng để biết nhanh kho có đang bị rút cạn liên tục không.': 'Start with the balance between available and in-use accounts to see whether the pool is being steadily drained.',
        'Chờ nguội cao nghĩa là quay vòng chậm, đã dùng cao nghĩa là kho tiêu hao nhanh.': 'A high cooldown count means turnover is slowing, while a high used count means the pool is being consumed quickly.',
        'Nhận nhiều nhưng tỷ lệ hoàn tất thấp thì ưu tiên kiểm tra luồng hoàn tất tác vụ hoặc chất lượng sử dụng bên ngoài.': 'When claim volume is high but completion rate is low, first inspect the completion path and external usage quality.',
        'Lâu không giải phóng thường là tác vụ bên ngoài bị kẹt, hãy theo dõi thẻ này.': 'Long-running claims usually mean external tasks are stuck, so this card is worth watching directly.',
        'Tương quan giữa Claim, Complete, Release, Expire nói lên tình trạng vận hành kho rõ hơn từng con số riêng.': 'The relationship among Claim, Complete, Release, and Expire says more about pool health than raw counts alone.',
        'Xem dự án nào dùng kho nhiều, và việc tái sử dụng có dồn vào ít dự án không.': 'See which projects use the pool most heavily and whether reuse is concentrated in only a few projects.',
        'Tiện để kiểm tra bằng mắt việc nhận, giải phóng, hoàn tất gần đây có đúng nhịp mong đợi không.': 'Use this for a quick visual check that recent claims, releases, and completions match the expected rhythm.',
        'Thẻ này cho biết hệ thống có đột ngột hoạt động mạnh không, nhất là thao tác quản trị tăng bất thường.': 'This card helps you spot sudden jumps in system activity, especially abnormal growth in admin actions.',
        'Khi gửi nhiều mà tình trạng thông báo kém, thường là kênh phía sau bắt đầu chập chờn.': 'When delivery volume is high but notification health is poor, downstream channels are usually starting to wobble.',
        'Thẻ độ nóng hoạt động của phía mã xác minh, nên xem cùng tỷ lệ thành công.': 'This is the activity card for the verification side and works best when viewed alongside success rate.',
        'Nên xem đồng thời lượng gửi và tỷ lệ thành công để thấy nhanh kênh thông báo nào đang kéo lùi.': 'Use this to watch both send volume and success rate, and quickly spot whether one notification channel is dragging behind.',
        'Dòng cập nhật toàn cục, giúp biết nhanh hệ thống vừa có gì xảy ra.': 'This is the global recent-activity stream and is useful for quickly understanding what just happened across the system.',
        'Token còn hiệu lực': 'Valid Tokens',
        'Token hết hạn': 'Expired Tokens',
        'Tổng quan nhóm': 'Group Summary',
        'Làm mới gần đây': 'Recent Refreshes',
        'Đang tải…': 'Loading...',
        'Nhóm': 'Groups',
        'Mở rộng nhóm': 'Expand Groups',
        'Thu gọn nhóm': 'Collapse Groups',
        'Thêm nhóm': 'Add Group',
        'Tìm nhóm…': 'Search groups...',
        'Chọn nhóm': 'Select a group',
        'Quản lý nhãn': 'Manage tags',
        'Nhập tài khoản': 'Import Accounts',
        'Thêm tài khoản': 'Add Account',
        'Xuất tài khoản': 'Export Accounts',
        'Chế độ chuẩn': 'Standard Mode',
        'Chế độ gọn': 'Compact Mode',
        '📤 Xuất': '📤 Export',
        '🔄 Làm mới toàn bộ Token': '🔄 Refresh All Tokens',
        'Làm mới toàn bộ Token': 'Refresh All Tokens',
        '＋ Thêm tài khoản': '＋ Add Account',
        '＋ Tạo hộp thư': '＋ Create Mailbox',
        '+ Tạo': '+ Create',
        'Tìm địa chỉ email…': 'Search email address...',
        'Sắp xếp: ': 'Sort:',
        'Thời gian làm mới': 'Refresh Time',
        '🕐 Thời gian làm mới': '🕐 Refresh Time',
        '📧 Tên email': '📧 Email',
        'Lần làm mới trước': 'Last refresh time',
        'Số tài khoản thành công': 'Successful accounts',
        'Số tài khoản thất bại': 'Failed accounts',
        'Tên email': 'Email',
        'Email': 'Email',
        'Chọn tất cả': 'Select All',
        'Chọn': 'Select',
        'Hãy chọn một nhóm ở bên trái': 'Select a group from the left',
        'Gắn nhãn': 'Add Tags',
        'Gỡ nhãn': 'Remove Tags',
        'Chuyển nhóm': 'Move Group',
        '🔄 Làm mới Token': '🔄 Refresh Token',
        'Hãy chọn tài khoản cần làm mới Token': 'Please select accounts to refresh tokens',
        'Các tài khoản đã chọn đều là IMAP, không hỗ trợ làm mới Token': 'All selected accounts are IMAP accounts and do not support token refresh',
        'Yêu cầu làm mới thất bại': 'Refresh request failed',
        'Có lỗi khi làm mới': 'An error occurred during refresh',
        'Đang có tác vụ làm mới chạy, hãy thử lại sau': 'A refresh task is already running. Please try again later',
        'Nhãn': 'Tags',
        'Thao tác': 'Actions',
        'Chọn': 'Select',
        'Xóa': 'Delete',
        'Xóa tài khoản': 'Delete Account',
        'Sửa': 'Edit',
        'Sửa tài khoản': 'Edit Account',
        'Xóa tài khoản': 'Delete Account',
        'Sao chép': 'Copy',
        'Sao chép email': 'Copy Email',
        'Lưu': 'Save',
        'Nhập': 'Import',
        'Thành công': 'Success',
        'Thất bại': 'Failed',
        'Bỏ qua': 'Skipped',
        'Thống kê theo loại': 'By provider',
        'Tự tạo nhóm': 'Auto-created groups',
        'Hộp thư đến': 'Inbox',
        'Thư rác': 'Junk Email',
        '📨 Hộp thư đến': '📨 Inbox',
        '⚠️ Thư rác': '⚠️ Junk Email',
        'Lấy thư': 'Fetch Emails',
        'Thư mới nhất': 'Latest Email',
        'Nhãn': 'Tags',
        'Thao tác': 'Actions',
        'Thao tác khác': 'More Actions',
        'Thao tác tài khoản': 'Account Actions',
        'Tải': 'Fetch',
        'Đang tải...': 'Fetching...',
        'Đang tải…': 'Fetching...',
        'Hãy chọn nhóm': 'Select a group',
        'Chưa có nhóm khả dụng': 'No groups available',
        'Nhóm này chưa có tài khoản': 'No accounts in this group',
        'Chưa có mô tả': 'No description',
        'Chưa có tóm tắt thư': 'No email summary yet',
        'Chưa có': 'N/A',
        'Sao chép mã xác minh': 'Copy Verification Code',
        'Trích mã xác minh': 'Extract Verification Code',
        'Sửa ghi chú nhanh': 'Edit Note',
        'Sửa ghi chú': 'Edit Remark',
        'Sửa riêng ghi chú': 'Edit Remark Only',
        'Tài khoản': 'Account',
        'Lưu ghi chú': 'Save Remark',
        'Hỗ trợ thêm, sửa và xóa trắng': 'Supports adding, editing, and clearing',
        'Sao chép mã xác minh trong tóm tắt': 'Copy current verification code',
        'Trích mã xác minh dự phòng khi tóm tắt không có mã': 'Extract a verification code when no summary code is available',
        'Không tìm thấy tóm tắt tài khoản': 'Account summary not found',
        'Không tìm thấy tài khoản': 'Account not found',
        'Tải xong một phần, đã làm mới tóm tắt tài khoản': 'Fetch completed with partial failures. Account summary updated',
        'Đã làm mới tóm tắt tài khoản': 'Account summary updated',
        'Làm mới tóm tắt tài khoản thất bại': 'Failed to refresh account summary',
        'Sao chép mã xác minh thất bại': 'Failed to copy verification code',
        'Tải thất bại, hãy thử lại': 'Load failed. Please try again.',
        'Hộp thư hiện tại: ': 'Current mailbox:',
        'Bấm để sao chép địa chỉ email': 'Click to copy email address',
        'Mở kho mã GitHub': 'Open the GitHub repository',
        'Gợi ý xử lý': 'Suggestions',
        'Ghi chú lưu riêng được, không làm đổi thông tin đăng nhập hay trường khác.': 'Remarks can be saved separately without changing credentials or other account fields.',
        'Thao tác này gọi API PATCH gọn, chỉ cập nhật ghi chú.': 'This uses a lightweight PATCH endpoint and updates only the remark field.',
        'Đã chọn 0 mục': '0 selected',
        'Quay lại': 'Back',
        'Xem toàn màn hình': 'Fullscreen',
        'Mã xác minh': 'Verification',
        '🔑 Mã xác minh': '🔑 Verification',
        'Tin cậy thư này': 'Trust this email',
        'Chọn một thư để xem chi tiết': 'Select an email to view details',
        'Không có chủ đề': 'No Subject',
        'Tạo': 'Create',
        'Tạo email tạm đầu tiên': 'Create the first temp mailbox',
        'Chưa có email tạm': 'No temp mailboxes yet',
        'Chọn một email tạm': 'Select a temp mailbox',
        'Nhật ký làm mới': 'Refresh Logs',
        'Thông báo qua email': 'Email Notification',
        'Bật thông báo qua email': 'Enable Email Notifications',
        'Bật thông báo Email': 'Enable Email Notifications',
        'Bật kênh thông báo Email': 'Enable Email Notification Channel',
        'Email nhận thông báo': 'Notification Recipient',
        'Bật thông báo Webhook': 'Enable Webhook Notifications',
        'Webhook URL': 'Webhook URL',
        'Webhook Token (tùy chọn)': 'Webhook Token (Optional)',
        'Nhập Token tùy chọn': 'Enter optional token',
        'Một URL dùng chung; email thường và email tạm đều theo quy tắc tham gia thông báo hiện hành.': 'Single global URL channel. Both regular and temp mailboxes follow existing notification participation rules.',
        'Chỉ hỗ trợ http:// hoặc https://, gửi dạng text/plain.': 'Only http:// and https:// are supported. Payload is sent as text/plain.',
        'Chỉ khi có giá trị mới kèm header X-Webhook-Token.': 'X-Webhook-Token header is sent only when token is provided.',
        'Thực hiện theo “lưu trước, kiểm tra sau”; kiểm tra chỉ dùng cấu hình đã lưu.': 'Follow save-then-test flow. Testing uses saved configuration only.',
        'Nhập địa chỉ email nhận thông báo': 'Enter the notification recipient email address',
        'Gửi email thử': 'Send Test Email',
        'Thông báo Email': 'Email Notifications',
        'Kênh thông báo Email': 'Email Notification Channel',
        'Thông báo Telegram': 'Telegram Notifications',
        'Thông báo Webhook': 'Webhook Notifications',
        '📡 Thông báo Webhook': '📡 Webhook Notifications',
        'Đẩy Telegram': 'Telegram Notifications',
        'Đẩy Telegram (đã bật)': 'Telegram Notifications (Enabled)',
        'Đã bật đẩy Telegram': 'Telegram notifications enabled',
        'Đã tắt đẩy Telegram': 'Telegram notifications disabled',
        'Gửi tin thử': 'Send Test Message',
        'Kiểm tra Webhook': 'Test Webhook',
        'Kiểm tra Webhook thành công': 'Webhook test succeeded',
        'Kiểm tra Webhook thất bại': 'Webhook test failed',
        'Lưu cài đặt': 'Save Settings',
        '💾 Lưu cài đặt': '💾 Save Settings',
        '📨 Gửi email thử': '📨 Send Test Email',
        '📨 Gửi tin thử': '📨 Send Test Message',
        '✉️ Thông báo Email': '✉️ Email Notifications',
        '📬 Thông báo Telegram': '📬 Telegram Notifications',
        '📬 Đẩy Telegram': '📬 Telegram Notifications',
        '✉️ Thông báo qua email': '✉️ Email Notification',
        '📋 Nhật ký kiểm tra': '📋 Audit Logs',
        '📂 Tổng quan nhóm': '📂 Group Summary',
        'API Key mở cho bên ngoài': 'External API Key',
        'Tạo ngẫu nhiên': 'Generate Random',
        'Đã có API Key, ghi đè?': 'An API Key already exists. Overwrite it?',
        'Đã tạo API Key mới (chưa lưu)': 'A new API key has been generated (not saved yet)',
        'Không có API Key để sao chép': 'No API key to copy',
        'Cấu hình nhiều Key cho API bên ngoài (JSON)': 'External API Multi-Key Configuration (JSON)',
        'Chế độ công khai của API bên ngoài': 'External API Public Mode',
        'Danh sách IP cho phép của API bên ngoài': 'External API IP Allowlist',
        'Ngưỡng giới hạn của API bên ngoài': 'External API Rate Limit',
        'API bên ngoài tắt endpoint raw': 'External API Disable Raw Endpoint',
        'API bên ngoài tắt endpoint wait-message': 'External API Disable Wait-Message Endpoint',
        '🛡️ Cấu hình bảo mật khi công khai Internet (P1)': '🛡️ Public Security Settings (P1)',
        'Bật chế độ công khai': 'Enable Public Mode',
        'Danh sách IP cho phép': 'IP Allowlist',
        'Giới hạn mỗi phút cho mỗi IP': 'Per-IP Rate Limit Per Minute',
        'Tắt endpoint raw (nội dung gốc)': 'Disable raw content endpoint',
        'Tắt endpoint wait-message (chờ thư mới)': 'Disable wait-message endpoint',
        '(chỉ áp dụng ở chế độ công khai, để trống là không giới hạn)': '(effective only in public mode; leave blank for no restriction)',
        '(chỉ áp dụng ở chế độ công khai)': '(effective only in public mode)',
        '(tự làm mới mọi tài khoản sau mỗi X ngày)': '(refresh all accounts every X days)',
        '(thời gian chờ giữa mỗi lần làm mới email)': '(wait time between refreshing each mailbox)',
        '(khoảng thời gian giữa các lần kiểm tra thư mới)': '(interval for checking new emails)',
        '(dò tối đa bao nhiêu lần thì dừng)': '(maximum number of polling attempts before stopping)',
        '(ID người dùng/nhóm nhận thông báo)': '(user/group ID that receives notifications)',
        '(lấy từ @BotFather)': '(get it from @BotFather)',
        '🔄 Cài đặt làm mới Token': '🔄 Token Refresh Settings',
        // ── 设置页：AI 增强配置（含无空格变体，兼容紧凑书写）──
        'Cài đặt cơ bản': 'Basic Settings',
        '⚙️ Cài đặt cơ bản': '⚙️ Basic Settings',
        'AI hỗ trợ đọc mã xác minh': 'Verification Code AI Enhancement',
        '🤖 AI hỗ trợ đọc mã xác minh': '🤖 Verification Code AI Enhancement',
        'Bật AI hỗ trợ đọc mã xác minh (toàn hệ thống)': 'Enable Verification Code AI Enhancement (System-level)',
        'Bật AI hỗ trợ đọc mã xác minh (toàn hệ thống)': 'Enable Verification Code AI Enhancement (System-level)',
        'Ưu tiên trích theo quy tắc; chỉ gọi AI dự phòng khi quy tắc không đủ.': 'Rule extraction first; trigger AI fallback only when rules are insufficient.',
        'Ưu tiên trích theo quy tắc; chỉ gọi AI dự phòng khi quy tắc không đủ.': 'Rule extraction first; trigger AI fallback only when rules are insufficient.',
        'ID mô hình AI': 'AI Model ID',
        'ID mô hình AI': 'AI Model ID',
        'Kiểm tra cấu hình AI': 'Test AI Configuration',
        '🤖 Kiểm tra cấu hình AI': '🤖 Test AI Configuration',
        'Nên lưu cấu hình trước khi kiểm tra.': 'Save settings before testing is recommended.',
        'Bật endpoint external pool': 'Enable external pool endpoints',
        'Phải bật mới cho phép gọi `/api/external/pool/*`. Chỉ đặt API Key bên ngoài không tự mở API kho email cho bên ngoài.': 'Enables `/api/external/pool/*` only when checked. Setting an external API key alone does not expose mailbox pool endpoints.',
        'Tắt pool claim-random': 'Disable pool claim-random',
        'Khi tắt, bên ngoài có thể gọi để nhận ngẫu nhiên tài khoản trong kho.': 'When unchecked, external callers may randomly claim a mailbox pool account.',
        'Tắt pool claim-release': 'Disable pool claim-release',
        'Khi tắt, bên ngoài có thể gọi để giải phóng tài khoản đã nhận.': 'When unchecked, external callers may release a claimed account.',
        'Tắt pool claim-complete': 'Disable pool claim-complete',
        'Khi tắt, bên ngoài có thể gọi để hoàn tất/ghi kết quả nhận.': 'When unchecked, external callers may complete a claim and write back the result.',
        'Tắt pool stats': 'Disable pool stats',
        'Khi tắt, bên ngoài có thể đọc thống kê kho email.': 'When unchecked, external callers may read mailbox pool statistics.',
        'Bật làm mới theo lịch': 'Enable Scheduled Refresh',
        'Chiến lược làm mới': 'Refresh Strategy',
        'Theo số ngày': 'By Days',
        'Biểu thức Cron': 'Cron Expression',
        'Chu kỳ làm mới theo lịch': 'Scheduled Refresh Interval',
        'Mẫu thường dùng': 'Common Examples',
        'Kiểm tra biểu thức': 'Validate Expression',
        'Độ trễ giữa các email': 'Delay Between Mailboxes',
        '🔔 Cài đặt tự động dò thư': '🔔 Auto Polling Settings',
        'Bật tự động dò thư': 'Enable Auto Polling',
        'Chu kỳ dò thư': 'Polling Interval',
        'Số lần dò thư': 'Polling Count',
        'Bot Token': 'Bot Token',
        'Chat ID': 'Chat ID',
        'Mật khẩu dùng để đăng nhập hệ thống': 'Password used to sign in to the system',
        'Khi tắt sẽ không tự chạy tác vụ làm mới theo lịch': 'When disabled, scheduled refresh jobs will not run automatically',
        'Định dạng: phút giờ ngày tháng thứ (ví dụ: 0 2 * * * là 2:00 sáng mỗi ngày)': 'Format: minute hour day month weekday (for example: 0 2 * * * means every day at 02:00)',
        'ngày': 'days',
        'lần': 'times',
        'giây': 'sec',
        'Mỗi 12 giờ': 'Every 12 hours',
        '2:00 sáng mỗi ngày': 'Every day at 02:00',
        '2:00 sáng thứ Hai hằng tuần': 'Every Monday at 02:00',
        '2:00 sáng ngày 1 hằng tháng': 'On the 1st day of each month at 02:00',
        '2:00 sáng mỗi 3 ngày': 'Every 3 days at 02:00',
        'Phạm vi: 5-300 giây, nên đặt 10-30 giây': 'Range: 5-300 seconds, recommended 10-30 seconds',
        'Phạm vi: 0-100 lần, đặt 0 là dò liên tục': 'Range: 0-100, set to 0 for continuous polling',
        'Phạm vi: 10-86400 giây, mặc định 600 giây (10 phút)': 'Range: 10-86400 seconds, default 600 seconds (10 minutes)',
        'Khi bật sẽ tự kiểm tra tài khoản hiện tại có thư mới không': 'When enabled, automatically check whether the current account has new emails',
        'Áp dụng toàn cục cho cả email thường và email tạm; chỉ thông báo thư mới đến sau khi bật.': 'Applies globally to regular and temp mailboxes. Only newly arrived emails after enabling will trigger notifications.',
        'Chỉ cần điền email nhận, không lộ cấu hình cổng thư phức tạp. Tắt thông báo vẫn giữ được email này.': 'Only the recipient email is required. The address can be retained after notifications are disabled.',
        'Thực hiện theo “lưu trước, kiểm tra sau”; thành công nghĩa là “yêu cầu đã gửi, hãy kiểm tra hộp thư đến”.': 'Follow the save-then-test flow. Success means the request was accepted. Please check your inbox.',
        'Ở đây chỉ cấu hình kênh thông báo Email. Email thường phải bật thông báo trong danh sách tài khoản mới được gửi qua Email; email tạm xử lý theo quy tắc thông báo hiện hành. Sau khi bật chỉ thông báo từ các thư mới đến.': 'This configures the Email notification channel only. Regular mailboxes send through Email only after notifications are enabled in the account list; temp mailboxes follow their current notification rules. Only newly arrived mail after enabling will trigger notifications.',
        'Ở đây chỉ cấu hình email nhận của kênh Email, không làm mọi email thường tự gửi.': 'This only configures the Email channel recipient. It does not cause every regular mailbox to send automatically.',
        'Ở đây chỉ cấu hình kênh thông báo Telegram. Email thường phải bật thông báo trong danh sách tài khoản mới được gửi qua Telegram; email tạm xử lý theo quy tắc thông báo hiện hành.': 'This configures the Telegram notification channel only. Regular mailboxes send through Telegram only after notifications are enabled in the account list; temp mailboxes follow their current notification rules.',
        'Kiểm tra kênh thông báo Telegram hiện tại đã cấu hình đúng chưa': 'Verify that the current Telegram notification channel is configured correctly',
        'Định dạng: 1234567890:AAxxxxxx (để trống là tắt đẩy)': 'Format: 1234567890:AAxxxxxx (leave blank to disable notifications)',
        'Có thể dùng @userinfobot để lấy Chat ID': 'Use @userinfobot to get your Chat ID',
        'Kiểm tra Bot Token và Chat ID đã cấu hình đúng chưa': 'Verify that the Bot Token and Chat ID are configured correctly',
        'Dùng cho chức năng email tạm, có thể lấy từ': 'Used for the temp mailbox feature. You can get it from',
        'Nếu chọn, tài khoản Outlook/IMAP mới nhập sẽ vào kho email với trạng thái `available` ; không chọn thì để ngoài kho.': 'When checked, newly imported Outlook/IMAP accounts enter the mailbox pool with `available` status. Otherwise, they remain outside the pool.',
        'để lấy': 'get',
        'Tạo email tạm': 'Created temp mailbox',
        'Dùng để quản lý nhiều Key theo bên gọi, phân quyền phạm vi email và bật/tắt. Giữ nguyên api_key đã che nghĩa là không sửa Key đó; xóa trắng rồi lưu nghĩa là xóa toàn bộ Key.': 'Use this to maintain multiple keys, mailbox scopes, and enabled states by caller. Keeping a masked api_key means it will not be changed; saving an empty value clears all multi-key entries.',
        'Khi tắt (mặc định) chỉ xác thực bằng API Key; khi bật sẽ thêm danh sách IP cho phép, giới hạn tần suất, tắt endpoint rủi ro cao…': 'When disabled (default), only API key authentication is applied. When enabled, IP allowlists, rate limits, and risky endpoint restrictions are also enforced.',
        'Số yêu cầu tối đa mỗi phút của một IP (mặc định 60).': 'Maximum requests per IP per minute (default 60).',
        'Nên tắt ở chế độ công khai để tránh lộ toàn văn thư gốc.': 'Recommended in public mode to avoid exposing full raw email content.',
        'Nên tắt ở chế độ công khai để tránh cạn tài nguyên do kết nối dài (nguy cơ Slowloris).': 'Recommended in public mode to avoid exhausting long-connection resources (Slowloris risk).',
        'Nên đặt 30 ngày để Token không hết hạn do 90 ngày không dùng': 'Recommended: 30 days to prevent token expiration after 90 days of inactivity.',
        'Nên đặt 5-10 giây để tránh gọi dồn dập làm API giới hạn': 'Recommended: 5-10 seconds to avoid triggering API rate limits with frequent requests.',
        'Nhập mật khẩu mới (để trống là giữ nguyên)': 'Enter a new password (leave blank to keep unchanged)',
        'Nhập API Key email tạm': 'Enter the temp mailbox API key',
        'Dùng cho chức năng email tạm. Trường API Key email tạm bản cũ chỉ được giữ để đọc tương thích và chuyển đổi, không còn là trường cấu hình chính thức.': 'Used for temp mailbox capability. The legacy temp mailbox API key field is kept only for compatibility reads and migration, and is no longer an official settings field.',
        'X-API-Key dùng cho /api/external/*': 'Used as the X-API-Key for /api/external/*',
        'Dùng để xác thực API bên ngoài (header: X-API-Key). Muốn tắt API bên ngoài thì xóa trắng rồi lưu.': 'Used to authorize external APIs with the X-API-Key header. Clear it and save to disable external APIs.',
        'Mỗi dòng một IP hoặc CIDR, ví dụ 192.168.1.0/24': 'One IP or CIDR per line, for example 192.168.1.0/24',
        'Hỗ trợ IP chính xác và định dạng CIDR. Mỗi dòng một mục, khi lưu tự chuyển thành mảng JSON.': 'Supports exact IPs and CIDR notation. One per line, automatically saved as a JSON array.',
        // ── 临时邮箱创建面板（侧边栏）──
        'Tiền tố (tùy chọn)': 'Prefix (optional)',
        'Tự gán tên miền': 'Auto-assign domain',
        'Hỗ trợ tiền tố tùy chỉnh và tạo với nhiều tên miền.': 'Custom prefix and multi-domain creation supported.',
        'Tên miền khả dụng: ': 'Available domains: ',
        'Chưa cấu hình tên miền để chọn; máy chủ sẽ tự gán tên miền.': 'No selectable domains configured; domain will be auto-assigned by the server.',
        'GPTMail tự gán tên miền, không cần chọn.': 'GPTMail auto-assigns the domain, no manual selection needed.',
        'Tải cấu hình tên miền thất bại': 'Failed to load domain configuration',
        'Không đọc được cấu hình tên miền email tạm.': 'Unable to read temp mailbox domain configuration.',
        // ── 设置页：临时邮箱配置区 ──
        '⚡ Cấu hình email tạm': '⚡ Temp Mailbox Configuration',
        'Provider email tạm dùng chung': 'Global Temp Mailbox Provider',
        // Provider 下拉选项描述（自建服务 / CF Worker）
        'Dịch vụ email tạm với tên miền tự dựng': 'Self-hosted custom-domain temp mailbox service',
        'Email tạm triển khai bằng CF Worker': 'Temp mailbox powered by CF Worker deployment',
        'Quyết định nguồn dùng cho external API và các thao tác không chỉ định provider. Khi tạo hộp thư có thể chọn riêng trên giao diện.': 'Determines the provider used by external API calls and other operations without a specified provider. Can be independently selected when creating a mailbox.',
        'API Base URL của email tạm': 'Temp Mailbox API Base URL',
        'Địa chỉ dịch vụ email tạm phía nguồn, để trống là dùng cấu hình mặc định.': 'Upstream temp mailbox service URL. Leave blank to use the default.',
        'API Key email tạm': 'Temp Mailbox API Key',
        'Tên miền khả dụng (JSON)': 'Available Domains (JSON)',
        'Hỗ trợ mảng chuỗi hoặc mảng đối tượng { name, enabled } `{name, enabled}` .': 'Supports string arrays or {name, enabled} object arrays.',
        'Tên miền mặc định': 'Default Domain',
        'Quy tắc tiền tố (JSON)': 'Prefix Rules (JSON)',
        // ── 设置页：CF Worker 配置区 ──
        '☁ Cấu hình Cloudflare Temp Email Worker': '☁ Cloudflare Temp Email Worker Configuration',
        'Cấu hình hoàn toàn tách biệt với GPTMail. Triển khai dreamhunter2333/cloudflare_temp_email rồi điền vào đây.': 'Completely independent from GPTMail. Fill in after deploying dreamhunter2333/cloudflare_temp_email.',
        'Địa chỉ triển khai CF Worker': 'CF Worker Base URL',
        'URL triển khai Cloudflare Worker, không có dấu gạch chéo ở cuối.': 'Cloudflare Worker deployment URL, without trailing slash.',
        'Mật khẩu Admin của CF Worker': 'CF Worker Admin Password',
        'Mật khẩu trong biến môi trường ADMIN_PASSWORDS của CF Worker.': 'Password value from the CF Worker ADMIN_PASSWORDS environment variable.',
        '☁ Đồng bộ tên miền từ CF Worker': '☁ Sync Domains from CF Worker',
        // 同步按钮提示（两种措辞变体）+ 只读域名字段标签
        'Tự đọc cấu hình tên miền của CF Worker và đồng bộ vào các ô tên miền bên dưới.': 'Automatically read CF Worker domain configuration and sync to the domain fields below.',
        'Tự đọc cấu hình tên miền của CF Worker và đồng bộ vào “Tên miền email tạm khả dụng” và “Tên miền mặc định” bên dưới.': 'Automatically read the CF Worker domain configuration and sync to the "Available Domains" and "Default Domain" fields below.',
        'Tên miền khả dụng (chỉ đọc · cập nhật bằng nút đồng bộ)': 'Available domains (read-only · updated via sync button)',
        'Tên miền mặc định (chỉ đọc · cập nhật bằng nút đồng bộ)': 'Default domain (read-only · updated via sync button)',
        '⏳ Đang đồng bộ…': '⏳ Syncing…',
        // ── 设置页：对外 API ──
        'API Key mở cho bên ngoài': 'External API Key',
        'Cấu hình nhiều Key cho API bên ngoài (JSON)': 'External API Multi-Key Configuration (JSON)',
        'Nhập Bot Token': 'Enter the bot token',
        'Nhập Chat ID': 'Enter the chat ID',
        'http://host:port hoặc socks5://user:pass@host:port': 'http://host:port or socks5://user:pass@host:port',
        'Cấp quyền xong, trình duyệt sẽ chuyển đến một trang trống; hãy sao chép toàn bộ URL trên thanh địa chỉ và dán vào đây': 'After authorization succeeds, the browser will open a blank page. Copy the full URL from the address bar and paste it here.',
        'Làm mới Token của tất cả tài khoản?': 'Refresh tokens for all accounts?',
        'Xóa nhãn này?': 'Delete this tag?',
        'Làm mới thất bại': 'Refresh Failed',
        'Thống kê làm mới': 'Refresh Summary',
        'Vào Nhật ký làm mới để xem chi tiết': 'Open refresh logs for details',
        '🔄 Làm mới toàn bộ': '🔄 Refresh All',
        '🔁 Thử lại mục lỗi': '🔁 Retry Failed',
        '❌ Email thất bại': '❌ Failed Mailboxes',
        '📋 Lịch sử làm mới': '📋 Refresh History',
        'Chế độ chuẩn': 'Standard Mode',
        'Chế độ gọn': 'Compact Mode',
        'Thao tác tài khoản': 'Account Actions',
        'Xem tóm tắt tài khoản và mã xác minh theo nhóm': 'Review account summaries and verification codes by group',
        'Thư mới nhất': 'Latest Email',
        'Tải': 'Refresh Summary',
        'Đang tải...': 'Refreshing...',
        'Thao tác khác': 'More Actions',
        'Nhóm này chưa có tài khoản': 'No accounts in the current group',
        'Chưa có nhóm khả dụng': 'No groups available',
        'Chưa có thư': 'No email yet',
        'Chưa có tóm tắt thư': 'No email summary yet',
        'Không rõ người gửi': 'Unknown sender',
        'Chưa có mô tả': 'No description',
        'Email chưa phân nhóm': 'Unassigned mailboxes',
        'Sao chép mã xác minh trong tóm tắt': 'Copy the current summary code',
        'Trích mã xác minh dự phòng khi tóm tắt không có mã': 'Extract a verification code when no summary code is available',
        'Đã làm mới tóm tắt tài khoản': 'Account summary refreshed',
        'Tải xong một phần, đã làm mới tóm tắt tài khoản': 'Partial refresh completed, account summary updated',
        'Làm mới tóm tắt tài khoản thất bại': 'Failed to refresh account summary',
        'Không tìm thấy tóm tắt tài khoản': 'Account summary not found',
        'Không tìm thấy tài khoản': 'Account not found',
        'Quản lý làm mới Token': 'Token Refresh Manager',
        '🔄 Quản lý làm mới Token': '🔄 Token Refresh Manager',
        'Email đang ở trạng thái thất bại': 'Mailboxes currently in failed state',
        'Lịch sử làm mới toàn bộ': 'Full Refresh History',
        'Đang làm mới...': 'Refreshing...',
        'Vui lòng chờ': 'Please wait',
        'Gợi ý khắc phục': 'Suggestions',
        'Đóng': 'Close',
        'Chi tiết thư': 'Email Details',
        'Chi tiết lỗi': 'Error Details',
        '❌ Chi tiết lỗi': '❌ Error Details',
        'Thông báo lỗi (dễ hiểu)': 'Error Message',
        'Chi tiết kỹ thuật': 'Technical Details',
        '【Thông báo lỗi cho người dùng】': '[User Error Message]',
        '【Chi tiết lỗi】': '[Error Details]',
        '【Stack/chi tiết kỹ thuật】': '[Technical Details]',
        'Hiện stack/chi tiết': 'Show Details',
        'Ẩn stack/chi tiết': 'Hide Details',
        'Sao chép tất cả': 'Copy All',
        '📋 Sao chép tất cả': '📋 Copy All',
        'Mã lỗi/loại lỗi': 'Error Code / Type',
        'Không có thông tin lỗi chi tiết': 'No detailed error information',
        'Mã lỗi:': 'Error Code:',
        'Lấy thư thất bại': 'Failed to Fetch Emails',
        'Mọi cách lấy thư đều thất bại, nguyên nhân của từng cách: ': 'All fetch methods failed. See the reason for each method below:',
        'Khôi phục bố cục mặc định': 'Reset Layout',
        'Khôi phục về bố cục mặc định?': 'Reset the layout to default?',
        'Độ rộng khung và trạng thái thu gọn hiện tại sẽ được đặt lại.': 'Current panel widths and collapse states will be reset.',
        'Hủy': 'Cancel',
        'Đồng ý': 'Confirm',
        'Đã sao chép địa chỉ email': 'Email address copied',
        'Sao chép thất bại, hãy sao chép thủ công': 'Copy failed. Please copy it manually.',
        'Đang xóa...': 'Deleting...',
        'Lỗi mạng': 'Network error',
        'Hãy chọn một tài khoản email trước': 'Please select an email account first',
        'Hãy chọn một tài khoản email trước': 'Please select an email account first',
        'Xác nhận đăng xuất?': 'Confirm logout?',
        'Bạn muốn đăng xuất?': 'Confirm logout?',
        'Đã dừng làm mới': 'Refresh stopped',
        'Tải thêm…': 'Loading more...',
        'Không còn thư nào': 'No more emails',
        'Đang tải...': 'Loading...',
        'Tải thất bại': 'Load failed',
        'Tải nhóm thất bại': 'Failed to load groups',
        'Tải thông tin tài khoản thất bại': 'Failed to load account details',
        'Tải thông tin nhóm thất bại': 'Failed to load group details',
        'Bấm nút để tạo': 'Click the button to create one',
        'Đang lấy...': 'Fetching...',
        'Đang lấy…': 'Fetching...',
        'Bấm để xem chi tiết': 'View details',
        'Lấy thư thất bại, ': 'Failed to fetch emails, ',
        'Đã sao chép chi tiết lỗi': 'Error details copied',
        'Chưa có stack kỹ thuật chi tiết': 'No technical details available',
        'Biểu thức hợp lệ': 'Expression is valid',
        'Lần chạy tiếp theo:': 'Next run:',
        'Kiểm tra thất bại:': 'Validation failed:',
        'Chưa có nhãn': 'No tags yet',
        '[Chi tiết]': '[Details]',
        'Khởi tạo phiên bảo mật thất bại, hãy tải lại trang rồi thử lại': 'Failed to initialize the secure session. Refresh the page and try again.',
        'Phiên đã hết hiệu lực, hãy tải lại trang rồi thử lại': 'Your session expired. Refresh the page and try again.',
        'Tải cài đặt thất bại': 'Failed to load settings',
        'Phải điền Webhook URL khi bật thông báo Webhook': 'Webhook URL is required when webhook notifications are enabled',
        'Webhook URL phải bắt đầu bằng http:// hoặc https://': 'Webhook URL must start with http:// or https://',
        'Cấu hình nhiều Key phải là JSON hợp lệ': 'Multiple API keys must be valid JSON',
        'Cấu hình nhiều Key phải là mảng JSON': 'Multiple API keys must be a JSON array',
        'Định dạng cấu hình nhiều Key không hợp lệ': 'Invalid multiple API keys format',
        'Chu kỳ làm mới phải từ 1 đến 90 ngày': 'Refresh interval must be between 1 and 90 days',
        'Độ trễ làm mới phải từ 0 đến 60 giây': 'Refresh delay must be between 0 and 60 seconds',
        'Hãy nhập biểu thức Cron': 'Please enter a cron expression',
        'Chu kỳ dò thư phải từ 5 đến 300 giây': 'Polling interval must be between 5 and 300 seconds',
        'Chu kỳ dò thư phải từ 3 đến 300 giây': 'Polling interval must be between 3 and 300 seconds',
        'Số lần dò thư phải từ 0 đến 100 (0 là dò liên tục)': 'Polling count must be between 0 and 100 (0 means continuous polling)',
        'Chu kỳ dò của Telegram phải từ 10 đến 86400 giây': 'Telegram polling interval must be between 10 and 86400 seconds',
        'Đã lưu cài đặt, khởi động lại ứng dụng để có hiệu lực': 'Settings saved successfully',
        'Lưu cài đặt thất bại': 'Failed to save settings',
        'Đã dừng dò thư': 'Polling stopped',
        'Dò thư lỗi liên tiếp, đã tự dừng': 'Polling stopped automatically after repeated failures',
        // 简洁模式自动轮询 - 运行状态
        'Dừng theo dõi': 'Stop Listening',
        'Hết thời gian theo dõi, không thấy thư mới': 'Monitoring timeout, no new email detected',
        'Phát hiện mã xác minh': 'Verification code detected',
        'Đã sao chép vào clipboard': 'Copied to clipboard',
        'Có thư mới': 'New email detected',
        'Tải thất bại, đã dừng theo dõi': 'Fetch failed, monitoring stopped',
        'Đã dừng theo dõi': 'Monitoring stopped',
        'Tài khoản đã bị xóa, đã dừng theo dõi': 'Account deleted, monitoring stopped',
        'Mất phần tử trang, đã dừng theo dõi': 'Page element lost, monitoring stopped',
        // 简洁模式自动轮询 - UI 面板词条
        'Tự động dò thư chế độ gọn': 'Compact Mode Auto Polling',
        'Tự theo dõi sau khi sao chép email': 'Auto-monitor after copying email',
        'Số lần dò tối đa': 'Max Poll Count',
        'Phạm vi: 3-60 giây': 'Range: 3-60 seconds',
        'Phạm vi: 0-100 lần': 'Range: 0-100 times',
        'Lưu ý bộ nhớ khi dò thư chế độ gọn': 'Compact mode polling memory note',
        'Không có tài khoản lỗi nào cần thử lại': 'There are no failed accounts to retry',
        'Có lỗi khi làm mới': 'An error occurred during refresh',
        'Yêu cầu làm mới thất bại': 'Refresh request failed',
        'Tổng cộng': 'Total',
        'tài khoản': 'accounts',
        'Chuẩn bị làm mới...': 'preparing to refresh...',
        'Đang xử lý': 'Processing',
        'Tiến độ': 'Progress',
        'Chờ': 'Waiting',
        'giây rồi tiếp tục...': 'seconds before continuing...',
        'Thủ công': 'Manual',
        'Tự động': 'Automatic',
        'Vừa xong': 'Just now',
        'Đang thử lại...': 'Retrying...',
        'Thử lại': 'Retry',
        'Lỗi không xác định': 'Unknown error',
        'Làm mới lần cuối': 'Last refresh',
        'Chưa có email ở trạng thái thất bại': 'No failed mailboxes',
        'Theo lịch': 'Scheduled',
        'Yêu cầu thử lại thất bại': 'Retry request failed',
        'Tải danh sách email thất bại không được': 'Failed to load failed accounts',
        'Tải lịch sử làm mới thất bại': 'Failed to load refresh history',
        'Hãy chọn tài khoản cần xóa': 'Please select the accounts to delete',
        'Hãy chọn nhãn': 'Please select a tag',
        'Hãy chọn nhãn...': 'Please select a tag...',
        'Hãy chọn nhóm...': 'Please select a group...',
        'Hãy chọn nhóm cần xuất': 'Please select the groups to export',
        'Yêu cầu thất bại': 'Request failed',
        'Tải nhãn thất bại': 'Failed to load tags',
        'Hãy nhập tên nhãn': 'Please enter a tag name',
        'Đã tạo nhãn': 'Tag created successfully',
        'Tạo thất bại': 'Create failed',
        'Tạo nhãn thất bại': 'Failed to create tag',
        'Đã xóa nhãn': 'Tag deleted',
        'Xóa thất bại': 'Delete failed',
        'Thao tác thất bại': 'Operation failed',
        'Hãy chọn nhóm đích': 'Please select a target group',
        'Chưa có nhóm': 'No groups yet',
        'Chưa có bản ghi làm mới': 'No refresh records yet',
        'Chưa có': 'N/A',
        'Bấm"Lấy thư"để lấy thư': 'Click "Fetch Emails" to load messages',
        'Bấm"Lấy thư"để lấy hộp thư đến': 'Click "Fetch Emails" to load inbox messages',
        'Bấm"Lấy thư"để lấy thư rác': 'Click "Fetch Emails" to load junk email messages',
        'Xuất thành công': 'Export completed',
        'Xuất thất bại': 'Export failed',
        'Hãy nhập mật khẩu': 'Please enter your password',
        'Sai mật khẩu': 'Invalid password',
        'Đã xóa hết thư': 'Messages cleared',
        'Đã xóa email tạm': 'Temp mailbox deleted',
        'telegram_push_开启': 'Telegram notifications enabled',
        'telegram_push_关闭': 'Telegram notifications disabled',
        'Xóa hết thất bại': 'Failed to clear',
        'Xóa tài khoản thất bại': 'Failed to delete account',
        'Thêm thất bại': 'Failed to add',
        'Cập nhật thất bại': 'Update failed',
        'Đã xóa': 'Deleted successfully',
        'Đã bật': 'Enabled successfully',
        'Đã tắt': 'Disabled successfully',
        'Tắt tài khoản thất bại': 'Failed to disable account',
        'Bật tài khoản thất bại': 'Failed to enable account',
        'Đưa vào kho email sau khi nhập': 'Add to mailbox pool after import',
        'Địa chỉ email không được để trống': 'Email address cannot be empty',
        'Email, Client ID và Refresh Token không được để trống': 'Email, Client ID, and Refresh Token are required',
        'Hãy điền địa chỉ máy chủ IMAP (hoặc mỗi dòng trong văn bản có host/port)': 'Please enter the IMAP host, or provide host/port in each line',
        'Hãy nhập thông tin tài khoản': 'Please enter account information',
        'Hãy nhập mật khẩu': 'Please enter your password',
        'Xuất email': 'Export Mailboxes',
        'Đang tạo email tạm…': 'Creating temp mailbox...',
        'Tạo email tạm thất bại': 'Failed to create temp mailbox',
        'Nội dung thư trống, không trích được': 'The email body is empty and cannot be extracted',
        'Không tìm thấy mã xác minh hoặc liên kết': 'No verification code or link was found',
        'Trích xuất thất bại, hãy xem thủ công': 'Extraction failed. Please inspect the email manually',
        '⚡ Email tạm': '⚡ Temp mailbox',
        'Xác minh bảo mật': 'Security Verification',
        'Đến trang cài đặt': 'Open Settings Page',
        'Cài đặt đã chuyển sang trang riêng': 'Settings moved to a dedicated page',
        'Tạo nhãn': 'Create Tag',
        'Nhãn đã có': 'Existing Tags',
        'Gắn nhãn hàng loạt': 'Bulk Tag',
        'Thêm nhãn hàng loạt': 'Bulk Add Tags',
        'Gỡ nhãn hàng loạt': 'Bulk Remove Tags',
        'Chuyển vào nhóm': 'Move to Group',
        'Chọn nhóm đích': 'Select Target Group',
        'Thử lại': 'Retry',
        'Đang thử lại...': 'Retrying...',
        'Đang thử lại các tài khoản lỗi...': 'Retrying failed accounts...',
        'Đang dò thư': 'Polling',
        'Đang theo dõi thư…': 'Polling active…',
        'Dừng dò thư?': 'Stop polling?',
        'Đang làm mới...': 'Refreshing...',
        'Đang khởi tạo...': 'Initializing...',
        'Tổng cộng': 'Total',
        'tài khoản': 'accounts',
        'Chuẩn bị làm mới...': 'ready to start refreshing...',
        'Đang xử lý': 'Processing',
        'Tiến độ': 'Progress',
        'Chờ': 'Waiting',
        'giây rồi tiếp tục...': 'seconds before continuing...',
        'Hãy nhập mã màu hex hợp lệ (ví dụ #FF5500)': 'Please enter a valid hexadecimal color such as #FF5500',
        'Hãy chọn nhóm cần xuất': 'Please select the groups to export',
        'Hỗ trợ định dạng hỗn hợp, mỗi dòng một tài khoản...\nOutlook: email----mật khẩu----client_id----refresh_token\nIMAP: email----mã cấp quyền----provider\nhoặc: email----mật khẩu (tự nhận loại)\nEmail tạm: chỉ địa chỉ email': 'Mixed formats are supported, one account per line...\nOutlook: email----password----client_id----refresh_token\nIMAP: email----app-password----provider\nOr: email----password (auto-detect type)\nTemp mailbox: email only',
        'Chế độ nhận diện thông minh: tự xác định loại theo định dạng từng dòng và tên miền, tự phân nhóm': 'Smart detection mode: identify account type by line format and email domain, then group automatically',
        'Tự phân nhóm theo loại': 'Group automatically by type',
        'Định dạng: email----mật khẩu----client_id----refresh_token, hỗ trợ nhập hàng loạt (mỗi dòng một tài khoản)': 'Format: email----password----client_id----refresh_token, supports bulk import (one per line)',
        'Định dạng: email----mã cấp quyền IMAP/mật khẩu ứng dụng (mỗi dòng một). IMAP tùy chỉnh cần điền máy chủ/cổng ở trên; cũng hỗ trợ: email----mã cấp quyền----imap_host----imap_port': 'Format: email----IMAP app password (one per line). Custom IMAP also requires the server and port above, or use: email----password----imap_host----imap_port',
        'Định dạng: email----mã cấp quyền IMAP/mật khẩu ứng dụng, hỗ trợ nhập hàng loạt (mỗi dòng một)': 'Format: email----IMAP app password, supports bulk import (one per line)',
        'email----mật khẩu----client_id----refresh_token': 'email----password----client_id----refresh_token',
        'email----mã cấp quyền IMAP/mật khẩu ứng dụng': 'email----IMAP app password',
        'Nhập tài khoản email': 'Import Mail Accounts',
        '默认分组': 'Default Group',
        'Email chưa phân nhóm': 'Ungrouped Mailboxes',
        '🔔 Đẩy': '🔔 Notifications',
        'Loại email': 'Mailbox Type',
        '🔍 Nhận diện thông minh (nhập hỗn hợp)': '🔍 Smart Detection (Mixed Import)',
        'QQ邮箱': 'QQ Mail',
        'Email QQ': 'QQ Mail',
        '163邮箱': '163 Mail',
        'Email 163': '163 Mail',
        '126邮箱': '126 Mail',
        'Email 126': '126 Mail',
        'Yahoo': 'Yahoo',
        'Email Yahoo': 'Yahoo Mail',
        'Email Alibaba': 'Aliyun Mail',
        '阿里云邮箱': 'Aliyun Mail',
        'IMAP tùy chỉnh': 'Custom IMAP',
        '自定义IMAP': 'Custom IMAP',
        'Lưu ý: QQ/NetEase/Gmail… dùng mã cấp quyền/mật khẩu ứng dụng (không phải mật khẩu đăng nhập web)': 'Tip: QQ, NetEase, Gmail and similar providers should use an app password instead of the website login password',
        'Cấu hình IMAP tùy chỉnh': 'Custom IMAP Configuration',
        'Chỉ cần điền cho IMAP tùy chỉnh; cổng thường là 993 (SSL)': 'Only required for custom IMAP. The port is usually 993 (SSL)',
        'Xử lý tài khoản trùng': 'Duplicate Account Handling',
        'Bỏ qua tài khoản trùng (giữ nguyên tài khoản đã có)': 'Skip duplicates (keep existing accounts unchanged)',
        'Ghi đè (cập nhật thông tin đăng nhập của tài khoản đã có bằng dữ liệu nhập)': 'Overwrite duplicates (replace existing credentials with imported data)',
        'Cài đặt IMAP cho tên miền lạ (tùy chọn)': 'IMAP settings for unknown domains (optional)',
        'Dùng máy chủ IMAP này khi không tự nhận ra tên miền email': 'Use this IMAP server when the mailbox domain cannot be identified automatically',
        'Thông tin tài khoản': 'Account Information',
        'Sửa tài khoản email': 'Edit Mail Account',
        'Địa chỉ email': 'Email Address',
        'Mã cấp quyền / mật khẩu ứng dụng': 'App Password',
        'Để trống là giữ nguyên': 'Leave blank to keep unchanged',
        'Tùy chọn, để trống là giữ nguyên': 'Optional, leave blank to keep unchanged',
        'Thuộc nhóm': 'Group',
        'Ghi chú': 'Remark',
        'Trạng thái': 'Status',
        'Bình thường': 'Active',
        'Đã tắt': 'Inactive',
        'Tên nhóm': 'Group Name',
        'Nhập tên nhóm': 'Enter group name',
        'Mô tả nhóm': 'Group Description',
        'Tùy chọn': 'Optional',
        'Màu nhóm': 'Group Color',
        'Màu tùy chỉnh': 'Custom Color',
        'Cài đặt proxy': 'Proxy Settings',
        'Tùy chọn; khi đặt, mọi email trong nhóm lấy thư qua proxy này (hỗ trợ HTTP/SOCKS5)': 'Optional. When set, all mail fetching in this group uses the proxy (HTTP/SOCKS5 supported)',
        'Xuất email': 'Export Mailboxes',
        'Chọn nhóm cần xuất': 'Select groups to export',
        'Nhập mật khẩu đăng nhập để xác nhận xuất dữ liệu': 'Enter your login password to confirm export',
        'Nhập mật khẩu đăng nhập': 'Enter login password',
        'Tệp xuất chứa thông tin nhạy cảm (Refresh Token), hãy giữ cẩn thận': 'The export file contains sensitive information (Refresh Token). Keep it secure',
        'Xác nhận xuất': 'Confirm Export',
        'Quản lý làm mới Token': 'Token Refresh Manager',
        'Quản lý làm mới token': 'Token Refresh Manager',
        'Thống kê làm mới': 'Refresh Summary',
        'Lần làm mới toàn bộ trước': 'Last full refresh',
        'Tổng số email': 'Total mailboxes',
        'Email thành công': 'Successful mailboxes',
        'Email thất bại': 'Failed mailboxes',
        'Làm mới toàn bộ': 'Refresh All',
        'Thử lại mục lỗi': 'Retry Failed',
        'Email thất bại': 'Failed Mailboxes',
        'Lịch sử làm mới': 'Refresh History',
        'Thủ công': 'Manual',
        'Tự động': 'Automatic',
        'Theo lịch': 'Scheduled',
        'Đang làm mới...': 'Refreshing...',
        'Vui lòng chờ': 'Please wait',
        'Email đang ở trạng thái thất bại': 'Mailboxes currently in failed state',
        'Ẩn': 'Hide',
        'Lịch sử làm mới toàn bộ': 'Full Refresh History',
        'Hãy chọn một tài khoản email ở bên trái': 'Select an email account from the left',
        'Chọn một email tạm để xem thư': 'Select a temp mailbox to view messages',
        'Nhóm này chưa có email': 'No mailboxes in this group',
        'Hộp thư đến trống': 'Inbox is empty',
        'Chưa có thư': 'No messages yet',
        'Không rõ': 'Unknown',
        'Lỗi không xác định': 'Unknown error',
        'Không rõ người gửi': 'Unknown sender',
        'Còn hiệu lực': 'Valid',
        'Hết hạn': 'Expired',
        'Sắp hết hạn': 'Expiring Soon',
        'Thông báo': 'Notifications',
        'Tham gia thông báo của email này': 'Mailbox Notifications',
        'Bật tham gia thông báo cho email này': 'Enable mailbox notifications',
        'Tham gia thông báo của email này (đã bật)': 'Mailbox Notifications (Enabled)',
        'Tham gia thông báo của email này: đã bật': 'Mailbox notifications enabled',
        'Tham gia thông báo của email này: đã tắt': 'Mailbox notifications disabled',
        'Đẩy': 'Notifications',
        '🔔 Đẩy': '🔔 Notifications',
        '🔔 Thông báo': '🔔 Notifications',
        'Bấm để tắt thông báo': 'Click to disable notifications',
        'Bấm để tắt tham gia thông báo của email này': 'Click to disable mailbox notifications',
        'Bấm để tắt đẩy': 'Click to disable notifications',
        'Chưa có bản ghi kiểm tra': 'No audit logs yet',
        'Không tải được nhật ký kiểm tra': 'Failed to load audit logs',
        'Tên nhãn': 'Tag Name',
        'Thêm': 'Add',
        'Chuyển vào nhóm': 'Move to Group',
        'Xóa nhóm này? Email trong nhóm sẽ chuyển sang nhóm mặc định.': 'Delete this group? Accounts in the group will be moved to the default group.',
        'Hãy nhập tên nhóm': 'Please enter a group name',
        'Lưu thất bại': 'Save failed',
        'Tải danh sách email thất bại không được': 'Failed to load failed mailbox list',
        'Chưa có lịch sử làm mới toàn bộ': 'No full refresh history yet',
        'Lịch sử làm mới nửa năm gần đây (tổng ': 'Refresh history for the last six months (total ',
        'Xem lỗi': 'View error',
        'Bấm để tắt đẩy': 'Click to disable notifications',
        'Chuyển vào nhóm': 'Move to Group',

        // 版本更新检测
        'Có phiên bản mới': 'New version available',
        'Xem nhật ký thay đổi': 'View changelog',
        'Cập nhật ngay': 'Update now',
        'Bỏ qua': 'Dismiss',
        'Đang kích hoạt cập nhật...': 'Triggering update...',
        'Đang chờ container khởi động lại...': 'Waiting for restart...',
        'Cập nhật xong, đang tải lại trang...': 'Update complete, reloading...',
        'Cập nhật quá thời gian chờ, hãy tự kiểm tra trạng thái container': 'Update timed out, please check container status',
        'Cập nhật thất bại: ': 'Update failed: ',
        'Cập nhật qua Docker API thất bại: ': 'Docker API update failed: ',
        'Yêu cầu cập nhật thất bại, hãy kiểm tra mạng': 'Update request failed, check network',

        // 手动触发容器更新
        'Kích hoạt cập nhật container': 'Trigger Container Update',
        '🚀 Kích hoạt cập nhật container': '🚀 Trigger Container Update',
        'Tải image mới nhất và khởi động lại container theo phương thức đã chọn ở trên': 'Pull the latest image and restart container using the selected method above',
        'Đang là phiên bản mới nhất, không cần cập nhật': 'Already up to date, no update needed',
        'Đang là phiên bản mới nhất': 'Already up to date',
        'Yêu cầu quá thời gian chờ': 'Request timed out',
        'Lỗi mạng': 'Network error',
        'Yêu cầu cập nhật thất bại: ': 'Update request failed: ',
        'Cập nhật ngay': 'Update Now',

        // 设置面板 Tab 名
        'Cơ bản': 'Basic',
        'Email tạm': 'Temp Mailboxes',
        'Bảo mật API': 'API Security',
        'Tự động hóa': 'Automation',

        // 一键更新配置区域
        'Cấu hình cập nhật một chạm': 'Auto Update Settings',
        '🔄 Cấu hình cập nhật một chạm': '🔄 Auto Update Settings',
        'Phương thức cập nhật': 'Update Method',
        'Watchtower (khuyên dùng)': 'Watchtower (Recommended)',
        'Docker API (nâng cao)': 'Docker API (Advanced)',
        'Dùng container Watchtower bên ngoài để quản lý cập nhật (khuyên dùng, an toàn hơn)': 'Use external Watchtower container for updates (recommended, more secure)',
        'Container tự cập nhật trực tiếp qua Docker API (cần mount docker.sock, có rủi ro bảo mật)': 'Container self-updates via Docker API (requires docker.sock mount, security risk)',

        // Docker API 安全警告
        'Cảnh báo bảo mật chế độ Docker API: ': 'Docker API Mode Security Warning:',
        'Thao tác này cấp cho container toàn quyền Docker API, hãy dùng thận trọng': 'This grants full Docker API access to the container, use with caution',
        'Chỉ nên bật trong môi trường thử nghiệm hoặc mạng tin cậy': 'Recommended only for test environments or trusted networks',

        // 首次配置指南
        'Hướng dẫn cấu hình lần đầu: ': 'First-time Setup Guide:',

        // Watchtower 配置
        'Địa chỉ API của Watchtower': 'Watchtower API URL',
        '(địa chỉ mạng nội bộ Docker)': '(Docker internal address)',
        'Watchtower API Token': 'Watchtower API Token',
        '🔗 Kiểm tra kết nối': '🔗 Test Connection',
        'Kiểm tra dịch vụ Watchtower truy cập được và Token đúng': 'Verify Watchtower service is reachable and token is correct',
        'Phải giống WATCHTOWER_HTTP_API_TOKEN trong docker-compose. Để trống là đọc biến môi trường.': 'Must match WATCHTOWER_HTTP_API_TOKEN in docker-compose. Leave empty to use env variable.',

        // 部署信息警告
        'Gợi ý xử lý': 'Suggestion',
        'Mặc định http://watchtower:8080, chỉ dùng được khi triển khai bằng Docker': 'Default http://watchtower:8080, only available in Docker deployment mode',
        'Nhập Watchtower HTTP API Token': 'Enter Watchtower HTTP API Token',
        'Đang kích hoạt cập nhật...': 'Triggering update...',
        'Đang chờ container khởi động lại...': 'Waiting for container restart...',
        'Đã kích hoạt cập nhật': 'Update triggered',

        // showToast 动态消息
        'Đã khởi động cập nhật qua Docker API, đang chờ container khởi động lại...': 'Docker API update started, waiting for container restart...',
        'Chưa bật tự cập nhật qua Docker API. Hãy đặt DOCKER_SELF_UPDATE_ALLOW=true trong .env và mount docker.sock trong docker-compose.yml': 'Docker API self-update not enabled. Set DOCKER_SELF_UPDATE_ALLOW=true in .env and mount docker.sock in docker-compose.yml',
        'Không truy cập được Docker API. Hãy chắc chắn đã mount /var/run/docker.sock trong docker-compose.yml': 'Cannot access Docker API. Please mount /var/run/docker.sock in docker-compose.yml',
        'Cập nhật một chạm cần cấu hình dịch vụ Watchtower (chỉ hỗ trợ triển khai Docker). Hãy đặt WATCHTOWER_HTTP_API_TOKEN trong .env và triển khai bằng docker-compose có Watchtower': 'Auto-update requires Watchtower service (Docker deployment only). Set WATCHTOWER_HTTP_API_TOKEN in .env and use docker-compose with Watchtower',
        'Không kết nối được dịch vụ Watchtower, hãy chắc chắn đã triển khai bằng docker-compose và container watchtower đang chạy': 'Cannot connect to Watchtower. Confirm docker-compose deployment with watchtower container running',
        'Yêu cầu cập nhật quá thời gian chờ, hãy kiểm tra cấu hình và kết nối mạng': 'Update request timed out, check configuration and network',
        'Yêu cầu cập nhật thất bại, hãy kiểm tra kết nối mạng': 'Update request failed, check network connection',
        'Hết thời gian chờ: container không khởi động lại, có thể đã là bản mới nhất hoặc cập nhật vẫn đang chạy nền': 'Timeout: container did not restart, may already be latest or update still in progress',
        'Hết thời gian chờ: container chưa hoạt động lại, hãy kiểm tra trạng thái/log container': 'Timeout: container not recovered, check container status/logs',
        'Hết thời gian chờ: container không khởi động lại, hãy kiểm tra cấu hình/log Watchtower': 'Timeout: container did not restart, check Watchtower config/logs',
        'Lưu cài đặt thất bại': 'Failed to save settings',

        // Watchtower / Docker API 后端响应
        'Watchtower đã kiểm tra xong, đang là phiên bản mới nhất': 'Watchtower check complete, already up to date',
        '✅ Kết nối bình thường': '✅ Connection OK',
        'Kết nối bình thường': 'Connection OK',
        '⏳ Đang kiểm tra…': '⏳ Testing...',
        '⏳ Đang gửi…': '⏳ Sending...',
        'Cập nhật thất bại: ': 'Update failed: ',
        'Cập nhật qua Docker API thất bại: ': 'Docker API update failed: ',

        // ── Token 工具页面 ──
        'Công cụ lấy Token - OutlookEmailPlus': 'Token Tool - OutlookEmailPlus',
        '🔑 Công cụ OAuth Token': '🔑 OAuth Token Tool',
        'Lấy Token qua Microsoft OAuth và ghi vào tài khoản. Hỗ trợ tài khoản Microsoft cá nhân (Public Client, IMAP / Graph).': 'Obtain tokens via Microsoft OAuth and save them to accounts. Supports personal Microsoft accounts (Public Client, IMAP / Graph).',
        'Đóng': 'Close',
        '① Cấu hình OAuth': '① OAuth Configuration',
        'Hãy nhập Client ID của ứng dụng Azure': 'Enter Azure application Client ID',
        'Nhập scope, ngăn cách bằng dấu cách / phẩy / chấm phẩy': 'Enter scope, separated by space / comma / semicolon',
        'Thêm': 'Add',
        'Thư Graph': 'Graph Mail',
        'Nên ưu tiên mẫu IMAP; nếu trước đây bạn đã lưu Scope mặc định Graph cũ, hãy chuyển lại mẫu IMAP và cấp quyền lại.': 'IMAP preset is recommended. If you previously saved a Graph default scope, switch to IMAP and re-authorize.',
        'Buộc Consent': 'Force Consent',
        'Lưu cấu hình': 'Save Config',
        'Lấy liên kết cấp quyền': 'Get Auth Link',
        '② Liên kết cấp quyền': '② Authorization Link',
        'Hãy mở liên kết sau trong trình duyệt để cấp quyền': 'Open the following link in a browser to complete authorization',
        'Sao chép liên kết': 'Copy Link',
        'Mở liên kết': 'Open Link',
        'Cấp quyền xong, trình duyệt sẽ chuyển đến địa chỉ callback. Hãy sao chép toàn bộ URL trên thanh địa chỉ và dán vào mục “Đổi Token” bên dưới.': 'After authorization, the browser will redirect to the callback URL. Copy the full URL from the address bar and paste it into the "Exchange Token" section below.',
        '③ Đổi Token': '③ Exchange Token',
        'URL callback': 'Callback URL',
        'Dán toàn bộ địa chỉ callback, ví dụ http://localhost:5000/token-tool/callback?code=...&state=...': 'Paste the full callback URL, e.g. http://localhost:5000/token-tool/callback?code=...&state=...',
        'Đổi Token': 'Exchange Token',
        '④ Kết quả': '④ Results',
        '✅ Lấy Token thành công': '✅ Token obtained successfully',
        'Sao chép': 'Copy',
        'Sao chép tất cả': 'Copy All',
        'Ghi vào tài khoản': 'Save to Account',
        'Cập nhật tài khoản có sẵn': 'Update existing account',
        'Chọn tài khoản': 'Select account',
        'Tạo tài khoản mới': 'Create new account',
        'Địa chỉ email': 'Email address',
        'Hủy': 'Cancel',
        'Xác nhận ghi': 'Confirm Save',
        'Tải cấu hình thất bại': 'Failed to load configuration',
        'Hãy nhập scope cần thêm': 'Please enter a scope to add',
        'Tạo URL cấp quyền thất bại': 'Failed to generate authorization URL',
        'Địa chỉ cấp quyền bị trống': 'Authorization URL is empty',
        'Đã tạo liên kết cấp quyền, hãy sao chép và mở trong trình duyệt': 'Authorization link generated. Copy and open it in your browser.',
        'Không có liên kết cấp quyền để sao chép': 'No authorization link to copy',
        'Không có liên kết cấp quyền để mở': 'No authorization link to open',
        'Hãy dán URL callback': 'Please paste the callback URL',
        'Đổi Token thất bại': 'Failed to exchange token',
        'Lưu cấu hình thất bại': 'Failed to save configuration',
        'Đã lưu cấu hình': 'Configuration saved',
        'Đã sao chép nội dung vào clipboard': 'Content copied to clipboard',
        'Sao chép thất bại, hãy sao chép thủ công': 'Copy failed. Please copy manually.',
        'Hãy đổi Token thành công trước': 'Please exchange the token first',
        'Hãy chọn tài khoản cần cập nhật': 'Please select an account to update',
        'Hãy nhập địa chỉ email tài khoản mới': 'Please enter a new account email address',
        'Tải tài khoản thất bại': 'Failed to load accounts',
        'Hiện không có tài khoản để cập nhật, có thể chuyển sang"Tạo tài khoản mới"chế độ': 'No accounts to update. Switch to "Create new account" mode.',
        'Đã đổi Token thành công, có thể sao chép hoặc ghi vào tài khoản': 'Token exchanged successfully. Copy or save to account.',
        'Ghi thất bại': 'Failed to save',
        'Đã ghi Token vào tài khoản': 'Token saved to account',
        'Cấp quyền xong, trình duyệt sẽ chuyển đến một trang trống; hãy sao chép toàn bộ URL trên thanh địa chỉ và dán vào đây': 'After authorization succeeds, the browser will open a blank page. Copy the full URL from the address bar and paste it here.',
        'Chưa có tài khoản để cập nhật': 'No accounts to update',
        'Gỡ scope': 'Remove scope',
        'Phân tích phản hồi thất bại': 'Response parse failed',
        'Công cụ Token': 'Token Tool',
        'Chế độ nhập tài khoản tương thích không hỗ trợ Client Secret, hãy dùng public client và để trống Client Secret': 'Client Secret is not supported. Use a public client and leave Client Secret empty.',
        'Chế độ nhập tài khoản tương thích chỉ hỗ trợ tenant=consumers, hãy cấu hình bằng tài khoản Microsoft cá nhân giống tài khoản đã mua': 'Only tenant=consumers is supported. Use a personal Microsoft account configuration.',
        'Công cụ OAuth Token': 'OAuth Token Tool',

        // ── 批量拉取邮件（Issue #55）──
        'Tải thư hàng loạt': 'Batch Fetch Emails',
        'Hãy chọn tài khoản cần tải thư hàng loạt': 'Please select accounts to batch fetch emails',
        'Đang tải thư hàng loạt': 'Batch fetching emails',
        'Tải hàng loạt xong': 'Batch fetch completed',
        // ── 批量通知开关（Issue #64）──
        'Bật thông báo': 'Enable Notifications',
        'Tắt thông báo': 'Disable Notifications',
        'Đã bật thông báo hàng loạt': 'Batch enable notifications completed',
        'Đã tắt thông báo hàng loạt': 'Batch disable notifications completed',
        'Hãy chọn tài khoản cần thao tác thông báo hàng loạt': 'Please select accounts for batch notification toggle',
        'Tải hàng loạt thất bại': 'Batch fetch failed',
        'Hộp thư đến + Thư rác': 'Inbox + Junk'
    };

    // 含内联 HTML（<code>、<strong> 等）的整段翻译块
    // 用 data-i18n-html="key" 标记需要整体替换 innerHTML 的元素
    const htmlBlocks = {
        'docker-api-warning': {
            zh: '<strong>⚠️ Cảnh báo bảo mật chế độ Docker API: </strong><br>' +
                '1. Cần mount trong docker-compose.yml <code>/var/run/docker.sock</code><br>' +
                '2. Cần đặt trong .env <code>DOCKER_SELF_UPDATE_ALLOW=true</code><br>' +
                '3. ⚠️ Thao tác này cấp cho container toàn quyền Docker API, hãy dùng thận trọng<br>' +
                '4. Chỉ nên bật trong môi trường thử nghiệm hoặc mạng tin cậy',
            en: '<strong>⚠️ Docker API Mode Security Warning:</strong><br>' +
                '1. Mount <code>/var/run/docker.sock</code> in docker-compose.yml<br>' +
                '2. Set <code>DOCKER_SELF_UPDATE_ALLOW=true</code> in .env<br>' +
                '3. ⚠️ This grants full Docker API access to the container, use with caution<br>' +
                '4. Recommended only for test environments or trusted networks'
        },
        'watchtower-setup-guide': {
            zh: '<strong>📌 Hướng dẫn cấu hình lần đầu: </strong><br>' +
                '1. Trong <code>.env</code> tệp, đặt <code>WATCHTOWER_HTTP_API_TOKEN</code>(dùng <code>python -c "import secrets; print(secrets.token_hex(32))"</code> để tạo)<br>' +
                '2. Dùng <code>docker-compose up -d</code> để khởi động lại container và áp dụng Token<br>' +
                '3. Cấu hình cùng Token đó bên dưới rồi lưu cài đặt<br>' +
                '4. Bấm"Kiểm tra kết nối"để xác nhận cấu hình đúng',
            en: '<strong>📌 First-time Setup Guide:</strong><br>' +
                '1. Set <code>WATCHTOWER_HTTP_API_TOKEN</code> in <code>.env</code> file (generate with <code>python -c "import secrets; print(secrets.token_hex(32))"</code>)<br>' +
                '2. Run <code>docker-compose up -d</code> to restart and apply Token<br>' +
                '3. Configure the same Token below and save settings<br>' +
                '4. Click "Test Connection" to verify'
        }
    };

    const reverseMap = Object.fromEntries(
        Object.entries(exactMap).map(([zh, en]) => [en, zh])
    );

    const patterns = [
        { zh: /^Đã cập nhật: (.+)$/, en: 'Updated: $1' },
        { zh: /^Đã đặt: (.+)$/, en: 'Configured: $1' },
        { zh: /^Tổng (\d+) tài khoản · (\d+) Token còn hiệu lực$/, en: '$1 accounts · $2 valid tokens' },
        { zh: /^Tổng (\d+) bản ghi$/, en: '$1 records total' },
        { zh: /^Nhập xong: thành công (\d+), thất bại (\d+), ID nhóm đích=(\d+)$/, en: 'Import completed: $1 succeeded, $2 failed, target group ID=$3' },
        { zh: /^Nhập xong: thành công (\d+), thất bại (\d+), ID nhóm đích=(\d+), provider=(.+)$/, en: 'Import completed: $1 succeeded, $2 failed, target group ID=$3, provider=$4' },
        { zh: /^Xóa tài khoản: (.+)$/, en: 'Deleted account: $1' },
        { zh: /^Tạo nhóm: (.+)$/, en: 'Created group: $1' },
        { zh: /^Xuất các nhóm đã chọn gồm (\d+) tài khoản \+ (\d+) email tạm$/, en: 'Exported selected groups: $1 accounts + $2 temp mailboxes' },
        { zh: /^Ghi đè cập nhật email=(.+), provider=(.+)$/, en: 'Overwritten account: email=$1, provider=$2' },
        { zh: /^Đã chọn (\d+) mục$/, en: '$1 selected' },
        { zh: /^Đã sao chép: (.+)$/, en: 'Copied: $1' },
        { zh: /^Đã xóa thành công (\d+) thư$/, en: 'Deleted $1 emails' },
        { zh: /^Xóa thất bại một phần \((\d+) thư\)$/, en: 'Partial deletion failed ($1 emails)' },
        { zh: /^Làm mới xong! Thành công: (\d+), Thất bại: (\d+)$/, en: 'Refresh completed. Success: $1, Failed: $2' },
        { zh: /^Thử lại xong! Thành công: (\d+), Thất bại: (\d+)$/, en: 'Retry completed. Success: $1, Failed: $2' },
        { zh: /^Tài khoản: (.+)$/, en: 'Account: $1' },
        { zh: /^Đã tạo email tạm: (.+)$/, en: 'Temp mailbox created: $1' },
        { zh: /^Hộp thư hiện tại: (.+)$/, en: 'Current mailbox: $1' },
        { zh: /^Xác nhận xóa tài khoản (.+)\?$/, en: 'Delete account $1?' },
        { zh: /^Xóa tài khoản (.+)\?$/, en: 'Delete account $1?' },
        { zh: /^Xóa email tạm (.+)\?\nMọi thư của hộp thư này cũng sẽ bị xóa\.$/, en: 'Delete temp mailbox $1?\nAll messages in this mailbox will also be deleted.' },
        { zh: /^Xóa hết mọi thư của email tạm (.+)\?$/, en: 'Clear all messages in temp mailbox $1?' },
        { zh: /^Xóa vĩnh viễn (\d+) thư đã chọn\? Không thể hoàn tác!$/, en: 'Permanently delete $1 selected emails? This action cannot be undone.' },
        { zh: /^Xóa vĩnh viễn thư này\? Không thể hoàn tác!$/, en: 'Permanently delete this email? This action cannot be undone.' },
        { zh: /^Xóa (\d+) tài khoản đã chọn\? Không thể hoàn tác!$/, en: 'Delete $1 selected accounts? This action cannot be undone.' },
        { zh: /^Đã chọn (\d+) bản ghi$/, en: '$1 selected' },
        { zh: /^Tổng (\d+) mục · Trang (\d+)\/(\d+)$/, en: 'Total $1 · Page $2/$3' },
        { zh: /^Tổng (\d+) mục$/, en: 'Total $1' },
        { zh: /^Áp dụng cho (\d+) bản ghi, thực hiện “(.+)”\?$/, en: 'Confirm $2 on $1 records?' },
        { zh: /^Hoàn tất: (\d+) thành công, (\d+) thất bại$/, en: 'Done: $1 success, $2 failed' },
        { zh: /^Áp dụng cho (.+) Thực hiện “(.+)”\?$/, en: 'Confirm $2 on $1?' },
        { zh: /^📬 (.+): (.+) và (\d+) thư mới khác$/, en: '📬 $1: $2 and $3 new emails' },
        { zh: /^📬 (.+): (.+)$/, en: '📬 $1: $2' },
        { zh: /^Đẩy Telegram( \(đã bật\))?$/, en: 'Telegram Notifications$1' },
        { zh: /^(.+) [Ll]àm mới thành công$/, en: '$1 refreshed successfully' },
        { zh: /^(.+) [Ll]àm mới thất bại$/, en: '$1 refresh failed' }
    ];

    const reversePatterns = [
        { en: /^Updated: (.+)$/, zh: 'Đã cập nhật: $1' },
        { en: /^Configured: (.+)$/, zh: 'Đã đặt: $1' },
        { en: /^(\d+) accounts · (\d+) valid tokens$/, zh: 'Tổng $1 tài khoản · $2 Token còn hiệu lực' },
        { en: /^(\d+) records total$/, zh: 'Tổng $1 bản ghi' },
        { en: /^Import completed: (\d+) succeeded, (\d+) failed, target group ID=(\d+)$/, zh: 'Nhập xong: thành công $1, thất bại $2, ID nhóm đích=$3' },
        { en: /^Import completed: (\d+) succeeded, (\d+) failed, target group ID=(\d+), provider=(.+)$/, zh: 'Nhập xong: thành công $1, thất bại $2, ID nhóm đích=$3, provider=$4' },
        { en: /^Deleted account: (.+)$/, zh: 'Xóa tài khoản: $1' },
        { en: /^Created group: (.+)$/, zh: 'Tạo nhóm: $1' },
        { en: /^Exported selected groups: (\d+) accounts \+ (\d+) temp mailboxes$/, zh: 'Xuất các nhóm đã chọn gồm $1 tài khoản + $2 email tạm' },
        { en: /^Overwritten account: email=(.+), provider=(.+)$/, zh: 'Ghi đè cập nhật email=$1, provider=$2' },
        { en: /^(\d+) selected$/, zh: 'Đã chọn $1 bản ghi' },
        { en: /^Copied: (.+)$/, zh: 'Đã sao chép: $1' },
        { en: /^Deleted (\d+) emails$/, zh: 'Đã xóa thành công $1 thư' },
        { en: /^Partial deletion failed \((\d+) emails\)$/, zh: 'Xóa thất bại một phần ($1 thư)' },
        { en: /^Refresh completed\. Success: (\d+), Failed: (\d+)$/, zh: 'Làm mới xong! Thành công: $1, Thất bại: $2' },
        { en: /^Retry completed\. Success: (\d+), Failed: (\d+)$/, zh: 'Thử lại xong! Thành công: $1, Thất bại: $2' },
        { en: /^Account: (.+)$/, zh: 'Tài khoản: $1' },
        { en: /^Temp mailbox created: (.+)$/, zh: 'Đã tạo email tạm: $1' },
        { en: /^Current mailbox: (.+)$/, zh: 'Hộp thư hiện tại: $1' },
        { en: /^Delete account (.+)\?$/, zh: 'Xóa tài khoản $1?' },
        { en: /^Delete temp mailbox (.+)\?\nAll messages in this mailbox will also be deleted\.$/, zh: 'Xóa email tạm $1?\nMọi thư của hộp thư này cũng sẽ bị xóa.' },
        { en: /^Clear all messages in temp mailbox (.+)\?$/, zh: 'Xóa hết mọi thư của email tạm $1?' },
        { en: /^Permanently delete (\d+) selected emails\? This action cannot be undone\.$/, zh: 'Xóa vĩnh viễn $1 thư đã chọn? Không thể hoàn tác!' },
        { en: /^Permanently delete this email\? This action cannot be undone\.$/, zh: 'Xóa vĩnh viễn thư này? Không thể hoàn tác!' },
        { en: /^Delete (\d+) selected accounts\? This action cannot be undone\.$/, zh: 'Xóa $1 tài khoản đã chọn? Không thể hoàn tác!' },
        { en: /^📬 (.+): (.+) and (\d+) new emails$/, zh: '📬 $1: $2 và $3 thư mới khác' },
        { en: /^📬 (.+): (.+)$/, zh: '📬 $1: $2' },
        { en: /^Telegram Notifications( \(đã bật\))?$/, zh: 'Đẩy Telegram$1' },
        { en: /^(.+) refreshed successfully$/, zh: '$1 làm mới thành công' },
        { en: /^(.+) refresh failed$/, zh: '$1 làm mới thất bại' }
    ];

    function getLanguage() {
        return localStorage.getItem(STORAGE_KEY) || 'zh';
    }

    function setLanguage(language) {
        localStorage.setItem(STORAGE_KEY, language === 'en' ? 'en' : 'zh');
        applyLanguage();
        window.dispatchEvent(new CustomEvent('ui-language-changed', { detail: { language: getLanguage() } }));
    }

    function translateByPattern(text, items, targetKey) {
        for (const item of items) {
            const sourcePattern = targetKey === 'en' ? item.zh : item.en;
            const targetTemplate = targetKey === 'en' ? item.en : item.zh;
            if (!sourcePattern || !sourcePattern.test(text)) {
                continue;
            }
            return text.replace(sourcePattern, targetTemplate);
        }
        return text;
    }

    function translateAppText(text, language) {
        if (typeof text !== 'string' || !text) {
            return text;
        }
        const lang = language || getLanguage();
        const leading = text.match(/^\s*/)?.[0] || '';
        const trailing = text.match(/\s*$/)?.[0] || '';
        const core = text.trim();
        if (!core) {
            return text;
        }
        if (lang === 'en') {
            const translated = exactMap[core] || translateByPattern(core, patterns, 'en');
            return translated ? `${leading}${translated}${trailing}` : text;
        }
        const translated = reverseMap[core] || translateByPattern(core, reversePatterns, 'zh');
        return translated ? `${leading}${translated}${trailing}` : text;
    }

    function translateAttribute(element, attrName) {
        const value = element.getAttribute(attrName);
        if (!value) {
            return;
        }
        element.setAttribute(attrName, translateAppText(value));
    }

    const I18N_SKIP_SELECTORS = [
        '#emailList',
        '#emailDetail',
        '#accountList',
        '#compactAccountList',
        '#refreshLogContainer',
        '#auditLogContainer',
        '#tempEmailContainer',
        '#fullscreenEmailContent'
    ];

    function isInI18nSkipScope(element) {
        if (!element || typeof element.closest !== 'function') {
            return false;
        }
        if (element.closest('[data-i18n-skip]')) {
            return true;
        }
        return I18N_SKIP_SELECTORS.some((selector) => element.closest(selector));
    }

    function translateNode(root) {
        if (!root) {
            return;
        }

        if (root.nodeType === Node.TEXT_NODE) {
            const value = root.nodeValue;
            if (!root.parentElement || isInI18nSkipScope(root.parentElement)) {
                return;
            }
            if (value && value.trim()) {
                root.nodeValue = translateAppText(value);
            }
            return;
        }

        if (root.nodeType !== Node.ELEMENT_NODE) {
            return;
        }

        if (isInI18nSkipScope(root)) {
            return;
        }

        translateAttribute(root, 'placeholder');
        translateAttribute(root, 'title');
        translateAttribute(root, 'aria-label');
        if (root.tagName === 'INPUT' && root.type === 'button' && root.value) {
            root.value = translateAppText(root.value);
        }

        // data-i18n-html 整段 HTML 翻译（含 <code>/<strong> 等内联标签的段落）
        const lang = getLanguage();
        root.querySelectorAll('[data-i18n-html]').forEach((el) => {
            const key = el.getAttribute('data-i18n-html');
            const block = htmlBlocks[key];
            if (block) {
                el.innerHTML = block[lang] || block.zh;
            }
        });

        root.querySelectorAll('[placeholder],[title],[aria-label],input[type="button"][value]').forEach((element) => {
            if (isInI18nSkipScope(element)) {
                return;
            }
            translateAttribute(element, 'placeholder');
            translateAttribute(element, 'title');
            translateAttribute(element, 'aria-label');
            if (element.tagName === 'INPUT' && element.type === 'button' && element.value) {
                element.value = translateAppText(element.value);
            }
        });

        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
            acceptNode(node) {
                if (!node || !node.nodeValue || !node.nodeValue.trim()) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (!node.parentElement) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (['SCRIPT', 'STYLE'].includes(node.parentElement.tagName)) {
                    return NodeFilter.FILTER_REJECT;
                }
                if (isInI18nSkipScope(node.parentElement)) {
                    return NodeFilter.FILTER_REJECT;
                }
                return NodeFilter.FILTER_ACCEPT;
            }
        });
        while (walker.nextNode()) {
            try {
                walker.currentNode.nodeValue = translateAppText(walker.currentNode.nodeValue);
            } catch (error) {
                // ignore broken nodes
            }
        }
    }

    function updateSwitcherState() {
        document.querySelectorAll('[data-ui-language]').forEach((button) => {
            const active = button.getAttribute('data-ui-language') === getLanguage();
            button.classList.toggle('active', active);
        });
    }

    function injectSwitcher() {
        if (document.getElementById('globalLanguageSwitcher')) {
            updateSwitcherState();
            return;
        }

        const style = document.createElement('style');
        style.textContent = `
            #globalLanguageSwitcher {
                display: inline-flex;
                gap: 4px;
                padding: 4px;
                border-radius: 999px;
                background: rgba(255, 255, 255, 0.92);
                box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
                border: 1px solid rgba(15, 23, 42, 0.08);
                backdrop-filter: blur(8px);
            }
            #globalLanguageSwitcher.switcher-floating {
                position: fixed;
                top: 16px;
                right: 16px;
                z-index: 3000;
            }
            #globalLanguageSwitcher.switcher-docked {
                width: 100%;
                margin-top: 0.4rem;
                justify-content: center;
                background: rgba(255,255,255,0.06);
                border: 1px solid rgba(255,255,255,0.1);
                box-shadow: none;
                backdrop-filter: none;
            }
            #globalLanguageSwitcher button {
                border: none;
                background: transparent;
                color: #334155;
                border-radius: 999px;
                padding: 6px 10px;
                cursor: pointer;
                font-size: 12px;
                font-weight: 600;
            }
            #globalLanguageSwitcher.switcher-docked button {
                flex: 1;
                min-width: 0;
                color: rgba(250,235,215,0.72);
            }
            #globalLanguageSwitcher button.active {
                background: #0f172a;
                color: #fff;
            }
            #globalLanguageSwitcher.switcher-docked button.active {
                background: rgba(184,92,56,0.9);
            }
            .sidebar-collapsed #globalLanguageSwitcher.switcher-docked {
                padding: 3px;
                gap: 3px;
                border-radius: 16px;
            }
            .sidebar-collapsed #globalLanguageSwitcher.switcher-docked button {
                padding: 6px 0;
                font-size: 11px;
                line-height: 1;
            }
            @media (max-width: 768px) {
                #globalLanguageSwitcher.switcher-docked {
                    position: fixed;
                    top: auto;
                    right: 12px;
                    bottom: 12px;
                    width: auto;
                    margin-top: 0;
                    z-index: 3000;
                    background: rgba(255, 255, 255, 0.92);
                    border: 1px solid rgba(15, 23, 42, 0.08);
                    box-shadow: 0 10px 24px rgba(15, 23, 42, 0.12);
                    backdrop-filter: blur(8px);
                }
                #globalLanguageSwitcher.switcher-docked button {
                    flex: initial;
                    color: #334155;
                }
                #globalLanguageSwitcher.switcher-docked button.active {
                    background: #0f172a;
                }
            }
        `;
        document.head.appendChild(style);

        const container = document.createElement('div');
        container.id = 'globalLanguageSwitcher';
        container.innerHTML = `
            <button type="button" data-ui-language="zh" title="Tiếng Việt">VI</button>
            <button type="button" data-ui-language="en" title="English">EN</button>
        `;
        container.addEventListener('click', (event) => {
            const button = event.target.closest('[data-ui-language]');
            if (!button) {
                return;
            }
            setLanguage(button.getAttribute('data-ui-language'));
        });

        const dockTarget = document.querySelector('.sidebar-bottom');
        if (dockTarget) {
            container.classList.add('switcher-docked');
            dockTarget.appendChild(container);
        } else {
            container.classList.add('switcher-floating');
            document.body.appendChild(container);
        }
        updateSwitcherState();
    }

    function applyLanguage() {
        document.documentElement.lang = getLanguage() === 'en' ? 'en' : 'vi-VN';
        if (document.title) {
            document.title = translateAppText(document.title);
        }
        translateNode(document.body);
        updateSwitcherState();
    }

    function observeMutations() {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (!node) {
                        return;
                    }
                    if (node.nodeType === Node.ELEMENT_NODE && isInI18nSkipScope(node)) {
                        return;
                    }
                    if (node.nodeType === Node.TEXT_NODE && node.parentElement && isInI18nSkipScope(node.parentElement)) {
                        return;
                    }
                    translateNode(node);
                });
            });
        });
        observer.observe(document.body, { childList: true, subtree: true });
    }

    const nativeConfirm = window.confirm.bind(window);
    window.confirm = function (message) {
        return nativeConfirm(translateAppText(message));
    };

    window.getCurrentUiLanguage = getLanguage;
    window.setUiLanguage = setLanguage;
    window.translateAppText = translateAppText;
    window.pickApiMessage = function (payload, fallbackZh, fallbackEn) {
        const lang = getLanguage();
        if (lang === 'en') {
            return (payload && payload.message_en) || fallbackEn || fallbackZh || '';
        }
        return (payload && payload.message) || fallbackZh || fallbackEn || '';
    };
    window.resolveApiErrorMessage = function (error, fallbackZh, fallbackEn) {
        if (!error || typeof error !== 'object') {
            return translateAppText(fallbackZh || fallbackEn || 'Yêu cầu thất bại');
        }
        return window.pickApiMessage(error, fallbackZh || error.message, fallbackEn || error.message_en);
    };
    window.formatUiDateTime = function (dateStr, options = {}) {
        const fallback = options.fallback || dateStr || '';
        if (!dateStr) {
            return fallback;
        }
        let date = dateStr instanceof Date ? dateStr : null;
        if (!(date instanceof Date)) {
            let normalized = dateStr;
            if (typeof normalized === 'string' && !normalized.includes('T') && /^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
                normalized += 'T00:00:00Z';
            } else if (typeof normalized === 'string' && !normalized.includes('Z') && !/[+-]\d{2}:?\d{2}$/.test(normalized)) {
                normalized += 'Z';
            }
            date = new Date(normalized);
        }
        if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
            return fallback;
        }
        const locale = getLanguage() === 'en' ? 'en-US' : 'vi-VN';
        const formatter = new Intl.DateTimeFormat(locale, {
            year: 'numeric',
            month: options.longMonth ? 'long' : '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: options.includeSeconds ? '2-digit' : undefined,
            hour12: false
        });
        return formatter.format(date);
    };
    window.formatUiRelativeTime = function (dateStr, fallbackZh = 'Chưa từng làm mới', fallbackEn = 'Never refreshed') {
        if (!dateStr) {
            return getLanguage() === 'en' ? fallbackEn : fallbackZh;
        }
        let normalized = dateStr;
        if (typeof normalized === 'string' && !normalized.includes('Z') && !/[+-]\d{2}:?\d{2}$/.test(normalized)) {
            normalized += 'Z';
        }
        const date = new Date(normalized);
        if (Number.isNaN(date.getTime())) {
            return getLanguage() === 'en' ? fallbackEn : fallbackZh;
        }
        const diffMs = Date.now() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);
        if (getLanguage() === 'en') {
            if (diffMins < 1) return 'Just now';
            if (diffMins < 60) return `${diffMins} minutes ago`;
            if (diffHours < 24) return `${diffHours} hours ago`;
            if (diffDays < 30) return `${diffDays} days ago`;
            return `${Math.floor(diffDays / 30)} months ago`;
        }
        if (diffMins < 1) return 'Vừa xong';
        if (diffMins < 60) return `${diffMins} phút trước`;
        if (diffHours < 24) return `${diffHours} giờ trước`;
        if (diffDays < 30) return `${diffDays} ngày trước`;
        return `${Math.floor(diffDays / 30)} tháng trước`;
    };

    document.addEventListener('DOMContentLoaded', () => {
        injectSwitcher();
        applyLanguage();
        observeMutations();
    });
})();
