const fs = require('node:fs');
const path = require('node:path');

const DATA_FILE = path.join(__dirname, 'todos.json');

function loadData() {
  if (!fs.existsSync(DATA_FILE)) {
    return { nextId: 1, items: [] };
  }
  const raw = fs.readFileSync(DATA_FILE, 'utf8').trim();
  if (!raw) {
    return { nextId: 1, items: [] };
  }
  const parsed = JSON.parse(raw);
  if (Array.isArray(parsed)) {
    const maxId = parsed.reduce((m, t) => Math.max(m, Number(t.id) || 0), 0);
    return { nextId: maxId + 1, items: parsed };
  }
  return {
    nextId: Number(parsed.nextId) || 1,
    items: Array.isArray(parsed.items) ? parsed.items : [],
  };
}

function saveData(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function fail(msg) {
  console.log(msg);
  process.exit(1);
}

function parseId(raw) {
  if (raw === undefined || !/^\d+$/.test(raw)) return null;
  const n = Number(raw);
  return Number.isSafeInteger(n) && n >= 1 ? n : null;
}

function isValidDue(str) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
  const [y, m, d] = str.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

const [, , cmd, ...rest] = process.argv;

if (cmd === 'add') {
  const titleParts = [];
  let due = null;
  for (let i = 0; i < rest.length; i++) {
    if (rest[i] === '--due') {
      if (i + 1 >= rest.length) fail('Lỗi: Thiếu ngày hạn sau --due.');
      const val = rest[i + 1].trim();
      if (!isValidDue(val)) fail('Lỗi: Ngày hạn không hợp lệ (dùng YYYY-MM-DD).');
      due = val;
      i += 1;
    } else {
      titleParts.push(rest[i]);
    }
  }
  const title = titleParts.join(' ').trim();
  if (!title) fail('Lỗi: Tên việc không được rỗng.');
  const data = loadData();
  const id = data.nextId;
  data.nextId += 1;
  const item = { id, title, done: false };
  if (due) item.due = due;
  data.items.push(item);
  saveData(data);
  console.log(`Đã thêm #${id}: ${title}`);
} else if (cmd === 'list') {
  const data = loadData();
  if (data.items.length === 0) {
    console.log('Chưa có việc nào.');
  } else {
    const sorted = [...data.items].sort((a, b) => a.id - b.id);
    for (const item of sorted) {
      const mark = item.done ? 'x' : ' ';
      const dueSuffix = item.due ? ` (hạn ${item.due})` : '';
      console.log(`#${item.id} [${mark}] ${item.title}${dueSuffix}`);
    }
  }
} else if (cmd === 'done') {
  const id = parseId(rest[0]);
  if (id === null) fail('Lỗi: Số việc không hợp lệ.');
  const data = loadData();
  const item = data.items.find(t => t.id === id);
  if (!item) fail(`Lỗi: Không tìm thấy việc #${id}.`);
  item.done = true;
  saveData(data);
  console.log(`Đã xong #${id}: ${item.title}`);
} else if (cmd === 'rename') {
  const id = parseId(rest[0]);
  if (id === null) fail('Lỗi: Số việc không hợp lệ.');
  const newTitle = rest.slice(1).join(' ').trim();
  if (!newTitle) fail('Lỗi: Tên việc mới không được rỗng.');
  const data = loadData();
  const item = data.items.find(t => t.id === id);
  if (!item) fail(`Lỗi: Không tìm thấy việc #${id}.`);
  item.title = newTitle;
  saveData(data);
  console.log(`Đã đổi tên #${id}: ${newTitle}`);
} else if (cmd === 'delete') {
  const id = parseId(rest[0]);
  if (id === null) fail('Lỗi: Số việc không hợp lệ.');
  const data = loadData();
  const idx = data.items.findIndex(t => t.id === id);
  if (idx === -1) fail(`Lỗi: Không tìm thấy việc #${id}.`);
  const [removed] = data.items.splice(idx, 1);
  saveData(data);
  console.log(`Đã xóa #${id}: ${removed.title}`);
} else {
  fail('Cách dùng: node todo.js <add|list|done|rename|delete> [tham số]');
}
