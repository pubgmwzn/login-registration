/* ============================================================
   MPCI PORTAL — app.js
   In-browser data store: localStorage (no database required)
   ============================================================ */

'use strict';

/* ── IN-BROWSER DATA STORE ───────────────────────────────── */
/*
 * All user accounts are stored in localStorage under the key
 * "mpci_users" as a JSON array. No server or database is needed.
 * Data persists across browser sessions on the same device.
 */

const STORAGE_KEY = 'mpci_users';

function getUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

/* ── TAB SWITCHING ───────────────────────────────────────── */
function switchTab(name, btn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
  btn.classList.add('active');
  document.getElementById(name + 'Panel').classList.add('active');
}

/* ── PASSWORD EYE TOGGLE ─────────────────────────────────── */
const EYE_OPEN = `
  <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
  <circle cx="12" cy="12" r="3"/>
`;

const EYE_CLOSED = `
  <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8
           a18.45 18.45 0 0 1 5.06-5.94"/>
  <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8
           a18.5 18.5 0 0 1-2.16 3.19"/>
  <line x1="1" y1="1" x2="23" y2="23"/>
`;

function toggleEye(inputId, btn) {
  const input   = document.getElementById(inputId);
  const visible = input.type === 'text';
  input.type    = visible ? 'password' : 'text';
  btn.querySelector('svg').innerHTML = visible ? EYE_OPEN : EYE_CLOSED;
}

/* ── PASSWORD STRENGTH ───────────────────────────────────── */
const STRENGTH_COLORS = ['', '#ef4444', '#f97316', '#eab308', '#22c55e'];
const STRENGTH_LABELS = ['', 'Weak', 'Fair', 'Good', 'Strong'];
const STRENGTH_BARS   = ['s1', 's2', 's3', 's4'];

function checkStrength(value) {
  let score = 0;
  if (value.length >= 8)          score++;
  if (/[A-Z]/.test(value))        score++;
  if (/[0-9]/.test(value))        score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  STRENGTH_BARS.forEach((id, i) => {
    document.getElementById(id).style.background =
      i < score ? STRENGTH_COLORS[score] : 'var(--gray-200)';
  });

  const label = document.getElementById('strengthLabel');
  label.textContent = value.length ? STRENGTH_LABELS[score] : '';
  label.style.color = STRENGTH_COLORS[score];
}

/* ── FIELD STATE HELPERS ─────────────────────────────────── */
function setValid(fieldId) {
  const field = document.getElementById(fieldId);
  field.classList.remove('invalid');
  field.classList.add('valid');
}

function setInvalid(fieldId, message) {
  const field = document.getElementById(fieldId);
  field.classList.add('invalid');
  field.classList.remove('valid');
  if (message !== undefined && message !== null) {
    const errEl = field.querySelector('.err-msg');
    if (errEl) errEl.textContent = message;
  }
}

function clearState(fieldId) {
  const field = document.getElementById(fieldId);
  field.classList.remove('invalid', 'valid');
}

/* ── TOAST NOTIFICATION ──────────────────────────────────── */
let toastTimer = null;

function showToast(message, type = '') {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.className   = 'show ' + type;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.className = ''; }, 3200);
}

/* ── REGISTER ────────────────────────────────────────────── */
function handleRegister(event) {
  event.preventDefault();

  /* Collect values */
  const first    = document.getElementById('r_first').value.trim();
  const middle   = document.getElementById('r_middle').value.trim();
  const last     = document.getElementById('r_last').value.trim();
  const username = document.getElementById('r_username').value.trim();
  const email    = document.getElementById('r_email').value.trim();
  const phone    = document.getElementById('r_phone').value.trim();
  const role     = document.getElementById('r_role').value;
  const pass     = document.getElementById('r_pass').value;
  const confirm  = document.getElementById('r_confirm').value;

  const users = getUsers();
  let   valid = true;

  /* First name */
  if (!first) {
    setInvalid('r_first_field', 'First name is required.');
    valid = false;
  } else {
    setValid('r_first_field');
  }

  /* Last name */
  if (!last) {
    setInvalid('r_last_field', 'Last name is required.');
    valid = false;
  } else {
    setValid('r_last_field');
  }

  /* Username — required + unique */
  if (!username) {
    setInvalid('r_username_field', 'Username is required.');
    valid = false;
  } else if (users.some(u => u.username.toLowerCase() === username.toLowerCase())) {
    setInvalid('r_username_field', 'Username is already taken.');
    valid = false;
  } else {
    setValid('r_username_field');
  }

  /* Email — required, valid format, unique */
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!email) {
    setInvalid('r_email_field', 'Email is required.');
    valid = false;
  } else if (!emailPattern.test(email)) {
    setInvalid('r_email_field', 'Enter a valid email address.');
    valid = false;
  } else if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
    setInvalid('r_email_field', 'Email is already registered.');
    valid = false;
  } else {
    setValid('r_email_field');
  }

  /* Phone — required */
  if (!phone) {
    setInvalid('r_phone_field', 'Phone number is required.');
    valid = false;
  } else {
    setValid('r_phone_field');
  }

  /* Role — required */
  if (!role) {
    setInvalid('r_role_field', 'Please select a role.');
    valid = false;
  } else {
    setValid('r_role_field');
  }

  /* Password — minimum 8 characters */
  if (!pass || pass.length < 8) {
    setInvalid('r_pass_field', 'Password must be at least 8 characters.');
    valid = false;
  } else {
    setValid('r_pass_field');
  }

  /* Confirm password — must match */
  if (!confirm || confirm !== pass) {
    setInvalid('r_confirm_field', 'Passwords do not match.');
    valid = false;
  } else {
    setValid('r_confirm_field');
  }

  if (!valid) return;

  /* Save new account to localStorage */
  users.push({ first, middle, last, username, email, phone, role, pass });
  saveUsers(users);

  showToast('Account created! Redirecting to login…', 'success');

  /* Auto-redirect to login tab after short delay */
  setTimeout(() => {
    document.getElementById('registerForm').reset();
    document.querySelectorAll('#registerPanel .field').forEach(f => {
      f.classList.remove('valid', 'invalid');
    });
    checkStrength('');

    const loginTab = document.querySelectorAll('.tab-btn')[0];
    switchTab('login', loginTab);

    /* Pre-fill the username in the login form */
    document.getElementById('l_identifier').value = username;
  }, 1600);
}

/* ── LOGIN ───────────────────────────────────────────────── */
function handleLogin(event) {
  event.preventDefault();

  const identifier = document.getElementById('l_identifier').value.trim();
  const password   = document.getElementById('l_password').value;
  let   valid      = true;

  if (!identifier) {
    setInvalid('l_identifier_field', 'Please enter your username or email.');
    valid = false;
  } else {
    clearState('l_identifier_field');
  }

  if (!password) {
    setInvalid('l_password_field', 'Please enter your password.');
    valid = false;
  } else {
    clearState('l_password_field');
  }

  if (!valid) return;

  /* Look up user in localStorage */
  const users = getUsers();
  const user  = users.find(u =>
    (u.username.toLowerCase() === identifier.toLowerCase() ||
     u.email.toLowerCase()    === identifier.toLowerCase()) &&
    u.pass === password
  );

  if (!user) {
    setInvalid('l_identifier_field', '');
    setInvalid('l_password_field',   'Invalid username / email or password.');
    showToast('Login failed. Please check your credentials.', 'error');
    return;
  }

  showToast('Login successful!', 'success');
  setTimeout(() => openDashboard(user), 900);
}

/* ── OPEN DASHBOARD ──────────────────────────────────────── */
function openDashboard(user) {
  /* Populate dashboard content */
  document.getElementById('dashName').textContent        = user.first || user.username;
  document.getElementById('dashUsername').textContent    = user.username;
  document.getElementById('dashRole').textContent        = user.role;
  document.getElementById('dashAvatar').textContent      = (user.first || user.username)[0].toUpperCase();

  document.getElementById('dashboardView').classList.add('show');
}

/* ── LOGOUT ──────────────────────────────────────────────── */
function logout() {
  document.getElementById('dashboardView').classList.remove('show');
  document.getElementById('loginForm').reset();
  clearState('l_identifier_field');
  clearState('l_password_field');
  showToast('Logged out successfully.');
}

/* ── WIRE UP PASSWORD STRENGTH ON DOM READY ──────────────── */
document.addEventListener('DOMContentLoaded', () => {
  const passInput = document.getElementById('r_pass');
  if (passInput) {
    passInput.addEventListener('input', (e) => checkStrength(e.target.value));
  }
});

function selectRole(role, btn) {
  document.querySelectorAll('.role-option').forEach(b => b.classList.remove('selected'));
  btn.classList.add('selected');
  document.getElementById('r_role').value = role;
}