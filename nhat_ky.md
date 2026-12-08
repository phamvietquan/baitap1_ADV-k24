# Nhật ký giao việc: màn hình việc theo trạng thái

Mỗi lượt gửi yêu cầu cho agent (phần A, B, C) ghi một dòng; cột Lượt đánh số 1, 2, 3... theo thứ tự gửi. Phần D tự làm: ghi một dòng, cột Lượt ghi `-`, cột Chế độ ghi `Không dùng agent`.

| Lượt | Phần | Commit trước khi giao | Chế độ | Tệp agent đổi | Kết quả npm test | Quyết định | Lý do và bằng chứng |
|---|---|---|---|---|---|---|---|
| 1 | A | `66efa6a` | Hỏi trước (Manual) | `src/filters.js` | tests 14, pass 7, fail 7 | Giữ | Diff chỉ thêm 4 dòng thân hàm `filterByStatus` trong `src/filters.js`; 3 test phần A và 4 test cũ đều qua; thử `node -e` với `' Done '`, `null`, `123`, `{ done: 'false' }` và kiểm tra mảng mới đều đúng quy tắc. |
| 2 | B | `e8c0e0e` | Hỏi trước (Manual) | `src/report.js` | tests 14, pass 9, fail 5 | Giữ | Diff chỉ thêm thân hàm `countOverdueByAssignee` trong `src/report.js`, dùng `getFullYear/getMonth/getDate` theo giờ máy của `now`; 2 test phần B, 3 test phần A và 4 test cũ đều qua; thử `node -e` với `00:30` ngày 08/12, `now` không hợp lệ, `done: 'false'`, tên thừa khoảng trắng và kết quả rỗng `{}` đều đúng. |
| 3 | C | `5b6c67d` | Hỏi trước (Manual) | `src/tasks.js` | tests 14, pass 12, fail 2 | Giữ | Diff chỉ thêm thân hàm `renameTask` trong `src/tasks.js`, giữ nguyên dữ liệu mẫu và `markDone`; 3 test phần C và 9 test trước đều qua; thử `node -e` với chuỗi toàn dấu cách, `null`, dài 60/61 ký tự sau trim, mã `'T99'` và danh sách gốc không đổi đều đúng. |
| - | D | `a0b0a93` | Không dùng agent | `src/tabs.js` | tests 14, pass 14, fail 0 | Giữ | Tự viết hàm `renderTabs` trong `src/tabs.js`; toàn bộ 14/14 test qua; thử `node -e` với `'ACTIVE'`, `' Done '`, `null`, `123` và dữ liệu có `done: 'false'` đều đúng định dạng. |

## Yêu cầu đã gửi

Chép nguyên văn từng yêu cầu đã gửi cho agent, mỗi lượt một mục `### Lượt n`.

### Lượt 1

Chỉ sửa `src/filters.js`, viết hàm `filterByStatus(tasks, status)` giữ nguyên các hàm và dữ liệu hiện có.
- Quy ước: việc đã xong khi và chỉ khi `done === true`; mọi giá trị khác (`false`, thiếu `done`, `'false'`, `1`) là chưa xong. Không làm đổi mảng hay đối tượng việc truyền vào.
- Chuẩn hóa `status` bằng cách bỏ khoảng trắng hai đầu và chuyển chữ thường (`' Done '` -> `'done'`).
- `'done'` trả việc đã xong, `'active'` trả việc chưa xong, `'all'` hoặc mọi giá trị khác (không truyền, `null`, số...) trả mọi việc, không báo lỗi.
- Luôn trả về một mảng mới giữ nguyên thứ tự ban đầu.

### Lượt 2

Chỉ sửa `src/report.js`, viết hàm `countOverdueByAssignee(tasks, now)`.
- Kiểm tra `now` là đối tượng `Date` hợp lệ; nếu không thì ném `Error('Thời điểm không hợp lệ')`.
- Tính ngày hôm nay theo giờ máy của `now` (`getFullYear`, `getMonth`, `getDate` dạng `YYYY-MM-DD`), không dùng `toISOString()` và không tự gọi `new Date()`.
- Việc quá hạn là việc có `done !== true`, có `due` khác rỗng và nhỏ hơn ngày của `now` (`due === today` chưa quá hạn; bỏ qua `due` là `null`, rỗng hoặc không có).
- Tên `assignee` bỏ khoảng trắng hai đầu; nếu rỗng/`null`/thiếu thì gom vào `'Chưa giao'`. Chỉ giữ khóa có ít nhất 1 việc quá hạn; không có việc nào thì trả `{}`.

### Lượt 3

Chỉ sửa `src/tasks.js`, viết hàm `renameTask(list, id, newTitle)`, giữ nguyên `tasks` và `markDone`.
- Kiểm tra `newTitle`: nếu không phải chuỗi hoặc rỗng sau khi bỏ khoảng trắng hai đầu thì ném `Error('Tiêu đề phải là chuỗi khác rỗng')`; nếu dài hơn 60 ký tự sau khi bỏ khoảng trắng hai đầu thì ném `Error('Tiêu đề tối đa 60 ký tự')`.
- Nếu không tìm thấy việc có `id` trong `list` thì ném `Error('Không có việc ' + id)`.
- Trả danh sách mới trong đó việc có mã `id` mang `title` đã trim, các trường khác và danh sách gốc giữ nguyên.
