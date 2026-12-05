# Tự Bút Thi Tập

Tuyển tập thơ của **Vũ Giáo Chủ**, chuyển từ blog [“Gió Phương Xa”](https://vnthienthu.blogspot.com/) sang GitHub Pages.

🌐 **Trang thơ:** https://mvanvu.github.io/tbtt/

## Thêm bài thơ mới

Mỗi bài thơ là một file Markdown trong thư mục `_posts/`.

### Cách 1 — ngay trên trình duyệt (không cần cài gì)

1. Mở https://github.com/mvanvu/tbtt/new/main/_posts
2. Đặt tên file theo mẫu `NĂM-THÁNG-NGÀY-ten-bai-khong-dau.md`, ví dụ `2026-12-05-mua-dong.md`.
3. Dán nội dung theo mẫu dưới đây, rồi bấm **Commit changes**.
4. Khoảng 1–2 phút sau, bài thơ sẽ xuất hiện trên trang.

### Mẫu bài thơ

```markdown
---
title: "Mùa Đông"
date: 2026-12-05 20:00:00 +0700
# dedication: "Tặng ..."      # (tuỳ chọn) lời đề tặng
# place: "Sài Gòn"            # (tuỳ chọn) nơi sáng tác
---

Câu thơ thứ nhất
Câu thơ thứ hai
Câu thơ thứ ba
Câu thơ thứ tư

Khổ thơ thứ hai cách khổ đầu một dòng trống
```

- `date` là **ngày sáng tác** — được hiển thị dưới mỗi bài và dùng để sắp xếp.
- Mỗi dòng thơ là một dòng; giữa các khổ thơ để **một dòng trống**.
- Khổ thơ đầu tiên được dùng làm đoạn trích trên trang chủ.
- File mẫu: [`_templates/bai-moi.md`](_templates/bai-moi.md).

### Cách 2 — trên máy

```bash
git clone https://github.com/mvanvu/tbtt.git && cd tbtt
cp _templates/bai-moi.md _posts/2026-12-05-mua-dong.md   # rồi sửa nội dung
git add _posts && git commit -m "Add poem: Mua Dong" && git push
```

Xem trước trên máy (cần Docker):

```bash
docker run --rm -it -p 4000:4000 -v "$PWD":/site -w /site ruby:3.3 \
  bash -c "bundle install && bundle exec jekyll serve --host 0.0.0.0 --baseurl ''"
```

Rồi mở http://localhost:4000.

## Cấu trúc

| Đường dẫn | Nội dung |
|---|---|
| `_posts/` | Các bài thơ |
| `_layouts/`, `_includes/` | Khung giao diện |
| `_includes/poem-list.html` | Danh sách thơ (bảng trượt) |
| `_includes/poem-box.html` | Hộp đèn hiển thị bài thơ |
| `assets/css/style.css` | Màu sắc, phông chữ |
| `gioi-thieu.md` | Trang giới thiệu |
| `_config.yml` | Tên trang, tác giả |
