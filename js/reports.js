/**
 * Learnova - Reports & Analytics Module
 */
(function () {
  'use strict';

  const state = {
    activeReport: 'enrollment',
    sortCol: 0,
    sortDir: 'asc'
  };

  let chartInstance = null;
  let lastRendered = { headers: [], rows: [], title: '' };

  function inDateRange(dateStr, start, end) {
    if (!dateStr) return !start && !end;
    if (start && dateStr < start) return false;
    if (end && dateStr > end) return false;
    return true;
  }

  function buildReportData() {
    const start = document.getElementById('repStartDate').value;
    const end = document.getElementById('repEndDate').value;
    const q = document.getElementById('repSearch').value.trim().toLowerCase();

    const students = EduStorage.getStudents();
    const courses = EduStorage.getCourses();
    const attendance = EduStorage.getAttendance();
    const results = EduStorage.getResults();
    const faculty = EduStorage.getFaculty();
    const subjects = Object.fromEntries(EduStorage.getSubjects().map((s) => [s.id, s]));
    const courseMap = Object.fromEntries(courses.map((c) => [c.id, c]));
    const studentMap = Object.fromEntries(students.map((s) => [s.id, s]));

    let title = '';
    let headers = [];
    let rows = [];
    let chartConfig = null;
    const colors = EduApp.getChartColors();

    if (state.activeReport === 'enrollment') {
      title = 'Student Enrollment Report';
      headers = ['Student ID', 'Full Name', 'Department', 'Course', 'Enrollment Date', 'Status'];
      rows = students
        .filter((s) => inDateRange(s.enrollmentDate, start, end))
        .map((s) => [
          s.studentId,
          s.fullName,
          s.department,
          courseMap[s.courseId]?.name || 'Unassigned',
          s.enrollmentDate,
          s.status
        ]);

      const deptCounts = {};
      rows.forEach((r) => { deptCounts[r[2]] = (deptCounts[r[2]] || 0) + 1; });
      chartConfig = {
        type: 'bar',
        labels: Object.keys(deptCounts),
        label: 'Enrolled Students',
        data: Object.values(deptCounts),
        color: colors.primary
      };
    } else if (state.activeReport === 'attendance') {
      title = 'Attendance Report';
      headers = ['Date', 'Student ID', 'Student Name', 'Course', 'Status', 'Remarks'];
      rows = attendance
        .filter((a) => inDateRange(a.date, start, end) && studentMap[a.studentId])
        .map((a) => [
          a.date,
          studentMap[a.studentId].studentId,
          studentMap[a.studentId].fullName,
          courseMap[a.courseId]?.name || '—',
          a.status,
          a.remarks || '—'
        ]);

      const counts = { Present: 0, Late: 0, Absent: 0 };
      rows.forEach((r) => { if (counts[r[4]] !== undefined) counts[r[4]]++; });
      chartConfig = {
        type: 'bar',
        labels: ['Present', 'Late', 'Absent'],
        label: 'Attendance Records',
        data: [counts.Present, counts.Late, counts.Absent],
        color: [colors.success, colors.warning, colors.danger]
      };
    } else if (state.activeReport === 'courses') {
      title = 'Course Enrollment & Capacity Report';
      headers = ['Course Code', 'Course Name', 'Department', 'Duration', 'Enrolled Students', 'Created Date'];
      rows = courses
        .filter((c) => inDateRange(c.createdAt, start, end))
        .map((c) => [
          c.code,
          c.name,
          c.department,
          c.duration,
          c.enrolledStudents,
          c.createdAt || '—'
        ]);

      chartConfig = {
        type: 'bar',
        labels: rows.map((r) => r[0]),
        label: 'Enrolled Students',
        data: rows.map((r) => Number(r[4])),
        color: colors.info
      };
    } else if (state.activeReport === 'performance') {
      title = 'Academic Performance Report';
      headers = ['Exam Date', 'Student', 'Subject', 'Marks', 'Percentage', 'Grade', 'Status'];
      rows = results
        .filter((r) => inDateRange(r.examDate, start, end) && studentMap[r.studentId])
        .map((r) => [
          r.examDate || '—',
          studentMap[r.studentId].fullName,
          subjects[r.subjectId]?.name || 'Subject',
          `${r.marksObtained}/${r.maxMarks}`,
          `${r.percentage}%`,
          r.grade,
          r.status
        ]);

      const gradeCounts = {};
      rows.forEach((r) => { gradeCounts[r[5]] = (gradeCounts[r[5]] || 0) + 1; });
      chartConfig = {
        type: 'bar',
        labels: Object.keys(gradeCounts),
        label: 'Students by Grade',
        data: Object.values(gradeCounts),
        color: colors.primary
      };
    } else if (state.activeReport === 'departments') {
      title = 'Department-wise Statistics Report';
      headers = ['Department', 'Courses', 'Students', 'Faculty', 'Avg Attendance %', 'Avg Exam %'];
      const depts = EduStorage.getDepartments();
      rows = depts.map((dept) => {
        const dStudents = students.filter((s) => s.department === dept && inDateRange(s.enrollmentDate, start, end));
        const dStudentIds = new Set(dStudents.map((s) => s.id));
        const dCourses = courses.filter((c) => c.department === dept);
        const dFaculty = faculty.filter((f) => f.department === dept);
        const dAtt = attendance.filter((a) => dStudentIds.has(a.studentId));
        const attRate = dAtt.length
          ? Math.round((dAtt.filter((a) => a.status === 'Present' || a.status === 'Late').length / dAtt.length) * 100)
          : 0;
        const dRes = results.filter((r) => dStudentIds.has(r.studentId));
        const avgExam = dRes.length
          ? Math.round(dRes.reduce((sum, r) => sum + Number(r.percentage || 0), 0) / dRes.length)
          : 0;
        return [dept, dCourses.length, dStudents.length, dFaculty.length, `${attRate}%`, `${avgExam}%`];
      });

      chartConfig = {
        type: 'bar',
        labels: rows.map((r) => r[0]),
        label: 'Students per Department',
        data: rows.map((r) => Number(r[2])),
        color: colors.success
      };
    }

    // Apply search filter
    if (q) {
      rows = rows.filter((row) => row.some((cell) => String(cell).toLowerCase().includes(q)));
    }

    // Apply sorting
    if (state.sortCol >= 0 && state.sortCol < headers.length) {
      rows.sort((a, b) => {
        const va = a[state.sortCol];
        const vb = b[state.sortCol];
        const na = parseFloat(String(va).replace('%', ''));
        const nb = parseFloat(String(vb).replace('%', ''));
        let cmp = 0;
        if (!Number.isNaN(na) && !Number.isNaN(nb) && String(va).match(/^[\d.%-]+$/) && String(vb).match(/^[\d.%-]+$/)) {
          cmp = na - nb;
        } else {
          cmp = String(va).localeCompare(String(vb));
        }
        return state.sortDir === 'asc' ? cmp : -cmp;
      });
    }

    return { title, headers, rows, chartConfig };
  }

  function renderReport() {
    const settings = EduStorage.getSettings();
    const { title, headers, rows, chartConfig } = buildReportData();
    lastRendered = { headers, rows, title };

    document.getElementById('reportTitle').textContent = title;
    document.getElementById('reportMeta').textContent = `${settings.institutionName} • Generated ${new Date().toLocaleDateString()}`;
    document.getElementById('reportRowCount').textContent = `${rows.length} row${rows.length === 1 ? '' : 's'}`;

    const thead = document.getElementById('reportTableHead');
    thead.innerHTML = `<tr>${headers.map((h, i) => {
      const icon = state.sortCol === i
        ? (state.sortDir === 'asc' ? '<i class="bi bi-arrow-up ms-1"></i>' : '<i class="bi bi-arrow-down ms-1"></i>')
        : '<i class="bi bi-arrow-down-up ms-1 opacity-25"></i>';
      return `<th class="sortable-th" data-sort-idx="${i}">${EduApp.escapeHtml(h)}${icon}</th>`;
    }).join('')}</tr>`;

    const tbody = document.getElementById('reportTableBody');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="${headers.length}">${EduApp.renderEmptyState('bi-bar-chart', 'No matching report data', 'Try broadening your search or date range filters.')}</td></tr>`;
    } else {
      tbody.innerHTML = rows.map((row) =>
        `<tr>${row.map((cell) => `<td class="small">${EduApp.escapeHtml(cell)}</td>`).join('')}</tr>`
      ).join('');
    }

    renderChart(chartConfig);
  }

  function renderChart(cfg) {
    const colors = EduApp.getChartColors();
    const ctx = document.getElementById('reportChart');
    if (chartInstance) chartInstance.destroy();
    const labels = cfg?.labels?.length ? cfg.labels : ['No Data'];
    const data = cfg?.data?.length ? cfg.data : [0];

    chartInstance = new Chart(ctx, {
      type: cfg?.type || 'bar',
      data: {
        labels,
        datasets: [{
          label: cfg?.label || 'Count',
          data,
          backgroundColor: cfg?.color || colors.primary,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: colors.text } },
          y: { beginAtZero: true, ticks: { precision: 0, color: colors.text }, grid: { color: colors.grid } }
        }
      }
    });
  }

  function bindEvents() {
    document.querySelectorAll('#reportTypeTabs button[data-report]').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('#reportTypeTabs .nav-link').forEach((n) => n.classList.remove('active'));
        btn.classList.add('active');
        state.activeReport = btn.dataset.report;
        state.sortCol = 0;
        state.sortDir = 'asc';
        renderReport();
      });
    });

    ['repSearch', 'repStartDate', 'repEndDate'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderReport);
      document.getElementById(id).addEventListener('change', renderReport);
    });

    document.getElementById('resetReportFilters').addEventListener('click', () => {
      document.getElementById('repSearch').value = '';
      document.getElementById('repStartDate').value = '';
      document.getElementById('repEndDate').value = '';
      renderReport();
    });

    document.getElementById('reportTableHead').addEventListener('click', (e) => {
      const th = e.target.closest('th[data-sort-idx]');
      if (!th) return;
      const idx = parseInt(th.dataset.sortIdx, 10);
      if (state.sortCol === idx) {
        state.sortDir = state.sortDir === 'asc' ? 'desc' : 'asc';
      } else {
        state.sortCol = idx;
        state.sortDir = 'asc';
      }
      renderReport();
    });

    document.getElementById('printReportBtn').addEventListener('click', () => {
      window.print();
    });

    document.getElementById('exportReportCsvBtn').addEventListener('click', () => {
      EduApp.exportCSV(
        `learnova-${state.activeReport}-report-${new Date().toISOString().slice(0, 10)}.csv`,
        lastRendered.headers,
        lastRendered.rows
      );
    });

    document.getElementById('exportReportPdfBtn').addEventListener('click', () => {
      const start = document.getElementById('repStartDate').value;
      const end = document.getElementById('repEndDate').value;
      const dateFilterNote = start || end ? `Date Range: ${start || 'Start'} to ${end || 'Present'}` : 'Date Range: All records';
      EduPDF.downloadTableReportPdf({
        title: lastRendered.title || 'Learnova Report',
        subtitle: `${dateFilterNote}  •  Total Rows: ${lastRendered.rows.length}`,
        headers: lastRendered.headers,
        rows: lastRendered.rows,
        filename: `learnova-${state.activeReport}-report-${new Date().toISOString().slice(0, 10)}.pdf`,
        summaryLines: [
          `Report Category: ${lastRendered.title}`,
          `${dateFilterNote}  |  Records Included: ${lastRendered.rows.length}`
        ]
      });
    });

    document.getElementById('downloadStudentCardPdfBtn').addEventListener('click', () => {
      const stuId = document.getElementById('repStudentCardSelect').value;
      EduPDF.downloadStudentReportCard(stuId);
    });

    window.addEventListener('edu:themechange', renderReport);
    window.addEventListener('edu:settingschange', renderReport);
  }

  function populateStudentCardSelect() {
    const sel = document.getElementById('repStudentCardSelect');
    const students = EduStorage.getStudents();
    sel.innerHTML = students.length
      ? students.map((s) => `<option value="${s.id}">${EduApp.escapeHtml(s.fullName)} (${EduApp.escapeHtml(s.studentId)})</option>`).join('')
      : '<option value="">No students available</option>';
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'reports', pageTitle: 'Reports & Analytics' });
    populateStudentCardSelect();
    bindEvents();
    renderReport();
  });
})();
