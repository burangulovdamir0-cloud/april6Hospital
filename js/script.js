const users = [
  { username: 'operator1', password: '123' },
  { username: 'admin', password: '123' }
];
let requests = [];
try {
  const storedRequests = localStorage.getItem('emergencyRequests');
  if (storedRequests) {
    requests = JSON.parse(storedRequests);
  }
} catch (error) {
  console.error('Ошибка чтения из localStorage:', error);
  requests = [];
}
function checkAuth() {
  const currentUser = localStorage.getItem('currentUser');
  const isLoginPage = window.location.pathname.includes('index.html');
  if (!currentUser && !isLoginPage) {
    window.location.href = 'index.html';
    return false;
  } else if (currentUser) {
    const userElement = document.getElementById('currentUser');
    if (userElement) {
      userElement.textContent = currentUser;
    }
    return true;
  }
  return false;
}
document.addEventListener('DOMContentLoaded', function() {
  const isAuthenticated = checkAuth();
  const loginForm = document.getElementById('loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const username = document.getElementById('username')?.value?.trim() || '';
      const password = document.getElementById('password')?.value?.trim() || '';
      const errorElement = document.getElementById('loginError');
      if (!username || !password) {
        errorElement.textContent = 'Заполните все поля';
        return;
      }
      const user = users.find(u => u.username === username && u.password === password);
      if (user) {
        localStorage.setItem('currentUser', username);
        window.location.href = 'dashboard.html';
      } else {
        errorElement.textContent = 'Неверный логин или пароль';
      }
    });
  }
  const requestForm = document.getElementById('requestForm');
  if (requestForm) {
    requestForm.addEventListener('submit', function(e) {
      e.preventDefault();
      const submitBtn = document.getElementById('submitBtn');
      const messageDiv = document.getElementById('requestMessage');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Сохраняется...';
      messageDiv.textContent = '';
      messageDiv.className = 'message';
      const fullName = document.getElementById('fullName')?.value?.trim() || '';
      const address = document.getElementById('address')?.value?.trim() || '';
      const phone = document.getElementById('phone')?.value?.trim() || '';
      const status = document.getElementById('status')?.value || '';
      const dateTime = document.getElementById('dateTime')?.value || '';
      if (!fullName || !address || !phone || !dateTime) {
        messageDiv.textContent = 'Заполните все поля';
        messageDiv.className = 'message error';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Сохранить заявку';
        return;
      }
      const newRequest = {
        id: Date.now(),
        fullName: fullName,
        address: address,
        phone: phone,
        status: status,
        dateTime: dateTime,
        createdAt: new Date().toISOString()
      };
      requests.push(newRequest);
      try {
        localStorage.setItem('emergencyRequests', JSON.stringify(requests));
        messageDiv.textContent = 'Заявка успешно сохранена!';
        messageDiv.className = 'message success';
        requestForm.reset();
        setTimeout(() => {
          window.location.href = 'dashboard.html';
        }, 2000);
      } catch (error) {
        console.error('Ошибка сохранения в localStorage:', error);
        messageDiv.textContent = 'Ошибка сохранения заявки. Проверьте свободное место в хранилище.';
        messageDiv.className = 'message error';
        submitBtn.disabled = false;
        submitBtn.textContent = 'Сохранить заявку';
      }
    });
  }
  if (window.location.pathname.includes('dashboard.html')) {
    loadRequests();
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    if (searchBtn) {
      searchBtn.addEventListener('click', function() {
        const searchTerm = searchInput?.value?.toLowerCase() || '';
        loadRequests(searchTerm);
      });
    }
    if (searchInput) {
      searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
          const searchTerm = searchInput.value.toLowerCase();
          loadRequests(searchTerm);
        }
      });
    }
  }
});
function loadRequests(searchTerm = '') {
  const requestsList = document.getElementById('requestsList');
  if (!requestsList) return;
  requestsList.innerHTML = '';
  const filteredRequests = requests.filter(req =>
    !searchTerm || req.fullName.toLowerCase().includes(searchTerm)
  );
  if (filteredRequests.length === 0) {
    requestsList.innerHTML = '<p>Заявок не найдено</p>';
    return;
  }
  filteredRequests.forEach(req => {
    const card = document.createElement('div');
    card.className = 'request-card';
    card.innerHTML = `
      <div class="request-info">
        <strong>${req.fullName}</strong><br>
        <small>${req.address}</small><br>
        Телефон: ${req.phone}<br>
        Дата: ${new Date(req.dateTime).toLocaleString()}
      </div>
      <span class="request-status ${req.status === 'выполнена' ? 'status-completed' : 'status-pending'}">
        ${req.status}
      </span>
    `;
    requestsList.appendChild(card);
  });
}
function logout() {
  localStorage.removeItem('currentUser');
  window.location.href = 'index.html';
}
