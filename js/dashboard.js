/**
 * Learnova - Dashboard Controller
 */
(function () {
  'use strict';

  let enrollmentChart = null;
  let courseChart = null;
  let attendanceChart = null;
  let gradeDistChart = null;
  let coursePerfChart = null;
  let perfTrendChart = null;

  const calState = {
    year: new Date().getFullYear(),
    month: new Date().getMonth(),
    selectedIso: new Date().toISOString().slice(0, 10)
  };

  function renderKPIs() {
    const stats = EduStorage.getDashboardStats();
    const settings = EduStorage.getSettings();
    const depts = EduStorage.getDepartments();

    document.getElementById('dashGreeting').textContent = `Welcome back, ${settings.adminName}`;
    document.getElementById('dashSubheading').textContent = settings.institutionName;
    const yearPill = document.getElementById('dashAcademicYearPill');
    if (yearPill) {
      yearPill.innerHTML = `<i class="bi bi-calendar3 text-primary me-1"></i>Academic Year: ${EduApp.escapeHtml(settings.academicYear)}`;
    }
    document.getElementById('enrollmentYearBadge').textContent = settings.academicYear;

    document.getElementById('kpiTotalStudents').textContent = stats.totalStudents;
    const activePct = stats.totalStudents ? Math.round((stats.activeStudents / stats.totalStudents) * 100) : 0;
    const inactivePct = stats.totalStudents ? Math.round((stats.inactiveStudents / stats.totalStudents) * 100) : 0;
    const stuSub = document.getElementById('kpiStudentsSub');
    if (stuSub) stuSub.textContent = stats.totalStudents ? `${activePct}% active enrollment` : 'No students yet';

    document.getElementById('kpiActiveStudents').textContent = stats.activeStudents;
    document.getElementById('kpiActivePct').textContent = `${activePct}% of total`;
    document.getElementById('kpiInactiveStudents').textContent = stats.inactiveStudents;
    const inactSub = document.getElementById('kpiInactivePct');
    if (inactSub) inactSub.textContent = stats.totalStudents ? `${inactivePct}% on leave/inactive` : 'None inactive';

    document.getElementById('kpiTotalCourses').textContent = stats.totalCourses;
    document.getElementById('kpiDeptsCount').textContent = `${depts.length} departments`;
    document.getElementById('kpiAvgAttendance').textContent = `${stats.avgAttendance}%`;
    document.getElementById('kpiAttendanceRecords').textContent = `${stats.totalAttendanceRecords} records logged`;
  }

  function renderRecentStudents() {
    const tbody = document.getElementById('recentStudentsBody');
    const students = EduStorage.getStudents();
    const courses = EduStorage.getCourses();
    const courseMap = Object.fromEntries(courses.map((c) => [c.id, c]));

    const recent = [...students]
      .sort((a, b) => String(b.enrollmentDate || b.createdAt).localeCompare(String(a.enrollmentDate || a.createdAt)))
      .slice(0, 6);

    if (!recent.length) {
      tbody.innerHTML = `<tr><td colspan="6">${EduApp.renderEmptyState('bi-people', 'No students yet', 'Add your first student to see recent admissions.', '<a href="students.html?action=new" class="btn btn-sm btn-primary">Add Student</a>')}</td></tr>`;
      return;
    }

    tbody.innerHTML = recent.map((s) => {
      const course = courseMap[s.courseId];
      const statusClass = s.status === 'Active' ? 'success' : 'warning';
      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${EduApp.renderAvatar(s.fullName, s.profileImage)}
              <div>
                <div class="fw-semibold">${EduApp.escapeHtml(s.fullName)}</div>
                <div class="text-muted small">${EduApp.escapeHtml(s.email)}</div>
              </div>
            </div>
          </td>
          <td data-label="Student ID"><span class="badge text-bg-light border">${EduApp.escapeHtml(s.studentId)}</span></td>
          <td data-label="Course">${EduApp.escapeHtml(course ? course.name : 'Unassigned')}</td>
          <td data-label="Department">${EduApp.escapeHtml(s.department)}</td>
          <td data-label="Enrolled">${EduApp.formatDate(s.enrollmentDate)}</td>
          <td data-label="Status"><span class="status-pill ${statusClass}">${EduApp.escapeHtml(s.status)}</span></td>
        </tr>`;
    }).join('');
  }

  function renderActivities() {
    const container = document.getElementById('recentActivitiesList');
    const activities = EduStorage.getActivities().slice(0, 4);

    if (!activities.length) {
      container.innerHTML = EduApp.renderEmptyState('bi-activity', 'No recent activity', 'Actions across students, courses, and attendance appear here.');
      return;
    }

    container.innerHTML = activities.map((act) => `
      <div class="activity-item">
        <div class="activity-dot bg-${act.tone}-subtle text-${act.tone}">
          <i class="bi ${EduApp.escapeHtml(act.icon)}"></i>
        </div>
        <div class="flex-grow-1 min-width-0">
          <div class="d-flex justify-content-between gap-2">
            <span class="fw-semibold small">${EduApp.escapeHtml(act.title)}</span>
            <span class="text-muted" style="font-size:0.72rem;">${EduApp.timeAgo(act.createdAt)}</span>
          </div>
          <p class="text-muted small mb-0">${EduApp.escapeHtml(act.description)}</p>
        </div>
      </div>`).join('');
  }

  function renderCharts() {
    const colors = EduApp.getChartColors();
    const students = EduStorage.getStudents();
    const courses = EduStorage.getCourses();
    const attendance = EduStorage.getAttendance();

    // 1. Student Enrollment Chart (by month)
    const monthLabels = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const monthKeys = ['06', '07', '08', '09', '10', '11', '12'];
    const monthlyCounts = monthKeys.map((m) =>
      students.filter((s) => (s.enrollmentDate || '').slice(5, 7) === m).length
    );

    const enrollCtx = document.getElementById('enrollmentChart');
    if (enrollmentChart) enrollmentChart.destroy();
    enrollmentChart = new Chart(enrollCtx, {
      type: 'line',
      data: {
        labels: monthLabels,
        datasets: [{
          label: 'Enrolled Students',
          data: monthlyCounts,
          borderColor: colors.primary,
          backgroundColor: colors.primaryFill,
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: colors.text }
          },
          y: {
            beginAtZero: true,
            ticks: { precision: 0, color: colors.text },
            grid: { color: colors.grid }
          }
        }
      }
    });

    // 2. Course Distribution Chart
    const courseCtx = document.getElementById('courseDistributionChart');
    if (courseChart) courseChart.destroy();
    const distLabels = courses.length ? courses.map((c) => c.code) : ['No Courses'];
    const distData = courses.length ? courses.map((c) => c.enrolledStudents) : [0];

    courseChart = new Chart(courseCtx, {
      type: 'doughnut',
      data: {
        labels: distLabels,
        datasets: [{
          data: distData,
          backgroundColor: colors.palette,
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '66%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { color: colors.text, boxWidth: 12, padding: 14 }
          }
        }
      }
    });

    // 3. Attendance Overview Chart (Royal Blue smooth area chart of daily rate %)
    const dates = Array.from(new Set(attendance.map((a) => a.date))).sort().slice(-7);
    const dailyStats = dates.map((d) => {
      const dayRecs = attendance.filter((a) => a.date === d);
      const present = dayRecs.filter((a) => a.status === 'Present').length;
      const late = dayRecs.filter((a) => a.status === 'Late').length;
      const absent = dayRecs.filter((a) => a.status === 'Absent').length;
      const rate = dayRecs.length ? Math.round(((present + late) / dayRecs.length) * 100) : 0;
      return { date: d, present, late, absent, rate };
    });

    const attCtx = document.getElementById('attendanceAnalyticsChart');
    if (attendanceChart) attendanceChart.destroy();
    attendanceChart = new Chart(attCtx, {
      type: 'line',
      data: {
        labels: dailyStats.length ? dailyStats.map((d) => EduApp.formatDate(d.date)) : ['No Records'],
        datasets: [
          {
            label: 'Attendance Rate %',
            data: dailyStats.length ? dailyStats.map((d) => d.rate) : [0],
            borderColor: colors.primary,
            backgroundColor: colors.primaryFill,
            borderWidth: 2.5,
            fill: true,
            tension: 0.38,
            pointRadius: 4,
            pointHoverRadius: 6,
            pointBackgroundColor: colors.primary
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const st = dailyStats[ctx.dataIndex];
                if (!st) return 'No attendance records';
                return `Rate: ${st.rate}% (${st.present} Present, ${st.late} Late, ${st.absent} Absent)`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { color: colors.text }
          },
          y: {
            beginAtZero: true,
            max: 100,
            ticks: {
              color: colors.text,
              callback: (v) => `${v}%`
            },
            grid: { color: colors.grid }
          }
        }
      }
    });
  }

  function renderPerformanceInsights() {
    const ins = EduStorage.getPerformanceInsights();
    const colors = EduApp.getChartColors();

    // KPIs (distinguish missing data from 0%)
    document.getElementById('insPassRate').textContent = ins.passRate !== null ? `${ins.passRate}%` : 'No Data';
    document.getElementById('insPassFailSub').textContent = ins.totalResults > 0
      ? `${ins.passCount} Pass • ${ins.failCount} Fail (Threshold ${ins.passThreshold}%)`
      : 'No exams graded yet';

    document.getElementById('insAvgScore').textContent = ins.avgScore !== null ? `${ins.avgScore}%` : 'No Data';
    document.getElementById('insTotalGradedSub').textContent = `${ins.totalResults} graded assessment${ins.totalResults === 1 ? '' : 's'}`;

    document.getElementById('insLowMarksCount').textContent = ins.lowMarksStudents.length;
    document.getElementById('insUngradedSub').textContent = `${ins.ungradedStudentsCount} student${ins.ungradedStudentsCount === 1 ? '' : 's'} not graded yet`;

    document.getElementById('insLowAttCount').textContent = ins.lowAttendanceStudents.length;
    document.getElementById('insNoAttSub').textContent = `${ins.noAttendanceStudentsCount} without attendance logs`;

    // 1. Grade Distribution Chart
    const gradeCtx = document.getElementById('gradeDistributionChart');
    if (gradeDistChart) gradeDistChart.destroy();
    const gradeLabels = ins.gradeDistribution.map((g) => g.grade);
    const gradeCounts = ins.gradeDistribution.map((g) => g.count);
    gradeDistChart = new Chart(gradeCtx, {
      type: 'doughnut',
      data: {
        labels: gradeLabels,
        datasets: [{
          data: gradeCounts,
          backgroundColor: [colors.success, colors.primary, colors.info, colors.warning, '#8b5cf6', colors.danger],
          borderWidth: 0
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: { position: 'bottom', labels: { color: colors.text, boxWidth: 11, padding: 10 } }
        }
      }
    });

    // 2. Course-wise Performance Chart
    const cpCtx = document.getElementById('coursePerformanceChart');
    if (coursePerfChart) coursePerfChart.destroy();
    const cpLabels = ins.coursePerformance.length ? ins.coursePerformance.map((c) => c.code) : ['No Courses'];
    const cpValues = ins.coursePerformance.length ? ins.coursePerformance.map((c) => c.avgPercentage ?? 0) : [0];
    coursePerfChart = new Chart(cpCtx, {
      type: 'bar',
      data: {
        labels: cpLabels,
        datasets: [{
          label: 'Avg Score %',
          data: cpValues,
          backgroundColor: colors.primary,
          borderRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const item = ins.coursePerformance[ctx.dataIndex];
                if (!item || item.gradedCount === 0) return 'No graded exams yet';
                return `Avg: ${item.avgPercentage}% (${item.gradedCount} exam${item.gradedCount === 1 ? '' : 's'}, Pass Rate: ${item.passRate}%)`;
              }
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: colors.text } },
          y: { beginAtZero: true, max: 100, ticks: { color: colors.text }, grid: { color: colors.grid } }
        }
      }
    });

    // 3. Student Performance Trend Chart
    const ptCtx = document.getElementById('performanceTrendChart');
    if (perfTrendChart) perfTrendChart.destroy();
    const ptLabels = ins.performanceTrend.length
      ? ins.performanceTrend.map((t) => EduApp.formatDate(t.date))
      : ['No Exam Data'];
    const ptValues = ins.performanceTrend.length
      ? ins.performanceTrend.map((t) => t.avgPercentage)
      : [0];
    perfTrendChart = new Chart(ptCtx, {
      type: 'line',
      data: {
        labels: ptLabels,
        datasets: [{
          label: 'Average %',
          data: ptValues,
          borderColor: colors.success,
          backgroundColor: colors.primaryFill,
          borderWidth: 2.5,
          tension: 0.35,
          fill: true,
          pointRadius: 4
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

    // Top Performers List
    const topEl = document.getElementById('topPerformersList');
    if (!ins.topPerformers.length) {
      topEl.innerHTML = EduApp.renderEmptyState('bi-trophy', 'No graded exams yet', 'Enter student marks to see top-performing students.');
    } else {
      topEl.innerHTML = `<div class="list-group list-group-flush">${ins.topPerformers.map((item, idx) => `
        <a href="students.html?view=${encodeURIComponent(item.student.id)}" class="list-group-item list-group-item-action d-flex align-items-center justify-content-between gap-2 py-3 px-3 bg-transparent">
          <div class="d-flex align-items-center gap-2 min-width-0">
            <span class="insight-rank-badge ${idx === 0 ? 'bg-warning-subtle text-warning' : 'bg-primary-subtle text-primary'}">#${idx + 1}</span>
            ${EduApp.renderAvatar(item.student.fullName, item.student.profileImage)}
            <div class="min-width-0">
              <div class="fw-semibold small text-truncate">${EduApp.escapeHtml(item.student.fullName)}</div>
              <div class="text-muted text-truncate" style="font-size:0.73rem;">${EduApp.escapeHtml(item.courseCode)} • ${item.examCount} exam${item.examCount === 1 ? '' : 's'}</div>
            </div>
          </div>
          <div class="text-end flex-shrink-0">
            <div class="fw-bold small text-success">${item.avgPercentage}%</div>
            <div class="text-muted" style="font-size:0.71rem;">Att: ${item.attendanceRate !== null ? item.attendanceRate + '%' : 'N/A'}</div>
          </div>
        </a>`).join('')}</div>`;
    }

    // Low Marks List
    const lowMarksEl = document.getElementById('lowMarksList');
    if (!ins.lowMarksStudents.length) {
      lowMarksEl.innerHTML = EduApp.renderEmptyState(
        'bi-check2-circle',
        ins.totalResults ? 'No students below threshold' : 'No exam scores recorded',
        ins.ungradedStudentsCount ? `${ins.ungradedStudentsCount} student(s) have not been graded yet.` : 'All graded students are performing well.'
      );
    } else {
      lowMarksEl.innerHTML = `<div class="list-group list-group-flush">${ins.lowMarksStudents.slice(0, 5).map((item) => `
        <a href="students.html?view=${encodeURIComponent(item.student.id)}" class="list-group-item list-group-item-action d-flex align-items-center justify-content-between gap-2 py-3 px-3 bg-transparent">
          <div class="d-flex align-items-center gap-2 min-width-0">
            ${EduApp.renderAvatar(item.student.fullName, item.student.profileImage)}
            <div class="min-width-0">
              <div class="fw-semibold small text-truncate">${EduApp.escapeHtml(item.student.fullName)}</div>
              <div class="text-muted text-truncate" style="font-size:0.73rem;">${EduApp.escapeHtml(item.student.studentId)} • ${item.failCount} failed</div>
            </div>
          </div>
          <span class="status-pill ${item.avgPercentage < ins.passThreshold ? 'danger' : 'warning'}">${item.avgPercentage}%</span>
        </a>`).join('')}</div>`;
    }

    // Low Attendance List
    const lowAttEl = document.getElementById('lowAttendanceList');
    if (!ins.lowAttendanceStudents.length) {
      lowAttEl.innerHTML = EduApp.renderEmptyState(
        'bi-calendar-check',
        'No low attendance alerts',
        ins.noAttendanceStudentsCount ? `${ins.noAttendanceStudentsCount} student(s) have no attendance logs yet.` : 'All tracked students are at 75% or above.'
      );
    } else {
      lowAttEl.innerHTML = `<div class="list-group list-group-flush">${ins.lowAttendanceStudents.slice(0, 5).map((item) => `
        <a href="students.html?view=${encodeURIComponent(item.student.id)}" class="list-group-item list-group-item-action d-flex align-items-center justify-content-between gap-2 py-3 px-3 bg-transparent">
          <div class="d-flex align-items-center gap-2 min-width-0">
            ${EduApp.renderAvatar(item.student.fullName, item.student.profileImage)}
            <div class="min-width-0">
              <div class="fw-semibold small text-truncate">${EduApp.escapeHtml(item.student.fullName)}</div>
              <div class="text-muted text-truncate" style="font-size:0.73rem;">${EduApp.escapeHtml(item.courseCode)} • ${item.attendanceCount} session${item.attendanceCount === 1 ? '' : 's'}</div>
            </div>
          </div>
          <span class="status-pill danger">${item.attendanceRate}%</span>
        </a>`).join('')}</div>`;
    }
  }

  function renderUpcomingSchedule() {
    const container = document.getElementById('upcomingScheduleList');
    if (!container) return;
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c]));
    const slots = [...EduStorage.getTimetable()].sort((a, b) => {
      const dd = days.indexOf(a.day) - days.indexOf(b.day);
      return dd !== 0 ? dd : a.startTime.localeCompare(b.startTime);
    }).slice(0, 4);

    if (!slots.length) {
      container.innerHTML = EduApp.renderEmptyState('bi-calendar-week', 'No classes scheduled yet', 'Add class schedules in Timetable to see them here.', '<a href="timetable.html" class="btn btn-sm btn-primary">Open Timetable</a>');
      return;
    }

    const toneCycle = ['bg-success-subtle text-success', 'bg-warning-subtle text-warning', 'bg-primary-subtle text-primary', 'bg-info-subtle text-info'];
    container.innerHTML = slots.map((slot, idx) => {
      const crs = courses[slot.courseId];
      const shortDay = slot.day.slice(0, 3).toUpperCase();
      return `
        <a href="timetable.html?day=${encodeURIComponent(slot.day)}" class="d-flex align-items-center gap-3 p-2 px-3 rounded-3 border text-reset min-width-0 overflow-hidden" style="background:var(--edu-surface-alt);">
          <div class="event-date-pill ${toneCycle[idx % toneCycle.length]}">
            <span class="event-month">${EduApp.escapeHtml(shortDay)}</span>
            <span class="event-day">${EduApp.escapeHtml(slot.startTime)}</span>
          </div>
          <div class="min-width-0 flex-grow-1">
            <div class="fw-semibold small text-truncate">${EduApp.escapeHtml(slot.subjectName)}</div>
            <div class="text-muted text-truncate" style="font-size:0.74rem;">
              ${EduApp.escapeHtml(crs ? crs.code : 'Course')} &bull; ${EduApp.escapeHtml(slot.classroom)} &bull; ${EduApp.escapeHtml(slot.facultyName)}
            </div>
          </div>
        </a>`;
    }).join('');
  }

  function renderAcademicCalendar() {
    const daysEl = document.getElementById('academicCalendarDays');
    const monthLabel = document.getElementById('calMonthLabel');
    const detailEl = document.getElementById('calSelectedDetail');
    if (!daysEl || !monthLabel) return;

    const attendance = EduStorage.getAttendance();
    const results = EduStorage.getResults();
    const students = EduStorage.getStudents();

    const eventDates = new Set([
      ...attendance.map((a) => a.date),
      ...results.map((r) => r.examDate),
      ...students.map((s) => s.enrollmentDate)
    ].filter(Boolean));

    const firstDay = new Date(calState.year, calState.month, 1);
    const startWeekday = firstDay.getDay();
    const daysInMonth = new Date(calState.year, calState.month + 1, 0).getDate();
    const todayIso = new Date().toISOString().slice(0, 10);

    monthLabel.textContent = firstDay.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const cells = [];
    for (let i = 0; i < startWeekday; i++) {
      cells.push('<span class="edu-cal-day muted"></span>');
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const mm = String(calState.month + 1).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      const iso = `${calState.year}-${mm}-${dd}`;
      const isToday = iso === todayIso;
      const isSelected = iso === calState.selectedIso;
      const hasDot = eventDates.has(iso);
      cells.push(`
        <button type="button" class="edu-cal-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" data-cal-iso="${iso}">
          <span>${day}</span>
          ${hasDot ? '<span class="edu-cal-dot"></span>' : ''}
        </button>`);
    }
    daysEl.innerHTML = cells.join('');

    if (detailEl && calState.selectedIso) {
      const attCount = attendance.filter((a) => a.date === calState.selectedIso).length;
      const examCount = results.filter((r) => r.examDate === calState.selectedIso).length;
      const enrollCount = students.filter((s) => s.enrollmentDate === calState.selectedIso).length;
      const parts = [];
      if (attCount) parts.push(`${attCount} attendance log(s)`);
      if (examCount) parts.push(`${examCount} exam score(s)`);
      if (enrollCount) parts.push(`${enrollCount} admission(s)`);
      detailEl.innerHTML = `<strong>${EduApp.formatDate(calState.selectedIso)}:</strong> ${parts.length ? parts.join(' • ') : 'No logged academic events on this date.'}`;
    }
  }

  function refreshDashboard() {
    renderKPIs();
    renderUpcomingSchedule();
    renderAcademicCalendar();
    renderRecentStudents();
    renderActivities();
    renderCharts();
    renderPerformanceInsights();
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'dashboard', pageTitle: 'Dashboard' });
    refreshDashboard();

    document.getElementById('calPrevBtn')?.addEventListener('click', () => {
      calState.month -= 1;
      if (calState.month < 0) {
        calState.month = 11;
        calState.year -= 1;
      }
      renderAcademicCalendar();
    });

    document.getElementById('calNextBtn')?.addEventListener('click', () => {
      calState.month += 1;
      if (calState.month > 11) {
        calState.month = 0;
        calState.year += 1;
      }
      renderAcademicCalendar();
    });

    document.getElementById('academicCalendarDays')?.addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cal-iso]');
      if (!btn) return;
      calState.selectedIso = btn.dataset.calIso;
      renderAcademicCalendar();
    });

    window.addEventListener('edu:themechange', () => {
      renderCharts();
      renderPerformanceInsights();
    });
    window.addEventListener('edu:yearchange', refreshDashboard);
    window.addEventListener('storage', refreshDashboard);
  });
})();
