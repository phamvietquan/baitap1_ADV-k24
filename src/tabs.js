/**
 * Phần D. Dòng ba thẻ lọc của màn hình; thẻ đang chọn đặt trong ngoặc vuông.
 * @param {Array} tasks danh sách việc
 * @param {string} current thẻ đang chọn: 'all', 'active' hoặc 'done'
 * @returns {string} ví dụ '[Tất cả (6)] · Đang làm (5) · Đã xong (1)'
 */
function renderTabs(tasks, current) {
  const s = typeof current === 'string' ? current.trim().toLowerCase() : '';
  const selected = s === 'active' || s === 'done' ? s : 'all';
  const total = tasks.length;
  const done = tasks.filter(t => t.done === true).length;
  const active = total - done;
  const tabs = [
    ['all', `Tất cả (${total})`],
    ['active', `Đang làm (${active})`],
    ['done', `Đã xong (${done})`],
  ];
  return tabs.map(([key, label]) => (key === selected ? `[${label}]` : label)).join(' · ');
}
module.exports = { renderTabs };
