// 売上の計算係。合計はどこにも保存せず、毎回カルテ（visits）に保存済みの金額から計算する。
// だから、カルテを直す・消すと合計も自動で合い、二重にも足されない。ここではデータを読むだけ。

// カルテ1件の売上。無料招待は必ず0円
export const saleOf = (v) => (v.freeInvite || v.payment === '無料招待' ? 0 : Number(v.amount) || 0);

// month（'YYYY-MM'）の売上。来院日の古い順に、その時点までの累計を付けて返す
export function monthSales(visits, month) {
  let total = 0;
  const rows = visits
    .filter((v) => String(v.date || '').startsWith(`${month}-`))
    .sort((a, b) => a.date.localeCompare(b.date) || (a.createdAt || 0) - (b.createdAt || 0))
    .map((v) => {
      const amount = saleOf(v);
      total += amount;
      return { id: v.id, date: v.date, course: v.course, free: v.freeInvite || v.payment === '無料招待', amount, total };
    });
  return { rows, total };
}

// 'YYYY-MM' を n か月ずらす
export function shiftMonth(month, n) {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + n, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// 入力された金額を数字にする。「11,000」「１１，０００円」「¥11000」も読める。読めないときは null
export function parseYen(text) {
  const s = String(text ?? '').normalize('NFKC').replace(/[,、\s円¥]/g, '');
  return /^\d{1,8}$/.test(s) ? Number(s) : null;
}
