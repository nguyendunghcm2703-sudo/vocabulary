# Vocabulary Reflex — Data schema v2

## Mục tiêu

Mỗi mục trong `words` là một **đơn vị học từ vựng** có ID ổn định. Một cách viết tiếng Anh có thể có nhiều đơn vị học khác nhau nếu khác loại từ, nghĩa hoặc cấp độ CEFR. Không gộp các nghĩa khác nhau vào một trường `sense` duy nhất nếu chúng cần được học và đánh giá riêng.

## Quy tắc định danh

- `id`: ID duy nhất và ổn định của đơn vị học. Tiến độ trong localStorage được lưu theo ID này; không đổi ID của dữ liệu đã phát hành.
- `word`: cách viết hiển thị, ví dụ `book`.
- `headword_id`: ID nhóm cách viết, dùng để gom các mục đồng tự trong từ điển, ví dụ `book`.
- `sense_id`: ID nghĩa trong nhóm headword; bắt buộc khi có hơn một mục cùng `word` và `pos`.
- `pos`: loại từ của chính mục học, ví dụ `noun`, `verb`, `adjective`.
- `level`: CEFR của chính mục học (`A1`, `A2`, `B1`, `B2`). Không dùng level để khóa quyền truy cập.
- `pack.words`: luôn tham chiếu `id`, không tham chiếu cách viết.

## Ví dụ cấu trúc

```json
{
  "id": "w-book-n-a1",
  "headword_id": "book",
  "sense_id": "book-n-1",
  "word": "book",
  "pos": "noun",
  "level": "A1",
  "sense": {
    "vi": "quyển sách",
    "def_en": "a set of pages with information or a story"
  },
  "phrase": { "en": "read a book", "vi": "đọc sách" },
  "examples": [
    { "en": "I read a book every week.", "vi": "Tôi đọc một quyển sách mỗi tuần." }
  ],
  "distractors": ["w-magazine-n-a1", "w-newspaper-n-a1", "w-letter-n-a1"]
}
```

Một mục khác như động từ `book` sẽ có `id`, `sense_id`, `pos` và level riêng, nhưng có thể dùng cùng `headword_id: "book"`.

## Tham chiếu đáp án nhiễu

- Dữ liệu mới nên lưu ID của mục từ trong `distractors`, ví dụ `w-magazine-n-a1`. Cách này không mơ hồ khi có đồng tự.
- Dữ liệu cũ lưu chuỗi headword như `"water"` vẫn được hỗ trợ để không làm hỏng lô dữ liệu hiện tại. Với chuỗi cũ, app chọn mục đầu tiên theo thứ tự dữ liệu; vì vậy không dùng dạng chuỗi cho từ có nhiều mục đồng tự.
- Không thay ID hiện tại chỉ để chuẩn hóa tên hoặc thêm `headword_id` / `sense_id`.

## Trường dữ liệu và độ tin cậy

Giữ nguyên các trường hiện có mà ứng dụng đang dùng: `sense`, `phrase`, `examples`, `distractors`, `status`, `icon`, `topics`, `phonetic`, `audio`, `frequency`.

Không tự tạo IPA, audio hoặc số liệu tần suất. Nếu chưa có nguồn đáng tin cậy, để `null` hoặc bỏ trường. Nghĩa, định nghĩa, cụm từ và ví dụ cần có quy trình biên tập/duyệt riêng; không coi nội dung nháp là đã xác minh.

## Tương thích và di trú

- `data/a1_trial.json` vẫn là nguồn dữ liệu; `gen-data.js` tiếp tục sinh `src/data.js`.
- `src/data.js` là tệp sinh tự động, không sửa thủ công.
- `Store` và khóa tiến độ `vocab_v2` không cần đổi chỉ vì thêm mục từ mới, miễn là ID cũ được giữ nguyên.
- Mỗi mục từ mới cần ID mới; không tái sử dụng ID của từ khác.
- Trước khi phát hành lô dữ liệu mới: chạy `npm run audit`, `npm run build`, rồi kiểm tra luồng học, từ điển, ôn tập và dữ liệu tiến độ trên bản build.
