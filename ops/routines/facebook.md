# Tác vụ "Soạn nháp bài Facebook hằng tuần"

Tác vụ này cần Claude in Chrome nên phải chạy trên máy của chủ doanh nghiệp, không chạy trên cloud.

- Nơi tạo: ứng dụng Claude, mục Scheduled (tác vụ định kỳ trên máy), hoặc Claude Code trên máy có repo này.
- Lịch đề xuất: sáng thứ Hai, 07:30 giờ VN, mỗi tuần một lần.
- Điều kiện: lúc chạy, máy mở, Chrome mở và còn đăng nhập Facebook, Claude in Chrome đang bật.
- Tác vụ chỉ lưu nháp. Bài chỉ lên Trang khi chủ doanh nghiệp vào Công cụ lập kế hoạch đọc và bấm "Lên lịch".

## Câu lệnh dán vào tác vụ

Thay `[tên Trang]` bằng tên Trang Facebook thật trước khi dán.

```
Việc hằng tuần cho Trang Facebook [tên Trang] của DAKOTA VINA. Không có ai ngồi duyệt, nên chỉ lưu nháp. Không bấm "Đăng", không bấm "Lên lịch".

Làm trong repo website DAKOTA VINA (kho GitHub duckhuongtkv-gif/data, nhánh main; git pull trước). Đọc CLAUDE.md, content/kb/facts.md, content/kb/thuong-hieu.json (mục facebook), content/facebook/nhat-ky.md.

1. Nguyên liệu tuần này: 3 bài Kiến thức mới nhất đã đăng trên https://dakota-vina.vercel.app/kien-thuc/ mà chưa có trong nhat-ky.md. Chưa đủ 3 bài thì bù bằng dữ kiện trong facts.md (nhóm sản phẩm, quy trình 6 bước, tuyên bố RoHS 2.0 găng tay phủ PU sợi carbon, giờ làm việc), không trùng chủ đề đã có trong nhat-ky.md.
2. Dùng skill dang-bai-facebook soạn 3 bài, soát đủ 4 lượt, chạy node .claude/skills/dang-bai-facebook/scripts/kiem_bai.mjs cho từng bài, phải hết LỖI.
3. Dùng Claude in Chrome mở Meta Business Suite, tạo 3 bài trên Trang [tên Trang], đặt ngày giờ thứ Ba, thứ Năm, thứ Bảy của tuần này lúc 08:00, bấm "Hoàn tất sau".
4. Ghi 3 dòng vào content/facebook/nhat-ky.md (trạng thái "Bản nháp"), lưu tệp bài vào content/facebook/da-xep/. Commit chỉ thư mục content/facebook/ lên nhánh content/fb-YYYYMMDD và mở PR; không merge.
5. Báo lại: câu mở và ngày giờ của từng bản nháp, việc chủ doanh nghiệp cần làm. Bước nào không làm được thì ghi rõ lý do rồi dừng, không thử cách khác.

Không nhập mật khẩu, mã xác minh. Không nhắn tin, không trả lời bình luận. Không nêu giá. Không "nhất", "số 1", "hàng đầu", "duy nhất". Liên hệ chỉ qua Zalo, điện thoại 0935 127 685.
```

## Chạy tay (dự phòng)

Mỗi sáng thứ Hai: mở Chrome, mở Claude, dán câu lệnh trên, gửi.
