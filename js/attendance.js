/**
 * Learnova - Attendance Management Module
 */
(function () {
  'use strict';

  let statusChart = null;
  let courseChart = null;
  let editModal = null;

  function updateKPIs() {
    const records = EduStorage.getAttendance();
    const present = records.filter((r) => r.status === 'Present').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const absent = records.filter((r) => r.status === 'Absent').length;
    const rate = records.length ? Math.round(((present + late) / records.length) * 100) : 0;

    document.getElementById('attOverallRate').textContent = `${rate}%`;
    document.getElementById('attPresentCount').textContent = present;
    document.getElementById('attLateCount').textContent = late;
    document.getElementById('attAbsentCount').textContent = absent;
  }

  function populateCourseDropdowns() {
    const courses = EduStorage.getCourses();
    const markSel = document.getElementById('attCourseSelect');
    const histSel = document.getElementById('histCourseFilter');

    markSel.innerHTML = courses.length
      ? courses.map((c) => `<option value="${c.id}">${EduApp.escapeHtml(c.code)} — ${EduApp.escapeHtml(c.name)}</option>`).join('')
      : '<option value="">No courses available</option>';

    histSel.innerHTML = '<option value="">All Courses</option>' +
      courses.map((c) => `<option value="${c.id}">${EduApp.escapeHtml(c.code)} — ${EduApp.escapeHtml(c.name)}</option>`).join('');
  }

  function renderMarkRoster() {
    const courseId = document.getElementById('attCourseSelect').value;
    const date = document.getElementById('attDateSelect').value;
    const tbody = document.getElementById('attMarkTableBody');
    const banner = document.getElementById('attModeBanner');

    if (!courseId || !date) {
      banner.classList.add('d-none');
      tbody.innerHTML = `<tr><td colspan="5">${EduApp.renderEmptyState('bi-calendar-x', 'Select a course and date', 'Choose a course and date to load the student roster.')}</td></tr>`;
      return;
    }

    const students = EduStorage.getStudents().filter((s) => s.courseId === courseId);
    if (!students.length) {
      banner.classList.add('d-none');
      tbody.innerHTML = `<tr><td colspan="5">${EduApp.renderEmptyState('bi-people', 'No students in this course', 'Enroll students in this course to mark attendance.', '<a href="students.html?action=new" class="btn btn-sm btn-primary">Add Student</a>')}</td></tr>`;
      return;
    }

    const allAttendance = EduStorage.getAttendance();
    const existingByStudent = {};
    let hasExisting = false;
    students.forEach((s) => {
      const rec = allAttendance.find((a) => a.studentId === s.id && a.date === date);
      if (rec) {
        existingByStudent[s.id] = rec;
        hasExisting = true;
      }
    });

    banner.classList.toggle('d-none', !hasExisting);

    tbody.innerHTML = students.map((s) => {
      const existing = existingByStudent[s.id];
      const currentStatus = existing ? existing.status : 'Present';
      const remarks = existing ? existing.remarks : '';
      const pct = EduStorage.getStudentAttendanceRate(s.id);
      const radioName = `att_status_${s.id}`;

      return `
        <tr data-student-id="${s.id}">
          <td>
            <div class="d-flex align-items-center gap-2">
              ${EduApp.renderAvatar(s.fullName, s.profileImage)}
              <div>
                <div class="fw-semibold small">${EduApp.escapeHtml(s.fullName)}</div>
                <div class="text-muted" style="font-size:0.74rem;">${EduApp.escapeHtml(s.status)}</div>
              </div>
            </div>
          </td>
          <td data-label="Student ID"><span class="badge text-bg-light border">${EduApp.escapeHtml(s.studentId)}</span></td>
          <td data-label="Overall %"><span class="fw-semibold small">${pct !== null ? pct + '%' : '—'}</span></td>
          <td class="mobile-full-cell">
            <div class="btn-group att-btn-group" role="group" aria-label="Attendance for ${EduApp.escapeHtml(s.fullName)}">
              <input type="radio" class="btn-check" name="${radioName}" id="${s.id}_present" value="Present" ${currentStatus === 'Present' ? 'checked' : ''}>
              <label class="btn btn-outline-success" for="${s.id}_present">Present</label>

              <input type="radio" class="btn-check" name="${radioName}" id="${s.id}_late" value="Late" ${currentStatus === 'Late' ? 'checked' : ''}>
              <label class="btn btn-outline-warning" for="${s.id}_late">Late</label>

              <input type="radio" class="btn-check" name="${radioName}" id="${s.id}_absent" value="Absent" ${currentStatus === 'Absent' ? 'checked' : ''}>
              <label class="btn btn-outline-danger" for="${s.id}_absent">Absent</label>
            </div>
          </td>
          <td class="mobile-full-cell">
            <input type="text" class="form-control form-control-sm att-remark-input" value="${EduApp.escapeHtml(remarks)}" placeholder="Optional note...">
          </td>
        </tr>`;
    }).join('');
  }

  function saveRosterAttendance() {
    const courseId = document.getElementById('attCourseSelect').value;
    const date = document.getElementById('attDateSelect').value;
    if (!courseId || !date) {
      EduApp.showToast('Please select both a course and date.', 'warning');
      return;
    }

    const rows = document.querySelectorAll('#attMarkTableBody tr[data-student-id]');
    if (!rows.length) {
      EduApp.showToast('No students available to save attendance.', 'warning');
      return;
    }

    const entries = [];
    rows.forEach((row) => {
      const studentId = row.dataset.studentId;
      const checked = row.querySelector(`input[name="att_status_${studentId}"]:checked`);
      const remarks = row.querySelector('.att-remark-input')?.value.trim() || '';
      entries.push({
        studentId,
        courseId,
        date,
        status: checked ? checked.value : 'Present',
        remarks
      });
    });

    const result = EduStorage.saveAttendanceBatch(entries);
    updateKPIs();
    renderMarkRoster();
    renderHistory();
    renderAnalytics();
    EduApp.refreshNotifications();
    EduApp.showToast(
      `Attendance saved (${result.createdCount} new, ${result.updatedCount} updated)`,
      'success'
    );
  }

  function renderHistory() {
    const tbody = document.getElementById('attHistoryTableBody');
    const students = Object.fromEntries(EduStorage.getStudents().map((s) => [s.id, s]));
    const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c]));

    const q = document.getElementById('histSearch').value.trim().toLowerCase();
    const courseFilter = document.getElementById('histCourseFilter').value;
    const statusFilter = document.getElementById('histStatusFilter').value;
    const dateFilter = document.getElementById('histDateFilter').value;

    const records = EduStorage.getAttendance()
      .filter((r) => {
        const stu = students[r.studentId];
        if (!stu) return false;
        const matchSearch = !q || stu.fullName.toLowerCase().includes(q) || stu.studentId.toLowerCase().includes(q);
        const matchCourse = !courseFilter || r.courseId === courseFilter;
        const matchStatus = !statusFilter || r.status === statusFilter;
        const matchDate = !dateFilter || r.date === dateFilter;
        return matchSearch && matchCourse && matchStatus && matchDate;
      })
      .sort((a, b) => b.date.localeCompare(a.date));

    if (!records.length) {
      tbody.innerHTML = `<tr><td colspan="6">${EduApp.renderEmptyState('bi-calendar2-check', 'No attendance records found', 'Try adjusting filters or mark attendance in the first tab.')}</td></tr>`;
      return;
    }

    const badgeTone = { Present: 'success', Late: 'warning', Absent: 'danger' };
    tbody.innerHTML = records.map((r) => {
      const stu = students[r.studentId];
      const crs = courses[r.courseId];
      return `
        <tr>
          <td data-label="Date" class="small fw-medium">${EduApp.formatDate(r.date)}</td>
          <td data-label="Student">
            <div class="d-flex align-items-center gap-2">
              ${EduApp.renderAvatar(stu.fullName, stu.profileImage)}
              <div>
                <div class="fw-semibold small">${EduApp.escapeHtml(stu.fullName)}</div>
                <div class="text-muted" style="font-size:0.74rem;">${EduApp.escapeHtml(stu.studentId)}</div>
              </div>
            </div>
          </td>
          <td data-label="Course" class="small">${EduApp.escapeHtml(crs ? `${crs.code} — ${crs.name}` : '—')}</td>
          <td data-label="Status"><span class="status-pill ${badgeTone[r.status] || 'secondary'}">${EduApp.escapeHtml(r.status)}</span></td>
          <td data-label="Remarks" class="small text-muted">${EduApp.escapeHtml(r.remarks || '—')}</td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-light border me-1" data-action="edit" data-id="${r.id}" title="Edit record">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-light border text-danger" data-action="delete" data-id="${r.id}" title="Delete record">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>`;
    }).join('');
  }

  function renderAnalytics() {
    const colors = EduApp.getChartColors();
    const records = EduStorage.getAttendance();
    const courses = EduStorage.getCourses();
    const students = EduStorage.getStudents();

    const present = records.filter((r) => r.status === 'Present').length;
    const late = records.filter((r) => r.status === 'Late').length;
    const absent = records.filter((r) => r.status === 'Absent').length;

    const doughCtx = document.getElementById('attStatusDoughnut');
    if (statusChart) statusChart.destroy();
    statusChart = new Chart(doughCtx, {
      type: 'doughnut',
      data: {
        labels: ['Present', 'Late', 'Absent'],
        datasets: [{
          data: [present, late, absent],
          backgroundColor: [colors.success, colors.warning, colors.danger],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '64%',
        plugins: {
          legend: { position: 'bottom', labels: { color: colors.text, boxWidth: 12 } }
        }
      }
    });

    const courseLabels = courses.map((c) => c.code);
    const courseRates = courses.map((c) => {
      const cRecs = records.filter((r) => r.courseId === c.id);
      if (!cRecs.length) return 0;
      const ok = cRecs.filter((r) => r.status === 'Present' || r.status === 'Late').length;
      return Math.round((ok / cRecs.length) * 100);
    });

    const barCtx = document.getElementById('attCourseBar');
    if (courseChart) courseChart.destroy();
    courseChart = new Chart(barCtx, {
      type: 'bar',
      data: {
        labels: courseLabels.length ? courseLabels : ['No Courses'],
        datasets: [{
          label: 'Attendance %',
          data: courseLabels.length ? courseRates : [0],
          backgroundColor: colors.primary,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: colors.text } },
          y: { beginAtZero: true, max: 100, ticks: { color: colors.text }, grid: { color: colors.grid } }
        }
      }
    });

    const summaryBody = document.getElementById('attStudentSummaryBody');
    const courseMap = Object.fromEntries(courses.map((c) => [c.id, c]));
    if (!students.length) {
      summaryBody.innerHTML = `<tr><td colspan="6">${EduApp.renderEmptyState('bi-people', 'No students available', 'Add students to track attendance percentages.')}</td></tr>`;
      return;
    }

    summaryBody.innerHTML = students.map((s) => {
      const sRecs = records.filter((r) => r.studentId === s.id);
      const attended = sRecs.filter((r) => r.status === 'Present' || r.status === 'Late').length;
      const abs = sRecs.filter((r) => r.status === 'Absent').length;
      const pct = sRecs.length ? Math.round((attended / sRecs.length) * 100) : 0;
      const barColor = pct >= 75 ? 'bg-success' : pct >= 50 ? 'bg-warning' : 'bg-danger';

      return `
        <tr>
          <td>
            <div class="fw-semibold small">${EduApp.escapeHtml(s.fullName)}</div>
            <div class="text-muted" style="font-size:0.74rem;">${EduApp.escapeHtml(s.studentId)}</div>
          </td>
          <td class="small">${EduApp.escapeHtml(courseMap[s.courseId]?.name || '—')}</td>
          <td class="small">${sRecs.length}</td>
          <td class="small text-success fw-medium">${attended}</td>
          <td class="small text-danger fw-medium">${abs}</td>
          <td style="min-width:150px;">
            <div class="d-flex align-items-center gap-2">
              <div class="progress flex-grow-1" style="height:7px;">
                <div class="progress-bar ${barColor}" style="width:${pct}%"></div>
              </div>
              <span class="small fw-semibold">${sRecs.length ? pct + '%' : 'N/A'}</span>
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function bindEvents() {
    document.getElementById('attCourseSelect').addEventListener('change', renderMarkRoster);
    document.getElementById('attDateSelect').addEventListener('change', renderMarkRoster);

    document.getElementById('markAllPresentBtn').addEventListener('click', () => {
      document.querySelectorAll('#attMarkTableBody input[value="Present"]').forEach((r) => { r.checked = true; });
    });
    document.getElementById('markAllAbsentBtn').addEventListener('click', () => {
      document.querySelectorAll('#attMarkTableBody input[value="Absent"]').forEach((r) => { r.checked = true; });
    });
    document.getElementById('saveAttendanceBtn').addEventListener('click', saveRosterAttendance);

    ['histSearch', 'histCourseFilter', 'histStatusFilter', 'histDateFilter'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderHistory);
      document.getElementById(id).addEventListener('change', renderHistory);
    });

    document.getElementById('resetHistFiltersBtn').addEventListener('click', () => {
      document.getElementById('histSearch').value = '';
      document.getElementById('histCourseFilter').value = '';
      document.getElementById('histStatusFilter').value = '';
      document.getElementById('histDateFilter').value = '';
      renderHistory();
    });

    document.getElementById('attHistoryTableBody').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      const rec = EduStorage.getAttendance().find((a) => a.id === id);
      if (!rec) return;

      if (action === 'edit') {
        const stu = EduStorage.getStudents().find((s) => s.id === rec.studentId);
        document.getElementById('editAttStudentId').value = rec.studentId;
        document.getElementById('editAttCourseId').value = rec.courseId;
        document.getElementById('editAttDate').value = rec.date;
        document.getElementById('editAttMeta').textContent = `${stu?.fullName || 'Student'} • ${EduApp.formatDate(rec.date)}`;
        document.getElementById('editAttStatus').value = rec.status;
        document.getElementById('editAttRemarks').value = rec.remarks || '';
        editModal.show();
      }

      if (action === 'delete') {
        const confirmed = await EduApp.confirmAction({
          title: 'Delete Attendance Record',
          message: `Remove attendance record for ${EduApp.formatDate(rec.date)}?`,
          confirmText: 'Delete'
        });
        if (confirmed) {
          EduStorage.deleteAttendance(id);
          updateKPIs();
          renderMarkRoster();
          renderHistory();
          renderAnalytics();
          EduApp.showToast('Attendance record removed', 'info');
        }
      }
    });

    document.getElementById('editAttForm').addEventListener('submit', (e) => {
      e.preventDefault();
      EduStorage.saveAttendanceBatch([{
        studentId: document.getElementById('editAttStudentId').value,
        courseId: document.getElementById('editAttCourseId').value,
        date: document.getElementById('editAttDate').value,
        status: document.getElementById('editAttStatus').value,
        remarks: document.getElementById('editAttRemarks').value.trim()
      }]);
      editModal.hide();
      updateKPIs();
      renderMarkRoster();
      renderHistory();
      renderAnalytics();
      EduApp.refreshNotifications();
      EduApp.showToast('Attendance updated', 'success');
    });

    document.getElementById('tab-analytics-btn').addEventListener('shown.bs.tab', renderAnalytics);
    window.addEventListener('edu:themechange', renderAnalytics);
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'attendance', pageTitle: 'Attendance Management' });
    editModal = new bootstrap.Modal(document.getElementById('editAttendanceModal'));
    document.getElementById('attDateSelect').value = new Date().toISOString().slice(0, 10);

    populateCourseDropdowns();
    bindEvents();
    updateKPIs();
    renderMarkRoster();
    renderHistory();
    renderAnalytics();
  });
})();
