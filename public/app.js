// Frontend logic (vanilla JS). Uses Fetch to call backend APIs.
(function () {
  const API_BASE = (window.APP_CONFIG && window.APP_CONFIG.API_BASE) || window.API_BASE || '/api';

  // Elements
  const showLogin = document.getElementById('show-login');
  const showRegister = document.getElementById('show-register');
  const loginForm = document.getElementById('login-form');
  const registerForm = document.getElementById('register-form');
  const authArea = document.getElementById('auth-area');
  const userArea = document.getElementById('user-area');
  const userName = document.getElementById('user-name');
  const logoutBtn = document.getElementById('logout');
  const appSection = document.getElementById('app');
  const tasksList = document.getElementById('tasks');
  const newTaskForm = document.getElementById('new-task-form');

  // Helpers
  function token() {
    return localStorage.getItem('token');
  }

  function setAuth(user, t) {
    localStorage.setItem('token', t);
    localStorage.setItem('user', JSON.stringify(user));
    userName.textContent = user.name;
    authArea.classList.add('hidden');
    userArea.classList.remove('hidden');
    appSection.classList.remove('hidden');
    hideAuthForms();
    fetchTasks();
  }

  function clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    authArea.classList.remove('hidden');
    userArea.classList.add('hidden');
    appSection.classList.add('hidden');
  }

  function hideAuthForms() {
    loginForm.classList.add('hidden');
    registerForm.classList.add('hidden');
  }

  // Event bindings
  showLogin.addEventListener('click', () => {
    hideAuthForms();
    loginForm.classList.toggle('hidden');
  });
  showRegister.addEventListener('click', () => {
    hideAuthForms();
    registerForm.classList.toggle('hidden');
  });

  logoutBtn.addEventListener('click', () => {
    clearAuth();
  });

  // Auth forms
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const name = form.elements['name'].value.trim();
    const email = form.elements['email'].value.trim();
    const password = form.elements['password'].value;
    try {
      const res = await fetch(API_BASE + '/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Registration failed');
      setAuth(data.user, data.token);
    } catch (err) {
      alert(err.message);
    }
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const email = form.elements['email'].value.trim();
    const password = form.elements['password'].value;
    try {
      const res = await fetch(API_BASE + '/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      setAuth(data.user, data.token);
    } catch (err) {
      alert(err.message);
    }
  });

  // Tasks
  newTaskForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('task-title').value.trim();
    const description = document.getElementById('task-desc').value.trim();
    if (!title) return alert('Title required');
    try {
      const res = await fetch(API_BASE + '/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
        body: JSON.stringify({ title, description }),
      });
      const task = await res.json();
      if (!res.ok) throw new Error(task.message || 'Failed to create');
      formReset();
      prependTask(task);
    } catch (err) {
      alert(err.message);
    }
  });

  function formReset() {
    document.getElementById('task-title').value = '';
    document.getElementById('task-desc').value = '';
  }

  async function fetchTasks() {
    try {
      const res = await fetch(API_BASE + '/tasks', { headers: { Authorization: 'Bearer ' + token() } });
      const tasks = await res.json();
      if (!res.ok) throw new Error(tasks.message || 'Failed to fetch');
      renderTasks(tasks);
    } catch (err) {
      alert(err.message);
    }
  }

  function renderTasks(tasks) {
    tasksList.innerHTML = '';
    tasks.forEach((t) => appendTask(t));
  }

  function appendTask(t) {
    const li = document.createElement('li');
    li.className = 'task';
    li.dataset.id = t._id;
    li.innerHTML = `
      <div class="left">
        <input type="checkbox" class="toggle" ${t.completed ? 'checked' : ''} />
        <div>
          <div class="title ${t.completed ? 'completed' : ''}">${escapeHtml(t.title)}</div>
          <div class="desc">${escapeHtml(t.description || '')}</div>
        </div>
      </div>
      <div class="actions">
        <button class="delete">Delete</button>
      </div>
    `;
    const checkbox = li.querySelector('.toggle');
    checkbox.addEventListener('change', () => toggleComplete(t._id, checkbox.checked, li));
    li.querySelector('.delete').addEventListener('click', () => deleteTask(t._id, li));
    tasksList.appendChild(li);
  }

  function prependTask(t) {
    const li = document.createElement('li');
    li.className = 'task';
    li.dataset.id = t._id;
    li.innerHTML = `
      <div class="left">
        <input type="checkbox" class="toggle" />
        <div>
          <div class="title">${escapeHtml(t.title)}</div>
          <div class="desc">${escapeHtml(t.description || '')}</div>
        </div>
      </div>
      <div class="actions">
        <button class="delete">Delete</button>
      </div>
    `;
    const checkbox = li.querySelector('.toggle');
    checkbox.addEventListener('change', () => toggleComplete(t._id, checkbox.checked, li));
    li.querySelector('.delete').addEventListener('click', () => deleteTask(t._id, li));
    tasksList.insertBefore(li, tasksList.firstChild);
  }

  async function toggleComplete(id, completed, li) {
    try {
      const res = await fetch(API_BASE + '/tasks/' + id, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token() },
        body: JSON.stringify({ completed }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed');
      const titleEl = li.querySelector('.title');
      if (data.completed) titleEl.classList.add('completed');
      else titleEl.classList.remove('completed');
    } catch (err) {
      alert(err.message);
    }
  }

  async function deleteTask(id, li) {
    if (!confirm('Delete task?')) return;
    try {
      const res = await fetch(API_BASE + '/tasks/' + id, { method: 'DELETE', headers: { Authorization: 'Bearer ' + token() } });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Failed');
      li.remove();
    } catch (err) {
      alert(err.message);
    }
  }

  // Utility to avoid XSS in simple way
  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Init: check for token
  (function init() {
    const t = token();
    const user = localStorage.getItem('user');
    if (t && user) {
      setAuth(JSON.parse(user), t);
    }
  })();
})();
