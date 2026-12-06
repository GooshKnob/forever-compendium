export const normalize = value => String(value ?? '').normalize('NFKC').toLowerCase().trim();
export function searchRecords(records, query = '', filter = 'all') {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  return records.filter(r => (filter === 'all' || r.category === filter || r.playstyle === filter) && terms.every(t => normalize([r.name, r.id, r.title, r.summary, ...(r.tags || [])].join(' ')).includes(t)));
}
export function auctionNet({ price, quantity, cut, deposit, cost, chance }) {
  for (const n of [price, quantity, cut, deposit, cost, chance]) if (!Number.isFinite(n) || n < 0) throw Error('Use finite, non-negative numbers.');
  if (!Number.isInteger(quantity) || quantity < 1 || quantity > 1000000 || cut > 100 || chance > 100) throw Error('Check quantity and percentages.');
  // Price is gold per unit; deposit and cost are totals for this listing.
  const success = chance / 100;
  const sold = price * quantity * (1 - cut / 100) - cost;
  const expected = success * price * quantity * (1 - cut / 100) - cost - (1 - success) * deposit;
  if (![sold, expected].every(Number.isFinite)) throw Error('Values are too large.');
  return { sold, expected };
}
export function isStale(date, now = Date.now(), days = 14) {
  return !date || !Number.isFinite(Date.parse(date)) || now - Date.parse(date) > days * 86400000;
}
export function formatDate(value, locale) {
  if (!value || !Number.isFinite(Date.parse(value))) return 'Unrecorded';
  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  return new Date(value).toLocaleDateString(locale, {year:'numeric',month:'short',day:'numeric',...(dateOnly?{timeZone:'UTC'}:{})});
}
export const escapeHtml = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function safeUrl(value) {
  try { const u = new URL(value); return u.protocol === 'https:' && !u.username && !u.password ? u.href : '#sources'; } catch { return '#sources'; }
}
