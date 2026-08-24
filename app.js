const appShell = document.querySelector('#app-shell');
const modal = document.querySelector('#auth-modal');
const portal = document.querySelector('#portal');
const formError = document.querySelector('#form-error');
const loginForm = document.querySelector('#login-form');
const signupForm = document.querySelector('#signup-form');
const userBadge = document.querySelector('#user-badge');
const studentName = document.querySelector('#student-name');
const studentDashboard = document.querySelector('#student-dashboard');
const ownerDashboard = document.querySelector('#owner-dashboard');
const authTabs = document.querySelectorAll('.tab-button');
const authPanels = {
  login: document.querySelector('#login-panel'),
  signup: document.querySelector('#signup-panel'),
};

const USERS_KEY = 'hfs-it-academy-users';
const REQUESTS_KEY = 'hfs-it-academy-requests';
const OWNER_USERNAME = 'owner';
const OWNER_PASSWORD = 'hfs2026';

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY)) || {};
  } catch (error) {
    return {};
  }
}

function saveStoredUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getStoredRequests() {
  try {
    return JSON.parse(localStorage.getItem(REQUESTS_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveStoredRequests(requests) {
  localStorage.setItem(REQUESTS_KEY, JSON.stringify(requests));
}

function renderOwnerRequests() {
  const list = document.querySelector('#requests-list');
  const count = document.querySelector('#pending-count');
  const requests = getStoredRequests();

  if (count) {
    count.textContent = String(requests.length);
  }

  if (!list) return;

  if (!requests.length) {
    list.innerHTML = '<div class="empty-state">Žiadne nové requesty na prihlásenie.</div>';
    return;
  }

  list.innerHTML = requests.map((request) => `
    <div class="request-row">
      <div>
        <strong>${request.fullName}</strong>
        <span>@${request.username}</span>
      </div>
      <div>
        <small>${request.email}</small>
      </div>
      <div class="request-actions">
        <button class="approve-button" type="button" data-approve-request="${request.id}">Schváliť</button>
        <button class="reject-button" type="button" data-reject-request="${request.id}">Zamietnuť</button>
      </div>
    </div>
  `).join('');
}

function approveRequest(requestId) {
  const requests = getStoredRequests();
  const target = requests.find((request) => request.id === requestId);

  if (!target) return;

  const users = getStoredUsers();
  const normalized = target.username.toLowerCase();

  if (!users[normalized]) {
    users[normalized] = {
      username: target.username,
      fullName: target.fullName,
      email: target.email,
      password: target.password,
      role: 'student',
    };
  }

  saveStoredUsers(users);
  saveStoredRequests(requests.filter((request) => request.id !== requestId));
  renderOwnerRequests();
}

function rejectRequest(requestId) {
  const requests = getStoredRequests();
  saveStoredRequests(requests.filter((request) => request.id !== requestId));
  renderOwnerRequests();
}

function openAuthModal(mode = 'login') {
  modal.classList.add('is-open');
  modal.setAttribute('aria-hidden', 'false');
  setAuthMode(mode);
  const targetField = mode === 'login' ? '#username' : '#signup-name';
  setTimeout(() => document.querySelector(targetField)?.focus(), 50);
}

function closeAuthModal() {
  modal.classList.remove('is-open');
  modal.setAttribute('aria-hidden', 'true');
  formError.textContent = '';
  signupForm.reset();
  loginForm.reset();
}

function setAuthMode(mode) {
  authTabs.forEach((button) => {
    const active = button.dataset.tab === mode;
    button.classList.toggle('is-active', active);
  });

  Object.entries(authPanels).forEach(([key, panel]) => {
    panel.classList.toggle('hidden', key !== mode);
  });
}

function showPortal(user) {
  const isOwner = user.role === 'owner';
  userBadge.textContent = isOwner ? 'OWNER' : user.username.toUpperCase();
  studentName.textContent = isOwner ? 'supervisor' : user.username;
  studentDashboard.hidden = isOwner;
  ownerDashboard.hidden = !isOwner;

  if (isOwner) {
    renderOwnerRequests();
  }

  appShell.hidden = true;
  portal.hidden = false;
  window.scrollTo(0, 0);
}

function hidePortal() {
  loginForm.reset();
  signupForm.reset();
  portal.hidden = true;
  appShell.hidden = false;
  window.location.hash = 'top';
}

function signInWithCredentials(username, password) {
  const normalized = username.trim();

  if (normalized.toLowerCase() === OWNER_USERNAME && password === OWNER_PASSWORD) {
    return { username: OWNER_USERNAME, role: 'owner' };
  }

  const users = getStoredUsers();
  const candidate = users[normalized.toLowerCase()];

  if (!candidate) {
    return null;
  }

  if (candidate.password !== password) {
    return null;
  }

  return { username: candidate.username, role: 'student' };
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const username = document.querySelector('#username').value.trim();
  const password = document.querySelector('#password').value;

  const user = signInWithCredentials(username, password);

  if (!user) {
    formError.textContent = 'Nesprávne používateľské meno alebo heslo.';
    return;
  }

  closeAuthModal();
  showPortal(user);
}

function handleSignupSubmit(event) {
  event.preventDefault();
  const name = document.querySelector('#signup-name').value.trim();
  const username = document.querySelector('#signup-username').value.trim();
  const email = document.querySelector('#signup-email').value.trim();
  const password = document.querySelector('#signup-password').value;
  const confirmPassword = document.querySelector('#signup-confirm').value;

  if (password.length < 6) {
    formError.textContent = 'Heslo musí mať minimálne 6 znakov.';
    return;
  }

  if (password !== confirmPassword) {
    formError.textContent = 'Heslá sa nezhodujú.';
    return;
  }

  const users = getStoredUsers();
  const requests = getStoredRequests();
  const normalized = username.toLowerCase();

  if (normalized === OWNER_USERNAME || users[normalized]) {
    formError.textContent = 'Toto používateľské meno už existuje.';
    return;
  }

  if (requests.some((request) => request.username.toLowerCase() === normalized)) {
    formError.textContent = 'Tento request už čaká na schválenie.';
    return;
  }

  requests.push({
    id: crypto.randomUUID ? crypto.randomUUID() : `req-${Date.now()}-${Math.random().toString(16).slice(2)}`,
    username,
    fullName: name,
    email,
    password,
    createdAt: new Date().toISOString(),
  });

  saveStoredRequests(requests);
  setAuthMode('login');
  loginForm.reset();
  signupForm.reset();
  formError.textContent = 'Request bol odoslaný. Supervisor ho schváli a potom sa môžeš prihlásiť.';
  document.querySelector('#username').focus();
}

document.querySelectorAll('#open-login, #hero-login, #join-login, #owner-login').forEach((button) => {
  button.addEventListener('click', () => openAuthModal('login'));
});

document.querySelector('#open-signup').addEventListener('click', () => openAuthModal('signup'));
document.querySelector('#hero-signup').addEventListener('click', () => openAuthModal('signup'));
document.querySelector('#close-login').addEventListener('click', closeAuthModal);

modal.addEventListener('click', (event) => {
  if (event.target === modal) closeAuthModal();
});

authTabs.forEach((button) => {
  button.addEventListener('click', () => setAuthMode(button.dataset.tab));
});

loginForm.addEventListener('submit', handleLoginSubmit);
signupForm.addEventListener('submit', handleSignupSubmit);

document.querySelector('#logout').addEventListener('click', hidePortal);

document.addEventListener('click', (event) => {
  const approveButton = event.target.closest('[data-approve-request]');
  const rejectButton = event.target.closest('[data-reject-request]');

  if (approveButton) {
    approveRequest(approveButton.dataset.approveRequest);
  }

  if (rejectButton) {
    rejectRequest(rejectButton.dataset.rejectRequest);
  }
});

document.querySelector('#enter-game').addEventListener('click', () => {
  const toast = document.querySelector('#toast');
  toast.classList.add('show');
  window.setTimeout(() => toast.classList.remove('show'), 3500);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && modal.classList.contains('is-open')) {
    closeAuthModal();
  }
});
