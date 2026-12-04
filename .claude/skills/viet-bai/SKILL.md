---
name: viet-bai
description: Viết một bài Kiến thức cho website DAKOTA VINA từ một đề trong content/queue.md, cho đúng một khung giờ đăng, qua đủ 4 cửa kiểm duyệt. Dùng khi Routine "web" thấy khung thiếu, hoặc khi được nhờ viết bài.
---

# Viết bài Kiến thức

Đầu vào: một đề trong `content/queue.md` và một khung `publishAt` còn trống (lấy từ `node scripts/dem-kho.mjs --json`).

## 1. Chuẩn bị
- Đọc `CLAUDE.md` (phần Luật nội dung), `content/kb/facts.md`, `content/kb/thuong-hieu.json`, 20 dòng cuối `content/hoc/so-hoc.md`.
- Xem danh sách bài đã có trong `content/bai/` để chọn 2 link nội bộ và tránh trùng ý.

## 2. Tìm nguồn
- Số và khẳng định về DAKOTA VINA: chỉ từ `facts.md`.
- Số ngoài ngành: tìm nguồn gốc (văn bản luật, tiêu chuẩn, trang nhà sản xuất, cơ quan nhà nước). Ghi link vào ngay câu chứa số.
- Không tìm được nguồn thì bỏ số đó, viết theo cách khác.

## 3. Viết
File `content/bai/<slug>.md`:

```markdown
---
title: Tiêu đề rõ, có từ khóa, dưới 70 ký tự
description: Một câu 70–170 ký tự nói bài giúp người đọc làm được gì.
slug: chu-thuong-khong-dau
publishAt: 2026-12-06T08:00:00+07:00
chuyenMuc: Bảo hộ lao động
anh: /anh/bao-ho-lao-dong.jpg
anhAlt: Mô tả ảnh
anhNguon: Ảnh sản phẩm DAKOTA VINA
---

Mở bài 2–3 câu: nói thẳng vấn đề của người mua vật tư ở nhà máy.

## Ý chính 1
...

## Câu hỏi thường gặp

### Câu hỏi 1?
Trả lời ngắn.

### Câu hỏi 2?
...
```

- Khoảng 1.000 từ. Câu ngắn. Tiếng Việt có dấu. Xưng hô theo `thuong-hieu.json`.
- Ít nhất 2 link nội bộ: `[nhóm sản phẩm](/#san-pham)`, `[liên hệ](/#lien-he)`, hoặc `/kien-thuc/<slug>/` của bài đã đăng.
- Mục Câu hỏi thường gặp 3–5 câu.
- Kết bài: mời gửi danh sách vật tư qua Zalo 0935 127 685. Không hứa giá rẻ, không hứa giao trong X giờ nếu facts không có.

## 4. Bốn cửa kiểm duyệt
Gọi agent theo thứ tự, mỗi agent chỉ nhận đường dẫn file bài và các file kb:
1. `kiem-chung-nguon` → sửa mọi chỗ bị gắn cờ.
2. `giam-khao` hai lần, hai agent riêng, không đưa điểm lần này cho lần kia. Trung bình ≥ 9.
3. `doc-gia-thu`.
4. `kiem-duyet-thuong-hieu`.

Có cửa không đạt thì sửa và chạy lại từ cửa đó. Tối đa 3 vòng sửa cho cả bài. Hết 3 vòng chưa đạt: xóa file bài, đánh dấu đề `[BỎ]` trong `queue.md` kèm lý do, để trống khung.

## 5. Soát máy
`node scripts/soat-giong.mjs content/bai/<slug>.md` phải ĐẠT. Rồi `node scripts/build.mjs` chạy không lỗi.

## 6. Ghi lại
- Đánh dấu đề `[XONG <slug>]` trong `queue.md`.
- Ghi điểm 2 giám khảo, số vòng sửa, bài học vào `content/hoc/so-hoc.md`.
