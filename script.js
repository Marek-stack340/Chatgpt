/* ===== HFS IT ACADEMY — Main Script ===== */

/* --- Scroll fade-in --- */
document.addEventListener('DOMContentLoaded', () => {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
  }, { threshold: 0.12 });
  document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
});

/* --- Toast helper --- */
function showToast(msg, type = 'success') {
  let t = document.getElementById('toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast'; t.className = 'toast';
    t.innerHTML = '<span class="toast-icon"></span><span class="toast-msg"></span>';
    document.body.appendChild(t);
  }
  const icons = { success: '✅', error: '❌', info: 'ℹ️' };
  t.querySelector('.toast-icon').textContent = icons[type] || '💬';
  t.querySelector('.toast-msg').textContent = msg;
  t.className = `toast ${type} show`;
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), 3500);
}

/* --- Password toggle --- */
function initPasswordToggles() {
  document.querySelectorAll('.toggle-pw').forEach(btn => {
    btn.addEventListener('click', () => {
      const inp = btn.closest('.input-icon-wrap').querySelector('input');
      const isText = inp.type === 'text';
      inp.type = isText ? 'password' : 'text';
      btn.textContent = isText ? '👁️' : '🙈';
    });
  });
}

/* --- Password strength --- */
function initPasswordStrength() {
  const inp = document.getElementById('password');
  const fill = document.getElementById('strengthFill');
  const label = document.getElementById('strengthLabel');
  if (!inp || !fill) return;
  inp.addEventListener('input', () => {
    const v = inp.value;
    let score = 0;
    if (v.length >= 8) score++;
    if (/[A-Z]/.test(v)) score++;
    if (/[0-9]/.test(v)) score++;
    if (/[^A-Za-z0-9]/.test(v)) score++;
    const colors = ['#ff4d6d', '#ff9f43', '#00d4aa', '#6c63ff'];
    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
    fill.style.width = `${score * 25}%`;
    fill.style.background = colors[score - 1] || '#333';
    if (label) label.textContent = score > 0 ? labels[score - 1] : '';
  });
}

/* --- Form validation helpers --- */
function showError(fieldId, msg) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(fieldId + 'Error');
  if (field) field.classList.add('error');
  if (errEl) { errEl.textContent = msg; errEl.classList.add('show'); }
}
function clearError(fieldId) {
  const field = document.getElementById(fieldId);
  const errEl = document.getElementById(fieldId + 'Error');
  if (field) field.classList.remove('error');
  if (errEl) errEl.classList.remove('show');
}
function clearErrors() {
  document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.error-msg').forEach(el => el.classList.remove('show'));
}

/* --- Login Form --- */
function initLoginForm() {
  const form = document.getElementById('loginForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault(); clearErrors();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    let valid = true;
    if (!email) { showError('email', 'Email is required.'); valid = false; }
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'Enter a valid email.'); valid = false; }
    if (!password) { showError('password', 'Password is required.'); valid = false; }
    if (!valid) return;
    const btn = form.querySelector('[type=submit]');
    btn.textContent = 'Signing in…'; btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Sign In'; btn.disabled = false;
      showToast('Welcome back to HFS IT ACADEMY! 🎉', 'success');
      setTimeout(() => { window.location.href = 'index.html'; }, 1800);
    }, 1400);
  });
}

/* --- Register Form --- */
function initRegisterForm() {
  const form = document.getElementById('registerForm');
  if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault(); clearErrors();
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;
    const terms = document.getElementById('terms').checked;
    let valid = true;
    if (!firstName) { showError('firstName', 'First name is required.'); valid = false; }
    if (!lastName) { showError('lastName', 'Last name is required.'); valid = false; }
    if (!username || username.length < 3) { showError('username', 'Username must be at least 3 characters.'); valid = false; }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showError('email', 'Enter a valid email.'); valid = false; }
    if (!password || password.length < 8) { showError('password', 'Password must be at least 8 characters.'); valid = false; }
    if (password !== confirm) { showError('confirmPassword', 'Passwords do not match.'); valid = false; }
    if (!terms) { showToast('Please accept the Terms of Service.', 'error'); valid = false; }
    if (!valid) return;
    const btn = form.querySelector('[type=submit]');
    btn.textContent = 'Creating account…'; btn.disabled = true;
    setTimeout(() => {
      btn.textContent = 'Create Account'; btn.disabled = false;
      showToast('Account created! Welcome to HFS IT ACADEMY 🚀', 'success');
      setTimeout(() => { window.location.href = 'login.html'; }, 2000);
    }, 1600);
  });
}

/* --- Animated counter (stats on home page) --- */
function animateCounters() {
  document.querySelectorAll('.stat-num[data-target]').forEach(el => {
    const target = parseInt(el.dataset.target);
    let cur = 0;
    const step = Math.ceil(target / 60);
    const timer = setInterval(() => {
      cur = Math.min(cur + step, target);
      el.textContent = cur + (el.dataset.suffix || '');
      if (cur >= target) clearInterval(timer);
    }, 25);
  });
}

const statsObserver = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { animateCounters(); statsObserver.disconnect(); } });
}, { threshold: 0.5 });
const statsEl = document.querySelector('.stats');
if (statsEl) statsObserver.observe(statsEl);

/* --- Init everything --- */
initPasswordToggles();
initPasswordStrength();
initLoginForm();
initRegisterForm();
