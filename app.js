// Timesheet — app logic
import {
  STORAGE_KEY, PROJECTS, normalizeState, entryCount, totalHours, weekHours,
  monthHours, projectBreakdown, addEntry, deleteEntry, searchEntries,
  sortByDateDesc, formatHours, dateStr, genId,
} from './js/utils.js';
import { SEED_ENTRIES } from './js/data.js';

const $ = id => document.getElementById(id);

let state = load();

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return seed();
    const parsed = JSON.parse(raw);
    const normalized = normalizeState(parsed);
    if (!normalized.entries.length) return seed();
    return normalized;
  } catch {
    return seed();
  }
}

function seed() {
  const s = normalizeState({ entries: SEED_ENTRIES.map(e => ({ ...e, id: e.id || genId('t') })) });
  save(s);
  return s;
}

function save(s = state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove('show'), 2200);
}

function escapeHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function setView(name) {
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.view === name));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
}

function renderStats() {
  const st = projectBreakdown(state);
  $('topbarStats').innerHTML = `<span class="stat-pill">⏱️ <strong>${formatHours(totalHours(state))}</strong> tổng</span><span class="stat-pill">📅 <strong>${formatHours(weekHours(state))}</strong> tuần này</span>`;
  $('statsGrid').innerHTML = `
    <div class="stat-card"><div class="label">Tổng giờ</div><div class="value">${formatHours(totalHours(state))}</div></div>
    <div class="stat-card"><div class="label">Tuần này</div><div class="value">${formatHours(weekHours(state))}</div></div>
    <div class="stat-card"><div class="label">Tháng này</div><div class="value">${formatHours(monthHours(state))}</div></div>
    <div class="stat-card"><div class="label">Buổi làm</div><div class="value">${entryCount(state)}</div></div>
  `;
}

function renderList() {
  renderStats();
  const query = $('searchInput').value;
  const entries = searchEntries(state, query);
  $('entriesList').innerHTML = entries.length
    ? sortByDateDesc(entries).map(e => `
      <div class="entry-row" data-id="${e.id}">
        <div class="entry-icon">${iconForProject(e.project)}</div>
        <div class="entry-info">
          <div class="entry-project">${escapeHtml(e.project)}</div>
          <div class="entry-note">${escapeHtml(e.note) || '—'}</div>
          <div class="entry-meta">${escapeHtml(e.date)}</div>
        </div>
        <div class="entry-hours">${formatHours(e.hours)}</div>
        <button class="entry-del" data-action="delete" data-id="${e.id}">✕</button>
      </div>`).join('')
    : '<div class="empty">Không có buổi làm phù hợp</div>';

  $('entriesList').querySelectorAll('[data-action="delete"]').forEach(btn => {
    btn.addEventListener('click', () => {
      state = deleteEntry(state, btn.dataset.id);
      save();
      renderList();
      toast('Đã xóa buổi làm');
    });
  });
}

function iconForProject(p) {
  const map = { Frontend: '💻', Backend: '⚙️', Design: '🎨', Documentation: '📝', DevOps: '🚀', 'Khác': '🔨' };
  return map[p] || '🔨';
}

function submitAdd(e) {
  e.preventDefault();
  const hours = Number($('fHours').value);
  if (!hours || hours <= 0) return;
  state = addEntry(state, {
    date: $('fDate').value || dateStr(),
    project: $('fProject').value,
    hours,
    note: $('fNote').value.trim(),
  });
  save();
  $('fHours').value = 4;
  $('fNote').value = '';
  toast('Đã thêm buổi làm ⏱️');
  setView('list');
  renderList();
}

document.addEventListener('DOMContentLoaded', () => {
  $('fDate').value = dateStr();
  $('fProject').innerHTML = PROJECTS.map(p => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join('');
  document.querySelectorAll('.tab').forEach(t => t.addEventListener('click', () => setView(t.dataset.view)));
  $('searchInput').addEventListener('input', renderList);
  $('addForm').addEventListener('submit', submitAdd);
  renderList();
});
