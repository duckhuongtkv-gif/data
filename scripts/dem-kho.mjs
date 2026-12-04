// Đếm kho bài cho 3 ngày tới (72 giờ). Mỗi ngày có 2 khung: 08:00 và 19:00 giờ VN.
// In khung nào đã có bài, khung nào còn trống.
//   node scripts/dem-kho.mjs            -> in bảng
//   node scripts/dem-kho.mjs --json     -> in JSON (cho Routine đọc)
// Đặt giờ thử: NOW=2026-12-05T01:15:00+07:00 node scripts/dem-kho.mjs
import { docTatCaBai, bayGio, KHUNG_GIO } from './lib.mjs';

const now = bayGio();
const het = new Date(now.getTime() + 72 * 3600e3);

// Liệt kê các khung từ bây giờ tới 72 giờ sau
const khung = [];
const vnHomNay = new Date(now.getTime() + 7 * 3600e3);
for (let d = 0; d <= 3; d++) {
  for (const gio of KHUNG_GIO) {
    const t = new Date(Date.UTC(vnHomNay.getUTCFullYear(), vnHomNay.getUTCMonth(), vnHomNay.getUTCDate() + d, gio - 7, 0, 0));
    if (t > now && t <= het) khung.push(t);
  }
}

const bai = docTatCaBai().filter(b => b.publishAt);
const ketQua = khung.map(t => {
  const trung = bai.filter(b => b.publishAt.getTime() === t.getTime());
  const vn = new Date(t.getTime() + 7 * 3600e3);
  const nhan = `${vn.getUTCFullYear()}-${String(vn.getUTCMonth() + 1).padStart(2, '0')}-${String(vn.getUTCDate()).padStart(2, '0')} ${String(vn.getUTCHours()).padStart(2, '0')}:00`;
  return { khung: nhan, publishAt: `${nhan.replace(' ', 'T')}:00+07:00`, bai: trung.map(b => b.ten), trong: trung.length === 0, trungNhau: trung.length > 1 };
});

const thieu = ketQua.filter(k => k.trong);
if (process.argv.includes('--json')) {
  console.log(JSON.stringify({ bayGio: now.toISOString(), tongKhung: ketQua.length, thieu: thieu.length, khung: ketQua }, null, 2));
} else {
  console.log(`Kho 72 giờ tới (tính từ ${now.toISOString()}): ${ketQua.length - thieu.length}/${ketQua.length} khung đã có bài.`);
  for (const k of ketQua) {
    console.log(`${k.trong ? 'THIẾU' : (k.trungNhau ? 'TRÙNG' : 'đủ   ')}  ${k.khung}  ${k.bai.join(', ')}`);
  }
  if (thieu.length) console.log(`\nKhung thiếu: ${thieu.map(k => k.khung).join('; ')}`);
}
