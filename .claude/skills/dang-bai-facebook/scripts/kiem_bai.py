#!/usr/bin/env python3
"""Soát một bài đăng Facebook theo các quy ước đếm được của skill dang-bai-facebook.

Cách dùng:
    python kiem_bai.py bai.txt
    python kiem_bai.py < bai.txt

In ra từng dòng ĐẠT / LỖI / XEM LẠI. Mã thoát 1 nếu còn LỖI.
Chương trình chỉ bắt lỗi đếm được. Sự thật và giọng văn vẫn phải soát theo SKILL.md.
"""
import re
import sys
import unicodedata

DAI_TOI_DA = 1200
CAU_MO_TOI_DA = 140
EMOJI_TOI_DA = 2
HASHTAG_TOI_DA = 3

XIN_TUONG_TAC = [
    r"\blike\s*(và|&|,)\s*share\b", r"\bthả\s+tim\b", r"\bbấm\s+like\b", r"\blike\s+(page|trang|bài)\b",
    r"\b(hãy|nhớ|đừng quên)\s+(share|chia sẻ)\b", r"\b(share|chia sẻ)\s+(ngay\s+)?bài\b",
    r"\btag\s+(ngay\s+)?(bạn|người|tên)", r"\b(comment|cmt|bình luận)\s+(ngay|bên dưới|\"|số|chữ|\.)",
    r"\bđể lại\s+(bình luận|comment|cmt|số điện thoại)\b",
]
TUYET_DOI = [r"\bsố\s*1\b", r"\bsố một\b", r"\btốt nhất\b", r"\bhàng đầu\b", r"\bduy nhất\b",
             r"\brẻ nhất\b", r"\buy tín nhất\b", r"\bnhất\s+(việt nam|thị trường|khu vực)\b"]
TU_RONG = ["giải pháp toàn diện", "tối ưu hóa", "tối ưu hoá", "nâng tầm", "đột phá", "hành trình",
           "trải nghiệm tuyệt vời", "đẳng cấp", "kiến tạo", "đồng hành cùng", "thời đại 4.0", "thời đại số",
           "hãy cùng khám phá", "không chỉ", "siêu hot", "cực sốc", "không thể bỏ lỡ", "đừng bỏ lỡ",
           "đừng ngần ngại", "hãy để chúng tôi", "các chuyên gia", "đóng vai trò", "bạn có biết"]
DU_AM = [r"^dưới đây là", r"hy vọng bài viết", r"^chắc chắn rồi", r"^tất nhiên"]
URL = re.compile(r"https?://\S+|www\.\S+")


def la_emoji(ch):
    o = ord(ch)
    return (0x1F300 <= o <= 0x1FAFF or 0x2600 <= o <= 0x27BF or 0x1F000 <= o <= 0x1F2FF
            or 0x2B00 <= o <= 0x2BFF or o in (0x2705, 0x2714, 0x2B50))


def soat(bai):
    bai = unicodedata.normalize("NFC", bai).strip()
    kq = []  # (mức, mã, lời)
    thuong = bai.lower()
    khong_link = URL.sub("", thuong)
    dong = [d for d in bai.splitlines() if d.strip()]

    n = len(bai)
    kq.append(("ĐẠT" if 0 < n <= DAI_TOI_DA else "LỖI", "K1", f"Độ dài {n} ký tự (tối đa {DAI_TOI_DA})"))

    mo = dong[0].strip() if dong else ""
    if not mo:
        kq.append(("LỖI", "K2", "Bài trống"))
    else:
        loi = []
        if len(mo) > CAU_MO_TOI_DA:
            loi.append(f"dài {len(mo)} ký tự, tối đa {CAU_MO_TOI_DA}")
        if mo.startswith("#"):
            loi.append("mở bằng hashtag")
        if re.match(r"^(xin chào|chào|kính gửi|hello|hi)\b", mo.lower()):
            loi.append("mở bằng lời chào")
        kq.append(("LỖI" if loi else "ĐẠT", "K2", "Câu mở: " + ("; ".join(loi) if loi else f"{len(mo)} ký tự")))

    cho_trong = re.findall(r"\[[^\]]{1,60}\]|\{\{.*?\}\}|\.{4,}|…{2,}|\bxxx\b", bai, flags=re.I)
    kq.append(("LỖI" if cho_trong else "ĐẠT", "K3", "Chỗ chờ điền: " + (", ".join(cho_trong[:5]) if cho_trong else "không có")))

    xin = [m.group(0) for p in XIN_TUONG_TAC for m in re.finditer(p, khong_link)]
    kq.append(("LỖI" if xin else "ĐẠT", "K4", "Xin tương tác: " + (", ".join(sorted(set(xin))) if xin else "không có")))

    td = [m.group(0) for p in TUYET_DOI for m in re.finditer(p, khong_link)]
    kq.append(("LỖI" if td else "ĐẠT", "K5", "Từ tuyệt đối (cần tài liệu chứng minh): " + (", ".join(sorted(set(td))) if td else "không có")))

    tags = re.findall(r"(?<!\w)#\w+", bai)
    loi = []
    if len(tags) > HASHTAG_TOI_DA:
        loi.append(f"{len(tags)} hashtag, tối đa {HASHTAG_TOI_DA}")
    if tags:
        sau = bai[bai.find(tags[0]):]
        con_lai = URL.sub("", re.sub(r"(?<!\w)#\w+", "", sau)).strip()
        if con_lai:
            loi.append("hashtag nằm giữa bài, cần đưa xuống cuối")
    kq.append(("LỖI" if loi else "ĐẠT", "K6", "Hashtag: " + ("; ".join(loi) if loi else f"{len(tags)} cái")))

    emo = [c for c in bai if la_emoji(c)]
    dau_dong = sum(1 for d in dong if d.strip() and la_emoji(d.strip()[0]))
    loi = []
    if len(emo) > EMOJI_TOI_DA:
        loi.append(f"{len(emo)} emoji, tối đa {EMOJI_TOI_DA}")
    if dau_dong >= 2:
        loi.append(f"{dau_dong} dòng mở bằng emoji")
    kq.append(("LỖI" if loi else "ĐẠT", "K7", "Emoji: " + ("; ".join(loi) if loi else f"{len(emo)} cái")))

    links = URL.findall(bai)
    loi = []
    if len(links) > 1:
        loi.append(f"{len(links)} link, tối đa 1")
    if links:
        if not links[0].startswith("https://"):
            loi.append("link không bắt đầu bằng https://")
        if dong and not URL.search(dong[-1]) and not all(t.startswith("#") for t in dong[-1].split()):
            loi.append("link chưa đứng ở dòng cuối")
        elif dong and URL.search(dong[-1]) and URL.sub("", dong[-1]).strip():
            loi.append("dòng cuối còn chữ khác ngoài link")
    kq.append(("LỖI" if loi else "ĐẠT", "K8", "Link: " + ("; ".join(loi) if loi else (links[0] if links else "không có"))))

    du = [p for p in DU_AM if re.search(p, thuong, flags=re.M)]
    kq.append(("LỖI" if du else "ĐẠT", "K9", "Dư âm chatbot: " + ("có" if du else "không có")))

    rong = [t for t in TU_RONG if t in khong_link]
    kq.append(("XEM LẠI" if rong else "ĐẠT", "K10", "Từ to mà rỗng: " + (", ".join(rong) if rong else "không có")))

    gach = bai.count("—") + bai.count("–")
    kq.append(("XEM LẠI" if gach else "ĐẠT", "K11", f"Gạch ngang dài: {gach}"))

    hoa = re.findall(r"(?:\b[A-ZÀ-ỴĐ]{2,}\b[ ,]*){4,}", bai)
    kq.append(("XEM LẠI" if hoa else "ĐẠT", "K12", "Viết hoa cả cụm: " + (hoa[0].strip()[:40] if hoa else "không có")))

    xung = [x for x in ("anh chị", "quý khách", "bạn", "mọi người") if re.search(rf"\b{x}\b", khong_link)]
    kq.append(("XEM LẠI" if len(xung) > 1 else "ĐẠT", "K13", "Xưng hô: " + (", ".join(xung) if xung else "không gọi ai")))
    return kq


def main():
    if len(sys.argv) > 1:
        with open(sys.argv[1], encoding="utf-8") as f:
            bai = f.read()
    else:
        bai = sys.stdin.read()
    kq = soat(bai)
    for muc, ma, loi in kq:
        print(f"{muc:8} {ma:4} {loi}")
    so_loi = sum(1 for m, _, _ in kq if m == "LỖI")
    so_xem = sum(1 for m, _, _ in kq if m == "XEM LẠI")
    print(f"\nTổng: {len(kq) - so_loi - so_xem} đạt, {so_loi} lỗi, {so_xem} cần xem lại.")
    sys.exit(1 if so_loi else 0)


if __name__ == "__main__":
    main()
