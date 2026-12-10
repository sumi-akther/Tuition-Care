// Sample data matching MySQL tables:
// users, students, tutors, subjects, tutor_subjects, tutor_requests, admin
// For Flask integration later, replace these arrays with fetch('/api/...') calls.

const users = [
  { user_id: 1, name: 'Sumi Lima', email: 'sumi@tuitioncare.org', role: 'admin' },
  { user_id: 2, name: 'Nusrat Jahan', email: 'nusrat@mail.com', role: 'student' },
  { user_id: 3, name: 'Tanvir Ahmed', email: 'tanvir@mail.com', role: 'student' },
  { user_id: 4, name: 'Farhana Karim', email: 'farhana@mail.com', role: 'student' },
  { user_id: 5, name: 'Tasnim Chowdhury', email: 'tasnim@mail.com', role: 'student' },
  { user_id: 6, name: 'Mahmudul Hasan', email: 'mahmudul@mail.com', role: 'tutor' },
  { user_id: 7, name: 'Sadia Afrin', email: 'sadia@mail.com', role: 'tutor' },
  { user_id: 8, name: 'Kamrul Islam', email: 'kamrul@mail.com', role: 'tutor' },
  { user_id: 9, name: 'Anika Tabassum', email: 'anika@mail.com', role: 'tutor' }
];

const admin = [{ admin_id: 1, user_id: 1, department: 'Operations' }];

const students = [
  { student_id: 101, user_id: 2, class: 'SSC (Grade 10)', institution: 'Uttara High School', location: 'Uttara' },
  { student_id: 102, user_id: 3, class: 'HSC 1st Year', institution: 'Notre Dame College', location: 'Dhanmondi' },
  { student_id: 103, user_id: 4, class: 'A-Level', institution: 'Scholastica', location: 'Gulshan' },
  { student_id: 104, user_id: 5, class: 'HSC 2nd Year', institution: 'Viqarunnisa Noon', location: 'Banani' }
];

const tutors = [
  { tutor_id: 201, user_id: 6, qualification: 'M.Sc. Physics, DU', location: 'Uttara', monthly_fee: 6000 },
  { tutor_id: 202, user_id: 7, qualification: 'B.A. English, JU', location: 'Dhanmondi', monthly_fee: 5000 },
  { tutor_id: 203, user_id: 8, qualification: 'B.Sc. Math, BUET', location: 'Gulshan', monthly_fee: 7000 },
  { tutor_id: 204, user_id: 9, qualification: 'M.Sc. Chemistry, DU', location: 'Banani', monthly_fee: 5500 }
];

const subjects = [
  { subject_id: 1, subject_name: 'Physics' },
  { subject_id: 2, subject_name: 'English' },
  { subject_id: 3, subject_name: 'Higher Math' },
  { subject_id: 4, subject_name: 'Chemistry' }
];

const tutor_subjects = [
  { tutor_id: 201, subject_id: 1 },
  { tutor_id: 202, subject_id: 2 },
  { tutor_id: 203, subject_id: 3 },
  { tutor_id: 204, subject_id: 4 }
];

const tutor_requests = [
  { request_id: 301, student_id: 101, tutor_id: 201, subject_id: 1, request_date: '2026-12-05', status: 'Pending' },
  { request_id: 302, student_id: 102, tutor_id: 203, subject_id: 3, request_date: '2026-12-04', status: 'Pending' },
  { request_id: 303, student_id: 103, tutor_id: 202, subject_id: 2, request_date: '2026-12-02', status: 'accepted' },
  { request_id: 304, student_id: 104, tutor_id: 204, subject_id: 4, request_date: '2026-11-28', status: 'Rejected' },
  { request_id: 305, student_id: 101, tutor_id: 202, subject_id: 2, request_date: '2026-11-15', status: 'Completed' }
];

let currentFilter = 'All';

// Helper functions
const findUser = (id) => users.find((u) => u.user_id === id) || {};
const findSubject = (id) => (subjects.find((s) => s.subject_id === id) || {}).subject_name || '-';
const tutorSubjectNames = (tutorId) =>
  tutor_subjects
    .filter((ts) => ts.tutor_id === tutorId)
    .map((ts) => findSubject(ts.subject_id))
    .join(', ');

const formatStatusLabel = (status) =>
  status === 'accepted' ? 'Accepted' : status;

const statusBadge = (status) =>
  `<span class="status status-${status.toLowerCase()}">${formatStatusLabel(status)}</span>`;

// Render Summary Cards
function renderSummary() {
  document.getElementById('totalStudents').textContent = students.length;
  document.getElementById('totalTutors').textContent = tutors.length;
  document.getElementById('totalRequests').textContent = tutor_requests.length;
  document.getElementById('pendingRequests').textContent = tutor_requests.filter(
    (r) => r.status.toLowerCase() === 'pending'
  ).length;
}

// Render Students Table
function renderStudents() {
  document.getElementById('studentsBody').innerHTML = students
    .map((s) => {
      const u = findUser(s.user_id);
      return `
        <tr>
          <td>#${s.student_id}</td>
          <td>${u.name}</td>
          <td>${u.email}</td>
          <td>${s.class}</td>
          <td>${s.institution}</td>
          <td>${s.location}</td>
        </tr>`;
    })
    .join('');
}

// Render Tutors Table
function renderTutors() {
  document.getElementById('tutorsBody').innerHTML = tutors
    .map((t) => {
      const u = findUser(t.user_id);
      return `
        <tr>
          <td>#${t.tutor_id}</td>
          <td>${u.name}</td>
          <td>${tutorSubjectNames(t.tutor_id)}</td>
          <td>${t.qualification}</td>
          <td>${t.location}</td>
          <td>${t.monthly_fee}</td>
        </tr>`;
    })
    .join('');
}

// Render Tutor Requests Table (used for both Dashboard and Requests tab)
function renderRequests(targetBodyId) {
  const list =
    currentFilter === 'All'
      ? tutor_requests
      : tutor_requests.filter((r) => r.status.toLowerCase() === currentFilter.toLowerCase());

  const html = list
    .map((r) => {
      const student = findUser((students.find((s) => s.student_id === r.student_id) || {}).user_id);
      const tutor = findUser((tutors.find((t) => t.tutor_id === r.tutor_id) || {}).user_id);
      const actions =
        r.status.toLowerCase() === 'pending'
          ? `<button class="btn btn-approve" onclick="updateStatus(${r.request_id}, 'accepted')">Accept</button>
             <button class="btn" onclick="updateStatus(${r.request_id}, 'Rejected')">Reject</button>`
          : '-';

      return `
        <tr>
          <td>#${r.request_id}</td>
          <td>${student.name || '-'}</td>
          <td>${tutor.name || '-'}</td>
          <td>${findSubject(r.subject_id)}</td>
          <td>${r.request_date}</td>
          <td>${statusBadge(r.status)}</td>
          <td>${actions}</td>
        </tr>`;
    })
    .join('');

  document.getElementById(targetBodyId).innerHTML =
    html || '<tr><td colspan="7">No requests found.</td></tr>';
}

function updateStatus(requestId, nextStatus) {
  const req = tutor_requests.find((r) => r.request_id === requestId);
  if (req) req.status = nextStatus;
  renderAll();
}

function renderAll() {
  renderSummary();
  renderStudents();
  renderTutors();
  renderRequests('dashRequestsBody');
  renderRequests('requestsBody');
}

// Navigation
document.querySelectorAll('.nav-link[data-section]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.section;
    document.querySelectorAll('.page').forEach((p) => (p.hidden = p.id !== target));
    document.querySelectorAll('.nav-link').forEach((n) => n.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('pageTitle').textContent = btn.textContent;
    document.getElementById('sidebar').classList.remove('open');
  });
});

// Status Filters
document.querySelectorAll('.filter-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    currentFilter = btn.dataset.status;
    document.querySelectorAll('.filter-btn').forEach((b) => {
      b.classList.toggle('active', b.dataset.status === currentFilter);
    });
    renderRequests('dashRequestsBody');
    renderRequests('requestsBody');
  });
});

// Mobile Sidebar & Logout Modal
const sidebar = document.getElementById('sidebar');
document.getElementById('openMenu').addEventListener('click', () => sidebar.classList.add('open'));
document.getElementById('closeMenu').addEventListener('click', () => sidebar.classList.remove('open'));

const logoutModal = document.getElementById('logoutModal');
document.getElementById('logoutBtn').addEventListener('click', () => (logoutModal.hidden = false));
document.getElementById('cancelLogout').addEventListener('click', () => (logoutModal.hidden = true));
document.getElementById('confirmLogout').addEventListener('click', () => {
  logoutModal.hidden = true;
  // In Flask, redirect to '/logout'
  document.body.innerHTML = '<div class="logged-out"><h2>Logged out</h2><p>Session ended. Refresh to return.</p></div>';
});

renderAll();
