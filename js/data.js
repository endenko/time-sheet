// Timesheet — seed entries (current week)
function relDate(offsetDays) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const SEED_ENTRIES = [
  { id: 't-1', date: relDate(0), project: 'Frontend', hours: 6.5, note: 'Refactor nav menu' },
  { id: 't-2', date: relDate(-1), project: 'Backend', hours: 4, note: 'Fix API bug' },
  { id: 't-3', date: relDate(-2), project: 'Design', hours: 3.5, note: 'Wireframe new page' },
  { id: 't-4', date: relDate(-3), project: 'Frontend', hours: 5, note: 'Component library' },
  { id: 't-5', date: relDate(-4), project: 'DevOps', hours: 2, note: 'CI pipeline' },
  { id: 't-6', date: relDate(-5), project: 'Backend', hours: 7, note: 'Database migration' },
  { id: 't-7', date: relDate(-6), project: 'Documentation', hours: 3, note: 'Write README' },
];
