// Hàm dùng chung cho build, đếm kho, soát giọng. Không cần thư viện ngoài (Node 18+).
import fs from 'node:fs';
import path from 'node:path';

export const ROOT = process.cwd();
export const THU_MUC_BAI = path.join(ROOT, 'content', 'bai');

export function docJson(p, macDinh = {}) {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')); } catch { return macDinh; }
}

export function docText(p) {
  try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch { return ''; }
}

// Tách frontmatter dạng:
// ---
// title: ...
// publishAt: 2026-12-06T08:00:00+07:00
// ---
export function tachFrontmatter(raw) {
  const m = raw.replace(/^﻿/, '').match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const dong of m[1].split(/\r?\n/)) {
    const i = dong.indexOf(':');
    if (i < 1) continue;
    const k = dong.slice(0, i).trim();
    let v = dong.slice(i + 1).trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    meta[k] = v;
  }
  return { meta, body: m[2] };
}

export function docTatCaBai() {
  if (!fs.existsSync(THU_MUC_BAI)) return [];
  return fs.readdirSync(THU_MUC_BAI)
    .filter(f => f.endsWith('.md'))
    .map(f => {
      const file = path.join(THU_MUC_BAI, f);
      const { meta, body } = tachFrontmatter(fs.readFileSync(file, 'utf8'));
      const slug = meta.slug || f.replace(/\.md$/, '');
      const t = Date.parse(meta.publishAt || '');
      return { file, ten: f, slug, meta, body, publishAt: isNaN(t) ? null : new Date(t) };
    });
}

export function bayGio() {
  return process.env.NOW ? new Date(process.env.NOW) : new Date();
}

export function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function inline(s) {
  let t = escapeHtml(s);
  t = t.replace(/`([^`]+)`/g, '<code>$1</code>');
  t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, href) => {
    const ngoai = /^https?:\/\//.test(href);
    return `<a href="${href}"${ngoai ? ' target="_blank" rel="noopener"' : ''}>${a}</a>`;
  });
  t = t.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  t = t.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
  return t;
}

// Markdown tối giản: tiêu đề, đoạn, danh sách, trích dẫn, ảnh, liên kết, in đậm.
export function markdownSangHtml(md) {
  const dong = md.replace(/\r/g, '').split('\n');
  const out = [];
  let doan = [];
  let ds = null; // 'ul' | 'ol'
  const dongDoan = () => { if (doan.length) { out.push(`<p>${inline(doan.join(' '))}</p>`); doan = []; } };
  const dongDs = () => { if (ds) { out.push(`</${ds}>`); ds = null; } };
  for (const l of dong) {
    const s = l.trim();
    let m;
    if (!s) { dongDoan(); dongDs(); continue; }
    if ((m = s.match(/^(#{2,4})\s+(.*)$/))) {
      dongDoan(); dongDs();
      const n = m[1].length;
      const id = m[2].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      out.push(`<h${n} id="${id}">${inline(m[2])}</h${n}>`);
      continue;
    }
    if ((m = s.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) {
      dongDoan(); dongDs();
      out.push(`<figure><img src="${m[2]}" alt="${escapeHtml(m[1])}" loading="lazy"></figure>`);
      continue;
    }
    if ((m = s.match(/^[-*]\s+(.*)$/)) || (m = s.match(/^\d+[.)]\s+(.*)$/))) {
      dongDoan();
      const loai = /^\d/.test(s) ? 'ol' : 'ul';
      if (ds !== loai) { dongDs(); out.push(`<${loai}>`); ds = loai; }
      out.push(`<li>${inline(m[1])}</li>`);
      continue;
    }
    if ((m = s.match(/^>\s?(.*)$/))) {
      dongDoan(); dongDs();
      out.push(`<blockquote>${inline(m[1])}</blockquote>`);
      continue;
    }
    if (s.startsWith('# ')) continue; // tiêu đề H1 lấy từ frontmatter
    dongDs();
    doan.push(s);
  }
  dongDoan(); dongDs();
  return out.join('\n');
}

export function chuThuan(md) {
  return md.replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`|-]/g, ' ');
}

export function demTu(md) {
  return chuThuan(md).split(/\s+/).filter(Boolean).length;
}

// Ngày giờ theo giờ Việt Nam (UTC+7)
export function gioVN(d) {
  const v = new Date(d.getTime() + 7 * 3600e3);
  return { nam: v.getUTCFullYear(), thang: v.getUTCMonth() + 1, ngay: v.getUTCDate(), gio: v.getUTCHours(), phut: v.getUTCMinutes() };
}

export function dinhDangNgay(d) {
  const g = gioVN(d);
  return `${String(g.ngay).padStart(2, '0')}/${String(g.thang).padStart(2, '0')}/${g.nam}`;
}

export const KHUNG_GIO = [8, 19]; // 08:00 và 19:00 giờ VN
