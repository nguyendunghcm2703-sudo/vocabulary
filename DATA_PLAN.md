# Kế hoạch dữ liệu: hướng tới 3.000 từ Oxford (A1–B2)

## Hiện trạng (lô 1)
- 137 từ A1, 19 gói chủ đề, 160 câu kiểm tra đầu vào. Chạy `npm run audit` để kiểm tra cấu trúc.
- **Đã xác minh**: từ, loại từ, level (từ danh sách Oxford chính thức trong PDF của bạn, 3.004 mục, file oxford3000.json).
- **Nháp, chưa có người duyệt**: nghĩa Việt, định nghĩa Anh, cụm từ, 2 ví dụ, đáp án nhiễu (do Claude soạn). Xem `a1_trial_review.md`.
- **Chưa có (để null, không đoán)**: phiên âm IPA, tần suất, file audio. App hiện đọc bằng giọng của thiết bị.

## Trạng thái từng trường (`meta.provenance` trong JSON)
| Trường | Trạng thái | Nguồn cần |
|---|---|---|
| word, pos, level | verified | Oxford 3000 (PDF) |
| sense, phrase, examples, distractors | draft | người duyệt, sau đó đổi status |
| phonetic | missing | từ điển có giấy phép rõ (vd. dữ liệu mở như CMUdict/Wiktionary, kiểm tra giấy phép) |
| frequency | missing | bảng tần suất có nguồn (vd. SUBTLEX/COCA) |
| audio | missing | TTS đã kiểm giấy phép, hoặc file thu âm |

## Các đợt bổ sung (mỗi đợt 150–250 từ, duyệt xong mới gộp)
1. Đợt 1 (xong): A1 trial, 137 từ.
2. Đợt 2–5: hoàn tất A1 (còn lại ~700 từ Oxford A1/A2 gần nhau), mỗi đợt theo chủ đề.
3. Đợt 6–11: A2. Đợt 12–19: B1. Đợt 20–30: B2.
Quy trình mỗi đợt: (a) lấy danh sách từ từ oxford3000.json theo level/chủ đề; (b) soạn nghĩa, cụm, ví dụ, đáp án nhiễu, status=draft; (c) `npm run audit` phải sạch; (d) xuất file review cho bạn duyệt (đúng/sai/sửa); (e) đổi status=reviewed, chạy `npm run data`, build, thử.
Mỗi từ có thể có nhiều nghĩa trong danh sách Oxford (cùng chữ, khác loại từ): giữ riêng từng mục, id không trùng.

## Rủi ro
- Chất lượng ví dụ/đáp án nhiễu cần người duyệt. Không bỏ bước (d).
- IPA/tần suất/audio phải lấy từ nguồn thật, làm trên máy bạn hoặc GitHub Actions vì môi trường này không có mạng.
