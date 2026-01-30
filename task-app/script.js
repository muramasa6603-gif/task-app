let tasks = [];

// 表示画面の切り替え
function showView(viewId) {
  document.getElementById('list-view').style.display   = (viewId==='list-view')   ? 'block' : 'none';
  document.getElementById('create-view').style.display = (viewId==='create-view') ? 'block' : 'none';
  document.getElementById('detail-view').style.display = (viewId==='detail-view') ? 'block' : 'none';
}

// ローカルストレージからタスクを読み込む
function loadTasks() {
  const stored = localStorage.getItem('tasks');
  tasks = stored ? JSON.parse(stored) : [];
}

// タスクをローカルストレージに保存
function saveTasks() {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

// タスク一覧を表示
function renderList() {
  const sortOpt = document.getElementById('sortSelect').value;
  let sorted = tasks.slice();
  if (sortOpt === 'date') {
    sorted.sort((a,b) => new Date(a.dueDate) - new Date(b.dueDate));
  } else if (sortOpt === 'status') {
    sorted.sort((a,b) => a.completed - b.completed);
  }
  const ul = document.getElementById('taskList');
  ul.innerHTML = '';
  sorted.forEach(task => {
    const li = document.createElement('li');
    li.textContent = task.title + ' (期限:' + task.dueDate + ')';
    if (task.completed) li.classList.add('completed');

    // 完了/未完了ボタン
    const statusBtn = document.createElement('button');
    statusBtn.textContent = task.completed ? '未完了' : '完了';
    statusBtn.onclick = () => {
      task.completed = !task.completed;
      saveTasks();
      renderList();
    };

    // 詳細ボタン
    const detailBtn = document.createElement('button');
    detailBtn.textContent = '詳細';
    detailBtn.onclick = () => openDetail(task.id);

    li.appendChild(statusBtn);
    li.appendChild(detailBtn);
    ul.appendChild(li);
  });
}

// 新規作成画面を表示
function showCreate() {
  document.getElementById('new-title').value = '';
  document.getElementById('new-date').value = '';
  document.getElementById('new-detail').value = '';
  showView('create-view');
}

// 詳細/編集画面を表示
function openDetail(id) {
  const task = tasks.find(t => t.id === id);
  if (!task) return;
  document.getElementById('edit-id').value       = id;
  document.getElementById('edit-title').value    = task.title;
  document.getElementById('edit-date').value     = task.dueDate;
  document.getElementById('edit-detail').value   = task.detail || '';
  document.getElementById('edit-complete').checked = task.completed;
  showView('detail-view');
}

// 初期化処理
document.addEventListener('DOMContentLoaded', () => {
  loadTasks();
  renderList();
  showView('list-view');

  // ボタン・フォームのイベント登録
  document.getElementById('newTaskBtn').onclick      = showCreate;
  document.getElementById('cancelCreateBtn').onclick = () => showView('list-view');
  document.getElementById('cancelEditBtn').onclick   = () => showView('list-view');

  // 新規タスク保存
  document.getElementById('saveNewBtn').onclick = () => {
    const title = document.getElementById('new-title').value.trim();
    const due   = document.getElementById('new-date').value;
    const detail= document.getElementById('new-detail').value.trim();
    if (!title || !due) return;
    tasks.push({ id: Date.now(), title: title, dueDate: due, detail: detail, completed: false });
    saveTasks();
    renderList();
    showView('list-view');
  };

  // 編集タスク保存
  document.getElementById('saveEditBtn').onclick = () => {
    const id = Number(document.getElementById('edit-id').value);
    const task = tasks.find(t => t.id === id);
    if (!task) return;
    task.title     = document.getElementById('edit-title').value.trim();
    task.dueDate   = document.getElementById('edit-date').value;
    task.detail    = document.getElementById('edit-detail').value.trim();
    task.completed = document.getElementById('edit-complete').checked;
    saveTasks();
    renderList();
    showView('list-view');
  };

  // タスク削除
  document.getElementById('deleteBtn').onclick = () => {
    const id = Number(document.getElementById('edit-id').value);
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderList();
    showView('list-view');
  };

  // ソート変更時
  document.getElementById('sortSelect').onchange = () => renderList();
});