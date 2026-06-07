const USERS = [
  { username: 'operator1', password: '123' },
  { username: 'admin', password: '123' }
];

let requests = JSON.parse(localStorage.getItem('emergencyRequests')) || [];
const checkAuth = () => {
  const user = localStorage.getItem('currentUser');
  if (!user && !window.location.pathname.includes('index.html')) {
    window.location.href = 'index.html';
    return false;
  }
  document.getElementById('currentUser')?.textContent = user;
  return !!user;
};
const logout = () => {
  localStorage.removeItem('currentUser');
  window.location.href = 'index.html';
};
const setupLogin = () => {
  const form = document.getElementById('loginForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const username = document.getElementById('username')?.value?.trim();
    const password = document.getElementById('password')?.value?.trim();
    const error = document.getElementById('loginError');
    if (!username || !password) {
      error.textContent = 'Заполните все поля';
      return;
    }
    const user = USERS.find(u => u.username === username && u.password === password);
    if (user) {
      localStorage.setItem('currentUser', username);
      window.location.href = 'dashboard.html';
    } else {
      error.textContent = 'Неверный логин или пароль';
    }
  });
};
const setupRequest = () => {
  const form = document.getElementById('requestForm');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    const msg = document.getElementById('requestMessage');
    btn.disabled = true;
    btn.textContent = 'Сохраняется...';
    msg.textContent = '';
    msg.className = 'message';
    const fullName = document.getElementById('fullName')?.value?.trim();
    const address = document.getElementById('address')?.value?.trim();
    const phone = document.getElementById('phone')?.value?.trim();
    const status = document.getElementById('status')?.value;
    const dateTime = document.getElementById('dateTime')?.value;

    if (!fullName || !address || !phone || !dateTime) {
      msg.textContent = 'Заполните все поля';
      msg.className = 'message error';
      btn.disabled = false;
      btn.textContent = 'Сохранить заявку';
      return;
    }
    requests.push({
      id: Date.now(),
      fullName,
      address,
      phone,
      status,
      dateTime,
      createdAt: new Date().toISOString()
    });
    try {
      localStorage.setItem('emergencyRequests', JSON.stringify(requests));
      msg.textContent = 'Заявка успешно сохранена!';
      msg.className = 'message success';
      form.reset();
      setTimeout(() => window.location.href = 'dashboard.html', 2000);
    } catch {
      msg.textContent = 'Ошибка сохранения заявки. Проверьте свободное место в хранилище.';
      msg.className = 'message error';
      btn.disabled = false;
      btn.textContent = 'Сохранить заявку';
    }
  });
};
const renderRequests = (search = '') => {
  const list = document.getElementById('requestsList');
  if (!list) return;
  list.innerHTML = '';
  const filtered = requests.filter(r => !search || r.fullName.toLowerCase().includes(search.toLowerCase()));
  if (filtered.length === 0) {
    list.innerHTML = '<p>Заявок не найдено</p>';
    return;
  }
  filtered.forEach(r => {
    const card = document.createElement('div');
    card.className = 'request-card';
    card.innerHTML = `
      <div class="request-info">
        <strong>${r.fullName}</strong><br>
        <small>${r.address}</small><br>
        Телефон: ${r.phone}<br>
        Дата: ${new Date(r.dateTime).toLocaleString()}
      </div>
      <span class="request-status ${r.status === 'выполнена' ? 'status-completed' : 'status-pending'}">
        ${r.status}
      </span>
    `;
    list.appendChild(card);
  });
};
const setupSearch = () => {
  const btn = document.getElementById('searchBtn');
  const input = document.getElementById('searchInput');
  btn?.addEventListener('click', () => renderRequests(input?.value?.toLowerCase()));
  input?.addEventListener('keypress', e => e.key === 'Enter' && renderRequests(input.value.toLowerCase()));
};
document.addEventListener('DOMContentLoaded', () => {
  checkAuth();
  if (window.location.pathname.includes('index.html')) setupLogin();
  else if (window.location.pathname.includes('dashboard.html')) {
    renderRequests();
    setupSearch();
    setupRequest();
  }
});
