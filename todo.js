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

const [, , cmd, ...rest] = process.argv;

if (cmd === 'add') {
  const title = rest.join(' ').trim();
  if (!title) fail('Lỗi: Tên việc không được rỗng.');
  const data = loadData();
  const id = data.nextId;
  data.nextId += 1;
  data.items.push({ id, title, done: false });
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
      console.log(`#${item.id} [${mark}] ${item.title}`);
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
} else {
  fail('Cách dùng: node todo.js <add|list|done|rename> [tham số]');
}
