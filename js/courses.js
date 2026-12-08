/**
 * Learnova - Course Management Module
 */
(function () {
  'use strict';

  let formModal = null;
  let studentsModal = null;

  function populateDepartments() {
    const depts = EduStorage.getDepartments();
    const filter = document.getElementById('courseDeptFilter');
    const currentVal = filter.value;
    filter.innerHTML = '<option value="">All Departments</option>' +
      depts.map((d) => `<option value="${EduApp.escapeHtml(d)}">${EduApp.escapeHtml(d)}</option>`).join('');
    filter.value = currentVal;

    document.getElementById('deptSuggestions').innerHTML = depts
      .map((d) => `<option value="${EduApp.escapeHtml(d)}">`)
      .join('');
  }

  function renderCourses() {
    const allCourses = EduStorage.getCourses();
    const totalEnrolled = allCourses.reduce((sum, c) => sum + c.enrolledStudents, 0);
    const uniqueDepts = new Set(allCourses.map((c) => c.department).filter(Boolean));
    const avgEnrolled = allCourses.length ? (totalEnrolled / allCourses.length).toFixed(1) : '0';

    document.getElementById('crsTotalCount').textContent = allCourses.length;
    document.getElementById('crsTotalEnrolled').textContent = totalEnrolled;
    document.getElementById('crsDeptCount').textContent = uniqueDepts.size;
    document.getElementById('crsAvgEnrolled').textContent = avgEnrolled;

    const search = document.getElementById('courseSearch').value.trim().toLowerCase();
    const deptFilter = document.getElementById('courseDeptFilter').value;

    const filtered = allCourses.filter((c) => {
      const matchSearch = !search ||
        c.name.toLowerCase().includes(search) ||
        c.code.toLowerCase().includes(search) ||
        c.description.toLowerCase().includes(search);
      const matchDept = !deptFilter || c.department === deptFilter;
      return matchSearch && matchDept;
    });

    const grid = document.getElementById('coursesGrid');
    if (!filtered.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="edu-card">
            ${EduApp.renderEmptyState(
              'bi-journal-bookmark',
              allCourses.length ? 'No courses match your search' : 'No courses created yet',
              allCourses.length ? 'Try clearing the search bar or department filter.' : 'Create your first academic course to start enrolling students.',
              allCourses.length ? '' : '<button type="button" class="btn btn-sm btn-primary" onclick="document.getElementById(\'addCourseBtn\').click()">Add Course</button>'
            )}
          </div>
        </div>`;
      return;
    }

    grid.innerHTML = filtered.map((c) => `
      <div class="col-12 col-md-6 col-xl-4 col-xxl-3">
        <div class="edu-card h-100 d-flex flex-column">
          <div class="edu-card-body d-flex flex-column flex-grow-1">
            <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
              <span class="badge text-bg-primary-subtle text-primary border border-primary-subtle px-2 py-1">${EduApp.escapeHtml(c.code)}</span>
              <div class="dropdown">
                <button class="btn btn-sm btn-light border" type="button" data-bs-toggle="dropdown" aria-label="Course actions">
                  <i class="bi bi-three-dots-vertical"></i>
                </button>
                <ul class="dropdown-menu dropdown-menu-end shadow-sm">
                  <li><button class="dropdown-item small" type="button" data-action="students" data-id="${c.id}"><i class="bi bi-people me-2"></i>View Enrolled (${c.enrolledStudents})</button></li>
                  <li><button class="dropdown-item small" type="button" data-action="edit" data-id="${c.id}"><i class="bi bi-pencil me-2"></i>Edit Course</button></li>
                  <li><hr class="dropdown-divider"></li>
                  <li><button class="dropdown-item small text-danger" type="button" data-action="delete" data-id="${c.id}"><i class="bi bi-trash me-2"></i>Delete Course</button></li>
                </ul>
              </div>
            </div>

            <h5 class="fw-bold mb-1 fs-6">${EduApp.escapeHtml(c.name)}</h5>
            <div class="text-muted small mb-3">
              <i class="bi bi-building me-1"></i>${EduApp.escapeHtml(c.department)} &bull;
              <i class="bi bi-clock ms-1 me-1"></i>${EduApp.escapeHtml(c.duration)}
            </div>
            <p class="text-muted small flex-grow-1 mb-3">${EduApp.escapeHtml(c.description)}</p>

            <div class="d-flex align-items-center justify-content-between pt-3 border-top">
              <div>
                <span class="fw-bold fs-5">${c.enrolledStudents}</span>
                <span class="text-muted small ms-1">Enrolled Student${c.enrolledStudents === 1 ? '' : 's'}</span>
              </div>
              <button type="button" class="btn btn-sm btn-soft-primary" data-action="students" data-id="${c.id}">
                View Roster
              </button>
            </div>
          </div>
        </div>
      </div>`).join('');
  }

  function clearValidation() {
    document.getElementById('courseForm').querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  }

  function openAddModal() {
    clearValidation();
    document.getElementById('courseForm').reset();
    document.getElementById('crsEditId').value = '';
    document.getElementById('courseModalTitle').textContent = 'Add New Course';
    document.getElementById('saveCourseBtn').textContent = 'Create Course';
    formModal.show();
  }

  function openEditModal(id) {
    const course = EduStorage.getCourses().find((c) => c.id === id);
    if (!course) return;
    clearValidation();
    document.getElementById('crsEditId').value = course.id;
    document.getElementById('courseModalTitle').textContent = `Edit Course • ${course.code}`;
    document.getElementById('saveCourseBtn').textContent = 'Update Course';
    document.getElementById('crsName').value = course.name;
    document.getElementById('crsCode').value = course.code;
    document.getElementById('crsDepartment').value = course.department;
    document.getElementById('crsDuration').value = course.duration;
    document.getElementById('crsDescription').value = course.description;
    formModal.show();
  }

  function openEnrolledStudentsModal(courseId) {
    const course = EduStorage.getCourses().find((c) => c.id === courseId);
    if (!course) return;
    const students = EduStorage.getStudents().filter((s) => s.courseId === courseId);
    document.getElementById('courseStudentsTitle').textContent = `${course.name} (${course.code}) — Roster`;

    if (!students.length) {
      document.getElementById('courseStudentsBody').innerHTML = EduApp.renderEmptyState(
        'bi-person-x',
        'No students enrolled',
        'Assign students to this course from Student Management.',
        '<a href="students.html?action=new" class="btn btn-sm btn-primary">Enroll Student</a>'
      );
    } else {
      document.getElementById('courseStudentsBody').innerHTML = `
        <div class="table-responsive">
          <table class="table edu-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>ID</th>
                <th>Year</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              ${students.map((s) => `
                <tr>
                  <td>
                    <div class="d-flex align-items-center gap-2">
                      ${EduApp.renderAvatar(s.fullName, s.profileImage)}
                      <div>
                        <div class="fw-semibold small">${EduApp.escapeHtml(s.fullName)}</div>
                        <div class="text-muted" style="font-size:0.75rem;">${EduApp.escapeHtml(s.email)}</div>
                      </div>
                    </div>
                  </td>
                  <td><span class="badge text-bg-light border">${EduApp.escapeHtml(s.studentId)}</span></td>
                  <td class="small">${EduApp.escapeHtml(s.yearOfStudy)}</td>
                  <td><span class="status-pill ${s.status === 'Active' ? 'success' : 'warning'}">${EduApp.escapeHtml(s.status)}</span></td>
                </tr>`).join('')}
            </tbody>
          </table>
        </div>`;
    }
    studentsModal.show();
  }

  function validateCourseForm() {
    clearValidation();
    let valid = true;
    const editId = document.getElementById('crsEditId').value;
    const name = document.getElementById('crsName');
    const code = document.getElementById('crsCode');
    const codeFeedback = document.getElementById('crsCodeFeedback');
    const dept = document.getElementById('crsDepartment');
    const desc = document.getElementById('crsDescription');

    if (name.value.trim().length < 2) {
      name.classList.add('is-invalid');
      valid = false;
    }

    const codeVal = code.value.trim().toUpperCase();
    if (codeVal.length < 2) {
      codeFeedback.textContent = 'Please enter a valid course code (min 2 chars).';
      code.classList.add('is-invalid');
      valid = false;
    } else {
      const dup = EduStorage.getCourses().some(
        (c) => c.code.toUpperCase() === codeVal && c.id !== editId
      );
      if (dup) {
        codeFeedback.textContent = 'This course code is already in use.';
        code.classList.add('is-invalid');
        valid = false;
      }
    }

    if (dept.value.trim().length < 2) {
      dept.classList.add('is-invalid');
      valid = false;
    }
    if (desc.value.trim().length < 5) {
      desc.classList.add('is-invalid');
      valid = false;
    }
    return valid;
  }

  function bindEvents() {
    document.getElementById('addCourseBtn').addEventListener('click', openAddModal);
    document.getElementById('courseSearch').addEventListener('input', renderCourses);
    document.getElementById('courseDeptFilter').addEventListener('change', renderCourses);
    document.getElementById('resetCourseFilters').addEventListener('click', () => {
      document.getElementById('courseSearch').value = '';
      document.getElementById('courseDeptFilter').value = '';
      renderCourses();
    });

    document.getElementById('courseForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateCourseForm()) return;

      const editId = document.getElementById('crsEditId').value;
      const payload = {
        id: editId || undefined,
        name: document.getElementById('crsName').value.trim(),
        code: document.getElementById('crsCode').value.trim().toUpperCase(),
        department: document.getElementById('crsDepartment').value.trim(),
        duration: document.getElementById('crsDuration').value,
        description: document.getElementById('crsDescription').value.trim()
      };

      EduStorage.saveCourse(payload);
      formModal.hide();
      populateDepartments();
      renderCourses();
      EduApp.refreshNotifications();
      EduApp.showToast(editId ? 'Course updated successfully' : 'Course created successfully', 'success');
    });

    document.getElementById('coursesGrid').addEventListener('click', async (e) => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'students') openEnrolledStudentsModal(id);
      if (action === 'edit') openEditModal(id);
      if (action === 'delete') {
        const course = EduStorage.getCourses().find((c) => c.id === id);
        if (!course) return;
        const warn = course.enrolledStudents > 0
          ? `Warning: ${course.enrolledStudents} student(s) are currently assigned to ${course.name}. Delete anyway?`
          : `Delete ${course.name} (${course.code})?`;
        const confirmed = await EduApp.confirmAction({
          title: 'Delete Course',
          message: warn,
          confirmText: 'Delete Course'
        });
        if (confirmed) {
          EduStorage.deleteCourse(id);
          populateDepartments();
          renderCourses();
          EduApp.showToast('Course deleted', 'info');
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'courses', pageTitle: 'Course Management' });
    formModal = new bootstrap.Modal(document.getElementById('courseFormModal'));
    studentsModal = new bootstrap.Modal(document.getElementById('courseStudentsModal'));
    populateDepartments();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    if (params.get('search')) {
      document.getElementById('courseSearch').value = params.get('search');
    }
    renderCourses();
    if (params.get('action') === 'new') {
      openAddModal();
    }
  });
})();
