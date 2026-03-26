// ── State ──────────────────────────────────────────────────────────────────
const KEY = 'fintrack_v2';
let transactions = JSON.parse(localStorage.getItem(KEY)) || [];
let editingId = null;

const COLORS = ['#6c63ff','#22c55e','#ef4444','#f59e0b','#3b82f6','#ec4899','#14b8a6','#f97316','#8b5cf6','#06b6d4'];
const CAT_ICONS = {
  Salary:'💼', Freelance:'💻', Investment:'📈', Food:'🍔',
  Transport:'🚗', Shopping:'🛍️', Health:'💊', Entertainment:'🎬', Bills:'📄', Other:'📦'
};

// ── Persist ────────────────────────────────────────────────────────────────
function save() { localStorage.setItem(KEY, JSON.stringify(transactions)); }

// ── Helpers ────────────────────────────────────────────────────────────────
const fmt = n => '$' + Math.abs(n).toFixed(2);

function getMonthKey(dateStr) {
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleString('default', { month: 'short', year: 'numeric' });
}

function getLast6Months() {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleString('default', { month: 'short', year: 'numeric' }));
  }
  return months;
}

function groupByMonth(txs) {
  const map = {};
  txs.forEach(t => {
    const k = getMonthKey(t.date);
    if (!map[k]) map[k] = { income: 0, expense: 0 };
    map[k][t.type] += t.amount;
  });
  return map;
}

// ── Summary cards ──────────────────────────────────────────────────────────
function updateSummary() {
  const income  = transactions.filter(t => t.type === 'income').reduce((s,t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === 'expense').reduce((s,t) => s + t.amount, 0);
  const balance = income - expense;

  document.getElementById('total-income').textContent  = fmt(income);
  document.getElementById('total-expense').textContent = fmt(expense);

  const balEl = document.getElementById('balance');
  balEl.textContent = fmt(balance);
  balEl.style.color = balance < 0 ? 'var(--red)' : 'var(--text)';

  // This month savings
  const now = new Date();
  const thisMonth = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}`;
  const mIncome  = transactions.filter(t => t.type==='income'  && t.date.startsWith(thisMonth)).reduce((s,t)=>s+t.amount,0);
  const mExpense = transactions.filter(t => t.type==='expense' && t.date.startsWith(thisMonth)).reduce((s,t)=>s+t.amount,0);
  const mSavEl = document.getElementById('month-savings');
  mSavEl.textContent = fmt(mIncome - mExpense);
  mSavEl.style.color = (mIncome - mExpense) < 0 ? 'var(--red)' : 'var(--blue)';
}

// ── Charts ─────────────────────────────────────────────────────────────────
const charts = {};

function destroyChart(id) { if (charts[id]) { charts[id].destroy(); delete charts[id]; } }

function buildBarChart() {
  destroyChart('bar');
  const months = getLast6Months();
  const grouped = groupByMonth(transactions);
  charts['bar'] = new Chart(document.getElementById('bar-chart'), {
    type: 'bar',
    data: {
      labels: months,
      datasets: [
        { label: 'Income',   data: months.map(m => grouped[m]?.income  || 0), backgroundColor: '#22c55e', borderRadius: 6 },
        { label: 'Expenses', data: months.map(m => grouped[m]?.expense || 0), backgroundColor: '#ef4444', borderRadius: 6 }
      ]
    },
    options: {
      responsive: true,
      plugins: { legend: { position: 'top' } },
      scales: { y: { beginAtZero: true, grid: { color: '#f3f4f6' } }, x: { grid: { display: false } } }
    }
  });
}

function buildPieChart() {
  destroyChart('pie');
  const expenses = transactions.filter(t => t.type === 'expense');
  const catMap = {};
  expenses.forEach(t => { catMap[t.category] = (catMap[t.category] || 0) + t.amount; });
  const labels = Object.keys(catMap);
  if (!labels.length) return;
  charts['pie'] = new Chart(document.getElementById('pie-chart'), {
    type: 'doughnut',
    data: {
      labels,
      datasets: [{ data: Object.values(catMap), backgroundColor: COLORS.slice(0, labels.length), borderWidth: 2 }]
    },
    options: {
      cutout: '62%',
      plugins: { legend: { position: 'bottom', labels: { font: { size: 11 }, padding: 12 } } }
    }
  });
}

function buildLineChart() {
  destroyChart('line');
  const months = getLast6Months();
  const grouped = groupByMonth(transactions);
  let running = 0;
  const balances = months.map(m => {
    running += (grouped[m]?.income || 0) - (grouped[m]?.expense || 0);
    return running;
  });
  charts['line'] = new Chart(document.getElementById('line-chart'), {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'Balance',
        data: balances,
        borderColor: '#6c63ff',
        backgroundColor: 'rgba(108,99,255,0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#6c63ff',
        pointRadius: 5
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { grid: { color: '#f3f4f6' } }, x: { grid: { display: false } } }
    }
  });
}

function buildDonutChart() {
  destroyChart('donut');
  const income  = transactions.filter(t => t.type==='income').reduce((s,t)=>s+t.amount,0);
  const expense = transactions.filter(t => t.type==='expense').reduce((s,t)=>s+t.amount,0);
  charts['donut'] = new Chart(document.getElementById('donut-chart'), {
    type: 'doughnut',
    data: {
      labels: ['Income','Expenses'],
      datasets: [{ data: [income, expense], backgroundColor: ['#22c55e','#ef4444'], borderWidth: 2 }]
    },
    options: {
      cutout: '62%',
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function buildSavingsChart() {
  destroyChart('savings');
  const months = getLast6Months();
  const grouped = groupByMonth(transactions);
  const savings = months.map(m => (grouped[m]?.income || 0) - (grouped[m]?.expense || 0));
  charts['savings'] = new Chart(document.getElementById('savings-chart'), {
    type: 'bar',
    data: {
      labels: months,
      datasets: [{
        label: 'Savings',
        data: savings,
        backgroundColor: savings.map(v => v >= 0 ? 'rgba(34,197,94,0.75)' : 'rgba(239,68,68,0.75)'),
        borderRadius: 7
      }]
    },
    options: {
      responsive: true,
      plugins: { legend: { display: false } },
      scales: { y: { beginAtZero: true, grid: { color: '#f3f4f6' } }, x: { grid: { display: false } } }
    }
  });
}

// ── Category table ─────────────────────────────────────────────────────────
function buildCatTable() {
  const totalIncome  = transactions.filter(t=>t.type==='income').reduce((s,t)=>s+t.amount,0);
  const totalExpense = transactions.filter(t=>t.type==='expense').reduce((s,t)=>s+t.amount,0);
  const catMap = {};
  transactions.forEach(t => {
    const k = t.category + '|' + t.type;
    catMap[k] = (catMap[k] || 0) + t.amount;
  });
  const tbody = document.querySelector('#cat-table tbody');
  tbody.innerHTML = Object.entries(catMap).sort((a,b)=>b[1]-a[1]).map(([key, total]) => {
    const [cat, type] = key.split('|');
    const base = type === 'income' ? totalIncome : totalExpense;
    const pct = base ? ((total / base) * 100).toFixed(1) : '0.0';
    return `<tr>
      <td>${CAT_ICONS[cat] || '📦'} ${cat}</td>
      <td><span class="badge badge-${type}">${type}</span></td>
      <td>${fmt(total)}</td>
      <td>${pct}%</td>
    </tr>`;
  }).join('') || '<tr><td colspan="4" style="text-align:center;color:#d1d5db;padding:30px">No data yet</td></tr>';
}

// ── Savings table ──────────────────────────────────────────────────────────
function buildSavingsTable() {
  const months = getLast6Months();
  const grouped = groupByMonth(transactions);
  const tbody = document.querySelector('#savings-table tbody');
  tbody.innerHTML = months.map(m => {
    const inc = grouped[m]?.income  || 0;
    const exp = grouped[m]?.expense || 0;
    const sav = inc - exp;
    const rate = inc ? ((sav / inc) * 100).toFixed(1) : '—';
    return `<tr>
      <td>${m}</td>
      <td style="color:var(--green)">${fmt(inc)}</td>
      <td style="color:var(--red)">${fmt(exp)}</td>
      <td><span class="badge ${sav>=0?'badge-pos':'badge-neg'}">${sav>=0?'+':''}${fmt(sav)}</span></td>
      <td>${rate !== '—' ? rate + '%' : '—'}</td>
    </tr>`;
  }).join('');
}

// ── Month filter options ───────────────────────────────────────────────────
function populateMonthFilter() {
  const sel = document.getElementById('filter-month');
  const months = [...new Set(transactions.map(t => getMonthKey(t.date)))].sort((a,b) => new Date(a) - new Date(b));
  const current = sel.value;
  sel.innerHTML = '<option value="">All Months</option>' +
    months.map(m => `<option value="${m}" ${m===current?'selected':''}>${m}</option>`).join('');
}

// ── Transaction list ───────────────────────────────────────────────────────
function renderList() {
  const search    = document.getElementById('search').value.toLowerCase();
  const monthFilt = document.getElementById('filter-month').value;
  const typeFilt  = document.getElementById('filter-type').value;

  const filtered = transactions
    .filter(t => {
      const matchSearch = t.desc.toLowerCase().includes(search) || t.category.toLowerCase().includes(search);
      const matchMonth  = !monthFilt || getMonthKey(t.date) === monthFilt;
      const matchType   = !typeFilt  || t.type === typeFilt;
      return matchSearch && matchMonth && matchType;
    })
    .slice().sort((a,b) => new Date(b.date) - new Date(a.date));

  const list = document.getElementById('transaction-list');
  if (!filtered.length) {
    list.innerHTML = '<p class="empty-msg">No transactions found.</p>';
    return;
  }

  list.innerHTML = filtered.map(t => `
    <li class="tx-item ${t.type}">
      <div class="tx-icon">${CAT_ICONS[t.category] || '📦'}</div>
      <div class="tx-body">
        <div class="tx-desc">${t.desc}</div>
        <div class="tx-meta">${t.category} &bull; ${t.date}${t.note ? ' &bull; ' + t.note : ''}</div>
      </div>
      <div class="tx-right">
        <span class="tx-amount">${t.type==='income'?'+':'-'}${fmt(t.amount)}</span>
        <button class="icon-btn" onclick="openEdit('${t.id}')" title="Edit">✏️</button>
        <button class="icon-btn del" onclick="deleteTransaction('${t.id}')" title="Delete">🗑️</button>
      </div>
    </li>
  `).join('');
}

// ── Full render ────────────────────────────────────────────────────────────
function render() {
  updateSummary();
  buildBarChart();
  buildPieChart();
  buildLineChart();
  buildDonutChart();
  buildSavingsChart();
  buildCatTable();
  buildSavingsTable();
  populateMonthFilter();
  renderList();
}

// ── Modal ──────────────────────────────────────────────────────────────────
const overlay = document.getElementById('modal-overlay');

function openModal(id = null) {
  editingId = id;
  const form = document.getElementById('transaction-form');
  form.reset();
  document.getElementById('modal-title').textContent = id ? 'Edit Transaction' : 'Add Transaction';
  document.getElementById('submit-btn').textContent  = id ? 'Save Changes'     : 'Add Transaction';

  if (id) {
    const t = transactions.find(t => t.id === id);
    document.getElementById('desc').value     = t.desc;
    document.getElementById('amount').value   = t.amount;
    document.getElementById('type').value     = t.type;
    document.getElementById('category').value = t.category;
    document.getElementById('date').value     = t.date;
    document.getElementById('note').value     = t.note || '';
  } else {
    document.getElementById('date').valueAsDate = new Date();
  }
  overlay.classList.remove('hidden');
}

function closeModal() { overlay.classList.add('hidden'); editingId = null; }

function openEdit(id) { openModal(id); }
window.openEdit = openEdit;

function deleteTransaction(id) {
  if (!confirm('Delete this transaction?')) return;
  transactions = transactions.filter(t => t.id !== id);
  save(); render();
}
window.deleteTransaction = deleteTransaction;

// ── Form submit ────────────────────────────────────────────────────────────
document.getElementById('transaction-form').addEventListener('submit', e => {
  e.preventDefault();
  const desc     = document.getElementById('desc').value.trim();
  const amount   = parseFloat(document.getElementById('amount').value);
  const type     = document.getElementById('type').value;
  const category = document.getElementById('category').value;
  const date     = document.getElementById('date').value;
  const note     = document.getElementById('note').value.trim();

  if (!desc || isNaN(amount) || amount <= 0) return;

  if (editingId) {
    const idx = transactions.findIndex(t => t.id === editingId);
    transactions[idx] = { ...transactions[idx], desc, amount, type, category, date, note };
  } else {
    transactions.push({ id: Date.now().toString(), desc, amount, type, category, date, note });
  }

  save(); closeModal(); render();
});

// ── Event listeners ────────────────────────────────────────────────────────
document.getElementById('open-add-modal').addEventListener('click',   () => openModal());
document.getElementById('open-add-modal-2').addEventListener('click', () => openModal());
document.getElementById('close-modal').addEventListener('click',  closeModal);
document.getElementById('cancel-modal').addEventListener('click', closeModal);
overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

document.getElementById('search').addEventListener('input', renderList);
document.getElementById('filter-month').addEventListener('change', renderList);
document.getElementById('filter-type').addEventListener('change', renderList);

// ── Tab navigation ─────────────────────────────────────────────────────────
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    // Rebuild charts when switching to analytics/savings (canvas size may have changed)
    if (btn.dataset.tab === 'analytics') { buildLineChart(); buildDonutChart(); buildCatTable(); }
    if (btn.dataset.tab === 'savings')   { buildSavingsChart(); buildSavingsTable(); }
  });
});

// ── Init ───────────────────────────────────────────────────────────────────
document.getElementById('reset-data').addEventListener('click', () => {
  if (confirm('Are you sure you want to delete ALL transactions? This cannot be undone.')) {
    transactions = [];
    save();
    render();
  }
});

render();
