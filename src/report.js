/**
 * Phần B. Đếm việc quá hạn của từng người phụ trách tại thời điểm now.
 * @param {Array} tasks danh sách việc
 * @param {Date} now thời điểm xem báo cáo
 * @returns {Object} số việc quá hạn theo tên người, ví dụ { Nam: 2, 'Chưa giao': 1 }
 */
function countOverdueByAssignee(tasks, now) {
  if (Object.prototype.toString.call(now) !== '[object Date]' || Number.isNaN(now.getTime())) {
    throw new Error('Thời điểm không hợp lệ');
  }
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const today = `${y}-${m}-${d}`;

  const counts = {};
  for (const t of tasks) {
    if (t.done === true) continue;
    const due = typeof t.due === 'string' ? t.due.trim() : '';
    if (!due || due >= today) continue;
    const assignee = typeof t.assignee === 'string' ? t.assignee.trim() : '';
    const key = assignee || 'Chưa giao';
    counts[key] = (Object.hasOwn(counts, key) ? counts[key] : 0) + 1;
  }
  return counts;
}
module.exports = { countOverdueByAssignee };
