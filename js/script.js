const PASS_MARK = 50;
const $ = (id) => document.getElementById(id);

/* ---------- Storage ---------- */
function load(key) {
  try {
    const data = JSON.parse(localStorage.getItem(key));
    return Array.isArray(data) ? data : [];
  } catch { return []; }
}
function store(key, data) {
  try { localStorage.setItem(key, JSON.stringify(data)); return true; }
  catch { return false; }
}

/* ---------- Calculation ---------- */
function gradeFor(percent, passed) {
  if (!passed) return 'U';
  const scale = [[91, 'O'], [81, 'A+'], [71, 'A'], [61, 'B+'], [56, 'B'], [50, 'C']];
  return scale.find(([min]) => percent >= min)[1];
}
function calculate(marks) {
  const total = marks.reduce((sum, m) => sum + m, 0);
  const percent = total / marks.length;
  const passed = marks.every((m) => m >= PASS_MARK);
  return { total, percent, passed, grade: gradeFor(percent, passed) };
}
const validMark = (v) => v.trim() !== '' && Number(v) >= 0 && Number(v) <= 100;

function showAlert(box, text, type) {
  box.textContent = text;
  box.className = `alert alert-${type}`;
}
function cell(row, content) {
  const td = row.insertCell();
  td.append(content);   // append() treats strings as text, so input cannot inject HTML
}

/* ---------- Calculator page ---------- */
function initCalculator() {
  const form = $('resultForm'), list = $('subjects');
  let records = load('results');

  function addSubject() {
    const row = document.createElement('div');
    const n = list.children.length + 1;
    row.className = 'subject';
    row.innerHTML = `<input class="form-control subject-name" value="Subject ${n}" aria-label="Subject name">
      <input class="form-control subject-mark" type="number" min="0" max="100" placeholder="Marks" aria-label="Marks">
      <button type="button" class="btn-close align-self-center" aria-label="Remove subject"></button>`;
    list.append(row);
  }
  const marks = () => [...list.querySelectorAll('.subject-mark')];

  function preview() {
    $('slipName').textContent = $('name').value.trim() || 'Name appears here';
    const inputs = marks();
    const ready = inputs.every((i) => validMark(i.value));
    const r = ready ? calculate(inputs.map((i) => Number(i.value))) : null;
    $('total').textContent = r ? r.total : 0;
    $('percent').textContent = `${r ? r.percent.toFixed(2) : '0.00'}%`;
    $('grade').textContent = r ? r.grade : '-';
    $('stamp').textContent = r ? (r.passed ? 'Pass' : 'Fail') : 'Waiting for marks';
    $('stamp').className = `stamp ${r ? (r.passed ? 'pass' : 'fail') : ''}`;
    return r;
  }

  function render() {
    const query = $('search').value.trim().toLowerCase();
    const body = $('records');
    body.textContent = '';
    records
      .filter((s) => `${s.name} ${s.reg}`.toLowerCase().includes(query))
      .forEach((s) => {
        const row = body.insertRow();
        [s.reg, s.name, `${s.percent.toFixed(2)}%`, `${s.passed ? 'Pass' : 'Fail'} (${s.grade})`].forEach((v) => cell(row, v));
        const del = document.createElement('button');
        del.className = 'btn btn-sm btn-outline-danger';
        del.textContent = 'Delete';
        del.onclick = () => { records = records.filter((x) => x.reg !== s.reg); store('results', records); render(); };
        cell(row, del);
      });
    if (!body.rows.length) {
      const td = body.insertRow().insertCell();
      td.colSpan = 5;
      td.textContent = records.length ? 'No result matches your search.' : 'No saved results yet. Enter marks above and save.';
    }
  }

  function reset() {
    form.reset();
    list.textContent = '';
    for (let i = 0; i < 5; i++) addSubject();
    $('message').classList.add('d-none');
    preview();
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    $('saved').classList.add('d-none');
    const name = $('name').value.trim(), reg = $('reg').value.trim().toUpperCase();
    const fail = (text) => showAlert($('message'), text, 'danger');
    if (!/^[A-Za-z][A-Za-z .]{1,49}$/.test(name)) return fail('Enter a name of 2 to 50 letters.');
    if (!/^[A-Z0-9]{6,15}$/.test(reg)) return fail('Register number must be 6 to 15 letters or digits.');
    const result = marks().length && preview();
    if (!result) return fail('Enter a mark from 0 to 100 for every subject.');
    const next = [...records.filter((s) => s.reg !== reg), { name, reg, ...result }];
    if (!store('results', next)) return fail('This browser blocked storage, so the result was not saved.');
    records = next;
    reset();
    showAlert($('saved'), `Result saved for ${name}.`, 'success');
    render();
  });
  form.addEventListener('reset', (event) => { event.preventDefault(); reset(); });
  form.addEventListener('input', preview);
  list.addEventListener('click', (event) => {   // event delegation
    if (!event.target.matches('.btn-close') || list.children.length === 1) return;
    event.target.parentElement.remove();
    preview();
  });
  $('addSubject').onclick = () => { if (list.children.length < 10) addSubject(); preview(); };
  $('search').addEventListener('input', render);
  $('clearAll').onclick = () => { records = []; store('results', records); render(); };
  reset();
  render();
}

/* ---------- Feedback page ---------- */
function initFeedback() {
  let items = load('feedback');
  function render() {
    const list = $('fbList');
    list.textContent = '';
    const add = (text) => {
      const li = document.createElement('li');
      li.className = 'list-group-item tw-break-words';
      li.textContent = text;
      list.append(li);
      return li;
    };
    if (!items.length) add('No feedback saved yet.');
    items.forEach((f, index) => {
      const li = add(`${f.name}: ${f.text} `);
      const del = document.createElement('button');
      del.className = 'btn btn-sm btn-link';
      del.textContent = 'Delete';
      del.onclick = () => { items.splice(index, 1); store('feedback', items); render(); };
      li.append(del);
    });
  }
  $('feedbackForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const name = $('fbName').value.trim(), email = $('fbEmail').value.trim(), text = $('fbText').value.trim();
    const fail = (msg) => showAlert($('fbAlert'), msg, 'danger');
    if (name.length < 2) return fail('Enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail('Enter an email like name@example.com.');
    if (text.length < 10) return fail('Write at least 10 characters.');
    const next = [{ name, email, text }, ...items];
    if (!store('feedback', next)) return fail('This browser blocked storage, so nothing was saved.');
    items = next;
    event.target.reset();
    showAlert($('fbAlert'), 'Feedback saved.', 'success');
    render();
  });
  render();
}

if ($('resultForm')) initCalculator();
if ($('feedbackForm')) initFeedback();
