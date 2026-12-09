const STATUSES = ['todo', 'doing', 'done'];
const KEY = 'taskflow.tasks';
const $ = (s) => document.querySelector(s);

let tasks = loadTasks();
let query = '';
let priorityFilter = 'all';

function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY));
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function saveTasks() {
  try { localStorage.setItem(KEY, JSON.stringify(tasks)); } catch { setStatus('Could not save tasks.'); }
}
function setStatus(msg) { $('#status').textContent = msg; }
function esc(s) { const d = document.createElement('div'); d.textContent = s; return d.innerHTML; }
function isOverdue(t) { return t.due && t.status !== 'done' && t.due < new Date().toISOString().slice(0, 10); }

function createCard(t, index) {
  const el = document.createElement('article');
  el.className = 'task-card' + (isOverdue(t) ? ' overdue' : '');
  el.draggable = true;
  el.dataset.id = t.id;
  el.innerHTML = `
    <p class="task-title" title="Double-click to edit">${esc(t.title)}</p>
    <div class="task-meta">
      <span class="priority priority-${t.priority}">${t.priority}</span>
      <span class="due">${t.due ? 'Due ' + esc(t.due) : 'No due date'}</span>
    </div>
    <div class="task-actions">
      <button data-action="left" aria-label="Move left" ${index === 0 ? 'disabled' : ''}>←</button>
      <button data-action="right" aria-label="Move right" ${index === 2 ? 'disabled' : ''}>→</button>
      <button data-action="delete" class="danger" aria-label="Delete task">Delete</button>
    </div>`;
  return el;
}

function render() {
  STATUSES.forEach((status, i) => {
    const col = document.querySelector(`.column[data-status="${status}"]`);
    const list = col.querySelector('.card-list');
    list.innerHTML = '';
    const visible = tasks.filter((t) =>
      t.status === status &&
      t.title.toLowerCase().includes(query) &&
      (priorityFilter === 'all' || t.priority === priorityFilter));
    visible.forEach((t) => list.appendChild(createCard(t, i)));
    col.querySelector('.count').textContent = `(${visible.length})`;
  });
  const pct = tasks.length ? Math.round(tasks.filter((t) => t.status === 'done').length / tasks.length * 100) : 0;
  $('#progress-bar').style.width = pct + '%';
  $('#progress-text').textContent = `${pct}% done`;
}

function update() { saveTasks(); render(); }
function moveTask(id, newStatus) {
  const t = tasks.find((x) => String(x.id) === String(id));
  if (t && STATUSES.includes(newStatus) && t.status !== newStatus) { t.status = newStatus; update(); }
}

// Add task
$('#task-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = $('#task-title').value.trim();
  if (!title) { setStatus('Please enter a task title.'); return; }
  tasks.push({ id: Date.now(), title, priority: $('#task-priority').value, due: $('#task-due').value, status: 'todo' });
  e.target.reset();
  $('#task-priority').value = 'medium';
  setStatus('');
  update();
});

// Event delegation: move / delete
$('#board').addEventListener('click', (e) => {
  const btn = e.target.closest('button[data-action]');
  if (!btn) return;
  const id = btn.closest('.task-card').dataset.id;
  const t = tasks.find((x) => String(x.id) === id);
  if (!t) return;
  const idx = STATUSES.indexOf(t.status);
  if (btn.dataset.action === 'left') moveTask(id, STATUSES[idx - 1]);
  if (btn.dataset.action === 'right') moveTask(id, STATUSES[idx + 1]);
  if (btn.dataset.action === 'delete' && confirm('Delete this task?')) {
    tasks = tasks.filter((x) => String(x.id) !== id);
    update();
  }
});

// Stretch: edit title on double-click
$('#board').addEventListener('dblclick', (e) => {
  const title = e.target.closest('.task-title');
  if (!title) return;
  const t = tasks.find((x) => String(x.id) === title.closest('.task-card').dataset.id);
  const next = t && prompt('Edit task title:', t.title);
  if (next && next.trim()) { t.title = next.trim(); update(); }
});

// Search + priority filter (does not touch saved data)
$('#search').addEventListener('input', (e) => { query = e.target.value.trim().toLowerCase(); render(); });
$('#filter-priority').addEventListener('change', (e) => { priorityFilter = e.target.value; render(); });

// Import sample tasks
$('#import-btn').addEventListener('click', async () => {
  const btn = $('#import-btn');
  btn.disabled = true;
  setStatus('Importing...');
  try {
    const res = await fetch('https://jsonplaceholder.typicode.com/todos?_limit=5');
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const items = await res.json();
    items.forEach((it, n) => {
      const due = new Date(Date.now() + (n + 1) * 86400000).toISOString().slice(0, 10);
      tasks.push({ id: Date.now() + n, title: it.title, priority: ['low', 'medium', 'high'][it.id % 3], due, status: it.completed ? 'done' : 'todo' });
    });
    update();
    setStatus(`Imported ${items.length} tasks.`);
  } catch (err) {
    setStatus('Could not import tasks. Check your connection and try again.');
  } finally { btn.disabled = false; }
});

// Stretch: clear board
$('#clear-btn').addEventListener('click', () => {
  if (tasks.length && confirm('Remove ALL tasks?')) { tasks = []; update(); setStatus('Board cleared.'); }
});

// Drag and drop
const board = $('#board');
board.addEventListener('dragstart', (e) => {
  const card = e.target.closest('.task-card');
  if (!card) return;
  e.dataTransfer.setData('text/plain', card.dataset.id);
  e.dataTransfer.effectAllowed = 'move';
  card.classList.add('dragging');
});
board.addEventListener('dragend', (e) => {
  e.target.classList?.remove('dragging');
  document.querySelectorAll('.column').forEach((c) => c.classList.remove('drag-over'));
});
document.querySelectorAll('.column').forEach((col) => {
  col.addEventListener('dragover', (e) => { e.preventDefault(); col.classList.add('drag-over'); });
  col.addEventListener('dragleave', (e) => { if (!col.contains(e.relatedTarget)) col.classList.remove('drag-over'); });
  col.addEventListener('drop', (e) => {
    e.preventDefault();
    col.classList.remove('drag-over');
    moveTask(e.dataTransfer.getData('text/plain'), col.dataset.status);
  });
});

render();
