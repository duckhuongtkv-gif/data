# Routine "web"

- Lịch: 01:15 hằng ngày, giờ Việt Nam (cron `15 1 * * *`, múi giờ Asia/Ho_Chi_Minh; nếu chỉ chọn được UTC thì `15 18 * * *`).
- Kho: repo GitHub của website DAKOTA VINA, nhánh `main`.
- Connector cần bật: GitHub, Vercel.
- Biến môi trường: `GH_TOKEN` (quyền repo, pull request). Không dán token vào prompt.

## Prompt dán vào Routine

```
Bạn chạy lượt nội dung hằng ngày cho website DAKOTA VINA. Làm theo CLAUDE.md của repo, không hỏi lại.

1. git checkout main && git pull. Đọc CLAUDE.md, content/kb/facts.md, content/kb/thuong-hieu.json, 20 dòng cuối content/hoc/so-hoc.md.

2. Chạy: node scripts/dem-kho.mjs --json
   Ghi lại danh sách khung thiếu trong 72 giờ tới. Không thiếu khung nào thì nhảy tới bước 6.

3. Tạo nhánh content/lo-YYYYMMDD (ngày hôm nay, giờ VN).
   Với từng khung thiếu, theo thứ tự thời gian:
   - Lấy đề đầu tiên chưa đánh dấu trong content/queue.md.
   - Làm theo skill .claude/skills/viet-bai: tìm nguồn, viết, qua 4 cửa
     (kiem-chung-nguon; giam-khao gọi 2 lần độc lập, trung bình >= 9; doc-gia-thu; kiem-duyet-thuong-hieu).
   - Tối đa 3 vòng sửa. Không đạt thì bỏ đề, đánh dấu [BỎ] kèm lý do, để trống khung, sang khung kế.
   - Hàng đề còn dưới 5 đề thì thêm đề mới vào cuối queue.md, bám nhóm sản phẩm trong facts.md.

4. Chạy node scripts/soat-giong.mjs và node scripts/build.mjs. Phải xanh.
   Ghi mục "Lô YYYY-MM-DD" vào content/hoc/so-hoc.md.
   Commit chỉ các file trong content/ và anh/. Push nhánh. Mở PR vào main, tiêu đề "Nội dung: lô YYYY-MM-DD".

5. Chờ check content-check của PR. Xanh thì:
     gh pr merge <số PR> --rebase --delete-branch
   Đỏ thì đọc log, sửa trong nhánh, push lại, tối đa 2 lần; vẫn đỏ thì để PR mở và ghi vào báo cáo.
   Chỉ tự merge PR nhánh content/lo-* chỉ đổi content/ và anh/. PR nào đụng code, skill, CLAUDE.md, workflow: không merge.

6. Lấy sha mới nhất của main (git rev-parse origin/main).
   Dùng connector Vercel: list_deployments cho project dakota-vina, target production, lấy bản mới nhất và sha của nó (meta.githubCommitSha).
   Khác sha main thì tạo deploy production từ main bằng connector Vercel, rồi get_deployment tới khi READY (hoặc ERROR thì ghi lỗi).

7. Báo cáo ngắn, theo thứ tự:
   - Dòng đầu: "Khung thiếu: ..." (sau lô này, trong 72 giờ tới) hoặc "Kho đủ 3 ngày".
   - Bài đã viết: slug, khung, điểm 2 giám khảo, số vòng sửa.
   - Đề bỏ và lý do.
   - PR: link, đã merge chưa.
   - Vercel: sha production, trạng thái.
   Không in token, khóa.
```
