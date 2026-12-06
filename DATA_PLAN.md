# Kế hoạch dữ liệu: hướng tới 3.000 từ Oxford (A1–B2)

## Cấu trúc dữ liệu hiện tại
- `data/manifest.json`: danh sách các gói, thứ tự học, metadata và đường dẫn file.
- `data/packs/*.json`: mỗi file là một gói chủ đề, gồm metadata của gói và các bản ghi từ vựng thuộc gói đó.
- `data/bank.json`: ngân hàng câu hỏi kiểm tra đầu vào, tách riêng khỏi bản ghi từ vựng.
- `gen-data.js`: ghép manifest và các gói thành `src/data.js`, giữ nguyên giao diện `window.DATA` / `window.BANK` để app không phải đổi cách đọc dữ liệu.
- `data/a1_trial.json`: bản dữ liệu cũ được giữ tạm trong giai đoạn chuyển đổi; không còn là nguồn đầu vào của generator.

## Lô dữ liệu hiện tại
- 137 từ A1, 19 gói chủ đề.
- **Đã xác minh**: từ, loại từ, level (đối chiếu danh sách Oxford trong PDF người dùng cung cấp).
- **Nháp, chưa có người duyệt**: nghĩa Việt, định nghĩa Anh, cụm từ, ví dụ, đáp án nhiễu.
- **Chưa có (để null, không đoán)**: phiên âm IPA, tần suất, file audio. App hiện đọc bằng giọng của thiết bị.

## Quy tắc quản lý
1. Mỗi từ chỉ có một bản ghi gốc trong một file gói; manifest chỉ tham chiếu đến file, không nhân bản nội dung từ.
2. Mỗi gói nên chứa khoảng 20–50 từ khi dữ liệu tăng lên; các gói hiện tại giữ nguyên ranh giới để không ảnh hưởng tiến độ học.
3. Không tự tạo IPA, frequency hoặc audio khi chưa có nguồn đáng tin cậy và quyền sử dụng rõ ràng.
4. Giữ trạng thái nội dung: `draft`, `reviewed`, `verified`. Không đổi sang `verified` chỉ vì dữ liệu đã qua kiểm tra cấu trúc.
5. Sau mỗi lô: chạy `npm run audit`, sau đó `npm run build`; xuất danh sách nội dung nháp để người dùng duyệt trước khi phát hành.

## Trạng thái nguồn dữ liệu
| Trường | Trạng thái | Nguồn cần |
|---|---|---|
| word, pos, level | verified | Oxford 3000 từ PDF |
| sense, phrase, examples, distractors | draft | người duyệt |
| phonetic | missing | từ điển có giấy phép rõ |
| frequency | missing | bảng tần suất có nguồn |
| audio | missing | TTS có giấy phép hoặc file thu âm |

## Các đợt bổ sung
1. Đợt 1: 137 từ A1 hiện tại.
2. Các đợt tiếp theo: bổ sung theo chủ đề và mức độ phù hợp, mỗi đợt khoảng 150–250 từ.
3. Duyệt nội dung trước khi chuyển trạng thái và phát hành.

## Lệnh
- `npm run audit`: kiểm tra cấu trúc, ID, liên kết gói và trường bắt buộc.
- `npm run data`: tạo lại `src/data.js` từ manifest.
- `npm run build`: tạo bản PWA trong `dist/`.
