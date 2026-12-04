// Dựng website vào dist/: trang chủ, /kien-thuc, từng bài đã tới giờ đăng, sitemap.xml, robots.txt.
// Bài có publishAt trong tương lai KHÔNG được dựng. Vercel chạy lệnh này mỗi lần deploy;
// GitHub Action "dang-bai" gọi Deploy Hook lúc 08:00 và 19:00 giờ VN để bài mới hiện đúng giờ.
// Thử trước một thời điểm:  NOW=2026-12-06T08:01:00+07:00 node scripts/build.mjs
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, docJson, docTatCaBai, bayGio, escapeHtml, markdownSangHtml, dinhDangNgay, demTu } from './lib.mjs';

const DIST = path.join(ROOT, 'dist');
const th = docJson('content/kb/thuong-hieu.json');
const SITE = (process.env.SITE_URL || th.diaChiWeb || '').replace(/\/$/, '');
const TEN = th.tenThuongGoi || 'DAKOTA VINA';
const TEN_DAY_DU = th.tenDayDu || TEN;

fs.rmSync(DIST, { recursive: true, force: true });
fs.mkdirSync(DIST, { recursive: true });

// 1. Chép phần tĩnh của website
const CHEP = ['index.html', 'anh', 'ho-so-nang-luc.pdf', 'favicon.ico'];
for (const p of CHEP) {
  const src = path.join(ROOT, p);
  if (fs.existsSync(src)) fs.cpSync(src, path.join(DIST, p), { recursive: true });
}

// 2. Bài đã tới giờ
const now = bayGio();
const tatCa = docTatCaBai();
const daDang = tatCa
  .filter(b => b.publishAt && b.publishAt <= now && b.meta.trangThai !== 'nhap')
  .sort((a, b) => b.publishAt - a.publishAt);

// 3. Khung trang dùng lại CSS của trang chủ
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = (indexHtml.match(/<style>([\s\S]*?)<\/style>/) || [, ''])[1];
const cssBai = `
.bai{max-width:760px;margin:0 auto;padding:40px 20px 64px}
.bai h1{font-size:36px;margin:8px 0 10px}
.bai .ngay{color:var(--phu);font-size:15px;margin:0 0 24px}
.bai h2{font-size:26px;margin:36px 0 12px}
.bai h3{font-size:20px;margin:26px 0 8px;color:var(--mau-dam)}
.bai p,.bai li{color:#24324a}
.bai figure{margin:24px 0}.bai figure img{border-radius:12px;width:100%}
.bai .nguon-anh{font-size:13.5px;color:var(--phu);margin-top:-14px}
.bai blockquote{margin:18px 0;color:var(--phu)}
.ds-bai{display:grid;gap:14px}
.ds-bai a{display:block;text-decoration:none;color:inherit}
.ds-bai .the:hover{border-color:var(--mau)}
.ds-bai time{font-size:14px;color:var(--phu)}
.cta-bai{background:var(--mau-nhat);border-radius:var(--r);padding:22px;margin-top:36px}
`;

const zaloSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/></svg>';
const soZalo = (th.soZalo || '0935127685').replace(/\D/g, '');

function trang({ title, description, canonical, body, jsonLd }) {
  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="icon" href="/anh/logo.jpg">
${SITE ? `<link rel="canonical" href="${SITE}${canonical}">\n<meta property="og:url" content="${SITE}${canonical}">` : ''}
<meta property="og:title" content="${escapeHtml(title)}">
<meta property="og:description" content="${escapeHtml(description)}">
<meta property="og:type" content="article">
<meta property="og:locale" content="vi_VN">
<meta property="og:site_name" content="${escapeHtml(TEN)}">
${jsonLd ? `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script>` : ''}
<style>${css}${cssBai}</style>
</head>
<body>
<header class="dau">
  <div class="khung">
    <a class="thuong-hieu" href="/"><img src="/anh/logo.jpg" alt="Logo ${escapeHtml(TEN)}">${escapeHtml(TEN)}</a>
    <nav class="menu">
      <a href="/#san-pham">Sản phẩm</a>
      <a href="/kien-thuc/">Kiến thức</a>
      <a href="/#ve-chung-toi">Về chúng tôi</a>
    </nav>
    <a class="nut nut-chinh" href="/#lien-he">Liên hệ</a>
  </div>
</header>
<main>
${body}
</main>
<footer>
  <div class="khung">
    <p><b>${escapeHtml(TEN_DAY_DU)}</b></p>
    ${th.diaChiDangKy ? `<p>Địa chỉ đăng ký: ${escapeHtml(th.diaChiDangKy)}</p>` : ''}
    ${th.vanPhong ? `<p>Văn phòng giao dịch: ${escapeHtml(th.vanPhong)}</p>` : ''}
    <p>Điện thoại, Zalo: ${escapeHtml(th.soZaloHienThi || '0935 127 685')}${th.email ? ' · Email: ' + escapeHtml(th.email) : ''}</p>
    <p>Bản quyền thuộc về ${escapeHtml(TEN_DAY_DU)} © ${now.getUTCFullYear()}.</p>
  </div>
</footer>
<a class="zalo-noi" href="https://zalo.me/${soZalo}" target="_blank" rel="noopener" aria-label="Nhắn Zalo">${zaloSvg}Zalo</a>
</body>
</html>
`;
}

// 4. Từng bài
for (const b of daDang) {
  const m = b.meta;
  const anh = m.anh ? `<figure><img src="${escapeHtml(m.anh)}" alt="${escapeHtml(m.anhAlt || m.title)}"></figure>${m.anhNguon ? `<p class="nguon-anh">Ảnh: ${escapeHtml(m.anhNguon)}</p>` : ''}` : '';
  const body = `<article class="bai">
  <span class="nhan-muc">${escapeHtml(m.chuyenMuc || 'Kiến thức sản xuất')}</span>
  <h1>${escapeHtml(m.title)}</h1>
  <p class="ngay"><time datetime="${b.publishAt.toISOString()}">${dinhDangNgay(b.publishAt)}</time> · ${Math.max(1, Math.round(demTu(b.body) / 220))} phút đọc</p>
  ${anh}
  ${markdownSangHtml(b.body)}
  <div class="cta-bai">
    <h3 style="margin-top:0">Cần vật tư cho nhà máy?</h3>
    <p>Gửi danh sách vật tư, mã hàng hoặc ảnh mẫu qua Zalo để ${escapeHtml(TEN)} tư vấn và báo giá.</p>
    <p><a class="nut nut-chinh" href="https://zalo.me/${soZalo}" target="_blank" rel="noopener">${zaloSvg}Nhắn Zalo</a></p>
  </div>
</article>`;
  const jsonLd = {
    '@context': 'https://schema.org', '@type': 'Article', headline: m.title, description: m.description,
    datePublished: b.publishAt.toISOString(), inLanguage: 'vi',
    author: { '@type': 'Organization', name: TEN_DAY_DU }, publisher: { '@type': 'Organization', name: TEN_DAY_DU },
  };
  const dir = path.join(DIST, 'kien-thuc', b.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'index.html'), trang({
    title: `${m.title} – ${TEN}`, description: m.description || '', canonical: `/kien-thuc/${b.slug}/`, body, jsonLd,
  }));
}

// 5. Trang danh sách /kien-thuc
const dsHtml = daDang.map(b => `<a href="/kien-thuc/${b.slug}/"><div class="the"><time>${dinhDangNgay(b.publishAt)}</time><h3>${escapeHtml(b.meta.title)}</h3><p>${escapeHtml(b.meta.description || '')}</p></div></a>`).join('\n');
fs.mkdirSync(path.join(DIST, 'kien-thuc'), { recursive: true });
fs.writeFileSync(path.join(DIST, 'kien-thuc', 'index.html'), trang({
  title: `Kiến thức sản xuất – ${TEN}`,
  description: `Bài viết về vật tư, bảo hộ lao động, đóng gói và vận hành nhà máy từ ${TEN}.`,
  canonical: '/kien-thuc/',
  body: `<section><div class="khung"><span class="nhan-muc">Kiến thức sản xuất</span><h2>Bài viết cho người làm nhà máy</h2><div class="ds-bai">${dsHtml}</div></div></section>`,
}));

// 6. Trang chủ: thêm mục "Kiến thức" vào menu khi đã có bài
const index2 = indexHtml.replace('<!--menu-kien-thuc-->', daDang.length ? '<a href="/kien-thuc/">Kiến thức</a>' : '');
fs.writeFileSync(path.join(DIST, 'index.html'), index2);

// 7. sitemap.xml, robots.txt
if (SITE) {
  const urls = [
    { loc: `${SITE}/`, lastmod: now.toISOString().slice(0, 10) },
    ...(daDang.length ? [{ loc: `${SITE}/kien-thuc/`, lastmod: daDang[0].publishAt.toISOString().slice(0, 10) }] : []),
    ...daDang.map(b => ({ loc: `${SITE}/kien-thuc/${b.slug}/`, lastmod: b.publishAt.toISOString().slice(0, 10) })),
  ];
  fs.writeFileSync(path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${u.lastmod}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  fs.writeFileSync(path.join(DIST, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
} else {
  fs.writeFileSync(path.join(DIST, 'robots.txt'), 'User-agent: *\nAllow: /\n');
}

const choDang = tatCa.filter(b => b.publishAt && b.publishAt > now).length;
console.log(`Đã dựng dist/: ${daDang.length} bài đã đăng, ${choDang} bài đang chờ giờ đăng.`);
