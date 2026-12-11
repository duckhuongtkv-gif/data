# Website Công ty Cổ phần Thương mại và Dịch vụ DAKOTA VINA

Kho này là website giới thiệu của Công ty Cổ phần Thương mại và Dịch vụ DAKOTA VINA. Vercel tự đưa bản mới lên mỗi khi nhánh `main` thay đổi.

## Bố cục kho

- `index.html`, `anh/`, `ho-so-nang-luc.pdf`: website, những gì khách thấy.
- `dau-vao/`: tài liệu nguồn do chủ doanh nghiệp đưa lên (hồ sơ năng lực, trang giới thiệu). Vercel không đưa thư mục này lên website.
- `content/bai/`: bài viết Markdown, mỗi bài một file, có `publishAt`.
- `content/kb/facts.md`: dữ kiện có nguồn về DAKOTA VINA. `content/kb/thuong-hieu.json`: giọng, xưng hô, chữ cấm, màu, thông tin liên hệ.
- `content/queue.md`: hàng đề chờ viết. `content/hoc/so-hoc.md`: sổ bài học sau mỗi lô.
- `scripts/`: `build.mjs` (dựng website vào `dist/`), `dem-kho.mjs` (đếm kho 3 ngày), `soat-giong.mjs` (soát bài).
- `.github/workflows/`: `content-check` (soát mỗi PR), `dang-bai` (dựng lại lúc 08:00 và 19:00 giờ VN).
- `.claude/skills/viet-bai/`, `.claude/agents/`: quy trình viết bài và các giám khảo.
- `ops/routines/web.md`: prompt dán sẵn cho Routine "web".
- `.claude/skills/dang-bai-facebook/`: soạn, soát và điền bài lên Trang Facebook bằng Claude in Chrome. `content/facebook/`: bài nháp, bài đã xếp lịch, nhật ký, bài mẫu. `ops/routines/facebook.md`: câu lệnh cho tác vụ Facebook hằng tuần (chạy trên máy, cần Chrome).

## Luật bài Facebook

- Làm theo skill `dang-bai-facebook`. Nguồn: bài Kiến thức đã đăng, `content/kb/facts.md`, hoặc lời chủ doanh nghiệp. Cùng luật số liệu, chữ cấm, ảnh như bài Kiến thức.
- Trợ lý soạn và điền sẵn, chủ doanh nghiệp duyệt rồi mới đăng. Chạy tự động thì chỉ lưu nháp ("Hoàn tất sau"), không bấm "Đăng" hay "Lên lịch".
- Không nhập mật khẩu, mã xác minh; không nhắn tin, không trả lời bình luận thay chủ doanh nghiệp.
- PR nhánh `content/fb-*` không tự merge.

## Khi được nhờ sửa website

- Có skill dung-website thì làm theo skill đó.
- Chỉ sửa đúng chỗ được nhờ, các phần khác giữ nguyên.
- Thông tin chỉ lấy từ `dau-vao/` và lời chủ doanh nghiệp nói trong phiên làm việc. Không thêm con số, tên khách hàng, lời khen, lời hứa.
- Không thêm giỏ hàng, nút đặt hàng, biểu mẫu thu thông tin. Khách liên hệ qua Zalo và điện thoại.
- Không dùng "nhất", "số 1", "hàng đầu", "duy nhất".
- Số Zalo và điện thoại trên mọi nút: 0935 127 685.
- Sửa xong chạy chương trình kiểm tra của skill, rồi đẩy lên một nhánh riêng. Chủ doanh nghiệp xem, bấm Create PR và Merge thì bản mới mới lên website.
- Viết tiếng Việt có dấu, câu ngắn.

## Luật nội dung (bài Kiến thức)

### Số liệu
- Số về DAKOTA VINA (năm thành lập, nhóm sản phẩm, giá, chứng nhận, giờ làm việc...) chỉ lấy từ `content/kb/facts.md`. Không có trong facts thì không viết.
- Số ngoài ngành (luật, tiêu chuẩn, thống kê) phải có link nguồn ngay trong câu chứa số.
- Không bịa: không tên khách hàng, không lời khen, không trích dẫn, không con số ước đoán.

### Nhịp đăng
- 2 bài web mỗi ngày, khung 08:00 và 19:00 giờ VN (`publishAt: YYYY-MM-DDT08:00:00+07:00` hoặc `T19:00:00+07:00`).
- Mỗi bài khoảng 1.000 từ (soát giọng chấp nhận 800–1.400), có mục `## Câu hỏi thường gặp` và ít nhất 2 link nội bộ (về `/#san-pham`, `/#lien-he`, hoặc bài `/kien-thuc/<slug>/` đã đăng).

### Cửa kiểm duyệt (bắt buộc, theo thứ tự)
Mỗi bài qua 4 cửa, dùng các agent trong `.claude/agents/`:
1. `kiem-chung-nguon`: mọi số và khẳng định có nguồn hợp lệ.
2. `giam-khao`: gọi 2 lần, độc lập, không cho lần sau thấy điểm lần trước. Trung bình 2 điểm phải ≥ 9/10.
3. `doc-gia-thu`: đóng vai người mua vật tư ở nhà máy, đọc xong có làm theo được không.
4. `kiem-duyet-thuong-hieu`: giọng, xưng hô, chữ cấm, luật quảng cáo.

Tối đa 3 vòng sửa. Sau 3 vòng chưa đạt thì bỏ đề (ghi lý do vào `content/queue.md` và `content/hoc/so-hoc.md`), để trống khung đó. Không hạ chuẩn để lấp khung.

### Tự đăng
- Bài nội dung đi nhánh `content/lo-YYYYMMDD`, mở PR vào `main`.
- Chỉ tự merge PR nội dung (nhánh `content/lo-*`, chỉ đổi file trong `content/` và `anh/`), kiểu rebase, khi `content-check` xanh. Không chờ duyệt.
- Merge xong: so sha của deploy production trên Vercel với sha `main`. Khác thì deploy production bằng connector Vercel, chờ tới READY.
- PR sửa code, skill, `CLAUDE.md`, workflow, `scripts/`: không tự merge, để chủ doanh nghiệp duyệt.

### Ảnh
- Không dùng ảnh AI giả ảnh chụp. Không tự vẽ logo.
- Ưu tiên ảnh thật trong `anh/`. Ảnh stock phải miễn phí dùng thương mại (ví dụ Unsplash, Pexels), tải về `anh/kien-thuc/`, dưới 500 KB, ghi nguồn ở `anhNguon` (tên tác giả, trang, link).

### Mỗi lượt chạy
- Chạy `node scripts/dem-kho.mjs` trước. Thiếu khung nào thì ghi rõ khung thiếu ở đầu báo cáo.
- Mỗi lô ghi bài học vào `content/hoc/so-hoc.md`: đề nào qua, đề nào bỏ, giám khảo chê gì, lần sau làm khác gì.

### Bí mật
- Token, khóa chỉ đọc từ biến môi trường (`GH_TOKEN`, `VERCEL_TOKEN`...) hoặc secret của GitHub. Không ghi vào repo, không in ra báo cáo.
