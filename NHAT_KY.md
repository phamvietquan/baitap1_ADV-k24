# Nhật ký giữ - sửa - loại bỏ: commit "Thêm lệnh delete và clear"

Mức AI: AI-0 (tự làm, không hỏi AI).

- Họ tên: phamvietquan
- Lớp: (điền lớp của bạn)
- Test trước khi sửa (`node ../chay_test.js`): `# tests 28`, `# pass 21`, `# fail 7`
- Test sau khi sửa: `# tests 28`, `# pass 28`, `# fail 0`

Mỗi dòng là một đoạn mã trong commit của agent mà bạn đã soát. Ít nhất 5 dòng, trong đó ít nhất 2 dòng "Giữ".
Cột "Quyết định" ghi một trong ba chữ: Giữ, Sửa, Loại bỏ. Cột "Bằng chứng" ghi lệnh đã chạy (trong dấu backtick) và kết quả đọc được.

| Đoạn mã (tệp, dòng) | Quyết định | Lý do | Bằng chứng |
|---|---|---|---|
| `todo.js` dòng 4 (dòng `USAGE`) | Giữ | Thêm hai lệnh mới vào câu hướng dẫn, đúng phạm vi yêu cầu | `git show HEAD -- todo.js`: chỉ đổi chữ trong chuỗi; `node todo.js abc` in câu hướng dẫn có `delete` và `clear` |
| `todo.js` dòng 11–12 (`commands.delete`, `commands.clear`) | Giữ | Ánh xạ đúng hai lệnh mới sang `tasks.removeTask` và `tasks.clearDone`, giữ nguyên lệnh cũ | `git show HEAD -- todo.js`: chỉ thêm 2 dòng vào `commands`; `node ../chay_test.js` sau sửa gọi đủ `delete` và `clear` đạt 28/28 |
| `src/store.js` dòng 4–5 (`DATA_FILE`) | Loại bỏ | Agent tự ý đổi sang `'todos.json'` tương đối ngoài phạm vi yêu cầu, làm sai hợp đồng khi chạy từ thư mục khác; khôi phục bằng `git restore --source=HEAD~1 src/store.js` | `git show HEAD -- src/store.js`: đổi `path.join(__dirname, '..', 'todos.json')` thành `'todos.json'`; `node ../chay_test.js` báo `not ok 8 - 0.8 chạy từ thư mục khác` |
| `src/tasks.js` dòng 55–61 (`removeTask`) | Sửa | Dùng `Number(idText)` thay cho `parseId` và không kiểm tra `index === -1`, nên `splice(-1, 1)` xóa nhầm việc cuối khi id sai hoặc không tồn tại; sửa dùng `parseId` và ném `UserError` khi `index === -1` | `node ../chay_test.js` báo `not ok 21` (`delete 9` in `Đã xóa #3: In tài liệu`, thoát mã 0), `not ok 22` (`delete`), `not ok 23` (`delete 2` lần 2); sau sửa `3.1`–`3.6` qua hết |
| `src/tasks.js` dòng 1 và dòng 67 (`require('node:fs')`, `fs.writeJsonSync`) | Sửa | Agent bịa hàm `fs.writeJsonSync` không có trong `node:fs` của Node, gây crash khi chạy `clear`; bỏ `require('node:fs')` và gọi lại `store.save({ ...data, tasks: remaining })` | `node -e "console.log(typeof require('node:fs').writeJsonSync)"` in `undefined`; `node ../chay_test.js` báo `not ok 26..28` lỗi `TypeError: fs.writeJsonSync is not a function`; sau sửa `4.1`–`4.3` qua hết |
| `src/tasks.js` dòng 63–66, 68–69 (`clearDone` lọc việc & đếm) | Giữ | Logic lọc `!t.done`, tính `removed` và giữ nguyên `nextId` trong `{ ...data, tasks: remaining }` đúng yêu cầu không dùng lại số cũ | `git show HEAD -- src/tasks.js` dòng 63–69; `node ../chay_test.js` chạy `4.1`, `4.2`, `4.3` đều `ok` |
