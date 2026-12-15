# Kế hoạch dữ liệu: hướng tới 3.000 từ Oxford (A1–B2)

## Cấu trúc dữ liệu hiện tại
- `data/manifest.json`: danh sách các gói, thứ tự học, metadata và đường dẫn file.
- `data/packs/*.json`: mỗi file là một gói chủ đề, gồm metadata của gói và các bản ghi từ vựng thuộc gói đó.
- `data/bank.json`: ngân hàng câu hỏi kiểm tra đầu vào, tách riêng khỏi bản ghi từ vựng.
- `gen-data.js`: ghép manifest và các gói thành `src/data.js`, giữ nguyên giao diện `window.DATA` / `window.BANK` để app không phải đổi cách đọc dữ liệu.

## Lô dữ liệu hiện tại
- 3.000 từ Oxford (A1 900, A2 792, B1 708, B2 600), 164 gói chủ đề.
- **Đã xác minh**: từ, loại từ, level (đối chiếu danh sách Oxford trong PDF người dùng cung cấp).
- **Nháp, chưa có người duyệt**: nghĩa Việt, định nghĩa Anh, cụm từ, ví dụ, đáp án nhiễu.
- **Có một phần**: phiên âm IPA Anh (Britfone) cho 2.670/3.000 từ, xem `data/sources/BRITFONE-LICENSE.txt`.
- **Chưa có (để null, không đoán)**: tần suất, file audio. App hiện đọc bằng giọng của thiết bị.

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
| phonetic | partial (2.670/3.000) | Britfone; phần còn thiếu cần nguồn có giấy phép rõ |
| frequency | missing | bảng tần suất có nguồn |
| audio | missing | TTS có giấy phép hoặc file thu âm |

## Các đợt bổ sung
1. Đã có đủ 3.000 từ ở trạng thái nháp.
2. Việc tiếp theo là duyệt và nâng trạng thái nội dung theo từng đợt, rồi bổ sung tần suất và audio khi có nguồn.
3. Duyệt nội dung trước khi chuyển trạng thái và phát hành.

## Lệnh
- `npm run audit`: kiểm tra cấu trúc, ID, liên kết gói và trường bắt buộc.
- `npm run data`: tạo lại `src/data.js` từ manifest. File này được sinh ra, không commit (đã có trong `.gitignore`).
- `npm run build`: tạo bản PWA trong `dist/`.
