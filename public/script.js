/* ======================================
   Student Course Registration — Frontend JS
   Uses Fetch API, DOM API, Form Validation
   ====================================== */

const API = '';  // same origin

// ---------- State ----------
let token = localStorage.getItem('token') || null;
let currentStudent = JSON.parse(localStorage.getItem('student') || 'null');
let allCourses = [];

// ---------- On Load ----------
document.addEventListener('DOMContentLoaded', () => {
  if (token && currentStudent) {
    onLoginSuccess();
  }
});

// ============================================================
//  SECTION NAVIGATION
// ============================================================
function showSection(name) {
  // Hide all sections
  const sections = ['homeSection', 'loginSection', 'registerSection', 'coursesSection', 'enrollmentsSection'];
  sections.forEach(s => {
    const el = document.getElementById(s);
    if (el) el.style.display = 'none';
  });

  // Remove active class from nav links
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  switch (name) {
    case 'home':
      document.getElementById('homeSection').style.display = 'flex';
      document.getElementById('navHome').classList.add('active');
      break;
    case 'login':
      document.getElementById('loginSection').style.display = 'flex';
      clearForms();
      break;
    case 'register':
      document.getElementById('registerSection').style.display = 'flex';
      clearForms();
      break;
    case 'courses':
      document.getElementById('coursesSection').style.display = 'block';
      document.getElementById('navCourses').classList.add('active');
      loadCourses();
      break;
    case 'enrollments':
      document.getElementById('enrollmentsSection').style.display = 'block';
      document.getElementById('navEnrollments').classList.add('active');
      loadEnrollments();
      break;
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============================================================
//  AUTH: LOGIN
// ============================================================
async function handleLogin(e) {
  e.preventDefault();
  clearErrors('login');

  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;

  // Client-side validation
  let valid = true;
  if (!validateEmail(email)) {
    showFieldError('loginEmailError', 'Please enter a valid email address');
    valid = false;
  }
  if (password.length < 6) {
    showFieldError('loginPasswordError', 'Password must be at least 6 characters');
    valid = false;
  }
  if (!valid) return;

  setLoading('loginBtn', true);

  try {
    const res = await fetch(`${API}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      document.getElementById('loginGlobalError').textContent = data.error || 'Login failed';
      setLoading('loginBtn', false);
      return;
    }

    token = data.token;
    currentStudent = data.student;
    localStorage.setItem('token', token);
    localStorage.setItem('student', JSON.stringify(currentStudent));

    showToast('success', `Welcome back, ${currentStudent.name}!`);
    onLoginSuccess();
  } catch (err) {
    document.getElementById('loginGlobalError').textContent = 'Network error. Please try again.';
    setLoading('loginBtn', false);
  }
}

// ============================================================
//  AUTH: REGISTER
// ============================================================
async function handleRegister(e) {
  e.preventDefault();
  clearErrors('register');

  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const confirm = document.getElementById('regConfirm').value;

  // Client-side validation
  let valid = true;
  if (name.length < 2) {
    showFieldError('regNameError', 'Name must be at least 2 characters');
    valid = false;
  }
  if (!validateEmail(email)) {
    showFieldError('regEmailError', 'Please enter a valid email address');
    valid = false;
  }
  if (password.length < 6) {
    showFieldError('regPasswordError', 'Password must be at least 6 characters');
    valid = false;
  }
  if (password !== confirm) {
    showFieldError('regConfirmError', 'Passwords do not match');
    valid = false;
  }
  if (!valid) return;

  setLoading('registerBtn', true);

  try {
    const res = await fetch(`${API}/api/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password })
    });
    const data = await res.json();

    if (!res.ok) {
      document.getElementById('registerGlobalError').textContent = data.error || 'Registration failed';
      setLoading('registerBtn', false);
      return;
    }

    token = data.token;
    currentStudent = data.student;
    localStorage.setItem('token', token);
    localStorage.setItem('student', JSON.stringify(currentStudent));

    showToast('success', `Account created! Welcome, ${currentStudent.name}!`);
    onLoginSuccess();
  } catch (err) {
    document.getElementById('registerGlobalError').textContent = 'Network error. Please try again.';
    setLoading('registerBtn', false);
  }
}

// ============================================================
//  POST-LOGIN UI UPDATE
// ============================================================
function onLoginSuccess() {
  // Show authenticated nav items
  document.getElementById('navCourses').style.display = 'inline-block';
  document.getElementById('navEnrollments').style.display = 'inline-block';
  document.getElementById('navUser').style.display = 'inline-block';
  document.getElementById('navUser').textContent = `👤 ${currentStudent.name}`;
  document.getElementById('navLogout').style.display = 'inline-block';

  // Navigate to courses
  showSection('courses');
}

function logout() {
  token = null;
  currentStudent = null;
  localStorage.removeItem('token');
  localStorage.removeItem('student');

  // Hide authenticated nav items
  document.getElementById('navCourses').style.display = 'none';
  document.getElementById('navEnrollments').style.display = 'none';
  document.getElementById('navUser').style.display = 'none';
  document.getElementById('navLogout').style.display = 'none';

  showToast('info', 'You have been logged out');
  showSection('home');
}

// ============================================================
//  COURSES
// ============================================================
async function loadCourses() {
  const grid = document.getElementById('coursesGrid');
  const empty = document.getElementById('coursesEmpty');

  grid.innerHTML = '<div class="empty-state"><div class="btn-loader" style="width:40px;height:40px;border-width:3px;margin:0 auto;"></div><p style="margin-top:1rem;color:var(--text-muted);">Loading courses...</p></div>';

  try {
    const res = await fetch(`${API}/api/courses`);
    const courses = await res.json();
    allCourses = courses;

    // Also load my enrollments to check which ones I'm in
    let myEnrolledIds = [];
    if (token) {
      const eres = await fetch(`${API}/api/enrollments/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const enrollments = await eres.json();
      myEnrolledIds = enrollments.map(e => e.course._id);
    }

    renderCourses(courses, myEnrolledIds);
  } catch (err) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    showToast('error', 'Failed to load courses');
  }
}

function renderCourses(courses, myEnrolledIds = []) {
  const grid = document.getElementById('coursesGrid');
  const empty = document.getElementById('coursesEmpty');

  if (courses.length === 0) {
    grid.innerHTML = '';
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';
  grid.innerHTML = courses.map(c => {
    const isFull = c.enrolled >= c.maxCapacity;
    const isEnrolled = myEnrolledIds.includes(c._id);
    const capacityPercent = Math.round((c.enrolled / c.maxCapacity) * 100);

    let actionBtn = '';
    if (isEnrolled) {
      actionBtn = `<button class="btn btn-success btn-sm" disabled>✓ Enrolled</button>`;
    } else if (isFull) {
      actionBtn = `<button class="btn btn-outline btn-sm" disabled>Full</button>`;
    } else {
      actionBtn = `<button class="btn btn-primary btn-sm" onclick="enrollInCourse('${c._id}')">Enroll Now</button>`;
    }

    return `
      <div class="course-card">
        <div class="course-header">
          <span class="course-code">${c.code}</span>
          <span class="course-credits">⭐ ${c.credits} Credits</span>
        </div>
        <h3 class="course-title">${c.title}</h3>
        <p class="course-description">${c.description}</p>
        <div class="course-meta">
          <div class="course-meta-item">
            <span class="course-meta-icon">👨‍🏫</span>
            <span>${c.instructor}</span>
          </div>
          <div class="course-meta-item">
            <span class="course-meta-icon">🕐</span>
            <span>${c.schedule}</span>
          </div>
        </div>
        <div class="capacity-bar">
          <div class="capacity-fill ${isFull ? 'full' : ''}" style="width: ${capacityPercent}%"></div>
        </div>
        <div class="course-footer">
          <span class="capacity-text">${c.enrolled}/${c.maxCapacity} enrolled</span>
          ${actionBtn}
        </div>
      </div>
    `;
  }).join('');
}

function filterCourses() {
  const query = document.getElementById('courseSearch').value.toLowerCase();
  const filtered = allCourses.filter(c =>
    c.title.toLowerCase().includes(query) ||
    c.code.toLowerCase().includes(query) ||
    c.instructor.toLowerCase().includes(query) ||
    c.description.toLowerCase().includes(query)
  );

  // Re-fetch enrolled IDs for accurate button states
  if (token) {
    fetch(`${API}/api/enrollments/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => res.json())
    .then(enrollments => {
      const myEnrolledIds = enrollments.map(e => e.course._id);
      renderCourses(filtered, myEnrolledIds);
    })
    .catch(() => renderCourses(filtered, []));
  } else {
    renderCourses(filtered, []);
  }
}

// ============================================================
//  ENROLLMENT
// ============================================================
async function enrollInCourse(courseId) {
  try {
    const res = await fetch(`${API}/api/enrollments`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ courseId })
    });
    const data = await res.json();

    if (!res.ok) {
      showToast('error', data.error || 'Enrollment failed');
      return;
    }

    showToast('success', 'Successfully enrolled in the course!');
    loadCourses(); // Refresh to update UI states
  } catch (err) {
    showToast('error', 'Network error. Please try again.');
  }
}

async function loadEnrollments() {
  const wrapper = document.getElementById('enrollmentsTableWrapper');
  const body = document.getElementById('enrollmentsBody');
  const empty = document.getElementById('enrollmentsEmpty');
  const credits = document.getElementById('totalCredits');

  body.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;"><div class="btn-loader" style="width:30px;height:30px;border-width:3px;margin:0 auto;"></div></td></tr>';
  wrapper.style.display = 'block';
  empty.style.display = 'none';
  credits.style.display = 'none';

  try {
    const res = await fetch(`${API}/api/enrollments/me`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const enrollments = await res.json();

    if (enrollments.length === 0) {
      wrapper.style.display = 'none';
      empty.style.display = 'block';
      return;
    }

    let totalCreds = 0;
    body.innerHTML = enrollments.map(en => {
      const c = en.course;
      totalCreds += c.credits;
      const date = new Date(en.enrolledAt).toLocaleDateString('en-US', {
        year: 'numeric', month: 'short', day: 'numeric'
      });
      return `
        <tr>
          <td><span class="course-code">${c.code}</span></td>
          <td><strong>${c.title}</strong></td>
          <td>${c.instructor}</td>
          <td>${c.credits}</td>
          <td>${c.schedule}</td>
          <td>${date}</td>
          <td><button class="btn btn-danger btn-sm" onclick="dropCourse('${en._id}')">Drop</button></td>
        </tr>
      `;
    }).join('');

    document.getElementById('creditsCount').textContent = totalCreds;
    credits.style.display = 'block';
  } catch (err) {
    wrapper.style.display = 'none';
    empty.style.display = 'block';
    showToast('error', 'Failed to load enrollments');
  }
}

async function dropCourse(enrollmentId) {
  if (!confirm('Are you sure you want to drop this course?')) return;

  try {
    const res = await fetch(`${API}/api/enrollments/${enrollmentId}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();

    if (!res.ok) {
      showToast('error', data.error || 'Failed to drop course');
      return;
    }

    showToast('success', 'Course dropped successfully');
    loadEnrollments();
  } catch (err) {
    showToast('error', 'Network error. Please try again.');
  }
}

// ============================================================
//  UTILITIES
// ============================================================
function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function showFieldError(id, msg) {
  document.getElementById(id).textContent = msg;
}

function clearErrors(prefix) {
  if (prefix === 'login') {
    document.getElementById('loginEmailError').textContent = '';
    document.getElementById('loginPasswordError').textContent = '';
    document.getElementById('loginGlobalError').textContent = '';
  } else {
    document.getElementById('regNameError').textContent = '';
    document.getElementById('regEmailError').textContent = '';
    document.getElementById('regPasswordError').textContent = '';
    document.getElementById('regConfirmError').textContent = '';
    document.getElementById('registerGlobalError').textContent = '';
  }
}

function clearForms() {
  document.getElementById('loginForm').reset();
  document.getElementById('registerForm').reset();
  clearErrors('login');
  clearErrors('register');
}

function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  const text = btn.querySelector('.btn-text');
  const loader = btn.querySelector('.btn-loader');

  if (loading) {
    btn.disabled = true;
    text.style.display = 'none';
    loader.style.display = 'inline-block';
  } else {
    btn.disabled = false;
    text.style.display = 'inline';
    loader.style.display = 'none';
  }
}

// ---------- Toast System ----------
function showToast(type, message) {
  const container = document.getElementById('toastContainer');
  const icons = { success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span class="toast-icon">${icons[type] || 'ℹ️'}</span>
    <span class="toast-text">${message}</span>
    <button class="toast-close" onclick="this.parentElement.remove()">×</button>
  `;

  container.appendChild(toast);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    if (toast.parentElement) {
      toast.style.animation = 'slideOutRight 0.3s ease forwards';
      setTimeout(() => toast.remove(), 300);
    }
  }, 4000);
}
