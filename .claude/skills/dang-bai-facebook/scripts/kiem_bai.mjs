// Soát một bài đăng Facebook DAKOTA VINA. Bản Node của kiem_bai.py (khóa học Buổi 4),
// thêm chữ cấm từ content/kb/thuong-hieu.json và kiểm số Zalo 0935 127 685.
//   node .claude/skills/dang-bai-facebook/scripts/kiem_bai.mjs bai.txt
// In ĐẠT / LỖI / XEM LẠI từng dòng. Mã thoát 1 nếu còn LỖI.
// Chỉ bắt lỗi đếm được. Sự thật và giọng văn vẫn phải soát theo SKILL.md.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const DAI_TOI_DA = 1200, CAU_MO_TOI_DA = 140, EMOJI_TOI_DA = 2, HASHTAG_TOI_DA = 3;
const SO_ZALO = '0935127685';

// Ranh giới từ cho tiếng Việt (\b của JS không hiểu chữ có dấu)
const T = '(?<![\\p{L}\\p{N}])', S = '(?![\\p{L}\\p{N}])';
const re = (p, f = 'giu') => new RegExp(p.replace(/\\b/g, '§').replace(/^§/, T).replace(/§$/, S).replace(/§/g, ''), f);

const XIN_TUONG_TAC = [
  String.raw`\blike\s*(và|&|,)\s*share\b`, String.raw`\bthả\s+tim\b`, String.raw`\bbấm\s+like\b`, String.raw`\blike\s+(page|trang|bài)\b`,
  String.raw`\b(hãy|nhớ|đừng quên)\s+(share|chia sẻ)\b`, String.raw`\b(share|chia sẻ)\s+(ngay\s+)?bài\b`,
  String.raw`\btag\s+(ngay\s+)?(bạn|người|tên)`, String.raw`\b(comment|cmt|bình luận)\s+(ngay|bên dưới|"|số|chữ|\.)`,
  String.raw`\bđể lại\s+(bình luận|comment|cmt|số điện thoại)\b`,
].map(p => re(p));
const TUYET_DOI = [String.raw`\bsố\s*1\b`, String.raw`\bsố một\b`, String.raw`\btốt nhất\b`, String.raw`\bhàng đầu\b`, String.raw`\bduy nhất\b`,
  String.raw`\brẻ nhất\b`, String.raw`\buy tín nhất\b`, String.raw`\bnhất\s+(việt nam|thị trường|khu vực)\b`].map(p => re(p));
const TU_RONG = ['giải pháp toàn diện', 'tối ưu hóa', 'tối ưu hoá', 'nâng tầm', 'đột phá', 'hành trình',
  'trải nghiệm tuyệt vời', 'đẳng cấp', 'kiến tạo', 'đồng hành cùng', 'thời đại 4.0', 'thời đại số',
  'hãy cùng khám phá', 'không chỉ', 'siêu hot', 'cực sốc', 'không thể bỏ lỡ', 'đừng bỏ lỡ',
  'đừng ngần ngại', 'hãy để chúng tôi', 'các chuyên gia', 'đóng vai trò', 'bạn có biết'];
const DU_AM = [/^dưới đây là/m, /hy vọng bài viết/, /^chắc chắn rồi/m, /^tất nhiên/m];
const BAN_HANG = [/giỏ hàng/, /đặt hàng ngay/, /mua ngay/, /điền (form|biểu mẫu)/, /được chứng nhận rohs/];
const URL = /https?:\/\/\S+|www\.\S+/g;

function chuCamThuongHieu() {
  try {
    const p = path.join(process.cwd(), 'content', 'kb', 'thuong-hieu.json');
    return JSON.parse(fs.readFileSync(p, 'utf8')).chuCam || [];
  } catch { return []; }
}

const laEmoji = ch => { const o = ch.codePointAt(0);
  return (o >= 0x1F300 && o <= 0x1FAFF) || (o >= 0x2600 && o <= 0x27BF) || (o >= 0x1F000 && o <= 0x1F2FF)
    || (o >= 0x2B00 && o <= 0x2BFF) || [0x2705, 0x2714, 0x2B50].includes(o); };

export function soat(baiGoc) {
  const bai = baiGoc.normalize('NFC').trim();
  const kq = [];
  const thuong = bai.toLowerCase();
  const khongLink = thuong.replace(URL, '');
  const dong = bai.split(/\r?\n/).filter(d => d.trim());
  const nKyTu = [...bai].length;

  kq.push([nKyTu > 0 && nKyTu <= DAI_TOI_DA ? 'ĐẠT' : 'LỖI', 'K1', `Độ dài ${nKyTu} ký tự (tối đa ${DAI_TOI_DA})`]);

  const mo = (dong[0] || '').trim();
  if (!mo) kq.push(['LỖI', 'K2', 'Bài trống']);
  else {
    const loi = [];
    if ([...mo].length > CAU_MO_TOI_DA) loi.push(`dài ${[...mo].length} ký tự, tối đa ${CAU_MO_TOI_DA}`);
    if (mo.startsWith('#')) loi.push('mở bằng hashtag');
    if (/^(xin chào|chào|kính gửi|hello|hi)(?![\p{L}])/iu.test(mo)) loi.push('mở bằng lời chào');
    if (/^(dakota|công ty)/i.test(mo)) loi.push('mở bằng tên công ty');
    kq.push([loi.length ? 'LỖI' : 'ĐẠT', 'K2', 'Câu mở: ' + (loi.length ? loi.join('; ') : `${[...mo].length} ký tự`)]);
  }

  const choTrong = bai.match(/\[[^\]]{1,60}\]|\{\{.*?\}\}|\.{4,}|…{2,}|\bxxx\b/gi) || [];
  kq.push([choTrong.length ? 'LỖI' : 'ĐẠT', 'K3', 'Chỗ chờ điền: ' + (choTrong.length ? choTrong.slice(0, 5).join(', ') : 'không có')]);

  const xin = [...new Set(XIN_TUONG_TAC.flatMap(r => khongLink.match(r) || []))];
  kq.push([xin.length ? 'LỖI' : 'ĐẠT', 'K4', 'Xin tương tác: ' + (xin.length ? xin.join(', ') : 'không có')]);

  const td = new Set(TUYET_DOI.flatMap(r => khongLink.match(r) || []));
  for (const c of chuCamThuongHieu()) if (khongLink.includes(c.toLowerCase())) td.add(c);
  const boQua = khongLink.replace(/(thống|đồng|hợp|duy)\s+nhất|nhất\s+(định|trí|quán)/gu, '');
  if (/(?<![\p{L}])nhất(?![\p{L}])/u.test(boQua)) td.add('nhất');
  kq.push([td.size ? 'LỖI' : 'ĐẠT', 'K5', 'Chữ cấm, so sánh tuyệt đối: ' + (td.size ? [...td].join(', ') : 'không có')]);

  const tags = bai.match(/(?<![\p{L}\p{N}_])#[\p{L}\p{N}_]+/gu) || [];
  let loi = [];
  if (tags.length > HASHTAG_TOI_DA) loi.push(`${tags.length} hashtag, tối đa ${HASHTAG_TOI_DA}`);
  if (tags.length) {
    const sau = bai.slice(bai.indexOf(tags[0]));
    if (sau.replace(/(?<![\p{L}\p{N}_])#[\p{L}\p{N}_]+/gu, '').replace(URL, '').trim()) loi.push('hashtag nằm giữa bài, cần đưa xuống cuối');
  }
  kq.push([loi.length ? 'LỖI' : 'ĐẠT', 'K6', 'Hashtag: ' + (loi.length ? loi.join('; ') : `${tags.length} cái`)]);

  const emo = [...bai].filter(laEmoji);
  const dauDong = dong.filter(d => laEmoji([...d.trim()][0] || ' ')).length;
  loi = [];
  if (emo.length > EMOJI_TOI_DA) loi.push(`${emo.length} emoji, tối đa ${EMOJI_TOI_DA}`);
  if (dauDong >= 2) loi.push(`${dauDong} dòng mở bằng emoji`);
  kq.push([loi.length ? 'LỖI' : 'ĐẠT', 'K7', 'Emoji: ' + (loi.length ? loi.join('; ') : `${emo.length} cái`)]);

  const links = bai.match(URL) || [];
  loi = [];
  if (links.length > 1) loi.push(`${links.length} link, tối đa 1`);
  if (links.length) {
    if (!links[0].startsWith('https://')) loi.push('link không bắt đầu bằng https://');
    const cuoi = dong[dong.length - 1] || '';
    const cuoiLaTag = cuoi.split(/\s+/).every(t => t.startsWith('#'));
    const dongLink = cuoiLaTag && dong.length > 1 ? dong[dong.length - 2] : cuoi;
    if (!new RegExp(URL.source).test(dongLink)) loi.push('link chưa đứng ở dòng cuối');
    else if (dongLink.replace(URL, '').trim()) loi.push('dòng cuối còn chữ khác ngoài link');
  }
  kq.push([loi.length ? 'LỖI' : 'ĐẠT', 'K8', 'Link: ' + (loi.length ? loi.join('; ') : (links[0] || 'không có'))]);

  const du = DU_AM.filter(r => r.test(thuong));
  kq.push([du.length ? 'LỖI' : 'ĐẠT', 'K9', 'Dư âm chatbot: ' + (du.length ? 'có' : 'không có')]);

  const bh = BAN_HANG.filter(r => r.test(khongLink)).map(r => r.source);
  kq.push([bh.length ? 'LỖI' : 'ĐẠT', 'K10', 'Bán hàng trực tuyến, chứng nhận sai: ' + (bh.length ? bh.join(', ') : 'không có')]);

  const soDt = (bai.replace(URL, '').match(/(?:\+?84|0)(?:[\s.]?\d){9}/g) || []).map(s => s.replace(/\D/g, '').replace(/^84/, '0'));
  const saiSo = soDt.filter(s => s !== SO_ZALO);
  kq.push([saiSo.length ? 'LỖI' : 'ĐẠT', 'K11', 'Số điện thoại, Zalo: ' + (saiSo.length ? `sai ${saiSo.join(', ')} (phải là 0935 127 685)` : (soDt.length ? 'đúng' : 'không có'))]);

  const rong = TU_RONG.filter(t => khongLink.includes(t));
  kq.push([rong.length ? 'XEM LẠI' : 'ĐẠT', 'K12', 'Từ to mà rỗng: ' + (rong.length ? rong.join(', ') : 'không có')]);

  const gach = (bai.match(/[—–]/g) || []).length;
  kq.push([gach ? 'XEM LẠI' : 'ĐẠT', 'K13', `Gạch ngang dài: ${gach}`]);

  const hoa = bai.match(/(?:(?<![\p{L}])[\p{Lu}]{2,}(?![\p{L}])[ ,]*){4,}/gu);
  kq.push([hoa ? 'XEM LẠI' : 'ĐẠT', 'K14', 'Viết hoa cả cụm: ' + (hoa ? hoa[0].trim().slice(0, 40) : 'không có')]);

  const xung = ['anh chị', 'quý khách', 'quý doanh nghiệp', 'bạn', 'mọi người'].filter(x => new RegExp(`${T}${x}${S}`, 'u').test(khongLink));
  kq.push([xung.length > 1 ? 'XEM LẠI' : 'ĐẠT', 'K15', 'Xưng hô: ' + (xung.length ? xung.join(', ') : 'không gọi ai')]);
  return kq;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const bai = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : fs.readFileSync(0, 'utf8');
  const kq = soat(bai);
  for (const [muc, ma, loi] of kq) console.log(`${muc.padEnd(8)} ${ma.padEnd(4)} ${loi}`);
  const soLoi = kq.filter(k => k[0] === 'LỖI').length, soXem = kq.filter(k => k[0] === 'XEM LẠI').length;
  console.log(`\nTổng: ${kq.length - soLoi - soXem} đạt, ${soLoi} lỗi, ${soXem} cần xem lại.`);
  process.exit(soLoi ? 1 : 0);
}
