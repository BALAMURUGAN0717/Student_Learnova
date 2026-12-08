/**
 * Learnova - Timetable Management Module
 */
(function () {
  'use strict';

  const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  let modal = null;
  let viewMode = 'weekly';

  function populateDropdowns() {
    const courses = EduStorage.getCourses();
    const faculty = EduStorage.getFaculty();
    const subjects = EduStorage.getSubjects();

    document.getElementById('ttCourseFilter').innerHTML = '<option value="">All Courses</option>' +
      courses.map((c) => `<option value="${c.id}">${EduApp.escapeHtml(c.code)} — ${EduApp.escapeHtml(c.name)}</option>`).join('');

    document.getElementById('ttCourse').innerHTML = courses.length
      ? courses.map((c) => `<option value="${c.id}">${EduApp.escapeHtml(c.code)} — ${EduApp.escapeHtml(c.name)}</option>`).join('')
      : '<option value="">No courses available</option>';

    const facultyNames = Array.from(new Set([
      ...faculty.map((f) => f.name),
      ...EduStorage.getTimetable().map((t) => t.facultyName)
    ].filter(Boolean)));

    document.getElementById('ttFacultyFilter').innerHTML = '<option value="">All Faculty</option>' +
      facultyNames.map((n) => `<option value="${EduApp.escapeHtml(n)}">${EduApp.escapeHtml(n)}</option>`).join('');

    document.getElementById('ttFacultySuggestions').innerHTML = facultyNames
      .map((n) => `<option value="${EduApp.escapeHtml(n)}">`)
      .join('');

    document.getElementById('ttSubjectSuggestions').innerHTML = subjects
      .map((s) => `<option value="${EduApp.escapeHtml(s.name)}">`)
      .join('');
  }

  function getFilteredEntries() {
    const courseFilter = document.getElementById('ttCourseFilter').value;
    const facultyFilter = document.getElementById('ttFacultyFilter').value;
    const dayFilter = document.getElementById('ttDayFilter').value;

    return EduStorage.getTimetable()
      .filter((entry) => {
        const matchCourse = !courseFilter || entry.courseId === courseFilter;
        const matchFaculty = !facultyFilter || entry.facultyName === facultyFilter;
        const matchDay = !dayFilter || entry.day === dayFilter;
        return matchCourse && matchFaculty && matchDay;
      })
      .sort((a, b) => {
        const dayDiff = DAYS.indexOf(a.day) - DAYS.indexOf(b.day);
        return dayDiff !== 0 ? dayDiff : a.startTime.localeCompare(b.startTime);
      });
  }

  function renderWeekly() {
    const container = document.getElementById('weeklyScheduleContainer');
    const entries = getFilteredEntries();
    const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c]));
    const dayFilter = document.getElementById('ttDayFilter').value;
    const activeDays = dayFilter ? [dayFilter] : DAYS;

    container.style.gridTemplateColumns = dayFilter
      ? 'minmax(280px, 1fr)'
      : 'repeat(6, minmax(156px, 1fr))';

    container.innerHTML = activeDays.map((day) => {
      const daySlots = entries
        .filter((e) => e.day === day)
        .sort((a, b) => a.startTime.localeCompare(b.startTime));

      const cardsHtml = daySlots.length
        ? daySlots.map((slot) => {
            const crs = courses[slot.courseId];
            return `
              <div class="timetable-slot-card">
                <div class="d-flex justify-content-between align-items-start gap-1 mb-1">
                  <span class="badge text-bg-primary-subtle text-primary" style="font-size:0.7rem;">
                    ${EduApp.escapeHtml(slot.startTime)} – ${EduApp.escapeHtml(slot.endTime)}
                  </span>
                  <div class="d-flex gap-1">
                    <button type="button" class="btn btn-sm p-0 px-1 text-muted" data-tt-action="edit" data-id="${slot.id}" title="Edit slot">
                      <i class="bi bi-pencil"></i>
                    </button>
                    <button type="button" class="btn btn-sm p-0 px-1 text-danger" data-tt-action="delete" data-id="${slot.id}" title="Delete slot">
                      <i class="bi bi-trash"></i>
                    </button>
                  </div>
                </div>
                <div class="fw-semibold small mb-1">${EduApp.escapeHtml(slot.subjectName)}</div>
                <div class="text-muted" style="font-size:0.75rem;">
                  <div><i class="bi bi-journal-bookmark me-1"></i>${EduApp.escapeHtml(crs ? crs.code : 'Course')}</div>
                  <div><i class="bi bi-person me-1"></i>${EduApp.escapeHtml(slot.facultyName)}</div>
                  <div><i class="bi bi-geo-alt me-1"></i>${EduApp.escapeHtml(slot.classroom)}</div>
                </div>
              </div>`;
          }).join('')
        : `<div class="text-center text-muted small py-4 opacity-75">No classes</div>`;

      return `
        <div class="timetable-day-col">
          <div class="timetable-day-header">
            <span>${day}</span>
            <span class="badge rounded-pill text-bg-secondary">${daySlots.length}</span>
          </div>
          ${cardsHtml}
        </div>`;
    }).join('');
  }

  function renderList() {
    const tbody = document.getElementById('timetableListBody');
    const entries = getFilteredEntries();
    const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c]));

    if (!entries.length) {
      tbody.innerHTML = `<tr><td colspan="7">${EduApp.renderEmptyState('bi-calendar-week', 'No class slots scheduled', 'Click "Add Class Slot" to build your weekly timetable.')}</td></tr>`;
      return;
    }

    tbody.innerHTML = entries.map((slot) => `
      <tr>
        <td class="fw-semibold small">${EduApp.escapeHtml(slot.day)}</td>
        <td data-label="Time" class="small"><span class="badge text-bg-light border">${EduApp.escapeHtml(slot.startTime)} – ${EduApp.escapeHtml(slot.endTime)}</span></td>
        <td data-label="Subject" class="fw-medium small">${EduApp.escapeHtml(slot.subjectName)}</td>
        <td data-label="Course" class="small">${EduApp.escapeHtml(courses[slot.courseId]?.name || '—')}</td>
        <td data-label="Faculty" class="small">${EduApp.escapeHtml(slot.facultyName)}</td>
        <td data-label="Classroom" class="small"><i class="bi bi-geo-alt me-1 text-muted"></i>${EduApp.escapeHtml(slot.classroom)}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-light border me-1" data-tt-action="edit" data-id="${slot.id}"><i class="bi bi-pencil"></i></button>
          <button type="button" class="btn btn-sm btn-light border text-danger" data-tt-action="delete" data-id="${slot.id}"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join('');
  }

  function renderAll() {
    renderWeekly();
    renderList();
  }

  function openAddModal() {
    const form = document.getElementById('timetableForm');
    form.reset();
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    document.getElementById('ttEditId').value = '';
    document.getElementById('ttModalTitle').textContent = 'Add Class Schedule';
    document.getElementById('ttStartTime').value = '09:00';
    document.getElementById('ttEndTime').value = '10:30';
    modal.show();
  }

  function openEditModal(id) {
    const slot = EduStorage.getTimetable().find((t) => t.id === id);
    if (!slot) return;
    document.getElementById('timetableForm').querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    document.getElementById('ttEditId').value = slot.id;
    document.getElementById('ttModalTitle').textContent = 'Edit Class Schedule';
    document.getElementById('ttCourse').value = slot.courseId;
    document.getElementById('ttSubject').value = slot.subjectName;
    document.getElementById('ttFaculty').value = slot.facultyName;
    document.getElementById('ttDay').value = slot.day;
    document.getElementById('ttClassroom').value = slot.classroom;
    document.getElementById('ttStartTime').value = slot.startTime;
    document.getElementById('ttEndTime').value = slot.endTime;
    modal.show();
  }

  function bindEvents() {
    document.getElementById('addTimetableBtn').addEventListener('click', openAddModal);

    document.getElementById('viewWeeklyBtn').addEventListener('click', () => {
      viewMode = 'weekly';
      document.getElementById('viewWeeklyBtn').className = 'btn btn-primary';
      document.getElementById('viewTableBtn').className = 'btn btn-outline-secondary';
      document.getElementById('weeklyScheduleContainer').classList.remove('d-none');
      document.getElementById('listScheduleContainer').classList.add('d-none');
    });

    document.getElementById('viewTableBtn').addEventListener('click', () => {
      viewMode = 'list';
      document.getElementById('viewTableBtn').className = 'btn btn-primary';
      document.getElementById('viewWeeklyBtn').className = 'btn btn-outline-secondary';
      document.getElementById('weeklyScheduleContainer').classList.add('d-none');
      document.getElementById('listScheduleContainer').classList.remove('d-none');
    });

    ['ttCourseFilter', 'ttFacultyFilter', 'ttDayFilter'].forEach((id) => {
      document.getElementById(id).addEventListener('change', renderAll);
    });

    document.getElementById('resetTtFilters').addEventListener('click', () => {
      document.getElementById('ttCourseFilter').value = '';
      document.getElementById('ttFacultyFilter').value = '';
      document.getElementById('ttDayFilter').value = '';
      renderAll();
    });

    document.getElementById('timetableForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;
      form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

      const course = document.getElementById('ttCourse');
      const subject = document.getElementById('ttSubject');
      const faculty = document.getElementById('ttFaculty');
      const classroom = document.getElementById('ttClassroom');
      const start = document.getElementById('ttStartTime');
      const end = document.getElementById('ttEndTime');

      let valid = true;
      if (!course.value) { course.classList.add('is-invalid'); valid = false; }
      if (subject.value.trim().length < 2) { subject.classList.add('is-invalid'); valid = false; }
      if (faculty.value.trim().length < 2) { faculty.classList.add('is-invalid'); valid = false; }
      if (classroom.value.trim().length < 1) { classroom.classList.add('is-invalid'); valid = false; }
      if (!start.value) { start.classList.add('is-invalid'); valid = false; }
      if (!end.value || end.value <= start.value) { end.classList.add('is-invalid'); valid = false; }
      if (!valid) return;

      const editId = document.getElementById('ttEditId').value;
      EduStorage.saveTimetableEntry({
        id: editId || undefined,
        courseId: course.value,
        subjectName: subject.value.trim(),
        facultyName: faculty.value.trim(),
        day: document.getElementById('ttDay').value,
        classroom: classroom.value.trim(),
        startTime: start.value,
        endTime: end.value
      });

      modal.hide();
      populateDropdowns();
      renderAll();
      EduApp.showToast(editId ? 'Timetable entry updated' : 'Class added to timetable', 'success');
    });

    const handleAction = async (e) => {
      const btn = e.target.closest('button[data-tt-action]');
      if (!btn) return;
      const { ttAction, id } = btn.dataset;
      if (ttAction === 'edit') openEditModal(id);
      if (ttAction === 'delete') {
        const slot = EduStorage.getTimetable().find((t) => t.id === id);
        if (!slot) return;
        const ok = await EduApp.confirmAction({
          title: 'Delete Class Slot',
          message: `Remove ${slot.subjectName} (${slot.day}, ${slot.startTime}–${slot.endTime}) from timetable?`,
          confirmText: 'Delete'
        });
        if (ok) {
          EduStorage.deleteTimetableEntry(id);
          populateDropdowns();
          renderAll();
          EduApp.showToast('Timetable entry deleted', 'info');
        }
      }
    };

    document.getElementById('weeklyScheduleContainer').addEventListener('click', handleAction);
    document.getElementById('timetableListBody').addEventListener('click', handleAction);
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'timetable', pageTitle: 'Timetable Management' });
    modal = new bootstrap.Modal(document.getElementById('timetableModal'));
    populateDropdowns();
    bindEvents();
    const params = new URLSearchParams(window.location.search);
    if (params.get('day')) {
      document.getElementById('ttDayFilter').value = params.get('day');
    }
    renderAll();
  });
})();
