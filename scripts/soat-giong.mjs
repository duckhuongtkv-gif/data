// Soát bài trước khi đăng. Lỗi thì thoát mã 1 (GitHub Action content-check đỏ).
//   node scripts/soat-giong.mjs                    -> soát mọi bài trong content/bai
//   node scripts/soat-giong.mjs content/bai/x.md   -> soát bài chỉ định
// Luật soát:
//  - Đủ frontmatter: title, description, slug, publishAt, chuyenMuc.
//  - publishAt đúng khung 08:00 hoặc 19:00 giờ VN, có múi giờ +07:00; không hai bài trùng khung, không trùng slug.
//  - Độ dài 800–1.400 từ (mục tiêu khoảng 1.000).
//  - Có mục hỏi đáp (## Câu hỏi thường gặp) và ít nhất 2 link nội bộ.
//  - Không chữ cấm (lấy từ content/kb/thuong-hieu.json).
//  - Số liệu: số không có trong facts.md thì câu chứa nó phải có link nguồn http(s).
//  - Có ảnh thì phải ghi nguồn ảnh (anhNguon). Không ảnh AI.
import path from 'node:path';
import { ROOT, docTatCaBai, docJson, docText, demTu, gioVN, KHUNG_GIO } from './lib.mjs';

const th = docJson('content/kb/thuong-hieu.json');
const facts = docText('content/kb/facts.md');
const chuCam = th.chuCam && th.chuCam.length ? th.chuCam
  : ['số 1', 'số một', 'hàng đầu', 'duy nhất', 'tốt nhất', 'rẻ nhất', 'cam kết 100%', 'đảm bảo 100%'];
// "nhất" đứng riêng cũng bị cấm, trừ các từ ghép thường dùng
const NHAT_CHO_PHEP = /(thống|đồng|hợp|duy)\s+nhất|nhất\s+(định|trí|quán|là khi)/giu;

const soFacts = new Set((facts.match(/\d[\d.,]*/g) || []).map(chuanSo));
function chuanSo(s) { return s.replace(/[.,](?=\d{3}\b)/g, '').replace(/[.,]$/, ''); }

const BAT_BUOC = ['title', 'description', 'slug', 'publishAt', 'chuyenMuc'];
const tatCa = docTatCaBai();
const chiDinh = process.argv.slice(2).filter(a => a.endsWith('.md')).map(a => path.resolve(ROOT, a));
const canSoat = chiDinh.length ? tatCa.filter(b => chiDinh.includes(b.file)) : tatCa;

let tongLoi = 0;
for (const b of canSoat) {
  const loi = [];
  const canhBao = [];
  const m = b.meta;

  for (const k of BAT_BUOC) if (!m[k]) loi.push(`thiếu frontmatter "${k}"`);
  if (m.slug && !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(m.slug)) loi.push('slug chỉ gồm chữ thường không dấu, số và gạch nối');
  if (m.description && (m.description.length < 70 || m.description.length > 170)) canhBao.push(`description dài ${m.description.length} ký tự (nên 70–170)`);

  if (m.publishAt) {
    if (!b.publishAt) loi.push('publishAt không đọc được');
    else {
      if (!/\+07:00$/.test(m.publishAt)) loi.push('publishAt phải ghi múi giờ +07:00');
      const g = gioVN(b.publishAt);
      if (!KHUNG_GIO.includes(g.gio) || g.phut !== 0) loi.push('publishAt phải đúng 08:00 hoặc 19:00 giờ VN');
      const trung = tatCa.filter(x => x !== b && x.publishAt && x.publishAt.getTime() === b.publishAt.getTime());
      if (trung.length) loi.push(`trùng khung giờ với ${trung.map(x => x.ten).join(', ')}`);
    }
  }
  const trungSlug = tatCa.filter(x => x !== b && x.slug === b.slug);
  if (trungSlug.length) loi.push(`trùng slug với ${trungSlug.map(x => x.ten).join(', ')}`);

  const soTu = demTu(b.body);
  if (soTu < 800 || soTu > 1400) loi.push(`dài ${soTu} từ (cần 800–1.400)`);

  if (!/^#{2,3}\s+.*(câu hỏi thường gặp|hỏi đáp|faq)/imu.test(b.body)) loi.push('thiếu mục "## Câu hỏi thường gặp"');

  const linkNoiBo = (b.body.match(/\]\((\/[^)\s]*)\)/g) || []).length;
  if (linkNoiBo < 2) loi.push(`chỉ có ${linkNoiBo} link nội bộ (cần ít nhất 2, dạng [chữ](/duong-dan))`);

  const thuong = (b.body + '\n' + (m.title || '') + '\n' + (m.description || '')).toLowerCase();
  for (const c of chuCam) if (thuong.includes(c.toLowerCase())) loi.push(`chữ cấm: "${c}"`);
  const boQua = thuong.replace(NHAT_CHO_PHEP, '');
  if (/(^|[^\p{L}])nhất([^\p{L}]|$)/u.test(boQua)) loi.push('chữ cấm: "nhất" (so sánh tuyệt đối)');

  // Số liệu: tách câu, câu có số lạ thì phải có link http trong câu
  const cau = b.body.replace(/^#.*$/gm, '').split(/(?<=[.!?])\s+|\n+/);
  for (const c of cau) {
    const so = (c.replace(/\]\([^)]*\)/g, ']').match(/\d[\d.,]*%?/g) || [])
      .map(s => chuanSo(s.replace('%', '')))
      .filter(s => s && !(Number(s) >= 0 && Number(s) <= 12 && /^\d+$/.test(s)) && !soFacts.has(s));
    if (so.length && !/\]\(https?:\/\//.test(c)) {
      loi.push(`số không có trong facts.md và thiếu link nguồn trong câu: ${so.join(', ')} → "${c.trim().slice(0, 90)}"`);
    }
  }

  const coAnhNgoai = /!\[[^\]]*\]\(https?:\/\//.test(b.body);
  if (m.anh && !m.anhNguon) loi.push('có ảnh nhưng thiếu anhNguon (nguồn ảnh)');
  if (coAnhNgoai) loi.push('ảnh trong bài phải tải về anh/ và ghi nguồn, không nhúng link ngoài');
  if (/(midjourney|dall-?e|stable diffusion|ảnh ai|ai generated)/i.test(JSON.stringify(m))) loi.push('không dùng ảnh AI');

  tongLoi += loi.length;
  const dau = loi.length ? 'LỖI ' : 'ĐẠT ';
  console.log(`${dau} ${b.ten} (${soTu} từ, ${linkNoiBo} link nội bộ)`);
  for (const l of loi) console.log(`   - ${l}`);
  for (const c of canhBao) console.log(`   ~ ${c}`);
}

if (!canSoat.length) console.log('Chưa có bài nào trong content/bai.');
console.log(tongLoi ? `\n${tongLoi} lỗi. Sửa rồi chạy lại.` : '\nTất cả bài đạt.');
process.exit(tongLoi ? 1 : 0);
