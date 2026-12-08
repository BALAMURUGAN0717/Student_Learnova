/**
 * Learnova - Smart Notification Center Page Controller
 */
(function () {
  'use strict';

  let activeFilter = 'all';

  const TYPE_META = {
    low_attendance: { label: 'Low Attendance', icon: 'bi-exclamation-triangle-fill', bg: 'bg-danger-subtle text-danger' },
    pending_marks: { label: 'Pending Marks', icon: 'bi-pencil-square', bg: 'bg-warning-subtle text-warning' },
    exam: { label: 'Exam Reminder', icon: 'bi-journal-check', bg: 'bg-info-subtle text-info' },
    timetable: { label: 'Timetable Update', icon: 'bi-calendar-week-fill', bg: 'bg-primary-subtle text-primary' },
    student: { label: 'Student Update', icon: 'bi-person-plus-fill', bg: 'bg-primary-subtle text-primary' },
    attendance: { label: 'Attendance', icon: 'bi-calendar2-check-fill', bg: 'bg-success-subtle text-success' },
    results: { label: 'Marks & Results', icon: 'bi-award-fill', bg: 'bg-warning-subtle text-warning' },
    course: { label: 'Course', icon: 'bi-journal-bookmark-fill', bg: 'bg-info-subtle text-info' },
    faculty: { label: 'Faculty', icon: 'bi-person-workspace', bg: 'bg-primary-subtle text-primary' },
    reminder: { label: 'Academic Reminder', icon: 'bi-lightbulb-fill', bg: 'bg-warning-subtle text-warning' }
  };

  function filterList(list) {
    if (activeFilter === 'unread') return list.filter((n) => !n.read);
    if (activeFilter === 'low_attendance') return list.filter((n) => n.type === 'low_attendance');
    if (activeFilter === 'pending_marks') return list.filter((n) => n.type === 'pending_marks');
    if (activeFilter === 'exams_reminders') return list.filter((n) => n.type === 'exam' || n.type === 'reminder');
    if (activeFilter === 'updates') {
      return list.filter((n) => ['student', 'timetable', 'attendance', 'results', 'course', 'faculty'].includes(n.type));
    }
    return list;
  }

  function render() {
    EduStorage.syncSmartNotifications();
    const all = EduStorage.getNotifications();
    const unread = all.filter((n) => !n.read);
    const lowAtt = all.filter((n) => n.type === 'low_attendance');
    const academic = all.filter((n) => n.type === 'pending_marks' || n.type === 'exam' || n.type === 'reminder');

    document.getElementById('notifTotalCount').textContent = all.length;
    document.getElementById('notifUnreadCount').textContent = unread.length;
    document.getElementById('notifLowAttCount').textContent = lowAtt.length;
    document.getElementById('notifAcademicCount').textContent = academic.length;

    const filtered = filterList(all);
    document.getElementById('notifShownCount').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'}`;

    const container = document.getElementById('notifPageList');
    if (!filtered.length) {
      container.innerHTML = EduApp.renderEmptyState(
        'bi-bell-slash',
        all.length ? 'No notifications in this category' : 'You are all caught up',
        all.length ? 'Try switching to "All" or another notification filter.' : 'Click "Scan Smart Alerts" to check live academic records for alerts.',
        '<button type="button" class="btn btn-sm btn-outline-primary" id="emptyRescanBtn"><i class="bi bi-arrow-repeat me-1"></i>Scan Smart Alerts</button>'
      );
      const emptyBtn = document.getElementById('emptyRescanBtn');
      if (emptyBtn) emptyBtn.addEventListener('click', handleRescan);
      return;
    }

    container.innerHTML = filtered.map((n) => {
      const meta = TYPE_META[n.type] || { label: 'System Alert', icon: 'bi-info-circle-fill', bg: 'bg-primary-subtle text-primary' };
      const exactTime = n.createdAt ? new Date(n.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }) : '';

      return `
        <div class="notif-card-row ${n.read ? '' : 'unread'}" data-id="${EduApp.escapeHtml(n.id)}">
          <div class="notif-type-icon ${meta.bg}">
            <i class="bi ${meta.icon}"></i>
          </div>
          <div class="flex-grow-1 min-width-0">
            <div class="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-1">
              <div class="d-flex flex-wrap align-items-center gap-2">
                <span class="fw-semibold small">${EduApp.escapeHtml(n.title)}</span>
                <span class="badge text-bg-light border" style="font-size:0.7rem;">${EduApp.escapeHtml(meta.label)}</span>
                ${n.read ? '' : '<span class="badge text-bg-primary" style="font-size:0.68rem;">Unread</span>'}
              </div>
              <span class="text-muted" style="font-size:0.74rem;" title="${EduApp.escapeHtml(exactTime)}">
                ${EduApp.timeAgo(n.createdAt)}${exactTime ? ' • ' + EduApp.escapeHtml(exactTime) : ''}
              </span>
            </div>
            <p class="text-muted small mb-2">${EduApp.escapeHtml(n.message)}</p>
            <div class="d-flex flex-wrap gap-2">
              <a href="${EduApp.escapeHtml(n.link === 'index.html' ? 'dashboard.html' : (n.link || 'dashboard.html'))}" class="btn btn-sm btn-soft-primary py-1 px-2" data-notif-open="${EduApp.escapeHtml(n.id)}">
                <i class="bi bi-box-arrow-up-right me-1"></i>View
              </a>
              ${n.read ? '' : `
                <button type="button" class="btn btn-sm btn-light border py-1 px-2" data-notif-read="${EduApp.escapeHtml(n.id)}">
                  <i class="bi bi-check2 me-1"></i>Mark Read
                </button>`}
              <button type="button" class="btn btn-sm btn-light border text-danger py-1 px-2" data-notif-delete="${EduApp.escapeHtml(n.id)}" title="Dismiss notification">
                <i class="bi bi-x-lg"></i>
              </button>
            </div>
          </div>
        </div>`;
    }).join('');
  }

  function handleRescan() {
    const added = EduStorage.syncSmartNotifications(true);
    EduApp.refreshNotifications();
    render();
    EduApp.showToast(
      added > 0 ? `Found ${added} smart academic alert${added === 1 ? '' : 's'}` : 'All smart alerts are already up to date',
      added > 0 ? 'info' : 'success'
    );
  }

  function bindEvents() {
    document.querySelectorAll('#notifFilterTabs button[data-filter]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#notifFilterTabs .nav-link').forEach((n) => n.classList.remove('active'));
        btn.classList.add('active');
        activeFilter = btn.dataset.filter;
        render();
      });
    });

    document.getElementById('notifRescanBtn').addEventListener('click', handleRescan);

    document.getElementById('notifPageMarkAllBtn').addEventListener('click', () => {
      EduStorage.markAllNotificationsRead();
      EduApp.refreshNotifications();
      render();
      EduApp.showToast('All notifications marked as read', 'success');
    });

    document.getElementById('notifPageClearBtn').addEventListener('click', async () => {
      if (!EduStorage.getNotifications().length) return;
      const ok = await EduApp.confirmAction({
        title: 'Clear All Notifications',
        message: 'Clear all current notifications? You can rescan smart alerts anytime.',
        confirmText: 'Clear All'
      });
      if (ok) {
        EduStorage.clearNotifications();
        EduApp.refreshNotifications();
        render();
        EduApp.showToast('Notifications cleared', 'info');
      }
    });

    document.getElementById('notifPageList').addEventListener('click', (e) => {
      const openLink = e.target.closest('[data-notif-open]');
      if (openLink) {
        EduStorage.markNotificationRead(openLink.dataset.notifOpen);
        return;
      }
      const readBtn = e.target.closest('button[data-notif-read]');
      if (readBtn) {
        EduStorage.markNotificationRead(readBtn.dataset.notifRead);
        EduApp.refreshNotifications();
        render();
        return;
      }
      const delBtn = e.target.closest('button[data-notif-delete]');
      if (delBtn) {
        EduStorage.deleteNotification(delBtn.dataset.notifDelete);
        EduApp.refreshNotifications();
        render();
      }
    });

    window.addEventListener('edu:notificationschange', render);
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'notifications', pageTitle: 'Notification Center' });
    bindEvents();
    render();
  });
})();
