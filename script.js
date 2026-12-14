
/* ==========================================================================
   Tuition Care — JavaScript
   Features:
   1. Mobile navigation
   2. Homepage tutor search
   3. Student / Tutor role switching
   4. Password show / hide
   5. Login form validation
   6. Registration form validation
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

  subjectButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const subjectValue = btn.dataset.subject || 'all';

      if (subjectSelect) {
        subjectSelect.value = subjectValue;
      }

      const searchSection = document.getElementById('search');

      if (searchSection) {
        searchSection.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }

      if (keywordInput) {
        keywordInput.focus();
      }
    });
  });

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!searchMessage) return;

    const subject = subjectSelect
      ? subjectSelect.options[subjectSelect.selectedIndex].text
      : 'All Subjects';

    const mode = modeSelect
      ? modeSelect.options[modeSelect.selectedIndex].text
      : 'Online or Home';

    const keyword = keywordInput && keywordInput.value.trim()
      ? keywordInput.value.trim()
      : 'Any location/topic';

    searchMessage.hidden = false;

    searchMessage.textContent =
      `Search ready for backend (/search): Subject = "${subject}", ` +
      `Mode = "${mode}", Keyword = "${keyword}".`;
  });
}


/* --------------------------------------------------------------------------
   3. Login & Registration Forms
   -------------------------------------------------------------------------- */

function initAuthForms() {
  initPasswordToggles();
  initRoleSwitcher();
  initLoginFormValidation();
  initRegisterFormValidation();
}


/* --------------------------------------------------------------------------
   4. Password Show / Hide
   -------------------------------------------------------------------------- */

function initPasswordToggles() {
  document.querySelectorAll('.password-toggle').forEach((toggleBtn) => {
    toggleBtn.addEventListener('click', () => {
      const input = document.getElementById(toggleBtn.dataset.target);

      if (!input) return;

      const isHidden = input.type === 'password';

      input.type = isHidden ? 'text' : 'password';

      toggleBtn.textContent = isHidden ? 'Hide' : 'Show';

      toggleBtn.setAttribute(
        'aria-label',
        isHidden ? 'Hide password' : 'Show password'
      );
    });
  });
}


/* --------------------------------------------------------------------------
   5. Student / Tutor Role Switcher
   -------------------------------------------------------------------------- */

function initRoleSwitcher() {
  const roleTabs = document.querySelectorAll('.role-tab');
  const roleInput = document.getElementById('accountRole');
  const authHeading = document.getElementById('authHeading');
  const authSubtext = document.getElementById('authSubtext');

  if (!roleInput || roleTabs.length === 0) return;

  function setRole(role) {

    // Only Student and Tutor accounts are supported
    if (role !== 'student' && role !== 'tutor') {
      role = 'student';
    }

    roleInput.value = role;

    roleTabs.forEach((tab) => {
      const active = tab.dataset.role === role;

      tab.classList.toggle('is-active', active);

      tab.setAttribute('aria-selected', String(active));
    });

    const isTutor = role === 'tutor';

    const isRegisterPage = Boolean(
      document.getElementById('registerForm')
    );

    if (authHeading) {
      authHeading.textContent = isRegisterPage
        ? (isTutor ? 'Tutor Registration' : 'Student Registration')
        : (isTutor ? 'Tutor Login' : 'Student Login');
    }

    if (authSubtext) {
      authSubtext.textContent = isRegisterPage
        ? (isTutor
            ? 'Create your tutor account to share your subjects and teaching experience.'
            : 'Create your student account to find and connect with tutors.')
        : (isTutor
            ? 'Sign in to manage your tuition schedule and student requests.'
            : 'Sign in to search tutors and manage your study sessions.');
    }
  }

  // Listen for Student / Tutor tab clicks
  roleTabs.forEach((tab) => {
    tab.addEventListener('click', (event) => {
      event.preventDefault();
      setRole(tab.dataset.role);
    });
  });

  // Select role from URL, if available
  const params = new URLSearchParams(window.location.search);
  const urlRole = params.get('role');

  setRole(urlRole === 'tutor' ? 'tutor' : 'student');
}


/* --------------------------------------------------------------------------
   6. Field Error Messages
   -------------------------------------------------------------------------- */

function setFieldError(input, errorId, message) {
  const errorEl = document.getElementById(errorId);

  if (input) {
    input.classList.toggle('is-invalid', Boolean(message));
  }

  if (errorEl) {
    errorEl.textContent = message;
  }
}


/* --------------------------------------------------------------------------
   7. Status Banner
   -------------------------------------------------------------------------- */

function showStatusBanner(type, message) {
  const banner = document.getElementById('formStatusBanner');
  const textEl = document.getElementById('formStatusText');
  const iconEl = document.getElementById('formStatusIcon');

  if (!banner || !textEl) return;

  banner.classList.remove('is-success', 'is-error');

  banner.classList.add(
    'is-visible',
    type === 'success' ? 'is-success' : 'is-error'
  );

  if (iconEl) {
    iconEl.textContent = type === 'success' ? '✓' : '!';
  }

  textEl.textContent = message;
}


/* --------------------------------------------------------------------------
   8. Email Validation
   -------------------------------------------------------------------------- */

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}


/* --------------------------------------------------------------------------
   9. Login Form Validation
   -------------------------------------------------------------------------- */

function initLoginFormValidation() {
  const loginForm = document.getElementById('loginForm');

  if (!loginForm) return;

  loginForm.addEventListener('submit', (event) => {
    event.preventDefault();

    const emailInput = document.getElementById('loginEmail');
    const passwordInput = document.getElementById('loginPassword');

    let isValid = true;

    if (!emailInput || !passwordInput) return;

    const emailVal = emailInput.value.trim();

    if (!emailVal || !isValidEmail(emailVal)) {
      setFieldError(
        emailInput,
        'loginEmailError',
        'Please enter a valid email address.'
      );

      isValid = false;
    } else {
      setFieldError(emailInput, 'loginEmailError', '');
    }

    if (!passwordInput.value || passwordInput.value.length < 6) {
      setFieldError(
        passwordInput,
        'loginPasswordError',
        'Password must be at least 6 characters.'
      );

      isValid = false;
    } else {
      setFieldError(passwordInput, 'loginPasswordError', '');
    }

    if (!isValid) {
      showStatusBanner(
        'error',
        'Please fix the highlighted fields.'
      );

      return;
    }

    // Submit the form to Flask
    loginForm.submit();
  });
}


/* --------------------------------------------------------------------------
   10. Registration Form Validation
   -------------------------------------------------------------------------- */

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

    if (
      !nameInput ||
      !emailInput ||
      !phoneInput ||
      !passwordInput ||
      !confirmInput
    ) {
      return;
    }

    let isValid = true;

    // Full Name
    if (
      !nameInput.value.trim() ||
      nameInput.value.trim().length < 2
    ) {
      setFieldError(
        nameInput,
        'regFullNameError',
        'Please enter your full name.'
      );

      isValid = false;
    } else {
      setFieldError(nameInput, 'regFullNameError', '');
    }

    // Email
    const emailVal = emailInput.value.trim();

    if (!emailVal || !isValidEmail(emailVal)) {
      setFieldError(
        emailInput,
        'regEmailError',
        'Please enter a valid email address.'
      );

      isValid = false;
    } else {
      setFieldError(emailInput, 'regEmailError', '');
    }

    // Phone
    if (
      !phoneInput.value.trim() ||
      phoneInput.value.trim().length < 8
    ) {
      setFieldError(
        phoneInput,
        'regPhoneError',
        'Please enter a valid phone number.'
      );

      isValid = false;
    } else {
      setFieldError(phoneInput, 'regPhoneError', '');
    }

    // Tutor-only fields
    if (isTutor) {
      const subjectInput = document.getElementById('regSubject');
      const qualInput = document.getElementById('regQualification');

      if (subjectInput && !subjectInput.value) {
        setFieldError(
          subjectInput,
          'regSubjectError',
          'Please select your subject.'
        );

        isValid = false;
      } else if (subjectInput) {
        setFieldError(subjectInput, 'regSubjectError', '');
      }

      if (qualInput && !qualInput.value.trim()) {
        setFieldError(
          qualInput,
          'regQualificationError',
          'Please enter your qualification.'
        );

        isValid = false;
      } else if (qualInput) {
        setFieldError(qualInput, 'regQualificationError', '');
      }
    }

    // Password
    if (
      !passwordInput.value ||
      passwordInput.value.length < 6
    ) {
      setFieldError(
        passwordInput,
        'regPasswordError',
        'Password must be at least 6 characters.'
      );

      isValid = false;
    } else {
      setFieldError(passwordInput, 'regPasswordError', '');
    }

    // Confirm Password
    if (
      confirmInput.value !== passwordInput.value ||
      !confirmInput.value
    ) {
      setFieldError(
        confirmInput,
        'regConfirmPasswordError',
        'Passwords do not match.'
      );

      isValid = false;
    } else {
      setFieldError(confirmInput, 'regConfirmPasswordError', '');
    }

    if (!isValid) {
      showStatusBanner(
        'error',
        'Please fix the highlighted fields.'
      );

      return;
    }

    // Submit the form to Flask
    registerForm.submit();
  });
}
