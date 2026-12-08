/**
 * Learnova - Shared UI Shell, Navigation & Reusable Helpers
 */
(function (global) {
  'use strict';

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', href: 'dashboard.html', icon: 'bi-grid-1x2-fill' },
    { id: 'students', label: 'Students', href: 'students.html', icon: 'bi-people-fill' },
    { id: 'courses', label: 'Courses', href: 'courses.html', icon: 'bi-journal-bookmark-fill' },
    { id: 'attendance', label: 'Attendance', href: 'attendance.html', icon: 'bi-calendar2-check-fill' },
    { id: 'results', label: 'Marks & Results', href: 'results.html', icon: 'bi-award-fill' },
    { id: 'timetable', label: 'Timetable', href: 'timetable.html', icon: 'bi-clock-fill' },
    { id: 'faculty', label: 'Faculty', href: 'faculty.html', icon: 'bi-person-workspace' },
    { id: 'id-cards', label: 'ID Cards', href: 'students.html?idcard=pick', icon: 'bi-person-badge-fill' },
    { id: 'reports', label: 'Reports & Analytics', href: 'reports.html', icon: 'bi-bar-chart-line-fill' },
    { id: 'notifications', label: 'Notifications', href: 'notifications.html', icon: 'bi-bell-fill', hasBadge: true },
    { id: 'settings', label: 'Settings', href: 'settings.html', icon: 'bi-gear-fill' }
  ];

  function highlightMatch(text, query) {
    const safe = escapeHtml(text);
    const q = String(query || '').trim();
    if (!q) return safe;
    const escapedQ = escapeHtml(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!escapedQ) return safe;
    return safe.replace(new RegExp(`(${escapedQ})`, 'gi'), '<mark class="edu-search-mark">$1</mark>');
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatDate(dateStr) {
    if (!dateStr) return '—';
    const d = new Date(dateStr.includes('T') ? dateStr : `${dateStr}T00:00:00`);
    if (Number.isNaN(d.getTime())) return escapeHtml(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function timeAgo(isoStr) {
    if (!isoStr) return '';
    const diffMs = Date.now() - new Date(isoStr).getTime();
    const mins = Math.floor(diffMs / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  function getInitials(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!parts.length) return 'LN';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function renderAvatar(name, imgSrc, extraClass = '') {
    if (imgSrc) {
      return `<img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(name)}" class="edu-avatar ${extraClass}" onerror="this.style.display='none'">`;
    }
    return `<span class="edu-avatar-initials ${extraClass}" aria-hidden="true">${escapeHtml(getInitials(name))}</span>`;
  }

  function applyTheme(theme) {
    const mode = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bs-theme', mode);
    const icon = document.getElementById('themeToggleIcon');
    if (icon) {
      icon.className = mode === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    }
    window.dispatchEvent(new CustomEvent('edu:themechange', { detail: { theme: mode } }));
  }

  function toggleTheme() {
    const current = EduStorage.getSettings().theme === 'dark' ? 'dark' : 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    EduStorage.saveSettings({ theme: next });
    applyTheme(next);
    showToast(`Switched to ${next} mode`, 'info');
  }

  function ensureGlobalContainers() {
    if (!document.getElementById('eduLoadingBar')) {
      const bar = document.createElement('div');
      bar.id = 'eduLoadingBar';
      bar.className = 'edu-loading-bar';
      document.body.prepend(bar);
    }

    if (!document.getElementById('eduToastContainer')) {
      const toastWrap = document.createElement('div');
      toastWrap.id = 'eduToastContainer';
      toastWrap.className = 'toast-container position-fixed bottom-0 end-0 p-3';
      toastWrap.style.zIndex = '1090';
      document.body.appendChild(toastWrap);
    }

    if (!document.getElementById('eduConfirmModal')) {
      const modalEl = document.createElement('div');
      modalEl.innerHTML = `
        <div class="modal fade" id="eduConfirmModal" tabindex="-1" aria-labelledby="eduConfirmTitle" aria-hidden="true">
          <div class="modal-dialog modal-dialog-centered modal-sm">
            <div class="modal-content border-0 shadow-lg">
              <div class="modal-header border-bottom-0 pb-0">
                <h6 class="modal-title fw-bold" id="eduConfirmTitle">Confirm Action</h6>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body pt-2">
                <p class="text-muted small mb-0" id="eduConfirmMessage">Are you sure?</p>
              </div>
              <div class="modal-footer border-top-0 pt-2">
                <button type="button" class="btn btn-sm btn-light" data-bs-dismiss="modal" id="eduConfirmCancel">Cancel</button>
                <button type="button" class="btn btn-sm btn-danger" id="eduConfirmOk">Confirm</button>
              </div>
            </div>
          </div>
        </div>`;
      document.body.appendChild(modalEl.firstElementChild);
    }
  }

  function showLoading() {
    const bar = document.getElementById('eduLoadingBar');
    if (bar) bar.classList.add('active');
  }

  function hideLoading() {
    const bar = document.getElementById('eduLoadingBar');
    if (bar) {
      setTimeout(() => bar.classList.remove('active'), 160);
    }
  }

  function showToast(message, type = 'success') {
    ensureGlobalContainers();
    const container = document.getElementById('eduToastContainer');
    const iconMap = {
      success: 'bi-check-circle-fill text-success',
      danger: 'bi-exclamation-octagon-fill text-danger',
      warning: 'bi-exclamation-triangle-fill text-warning',
      info: 'bi-info-circle-fill text-primary'
    };
    const toastEl = document.createElement('div');
    toastEl.className = 'toast align-items-center border shadow-sm';
    toastEl.setAttribute('role', 'alert');
    toastEl.setAttribute('aria-live', 'assertive');
    toastEl.setAttribute('aria-atomic', 'true');
    toastEl.innerHTML = `
      <div class="d-flex align-items-center p-2 px-3 gap-2">
        <i class="bi ${iconMap[type] || iconMap.info} fs-5"></i>
        <div class="toast-body p-1 flex-grow-1 small fw-medium">${escapeHtml(message)}</div>
        <button type="button" class="btn-close btn-sm" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>`;
    container.appendChild(toastEl);
    const bsToast = new bootstrap.Toast(toastEl, { delay: 3200 });
    toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    bsToast.show();
  }

  function confirmAction({
    title = 'Confirm Action',
    message = 'Are you sure you want to continue?',
    confirmText = 'Delete',
    confirmVariant = 'danger'
  } = {}) {
    ensureGlobalContainers();
    return new Promise((resolve) => {
      const modalEl = document.getElementById('eduConfirmModal');
      const titleEl = document.getElementById('eduConfirmTitle');
      const msgEl = document.getElementById('eduConfirmMessage');
      const okBtn = document.getElementById('eduConfirmOk');

      titleEl.textContent = title;
      msgEl.textContent = message;
      okBtn.textContent = confirmText;
      okBtn.className = `btn btn-sm btn-${confirmVariant}`;

      let settled = false;
      const modal = bootstrap.Modal.getOrCreateInstance(modalEl);

      const onConfirm = () => {
        settled = true;
        cleanup();
        modal.hide();
        resolve(true);
      };

      const onHidden = () => {
        if (!settled) {
          cleanup();
          resolve(false);
        }
      };

      function cleanup() {
        okBtn.removeEventListener('click', onConfirm);
        modalEl.removeEventListener('hidden.bs.modal', onHidden);
      }

      okBtn.addEventListener('click', onConfirm);
      modalEl.addEventListener('hidden.bs.modal', onHidden);
      modal.show();
    });
  }

  function renderSidebar(activePageId) {
    const sidebar = document.getElementById('appSidebar');
    if (!sidebar) return;
    const settings = EduStorage.getSettings();

    const navHtml = NAV_ITEMS.map((item) => {
      if (item.section) {
        return `<div class="sidebar-section-label">${escapeHtml(item.section)}</div>`;
      }
      const isActive = item.id === activePageId ? 'active' : '';
      const badgeHtml = item.hasBadge
        ? '<span class="sidebar-notif-pill d-none" id="sidebarNotifBadge">0</span>'
        : '';
      return `
        <a href="${item.href}" class="sidebar-link ${isActive}" title="${escapeHtml(item.label)}">
          <i class="bi ${item.icon}"></i>
          <span class="sidebar-label">${escapeHtml(item.label)}</span>
          ${badgeHtml}
        </a>`;
    }).join('');

    sidebar.innerHTML = `
      <a href="index.html" class="sidebar-brand text-decoration-none" title="Return to Learnova Welcome Screen">
        <img src="assets/images/logo.svg?v=20261208d" alt="Learnova Logo">
        <div class="sidebar-brand-text">
          <span class="sidebar-brand-title">Learn<span class="brand-accent">ova</span></span>
          <span class="sidebar-brand-sub" id="sidebarInstitution">${escapeHtml(settings.institutionName)}</span>
        </div>
      </a>
      <nav class="sidebar-nav" aria-label="Primary Navigation">
        ${navHtml}
      </nav>`;

    if (!document.getElementById('sidebarBackdrop')) {
      const backdrop = document.createElement('div');
      backdrop.id = 'sidebarBackdrop';
      backdrop.className = 'sidebar-backdrop';
      backdrop.addEventListener('click', () => document.body.classList.remove('sidebar-mobile-open'));
      document.body.appendChild(backdrop);
    }
  }

  function renderTopbar(pageTitle) {
    const topbar = document.getElementById('appTopbar');
    if (!topbar) return;
    const settings = EduStorage.getSettings();

    topbar.innerHTML = `
      <div class="topbar-row">
        <div class="topbar-left">
          <button type="button" class="icon-btn" id="sidebarToggleBtn" aria-label="Toggle navigation" title="Toggle sidebar">
            <i class="bi bi-list d-lg-none fs-5"></i>
            <i class="bi bi-layout-sidebar-inset d-none d-lg-inline"></i>
          </button>
          <img src="assets/images/logo.svg?v=20261208d" alt="Learnova" class="d-md-none flex-shrink-0" style="width:30px;height:30px;border-radius:8px;">
          <div class="topbar-breadcrumb">
            <span class="topbar-crumb-sub d-none d-md-inline">Learnova &rsaquo; ${escapeHtml(pageTitle)}</span>
            <h1 class="topbar-page-title d-none d-md-block">${escapeHtml(pageTitle)}</h1>
            <div class="d-md-none min-width-0">
              <div class="fw-bold text-truncate" id="topbarMobileInstitution" style="font-size:0.9rem;line-height:1.15;">${escapeHtml(settings.institutionName)}</div>
              <div class="text-muted text-truncate" style="font-size:0.7rem;line-height:1.15;">${escapeHtml(pageTitle)} &bull; ${escapeHtml(settings.adminName)}</div>
            </div>
          </div>
        </div>

        <div class="d-none d-md-block topbar-search-wrap">
          <i class="bi bi-search topbar-search-icon"></i>
          <input type="search" id="globalSearchInput" class="form-control topbar-search-input"
            placeholder="Search students, faculty, courses..." autocomplete="off" aria-label="Global search">
          <span class="topbar-search-kbd d-none d-xl-inline">Ctrl+K</span>
          <div id="globalSearchResults" class="global-search-results"></div>
        </div>

        <div class="topbar-actions">
          <div class="d-none d-lg-flex align-items-center">
            <select id="topbarAcademicYearSelect" class="form-select form-select-sm fw-medium" style="height:38px;width:auto;min-width:118px;" aria-label="Academic year selector" title="Switch academic year">
            </select>
          </div>

          <button type="button" class="icon-btn d-md-none" id="mobileSearchToggleBtn" aria-label="Open global search" title="Search">
            <i class="bi bi-search"></i>
          </button>

          <button type="button" class="icon-btn" id="themeToggleBtn" aria-label="Toggle light or dark mode" title="Toggle light / dark mode">
            <i class="bi bi-moon-stars-fill" id="themeToggleIcon"></i>
          </button>

          <div class="dropdown">
            <button type="button" class="icon-btn" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Notifications" id="notifBellBtn" title="Notifications">
              <i class="bi bi-bell-fill"></i>
              <span class="notif-badge d-none" id="notifBadge">0</span>
            </button>
            <div class="dropdown-menu dropdown-menu-end notif-dropdown-menu">
              <div class="d-flex align-items-center justify-content-between px-3 py-2 border-bottom">
                <span class="fw-semibold small">Smart Notifications</span>
                <div class="d-flex gap-2">
                  <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none small" id="markAllReadBtn">Mark read</button>
                  <button type="button" class="btn btn-link btn-sm p-0 text-decoration-none text-danger small" id="clearNotifBtn">Clear</button>
                </div>
              </div>
              <div class="notif-list" id="notifDropdownList"></div>
              <div class="px-3 py-2 border-top text-center" style="background:var(--edu-surface-alt);">
                <a href="notifications.html" class="small fw-semibold text-primary text-decoration-none">
                  Open Notification Center <i class="bi bi-arrow-right ms-1"></i>
                </a>
              </div>
            </div>
          </div>

          <div class="dropdown">
            <button type="button" class="btn btn-sm d-flex align-items-center gap-2 border rounded-pill px-2 py-1" data-bs-toggle="dropdown" aria-expanded="false" aria-label="Administrator profile menu">
              <img src="${escapeHtml(settings.adminAvatar || 'assets/images/avatar-admin.svg')}" alt="Admin" class="edu-avatar" style="width:28px;height:28px;" id="topbarAdminAvatar">
              <span class="d-none d-lg-inline small fw-medium text-truncate" style="max-width:128px;" id="topbarAdminName">${escapeHtml(settings.adminName)}</span>
              <i class="bi bi-chevron-down small text-muted"></i>
            </button>
            <ul class="dropdown-menu dropdown-menu-end shadow-sm">
              <li class="px-3 py-2 border-bottom">
                <div class="fw-semibold small" id="dropdownAdminName">${escapeHtml(settings.adminName)}</div>
                <div class="text-muted" style="font-size:0.74rem;" id="dropdownAdminRole">${escapeHtml(settings.adminRole)}</div>
              </li>
              <li><a class="dropdown-item small py-2" href="index.html"><i class="bi bi-stars me-2"></i>Welcome Screen</a></li>
              <li><a class="dropdown-item small py-2" href="settings.html"><i class="bi bi-person-gear me-2"></i>Profile &amp; Settings</a></li>
              <li><a class="dropdown-item small py-2" href="notifications.html"><i class="bi bi-bell me-2"></i>Notification Center</a></li>
              <li><a class="dropdown-item small py-2" href="how-to-use.html"><i class="bi bi-question-circle me-2"></i>How to Use Guide</a></li>
              <li><a class="dropdown-item small py-2" href="reports.html"><i class="bi bi-file-earmark-bar-graph me-2"></i>Reports &amp; Analytics</a></li>
              <li><hr class="dropdown-divider"></li>
              <li><button class="dropdown-item small py-2" type="button" id="quickExportJsonBtn"><i class="bi bi-download me-2"></i>Export Backup (JSON)</button></li>
            </ul>
          </div>
        </div>
      </div>

      <div class="mobile-search-drawer d-md-none" id="mobileSearchDrawer">
        <div class="position-relative">
          <i class="bi bi-search topbar-search-icon"></i>
          <input type="search" id="mobileGlobalSearchInput" class="form-control topbar-search-input pe-5"
            placeholder="Search students, faculty, courses, records..." autocomplete="off" aria-label="Mobile global search">
          <button type="button" class="btn btn-sm position-absolute end-0 top-50 translate-middle-y text-muted" id="closeMobileSearchBtn" aria-label="Close search">
            <i class="bi bi-x-lg"></i>
          </button>
          <div id="mobileGlobalSearchResults" class="global-search-results"></div>
        </div>
      </div>`;

    // Wire events
    document.getElementById('sidebarToggleBtn').addEventListener('click', () => {
      if (window.innerWidth < 992) {
        document.body.classList.toggle('sidebar-mobile-open');
      } else {
        const collapsed = !document.body.classList.contains('sidebar-collapsed');
        document.body.classList.toggle('sidebar-collapsed', collapsed);
        EduStorage.saveSettings({ sidebarCollapsed: collapsed });
      }
    });

    const mobileDrawer = document.getElementById('mobileSearchDrawer');
    const mobileSearchInput = document.getElementById('mobileGlobalSearchInput');
    document.getElementById('mobileSearchToggleBtn').addEventListener('click', () => {
      const opening = !mobileDrawer.classList.contains('open');
      mobileDrawer.classList.toggle('open', opening);
      if (opening) {
        setTimeout(() => mobileSearchInput.focus(), 50);
      }
    });
    document.getElementById('closeMobileSearchBtn').addEventListener('click', () => {
      mobileDrawer.classList.remove('open');
      document.getElementById('mobileGlobalSearchResults').classList.remove('show');
    });

    document.getElementById('themeToggleBtn').addEventListener('click', toggleTheme);

    const yearSelect = document.getElementById('topbarAcademicYearSelect');
    if (yearSelect) {
      const yearOptions = Array.from(new Set(['2025 - 2026', '2026 - 2027', '2027 - 2028', settings.academicYear].filter(Boolean)));
      yearSelect.innerHTML = yearOptions.map((y) => `<option value="${escapeHtml(y)}">${escapeHtml(y)}</option>`).join('');
      yearSelect.value = settings.academicYear;
      yearSelect.addEventListener('change', () => {
        EduStorage.saveSettings({ academicYear: yearSelect.value });
        refreshShellBranding();
        window.dispatchEvent(new CustomEvent('edu:yearchange', { detail: { academicYear: yearSelect.value } }));
        showToast(`Academic year set to ${yearSelect.value}`, 'info');
      });
    }
    document.getElementById('markAllReadBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      EduStorage.markAllNotificationsRead();
      refreshNotifications();
      window.dispatchEvent(new CustomEvent('edu:notificationschange'));
    });
    document.getElementById('clearNotifBtn').addEventListener('click', (e) => {
      e.stopPropagation();
      EduStorage.clearNotifications();
      refreshNotifications();
      window.dispatchEvent(new CustomEvent('edu:notificationschange'));
    });
    document.getElementById('quickExportJsonBtn').addEventListener('click', downloadBackupJson);

    setupGlobalSearch();
    refreshNotifications();
  }

  function runGlobalSearchQuery(rawQuery) {
    const q = rawQuery.trim().toLowerCase();
    if (!q) return [];

    const categories = [];
    const students = EduStorage.getStudents();
    const courses = EduStorage.getCourses();
    const faculty = EduStorage.getFaculty();
    const subjects = EduStorage.getSubjects();
    const results = EduStorage.getResults();
    const timetable = EduStorage.getTimetable();
    const courseMap = Object.fromEntries(courses.map((c) => [c.id, c]));
    const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));
    const subjectMap = Object.fromEntries(subjects.map((sub) => [sub.id, sub]));

    const studentMatches = [];
    students.forEach((s) => {
      const crsName = courseMap[s.courseId]?.name || '';
      if (
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.department.toLowerCase().includes(q) ||
        crsName.toLowerCase().includes(q)
      ) {
        studentMatches.push({
          icon: 'bi-person-fill text-primary',
          title: s.fullName,
          sub: `${s.studentId} • ${s.department} • ${s.status}`,
          href: `students.html?view=${encodeURIComponent(s.id)}`
        });
      }
    });
    if (studentMatches.length) categories.push({ label: 'Students', items: studentMatches.slice(0, 4) });

    const facultyMatches = [];
    faculty.forEach((f) => {
      if (
        f.name.toLowerCase().includes(q) ||
        f.facultyId.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        (f.designation || '').toLowerCase().includes(q)
      ) {
        facultyMatches.push({
          icon: 'bi-person-workspace text-info',
          title: f.name,
          sub: `${f.facultyId} • ${f.department}${f.designation ? ' • ' + f.designation : ''}`,
          href: `faculty.html?search=${encodeURIComponent(f.name)}`
        });
      }
    });
    if (facultyMatches.length) categories.push({ label: 'Faculty', items: facultyMatches.slice(0, 4) });

    const courseMatches = [];
    courses.forEach((c) => {
      if (
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q)
      ) {
        courseMatches.push({
          icon: 'bi-journal-bookmark-fill text-success',
          title: `${c.code} — ${c.name}`,
          sub: `${c.department} • ${c.enrolledStudents} enrolled`,
          href: `courses.html?search=${encodeURIComponent(c.code)}`
        });
      }
    });
    if (courseMatches.length) categories.push({ label: 'Courses', items: courseMatches.slice(0, 4) });

    const academicMatches = [];
    subjects.forEach((sub) => {
      if (sub.name.toLowerCase().includes(q) || sub.code.toLowerCase().includes(q)) {
        academicMatches.push({
          icon: 'bi-book-half text-warning',
          title: `${sub.code} — ${sub.name}`,
          sub: `Subject • ${courseMap[sub.courseId]?.name || 'Course'}`,
          href: `results.html?search=${encodeURIComponent(sub.name)}`
        });
      }
    });
    results.forEach((r) => {
      const stu = studentMap[r.studentId];
      const sub = subjectMap[r.subjectId];
      if (!stu) return;
      if (
        (r.term || '').toLowerCase().includes(q) ||
        (r.grade || '').toLowerCase() === q ||
        (sub?.name || '').toLowerCase().includes(q) ||
        stu.fullName.toLowerCase().includes(q)
      ) {
        academicMatches.push({
          icon: 'bi-award-fill text-primary',
          title: `${stu.fullName} — ${sub?.name || 'Exam'}`,
          sub: `Result • ${r.marksObtained}/${r.maxMarks} (${r.percentage}%, Grade ${r.grade})`,
          href: `results.html?search=${encodeURIComponent(stu.studentId)}`
        });
      }
    });
    timetable.forEach((slot) => {
      if (
        slot.subjectName.toLowerCase().includes(q) ||
        slot.facultyName.toLowerCase().includes(q) ||
        slot.classroom.toLowerCase().includes(q) ||
        slot.day.toLowerCase().includes(q)
      ) {
        academicMatches.push({
          icon: 'bi-clock-fill text-secondary',
          title: `${slot.subjectName} (${slot.day})`,
          sub: `${slot.startTime}–${slot.endTime} • ${slot.classroom} • ${slot.facultyName}`,
          href: `timetable.html?day=${encodeURIComponent(slot.day)}`
        });
      }
    });
    if (academicMatches.length) categories.push({ label: 'Academic Records', items: academicMatches.slice(0, 4) });

    const pageMatches = [];
    NAV_ITEMS.filter((n) => !n.section).forEach((page) => {
      if (page.label.toLowerCase().includes(q)) {
        pageMatches.push({
          icon: `${page.icon} text-secondary`,
          title: page.label,
          sub: 'Open page',
          href: page.href
        });
      }
    });
    if ('all modules more launcher'.includes(q) || 'modules'.includes(q)) {
      pageMatches.push({
        icon: 'bi-grid-fill text-primary',
        title: 'All Modules',
        sub: 'Categorized quick launcher',
        href: 'modules.html'
      });
    }
    if (pageMatches.length) categories.push({ label: 'Navigation', items: pageMatches.slice(0, 3) });

    return categories;
  }

  function bindSearchPair(inputEl, resultsEl) {
    if (!inputEl || !resultsEl) return;

    const renderResults = () => {
      const raw = inputEl.value.trim();
      if (!raw) {
        resultsEl.classList.remove('show');
        resultsEl.innerHTML = '';
        return;
      }

      const categories = runGlobalSearchQuery(raw);
      if (!categories.length) {
        resultsEl.innerHTML = `
          <div class="p-4 text-center text-muted small">
            <i class="bi bi-search fs-5 d-block mb-1 opacity-50"></i>
            No matching students, faculty, courses, or records for "<strong>${escapeHtml(raw)}</strong>".
            <div class="mt-2"><a href="how-to-use.html?q=${encodeURIComponent(raw)}" class="text-primary text-decoration-none">Search How to Use tutorials &rarr;</a></div>
          </div>`;
      } else {
        resultsEl.innerHTML = categories.map((cat) => `
          <div class="global-search-category">${escapeHtml(cat.label)}</div>
          ${cat.items.map((m) => `
            <a href="${m.href}" class="global-search-item">
              <i class="bi ${m.icon} fs-5"></i>
              <div class="min-width-0 flex-grow-1">
                <div class="fw-semibold small text-truncate">${highlightMatch(m.title, raw)}</div>
                <div class="text-muted text-truncate" style="font-size:0.74rem;">${highlightMatch(m.sub, raw)}</div>
              </div>
            </a>`).join('')}
        `).join('');
      }
      resultsEl.classList.add('show');
    };

    inputEl.addEventListener('input', renderResults);
    inputEl.addEventListener('focus', () => {
      if (inputEl.value.trim()) renderResults();
    });
  }

  function setupGlobalSearch() {
    const desktopInput = document.getElementById('globalSearchInput');
    const desktopResults = document.getElementById('globalSearchResults');
    const mobileInput = document.getElementById('mobileGlobalSearchInput');
    const mobileResults = document.getElementById('mobileGlobalSearchResults');

    bindSearchPair(desktopInput, desktopResults);
    bindSearchPair(mobileInput, mobileResults);

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.topbar-search-wrap') && desktopResults) {
        desktopResults.classList.remove('show');
      }
      if (!e.target.closest('.mobile-search-drawer') && !e.target.closest('#mobileSearchToggleBtn') && mobileResults) {
        mobileResults.classList.remove('show');
      }
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth < 768) {
          document.getElementById('mobileSearchDrawer')?.classList.add('open');
          mobileInput?.focus();
        } else {
          desktopInput?.focus();
          desktopInput?.select();
        }
      } else if (e.key === 'Escape') {
        desktopResults?.classList.remove('show');
        mobileResults?.classList.remove('show');
        document.body.classList.remove('sidebar-mobile-open');
      }
    });
  }

  function refreshNotifications() {
    EduStorage.syncSmartNotifications();
    const badge = document.getElementById('notifBadge');
    const sideBadge = document.getElementById('sidebarNotifBadge');
    const bottomDot = document.getElementById('bottomNavNotifDot');
    const listEl = document.getElementById('notifDropdownList');

    const notifications = EduStorage.getNotifications();
    const unreadCount = notifications.filter((n) => !n.read).length;
    const badgeText = unreadCount > 99 ? '99+' : String(unreadCount);

    [badge, sideBadge].forEach((el) => {
      if (!el) return;
      if (unreadCount > 0) {
        el.textContent = badgeText;
        el.classList.remove('d-none');
      } else {
        el.classList.add('d-none');
      }
    });
    if (bottomDot) {
      bottomDot.classList.toggle('d-none', unreadCount === 0);
    }

    if (!listEl) return;

    if (!notifications.length) {
      listEl.innerHTML = `
        <div class="p-4 text-center text-muted small">
          <i class="bi bi-bell-slash fs-4 d-block mb-1"></i>
          No notifications yet
        </div>`;
      return;
    }

    const iconMap = {
      student: 'bi-person-plus-fill text-primary',
      attendance: 'bi-calendar2-check-fill text-success',
      low_attendance: 'bi-exclamation-triangle-fill text-danger',
      pending_marks: 'bi-pencil-square text-warning',
      exam: 'bi-journal-check text-info',
      timetable: 'bi-calendar-week-fill text-primary',
      reminder: 'bi-lightbulb-fill text-warning',
      course: 'bi-journal-bookmark-fill text-info',
      results: 'bi-award-fill text-warning',
      faculty: 'bi-person-workspace text-primary'
    };

    listEl.innerHTML = notifications.slice(0, 12).map((n) => `
      <div class="notif-item ${n.read ? '' : 'unread'}" data-notif-id="${escapeHtml(n.id)}" data-notif-link="${escapeHtml(n.link === 'index.html' ? 'dashboard.html' : (n.link || 'dashboard.html'))}">
        <i class="bi ${iconMap[n.type] || 'bi-info-circle-fill text-primary'} fs-5 mt-1"></i>
        <div class="flex-grow-1 min-width-0">
          <div class="d-flex justify-content-between gap-2">
            <span class="fw-semibold small">${escapeHtml(n.title)}</span>
            <span class="text-muted" style="font-size:0.7rem;">${timeAgo(n.createdAt)}</span>
          </div>
          <div class="text-muted small">${escapeHtml(n.message)}</div>
        </div>
      </div>`).join('');

    listEl.querySelectorAll('.notif-item').forEach((item) => {
      item.addEventListener('click', () => {
        EduStorage.markNotificationRead(item.dataset.notifId);
        window.location.href = item.dataset.notifLink;
      });
    });
  }

  function downloadBackupJson() {
    const data = EduStorage.exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `learnova-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Backup exported as JSON', 'success');
  }

  function exportCSV(filename, headers, rows) {
    const escapeCell = (val) => {
      const str = String(val ?? '').replace(/"/g, '""');
      return `"${str}"`;
    };
    const csvLines = [
      headers.map(escapeCell).join(','),
      ...rows.map((row) => row.map(escapeCell).join(','))
    ];
    const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast(`Exported ${filename}`, 'success');
  }

  function renderEmptyState(icon, title, subtitle, actionHtml = '') {
    return `
      <div class="empty-state">
        <div class="empty-state-icon"><i class="bi ${escapeHtml(icon)}"></i></div>
        <h6 class="fw-semibold mb-1 text-body">${escapeHtml(title)}</h6>
        <p class="small mb-3">${escapeHtml(subtitle)}</p>
        ${actionHtml}
      </div>`;
  }

  function renderPagination(containerEl, { totalItems, currentPage, pageSize, onPageChange }) {
    if (!containerEl) return;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    if (totalItems === 0 || totalPages <= 1) {
      containerEl.innerHTML = '';
      return;
    }

    const start = (currentPage - 1) * pageSize + 1;
    const end = Math.min(totalItems, currentPage * pageSize);

    let pageButtons = '';
    for (let p = 1; p <= totalPages; p++) {
      pageButtons += `
        <li class="page-item ${p === currentPage ? 'active' : ''}">
          <button class="page-link" type="button" data-page="${p}">${p}</button>
        </li>`;
    }

    containerEl.innerHTML = `
      <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 pt-3 border-top">
        <span class="small text-muted">Showing <strong>${start}–${end}</strong> of <strong>${totalItems}</strong></span>
        <nav aria-label="Table pagination">
          <ul class="pagination pagination-sm mb-0">
            <li class="page-item ${currentPage === 1 ? 'disabled' : ''}">
              <button class="page-link" type="button" data-page="${currentPage - 1}" aria-label="Previous">&laquo;</button>
            </li>
            ${pageButtons}
            <li class="page-item ${currentPage === totalPages ? 'disabled' : ''}">
              <button class="page-link" type="button" data-page="${currentPage + 1}" aria-label="Next">&raquo;</button>
            </li>
          </ul>
        </nav>
      </div>`;

    containerEl.querySelectorAll('button[data-page]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = parseInt(btn.dataset.page, 10);
        if (target >= 1 && target <= totalPages && target !== currentPage) {
          onPageChange(target);
        }
      });
    });
  }

  function getChartColors() {
    const isDark = document.documentElement.getAttribute('data-bs-theme') === 'dark';
    return {
      text: isDark ? '#cbd5e1' : '#475569',
      grid: isDark ? 'rgba(129, 140, 248, 0.14)' : 'rgba(79, 70, 229, 0.08)',
      primary: isDark ? '#818CF8' : '#4F46E5',
      primaryFill: isDark ? 'rgba(129, 140, 248, 0.22)' : 'rgba(79, 70, 229, 0.14)',
      navy: isDark ? '#60A5FA' : '#2563EB',
      success: isDark ? '#22C55E' : '#16A34A',
      warning: isDark ? '#FBBF24' : '#F59E0B',
      danger: isDark ? '#F87171' : '#EF4444',
      info: isDark ? '#A78BFA' : '#6D28D9',
      palette: ['#2563EB', '#5B21B6', '#16A34A', '#4F46E5', '#0EA5E9', '#F59E0B']
    };
  }

  function refreshShellBranding() {
    const settings = EduStorage.getSettings();
    const inst = document.getElementById('sidebarInstitution');
    const mobileInst = document.getElementById('topbarMobileInstitution');
    const dashSub = document.getElementById('dashSubheading');
    const dashGreeting = document.getElementById('dashGreeting');
    const yr = document.getElementById('sidebarAcademicYear');
    const dashYr = document.getElementById('dashAcademicYearPill');
    const topYr = document.getElementById('topbarAcademicYearSelect');
    const topName = document.getElementById('topbarAdminName');
    const dropName = document.getElementById('dropdownAdminName');
    const dropRole = document.getElementById('dropdownAdminRole');
    const topAvatar = document.getElementById('topbarAdminAvatar');
    if (inst) inst.textContent = settings.institutionName;
    if (mobileInst) mobileInst.textContent = settings.institutionName;
    if (dashSub) dashSub.textContent = settings.institutionName;
    if (dashGreeting) dashGreeting.textContent = `Welcome back, ${settings.adminName}`;
    if (yr) yr.textContent = settings.academicYear;
    if (dashYr) {
      dashYr.innerHTML = `<i class="bi bi-calendar3 text-success me-1"></i>Academic Year: ${escapeHtml(settings.academicYear)}`;
    }
    if (topYr && Array.from(topYr.options).some((o) => o.value === settings.academicYear)) {
      topYr.value = settings.academicYear;
    }
    if (topName) topName.textContent = settings.adminName;
    if (dropName) dropName.textContent = settings.adminName;
    if (dropRole) dropRole.textContent = settings.adminRole;
    if (topAvatar) topAvatar.src = settings.adminAvatar || 'assets/images/avatar-admin.svg';
    window.dispatchEvent(new CustomEvent('edu:settingschange', { detail: settings }));
  }

  function initTooltips(root = document) {
    if (!global.bootstrap?.Tooltip) return;
    root.querySelectorAll('[data-edu-tooltip]').forEach((el) => {
      bootstrap.Tooltip.getOrCreateInstance(el, { trigger: 'hover focus' });
    });
  }

  function renderBottomNav(activePageId) {
    if (document.getElementById('mobileBottomNav')) return;
    const morePages = ['modules', 'courses', 'timetable', 'faculty', 'reports', 'notifications', 'how-to-use', 'settings'];
    const isMoreActive = morePages.includes(activePageId);

    const nav = document.createElement('nav');
    nav.id = 'mobileBottomNav';
    nav.className = 'edu-bottom-nav';
    nav.setAttribute('aria-label', 'Mobile bottom navigation');
    nav.innerHTML = `
      <a href="dashboard.html" class="bottom-nav-item ${activePageId === 'dashboard' ? 'active' : ''}">
        <i class="bi bi-house-door${activePageId === 'dashboard' ? '-fill' : ''}"></i>
        <span>Home</span>
      </a>
      <a href="students.html" class="bottom-nav-item ${activePageId === 'students' ? 'active' : ''}">
        <i class="bi bi-people${activePageId === 'students' ? '-fill' : ''}"></i>
        <span>Students</span>
      </a>
      <a href="attendance.html" class="bottom-nav-item ${activePageId === 'attendance' ? 'active' : ''}">
        <i class="bi bi-calendar2-check${activePageId === 'attendance' ? '-fill' : ''}"></i>
        <span>Attend</span>
      </a>
      <a href="results.html" class="bottom-nav-item ${activePageId === 'results' ? 'active' : ''}">
        <i class="bi bi-award${activePageId === 'results' ? '-fill' : ''}"></i>
        <span>Results</span>
      </a>
      <a href="modules.html" class="bottom-nav-item ${isMoreActive ? 'active' : ''}">
        <i class="bi bi-grid${isMoreActive ? '-fill' : ''}"></i>
        <span>More</span>
        <span class="bottom-nav-dot d-none" id="bottomNavNotifDot"></span>
      </a>`;
    document.body.appendChild(nav);
  }

  function initShell({ pageId, pageTitle }) {
    const settings = EduStorage.getSettings();
    applyTheme(settings.theme);
    if (settings.sidebarCollapsed && window.innerWidth >= 992) {
      document.body.classList.add('sidebar-collapsed');
    }
    ensureGlobalContainers();
    renderSidebar(pageId);
    renderBottomNav(pageId);
    renderTopbar(pageTitle);
    // Apply theme icon state after topbar renders
    applyTheme(settings.theme);
    initTooltips(document);
  }

  function initSettingsPage() {
    const settings = EduStorage.getSettings();
    const adminNameEl = document.getElementById('setAdminName');
    if (!adminNameEl) return;

    const adminEmailEl = document.getElementById('setAdminEmail');
    const adminRoleEl = document.getElementById('setAdminRole');
    const adminAvatarPreview = document.getElementById('setAdminAvatarPreview');
    const instNameEl = document.getElementById('setInstitutionName');
    const instLivePreviewEl = document.getElementById('instituteNameLivePreview');
    const yearEl = document.getElementById('setAcademicYear');
    const themeLightRadio = document.getElementById('themeLightRadio');
    const themeDarkRadio = document.getElementById('themeDarkRadio');

    let pendingAdminAvatar = settings.adminAvatar || 'assets/images/avatar-admin.svg';

    function updateInstPreview(name) {
      if (!instLivePreviewEl) return;
      const span = instLivePreviewEl.querySelector('span');
      if (span) span.textContent = name || EduStorage.DEFAULT_SETTINGS.institutionName;
    }

    function populateForm() {
      const s = EduStorage.getSettings();
      adminNameEl.value = s.adminName || '';
      adminEmailEl.value = s.adminEmail || '';
      adminRoleEl.value = s.adminRole || '';
      instNameEl.value = s.institutionName || '';
      updateInstPreview(s.institutionName);
      yearEl.value = s.academicYear || '';
      pendingAdminAvatar = s.adminAvatar || 'assets/images/avatar-admin.svg';
      adminAvatarPreview.src = pendingAdminAvatar;
      if (s.theme === 'dark') {
        themeDarkRadio.checked = true;
      } else {
        themeLightRadio.checked = true;
      }
      updateStorageSummary();
    }

    function updateStorageSummary() {
      const stats = EduStorage.getDashboardStats();
      const summaryEl = document.getElementById('dataSummaryText');
      if (summaryEl) {
        summaryEl.textContent = `${stats.totalStudents} students • ${stats.totalCourses} courses • ${stats.totalFaculty} faculty • ${stats.totalAttendanceRecords} attendance records`;
      }
    }

    document.getElementById('setAdminAvatarInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file || !file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 160;
          canvas.height = 160;
          canvas.getContext('2d').drawImage(img, 0, 0, 160, 160);
          pendingAdminAvatar = canvas.toDataURL('image/jpeg', 0.85);
          adminAvatarPreview.src = pendingAdminAvatar;
        };
        img.src = ev.target.result;
      };
      reader.readAsDataURL(file);
    });

    document.getElementById('resetAdminAvatarBtn').addEventListener('click', () => {
      pendingAdminAvatar = 'assets/images/avatar-admin.svg';
      adminAvatarPreview.src = pendingAdminAvatar;
      document.getElementById('setAdminAvatarInput').value = '';
    });

    document.getElementById('profileSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nameVal = adminNameEl.value.trim();
      const emailVal = adminEmailEl.value.trim();
      if (nameVal.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        showToast('Please enter a valid admin name and email.', 'warning');
        return;
      }
      EduStorage.saveSettings({
        adminName: nameVal,
        adminEmail: emailVal,
        adminRole: adminRoleEl.value.trim() || 'Administrator',
        adminAvatar: pendingAdminAvatar
      });
      refreshShellBranding();
      showToast('Profile settings saved', 'success');
    });

    const instituteInfoForm = document.getElementById('instituteInfoForm');
    if (instituteInfoForm) {
      instituteInfoForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const inst = instNameEl.value.trim();
        if (inst.length < 2) {
          showToast('Please enter a valid institute name (at least 2 characters).', 'warning');
          instNameEl.focus();
          return;
        }
        EduStorage.saveSettings({ institutionName: inst });
        updateInstPreview(inst);
        refreshShellBranding();
        showToast('Institute information updated', 'success');
      });
    }

    document.getElementById('institutionSettingsForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const inst = instNameEl.value.trim();
      const yr = yearEl.value.trim();
      if (yr.length < 4) {
        showToast('Please enter a valid academic year.', 'warning');
        return;
      }
      const chosenTheme = themeDarkRadio.checked ? 'dark' : 'light';
      EduStorage.saveSettings({
        institutionName: inst.length >= 2 ? inst : EduStorage.getSettings().institutionName,
        academicYear: yr,
        theme: chosenTheme
      });
      applyTheme(chosenTheme);
      refreshShellBranding();
      showToast('Preferences saved', 'success');
    });

    [themeLightRadio, themeDarkRadio].forEach((radio) => {
      radio.addEventListener('change', () => {
        const chosen = themeDarkRadio.checked ? 'dark' : 'light';
        EduStorage.saveSettings({ theme: chosen });
        applyTheme(chosen);
      });
    });

    window.addEventListener('edu:themechange', (e) => {
      if (e.detail?.theme === 'dark') {
        themeDarkRadio.checked = true;
      } else {
        themeLightRadio.checked = true;
      }
    });

    document.getElementById('exportJsonBtn').addEventListener('click', downloadBackupJson);

    document.getElementById('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          const ok = await confirmAction({
            title: 'Import JSON Data',
            message: 'Importing this backup will replace your current workspace records. Continue?',
            confirmText: 'Import Data',
            confirmVariant: 'primary'
          });
          if (ok) {
            EduStorage.importAllData(parsed);
            applyTheme(EduStorage.getSettings().theme);
            refreshShellBranding();
            refreshNotifications();
            populateForm();
            showToast('Workspace data imported successfully', 'success');
          }
        } catch (err) {
          showToast(err.message || 'Invalid JSON backup file.', 'danger');
        } finally {
          e.target.value = '';
        }
      };
      reader.readAsText(file);
    });

    document.getElementById('resetDemoBtn').addEventListener('click', async () => {
      const ok = await confirmAction({
        title: 'Restore Sample Demo Data',
        message: 'Restore default sample students, courses, attendance, marks, timetable, and faculty?',
        confirmText: 'Restore Demo Data',
        confirmVariant: 'primary'
      });
      if (ok) {
        EduStorage.seedDemoData();
        applyTheme(EduStorage.getSettings().theme);
        refreshShellBranding();
        refreshNotifications();
        populateForm();
        showToast('Sample demo data restored', 'success');
      }
    });

    document.getElementById('clearDataBtn').addEventListener('click', async () => {
      const ok = await confirmAction({
        title: 'Clear All Data',
        message: 'This will permanently delete all students, courses, faculty, attendance, marks, and timetable records from LocalStorage.',
        confirmText: 'Clear Everything',
        confirmVariant: 'danger'
      });
      if (ok) {
        EduStorage.clearDemoData();
        refreshNotifications();
        populateForm();
        showToast('All workspace data cleared', 'info');
      }
    });

    populateForm();
  }

  global.EduApp = {
    initShell,
    initSettingsPage,
    escapeHtml,
    highlightMatch,
    formatDate,
    timeAgo,
    getInitials,
    renderAvatar,
    initTooltips,
    applyTheme,
    toggleTheme,
    showLoading,
    hideLoading,
    showToast,
    confirmAction,
    refreshNotifications,
    refreshShellBranding,
    downloadBackupJson,
    exportCSV,
    renderEmptyState,
    renderPagination,
    getChartColors
  };
})(window);
