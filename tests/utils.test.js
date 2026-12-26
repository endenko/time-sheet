import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
 PROJECTS, genId, dateStr, addDays, weekStart, normalizeProject, normalizeEntry,
  normalizeState, validateState, entryCount, totalHours, weekHours, monthHours,
  projectBreakdown, addEntry, deleteEntry, deleteEntriesByProject, searchEntries,
  sortByDateDesc, formatHours,
} from '../js/utils.js';
import { SEED_ENTRIES } from '../js/data.js';

test('genId unique', () => { assert.notEqual(genId('x'), genId('x')); });

test('dateStr format', () => {
  const d = new Date(2026, 11, 26);
  assert.equal(dateStr(d), '2026-12-26');
});

test('weekStart returns Monday', () => {
  const d = new Date(2026, 11, 26); // Saturday
  const ws = weekStart(d);
  assert.equal(ws.getDay(), 1); // Monday
});

test('normalizeProject coerces', () => {
  assert.equal(normalizeProject('frontend'), 'Frontend');
  assert.equal(normalizeProject('xyzzy'), 'xyzzy');
  assert.equal(normalizeProject(''), 'Khác');
});

test('normalizeEntry requires hours > 0', () => {
  assert.equal(normalizeEntry({}), null);
  assert.equal(normalizeEntry({ hours: 0 }), null);
  const e = normalizeEntry({ date: '2026-12-26', project: 'Frontend', hours: 4.5, note: 'test' });
  assert.equal(e.hours, 4.5);
  assert.equal(e.project, 'Frontend');
});

test('normalizeState produces default', () => {
  const s = normalizeState(null);
  assert.deepEqual(s.entries, []);
  assert.equal(s.version, 1);
});

test('validateState sanitizes', () => {
  const s = validateState({ entries: [{ hours: 4, project: 'X' }] });
  assert.equal(s.entries.length, 1);
});

test('counts and totals', () => {
  const s = { version: 1, entries: [{ hours: 2 }, { hours: 3.5 }, { hours: 1 }] };
  assert.equal(entryCount(s), 3);
  assert.equal(totalHours(s), 6.5);
});

test('weekHours counts current week entries', () => {
  const today = new Date();
  const s = { version: 1, entries: [
    { date: dateStr(today), hours: 5 },
    { date: '2020-01-01', hours: 10 },
  ] };
  const wh = weekHours(s, today);
  assert.equal(wh, 5);
});

test('monthHours counts current month entries', () => {
  const today = new Date();
  const s = { version: 1, entries: [
    { date: dateStr(today), hours: 5 },
    { date: '2020-06-15', hours: 10 },
  ] };
  const mh = monthHours(s, today);
  assert.equal(mh, 5);
});

test('projectBreakdown groups hours', () => {
  const s = { entries: [
    { project: 'Frontend', hours: 2 },
    { project: 'Frontend', hours: 3 },
    { project: 'Backend', hours: 4 },
  ] };
  const st = projectBreakdown(s);
  assert.equal(st.Frontend.hours, 5);
  assert.equal(st.Frontend.count, 2);
  assert.equal(st.Backend.hours, 4);
});

test('addEntry appends', () => {
  const s = addEntry({ version: 1, entries: [] }, { date: dateStr(), project: 'Frontend', hours: 2 });
  assert.equal(s.entries.length, 1);
});

test('deleteEntry removes', () => {
  const s = { version: 1, entries: [{ id: 'a', hours: 2 }, { id: 'b', hours: 3 }] };
  const after = deleteEntry(s, 'a');
  assert.equal(after.entries.length, 1);
});

test('deleteEntriesByProject removes all project entries', () => {
  const s = { version: 1, entries: [{ project: 'Frontend', hours: 2 }, { project: 'Backend', hours: 3 }] };
  const after = deleteEntriesByProject(s, 'Frontend');
  assert.equal(after.entries.length, 1);
  assert.equal(after.entries[0].project, 'Backend');
});

test('searchEntries filters', () => {
  const s = { entries: [{ project: 'Frontend', note: 'nav fix', hours: 2 }, { project: 'Backend', note: '', hours: 3 }] };
  assert.equal(searchEntries(s, 'nav').length, 1);
  assert.equal(searchEntries(s, 'backend').length, 1);
});

test('sortByDateDesc sorts', () => {
  const s = [{ date: '2026-01-01' }, { date: '2026-12-01' }, { date: '2026-06-01' }];
  const out = sortByDateDesc(s);
  assert.equal(out[0].date, '2026-12-01');
});

test('formatHours formats', () => {
  assert.equal(formatHours(5), '5h');
  assert.equal(formatHours(5.5), '5h30p');
});

test('seed data structure', () => {
  assert.ok(SEED_ENTRIES.length >= 5);
  assert.ok(SEED_ENTRIES.every(e => e.hours > 0));
});
