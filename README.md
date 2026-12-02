# Mini Game Party — phiên bản đầu tiên

Website game mini tiếng Việt, responsive cho điện thoại và máy tính.

## Chạy thử ngay (không cần tài khoản)
1. Giải nén thư mục.
2. Mở `index.html` bằng trình duyệt.
3. Nhập tên, tạo phòng và thử các trò chơi.

**Lưu ý:** Khi chưa cấu hình Supabase, website chạy ở chế độ demo trên một thiết bị. Tạo phòng và chơi thử giao diện được, nhưng bạn bè ở thiết bị khác chưa thể đồng bộ cùng phòng.

## Bật chơi online miễn phí bằng Supabase
1. Tạo project miễn phí tại https://supabase.com/
2. Vào **SQL Editor**, dán toàn bộ nội dung `supabase.sql` và nhấn Run.
3. Vào **Project Settings → API** (hoặc Connect), sao chép Project URL và anon/public key.
4. Mở `app.js`, điền hai giá trị ở đầu file:
   ```js
   const SUPABASE_URL = "https://YOUR-PROJECT.supabase.co";
   const SUPABASE_ANON_KEY = "YOUR_ANON_PUBLIC_KEY";
   ```
   Chỉ dùng anon/public key ở trình duyệt. Tuyệt đối không đưa `service_role` key lên website.
5. Tải các file lên GitHub repository.
6. Trong GitHub vào **Settings → Pages → Deploy from a branch → main → /(root) → Save**.
7. Chờ GitHub Pages xuất bản và gửi đường link `https://TEN-TAI-KHOAN.github.io/TEN-REPO/` cho bạn bè.

## Có gì trong bản đầu tiên?
- Mèo Nổ: rút bài mô phỏng.
- UNO: đánh/bốc bài bản thử nghiệm.
- Ai là gián điệp: chia vai và địa điểm bí mật.
- Truth or Dare: câu hỏi và thử thách tiếng Việt.
- Đoán từ: từ bí mật để diễn tả.
- Vẽ và đoán: bảng vẽ bằng chuột/cảm ứng trên thiết bị.

## Giới hạn cần biết
Đây là **MVP (bản thử nghiệm đầu tiên)**, chưa phải bản phát hành thương mại hoàn chỉnh. Các luật Mèo Nổ/UNO hiện là bản rút gọn, chưa triển khai đầy đủ bộ bài chính thức. Vẽ và đoán hiện chưa truyền nét vẽ realtime sang thiết bị khác. Một số hành động game hiện phù hợp để demo; trước khi mở rộng nên bổ sung xác thực người chơi, kiểm tra quyền chủ phòng, giới hạn tần suất, dọn phòng cũ và kiểm thử nhiều thiết bị.

## Cấu trúc
- `index.html` — khung trang
- `style.css` — giao diện responsive
- `app.js` — logic frontend và kết nối Supabase
- `supabase.sql` — bảng/phân quyền demo
