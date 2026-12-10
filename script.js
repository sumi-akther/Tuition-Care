/* ==========================================================================
   Tuition Care — Simple & Beginner-Friendly JavaScript (script.js)
   Purpose:
   1. Toggle mobile navigation menu
   2. Handle homepage tutor search form & popular subject selection
   3. Switch between Student and Tutor forms on login.html and register.html
   4. Validate form inputs before future Python Flask & MySQL submission
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  initMobileNavigation();
  initHomepageSearch();
  initAuthForms();
});

/* --------------------------------------------------------------------------
   1. Mobile Navigation Toggle
   -------------------------------------------------------------------------- */
function initMobileNavigation() {
  const navToggleBtn = document.getElementById('navToggleBtn');
  const mobileMenu = document.getElementById('mobileMenu');

  if (!navToggleBtn || !mobileMenu) return;

  navToggleBtn.addEventListener('click', () => {
    const isOpen = mobileMenu.classList.toggle('is-open');
    navToggleBtn.setAttribute('aria-expanded', String(isOpen));
  });

  mobileMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      mobileMenu.classList.remove('is-open');
      navToggleBtn.setAttribute('aria-expanded', 'false');
    });
  });
}

/* --------------------------------------------------------------------------
   2. Homepage Search & Subject Quick-Select
   -------------------------------------------------------------------------- */
function initHomepageSearch() {
  const searchForm = document.getElementById('tutorSearchForm');
  const subjectSelect = document.getElementById('searchSubject');
  const modeSelect = document.getElementById('searchMode');
  const keywordInput = document.getElementById('searchKeyword');
  const searchMessage = document.getElementById('searchMessage');
  const subjectButtons = document.querySelectorAll('.subject-text-btn');

  if (!searchForm) return;

  // Clicking a subject name pre-fills the search box
  subjectButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const subjectValue = btn.dataset.subject || 'all';
      if (subjectSelect) {
        subjectSelect.value = subjectValue;
      }
      const searchSection = document.getElementById('search');
      if (searchSection) {
        searchSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      if (keywordInput) {
        keywordInput.focus();
      }
    });
  });

  // Display a clear summary when the search form is submitted
  // (Ready to connect directly to Python Flask GET /search)
  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!searchMessage) return;

    const subject = subjectSelect ? subjectSelect.options[subjectSelect.selectedIndex].text : 'All Subjects';
    const mode = modeSelect ? modeSelect.options[modeSelect.selectedIndex].text : 'Online or Home';
    const keyword = keywordInput && keywordInput.value.trim() ? keywordInput.value.trim() : 'Any location/topic';

    searchMessage.hidden = false;
    searchMessage.textContent = `Search ready for backend (/search): Subject = "${subject}", Mode = "${mode}", Keyword = "${keyword}".`;
  });
}

/* --------------------------------------------------------------------------
   3. Login & Registration Forms (Student / Tutor Tabs & Validation)
   -------------------------------------------------------------------------- */
function initAuthForms() {
  initPasswordToggles();
  initRoleSwitcher();
  initLoginFormValidation();
  initRegisterFormValidation();
}

function initPasswordToggles() {
  document.querySelectorAll('.password-toggle').forEach((toggleBtn) => {
    toggleBtn.addEventListener('click', () => {
      const input = document.getElementById(toggleBtn.dataset.target);
      if (!input) return;

      const isHidden = input.type === 'password';
      input.type = isHidden ? 'text' : 'password';
      toggleBtn.textContent = isHidden ? 'Hide' : 'Show';
      toggleBtn.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
    });
  });
}

function initRoleSwitcher() {
  const roleTabs = document.querySelectorAll('.role-tab');
  const roleInput = document.getElementById('accountRole');
  const authHeading = document.getElementById('authHeading');
  const authSubtext = document.getElementById('authSubtext');
  const tutorOnlySection = document.getElementById('tutorOnlyFields');
  const studentOnlyLevel = document.getElementById('studentLevelField');

  if (roleTabs.length === 0 || !roleInput) return;

  function setRole(role) {
    const isTutor = role === 'tutor';
    roleInput.value = isTutor ? 'tutor' : 'student';

    roleTabs.forEach((tab) => {
      const active = tab.dataset.role === roleInput.value;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    const isRegisterPage = Boolean(document.getElementById('registerForm'));
    if (authHeading && authSubtext) {
      if (isRegisterPage) {
        authHeading.textContent = isTutor ? 'Tutor Registration' : 'Student Registration';
        authSubtext.textContent = isTutor
          ? 'Create your tutor account to share your subjects and teaching experience.'
          : 'Create your student account to find and connect with tutors.';
      } else {
        authHeading.textContent = isTutor ? 'Tutor Login' : 'Student Login';
        authSubtext.textContent = isTutor
          ? 'Sign in to manage your tuition schedule and student requests.'
          : 'Sign in to search tutors and manage your study sessions.';
      }
    }

    if (tutorOnlySection) {
      tutorOnlySection.hidden = !isTutor;
      tutorOnlySection.querySelectorAll('input, select').forEach((field) => {
        field.disabled = !isTutor;
      });
    }

    if (studentOnlyLevel) {
      studentOnlyLevel.hidden = isTutor;
      const levelSelect = studentOnlyLevel.querySelector('select');
      if (levelSelect) levelSelect.disabled = isTutor;
    }

    const statusBanner = document.getElementById('formStatusBanner');
    if (statusBanner) {
      statusBanner.classList.remove('is-visible', 'is-success', 'is-error');
    }
  }

  roleTabs.forEach((tab) => {
    tab.addEventListener('click', () => setRole(tab.dataset.role || 'student'));
  });

  const params = new URLSearchParams(window.location.search);
  const urlRole = params.get('role');
  setRole(urlRole === 'tutor' ? 'tutor' : 'student');
}

function setFieldError(input, errorId, message) {
  const errorEl = document.getElementById(errorId);
  if (input) input.classList.toggle('is-invalid', Boolean(message));
  if (errorEl) errorEl.textContent = message;
}

function showStatusBanner(type, message) {
  const banner = document.getElementById('formStatusBanner');
  const textEl = document.getElementById('formStatusText');
  const iconEl = document.getElementById('formStatusIcon');
  if (!banner || !textEl) return;

  banner.classList.remove('is-success', 'is-error');
  banner.classList.add('is-visible', type === 'success' ? 'is-success' : 'is-error');
  if (iconEl) iconEl.textContent = type === 'success' ? '✓' : '!';
  textEl.textContent = message;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function initLoginFormValidation() {
  const loginForm = document.getElementById('loginForm');
  if (!loginForm) return;

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');
    const roleInput = document.getElementById('accountRole');
    let isValid = true;

    const emailVal = emailInput.value.trim();
    if (!emailVal || !isValidEmail(emailVal)) {
      setFieldError(emailInput, 'loginEmailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, 'loginEmailError', '');
    }

    if (!passwordInput.value || passwordInput.value.length < 6) {
      setFieldError(passwordInput, 'loginPasswordError', 'Password must be at least 6 characters.');
      isValid = false;
    } else {
      setFieldError(passwordInput, 'loginPasswordError', '');
    }

    if (!isValid) {
      showStatusBanner('error', 'Please fix the highlighted fields.');
      return;
    }

    const role = roleInput ? roleInput.value : 'student';
    showStatusBanner(
      'success',
      `Validated ${role} login for ${emailVal}. Ready for Python Flask /login endpoint.`
    );
  });
}

function initRegisterFormValidation() {
  const registerForm = document.getElementById('registerForm');
  if (!registerForm) return;

  registerForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const roleInput = document.getElementById('accountRole');
    const isTutor = roleInput && roleInput.value === 'tutor';

    const nameInput = document.getElementById('regFullName');
    const emailInput = document.getElementById('regEmail');
    const phoneInput = document.getElementById('regPhone');
    const passwordInput = document.getElementById('regPassword');
    const confirmInput = document.getElementById('regConfirmPassword');
    let isValid = true;

    if (!nameInput.value.trim() || nameInput.value.trim().length < 2) {
      setFieldError(nameInput, 'regFullNameError', 'Please enter your full name.');
      isValid = false;
    } else {
      setFieldError(nameInput, 'regFullNameError', '');
    }

    const emailVal = emailInput.value.trim();
    if (!emailVal || !isValidEmail(emailVal)) {
      setFieldError(emailInput, 'regEmailError', 'Please enter a valid email address.');
      isValid = false;
    } else {
      setFieldError(emailInput, 'regEmailError', '');
    }

    if (!phoneInput.value.trim() || phoneInput.value.trim().length < 8) {
      setFieldError(phoneInput, 'regPhoneError', 'Please enter a valid phone number.');
      isValid = false;
    } else {
      setFieldError(phoneInput, 'regPhoneError', '');
    }

    if (isTutor) {
      const subjectInput = document.getElementById('regSubject');
      const qualInput = document.getElementById('regQualification');

      if (subjectInput && !subjectInput.value) {
        setFieldError(subjectInput, 'regSubjectError', 'Please select your subject.');
        isValid = false;
      } else if (subjectInput) {
        setFieldError(subjectInput, 'regSubjectError', '');
      }

      if (qualInput && !qualInput.value.trim()) {
        setFieldError(qualInput, 'regQualificationError', 'Please enter your qualification.');
        isValid = false;
      } else if (qualInput) {
        setFieldError(qualInput, 'regQualificationError', '');
      }
    }

    if (!passwordInput.value || passwordInput.value.length < 6) {
      setFieldError(passwordInput, 'regPasswordError', 'Password must be at least 6 characters.');
      isValid = false;
    } else {
      setFieldError(passwordInput, 'regPasswordError', '');
    }

    if (confirmInput.value !== passwordInput.value || !confirmInput.value) {
      setFieldError(confirmInput, 'regConfirmPasswordError', 'Passwords do not match.');
      isValid = false;
    } else {
      setFieldError(confirmInput, 'regConfirmPasswordError', '');
    }

    if (!isValid) {
      showStatusBanner('error', 'Please fix the highlighted fields.');
      return;
    }

    const roleLabel = isTutor ? 'tutor' : 'student';
    showStatusBanner(
      'success',
      `Validated ${roleLabel} registration for ${emailVal}. Ready for Python Flask & MySQL.`
    );
  });
}
