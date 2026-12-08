# Nhật ký giao việc: màn hình việc theo trạng thái

Mỗi lượt gửi yêu cầu cho agent (phần A, B, C) ghi một dòng; cột Lượt đánh số 1, 2, 3... theo thứ tự gửi. Phần D tự làm: ghi một dòng, cột Lượt ghi `-`, cột Chế độ ghi `Không dùng agent`.

| Lượt | Phần | Commit trước khi giao | Chế độ | Tệp agent đổi | Kết quả npm test | Quyết định | Lý do và bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | A | `66efa6a` | Hỏi trước (Manual) | `src/filters.js` | tests 14, pass 7, fail 7 | Giữ | Diff chỉ thêm 4 dòng thân hàm `filterByStatus` trong `src/filters.js`; 3 test phần A và 4 test cũ đều qua; thử `node -e` với `' Done '`, `null`, `123`, `{ done: 'false' }` và kiểm tra mảng mới đều đúng quy tắc. |

## Yêu cầu đã gửi

Chép nguyên văn từng yêu cầu đã gửi cho agent, mỗi lượt một mục `### Lượt n`.

### Lượt 1

Chỉ sửa `src/filters.js`, viết hàm `filterByStatus(tasks, status)` giữ nguyên các hàm và dữ liệu hiện có.
- Quy ước: việc đã xong khi và chỉ khi `done === true`; mọi giá trị khác (`false`, thiếu `done`, `'false'`, `1`) là chưa xong. Không làm đổi mảng hay đối tượng việc truyền vào.
- Chuẩn hóa `status` bằng cách bỏ khoảng trắng hai đầu và chuyển chữ thường (`' Done '` -> `'done'`).
- `'done'` trả việc đã xong, `'active'` trả việc chưa xong, `'all'` hoặc mọi giá trị khác (không truyền, `null`, số...) trả mọi việc, không báo lỗi.
- Luôn trả về một mảng mới giữ nguyên thứ tự ban đầu.
