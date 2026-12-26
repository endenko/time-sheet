// Timesheet — pure helpers
export const STORAGE_KEY = 'time-sheet:state:v1';

export const PROJECTS = ['Frontend', 'Backend', 'Design', 'Documentation', 'DevOps', 'Khác'];

export function genId(prefix = 't') {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}${Date.now().toString(36)}`;
}

export function dateStr(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(d, n) {
  const out = new Date(d);
  out.setDate(out.getDate() + n);
  return out;
}

export function weekStart(d = new Date()) {
  const out = new Date(d);
  out.setHours(0, 0, 0, 0);
  const day = out.getDay(); // 0 = Sunday
  const diff = out.getDate() - day + (day === 0 ? -6 : 1); // Monday
  out.setDate(diff);
  return out;
}

export function normalizeProject(raw) {
  const v = String(raw || '').trim();
  if (!v) return 'Khác';
  const match = PROJECTS.find(p => p.toLowerCase() === v.toLowerCase());
  return match || v.slice(0, 30);
}

export function normalizeEntry(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw.date || '') ? raw.date : dateStr();
  const hours = Math.max(0, Math.min(24, Math.round(Number(raw.hours) * 10) / 10));
  if (!hours) return null;
  return {
    id: raw.id || genId('t'),
    date,
    project: normalizeProject(raw.project),
    hours,
    note: String(raw.note || '').trim().slice(0, 200),
  };
}

export function normalizeState(raw) {
  const entries = Array.isArray(raw?.entries) ? raw.entries.map(normalizeEntry).filter(Boolean) : [];
  return { version: 1, entries };
}

export function validateState(raw) {
  return normalizeState(raw);
}

export function entryCount(state) {
  return Array.isArray(state?.entries) ? state.entries.length : 0;
}

export function totalHours(state) {
  return (state?.entries || []).reduce((s, e) => s + e.hours, 0);
}

export function weekHours(state, refDate = new Date()) {
  const ws = weekStart(refDate);
  const we = addDays(ws, 7);
  return (state?.entries || []).filter(e => {
    const d = new Date(e.date);
    return d >= ws && d < we;
  }).reduce((s, e) => s + e.hours, 0);
}

export function monthHours(state, refDate = new Date()) {
  const y = refDate.getFullYear();
  const m = refDate.getMonth();
  return (state?.entries || []).filter(e => {
    const d = new Date(e.date);
    return d.getFullYear() === y && d.getMonth() === m;
  }).reduce((s, e) => s + e.hours, 0);
}

export function projectBreakdown(state) {
  const stats = {};
  for (const e of state?.entries || []) {
    stats[e.project] = stats[e.project] || { hours: 0, count: 0 };
    stats[e.project].hours = Math.round((stats[e.project].hours + e.hours) * 10) / 10;
    stats[e.project].count++;
  }
  return stats;
}

export function addEntry(state, entry) {
  const e = normalizeEntry(entry);
  if (!e) return state ?? { version: 1, entries: [] };
  return { version: 1, entries: [...(state.entries || []), e] };
}

export function deleteEntry(state, id) {
  const entries = (state?.entries || []).filter(e => e.id !== id);
  return { version: 1, entries };
}

export function deleteEntriesByProject(state, project) {
  const entries = (state?.entries || []).filter(e => e.project !== project);
  return { version: 1, entries };
}

export function searchEntries(state, query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return state?.entries || [];
  return (state?.entries || []).filter(e =>
    e.project.toLowerCase().includes(q) || e.note.toLowerCase().includes(q)
  );
}

function relDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return dateStr(d);
}

export function sortByDateDesc(entries) {
  return [...(entries || [])].sort((a, b) => b.date.localeCompare(a.date));
}

export function formatHours(h) {
  const hh = Math.floor(h);
  const m = Math.round((h - hh) * 60);
  return m ? `${hh}h${m}p` : `${hh}h`;
}

export { relDate };
