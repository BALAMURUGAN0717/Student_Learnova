/**
 * Learnova - Student Management Module
 */
(function () {
  'use strict';

  const state = {
    search: '',
    department: '',
    courseId: '',
    status: '',
    sort: 'date_desc',
    page: 1,
    pageSize: 8,
    pendingImageData: ''
  };

  let formModal = null;
  let detailModal = null;
  let idCardModal = null;
  let activeDetailStudentId = null;

  function populateDropdowns() {
    const depts = EduStorage.getDepartments();
    const courses = EduStorage.getCourses();

    const filterDept = document.getElementById('filterDepartment');
    const filterCourse = document.getElementById('filterCourse');
    const formDept = document.getElementById('stuDepartment');
    const formCourse = document.getElementById('stuCourse');

    filterDept.innerHTML = '<option value="">All Departments</option>' +
      depts.map((d) => `<option value="${EduApp.escapeHtml(d)}">${EduApp.escapeHtml(d)}</option>`).join('');

    filterCourse.innerHTML = '<option value="">All Courses</option>' +
      courses.map((c) => `<option value="${EduApp.escapeHtml(c.id)}">${EduApp.escapeHtml(c.code)} - ${EduApp.escapeHtml(c.name)}</option>`).join('');

    formDept.innerHTML = '<option value="">Select department</option>' +
      depts.map((d) => `<option value="${EduApp.escapeHtml(d)}">${EduApp.escapeHtml(d)}</option>`).join('');

    formCourse.innerHTML = '<option value="">Select course</option>' +
      courses.map((c) => `<option value="${EduApp.escapeHtml(c.id)}" data-dept="${EduApp.escapeHtml(c.department)}">${EduApp.escapeHtml(c.name)} (${EduApp.escapeHtml(c.code)})</option>`).join('');
  }

  function getFilteredStudents() {
    const courses = EduStorage.getCourses();
    const courseMap = Object.fromEntries(courses.map((c) => [c.id, c]));
    let list = EduStorage.getStudents();

    if (state.search) {
      const q = state.search.toLowerCase();
      list = list.filter((s) =>
        s.fullName.toLowerCase().includes(q) ||
        s.studentId.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q) ||
        (courseMap[s.courseId]?.name || '').toLowerCase().includes(q)
      );
    }

    if (state.department) {
      list = list.filter((s) => s.department === state.department);
    }
    if (state.courseId) {
      list = list.filter((s) => s.courseId === state.courseId);
    }
    if (state.status) {
      list = list.filter((s) => s.status === state.status);
    }

    list.sort((a, b) => {
      if (state.sort === 'name_asc') return a.fullName.localeCompare(b.fullName);
      if (state.sort === 'name_desc') return b.fullName.localeCompare(a.fullName);
      if (state.sort === 'date_asc') return String(a.enrollmentDate).localeCompare(String(b.enrollmentDate));
      return String(b.enrollmentDate).localeCompare(String(a.enrollmentDate));
    });

    return list;
  }

  function renderTable() {
    const allStudents = EduStorage.getStudents();
    const filtered = getFilteredStudents();
    const courses = EduStorage.getCourses();
    const courseMap = Object.fromEntries(courses.map((c) => [c.id, c]));

    document.getElementById('stuTotalCount').textContent = allStudents.length;
    document.getElementById('stuActiveCount').textContent = allStudents.filter((s) => s.status === 'Active').length;
    document.getElementById('stuInactiveCount').textContent = allStudents.filter((s) => s.status !== 'Active').length;
    document.getElementById('stuFilteredCount').textContent = filtered.length;

    const totalPages = Math.max(1, Math.ceil(filtered.length / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const startIdx = (state.page - 1) * state.pageSize;
    const paged = filtered.slice(startIdx, startIdx + state.pageSize);
    const tbody = document.getElementById('studentsTableBody');

    if (!paged.length) {
      tbody.innerHTML = `
        <tr>
          <td colspan="7">
            ${EduApp.renderEmptyState(
              'bi-people',
              allStudents.length ? 'No matching students' : 'No students enrolled yet',
              allStudents.length ? 'Try adjusting your search query or filters.' : 'Click "Add Student" to enroll your first student.',
              allStudents.length ? '' : '<button type="button" class="btn btn-sm btn-primary" onclick="document.getElementById(\'addStudentBtn\').click()">Add First Student</button>'
            )}
          </td>
        </tr>`;
      EduApp.initTooltips(tbody);
    EduApp.renderPagination(document.getElementById('studentsPagination'), {
        totalItems: 0,
        currentPage: 1,
        pageSize: state.pageSize,
        onPageChange: () => {}
      });
      return;
    }

    tbody.innerHTML = paged.map((s) => {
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
          <td data-label="Program">
            <div class="fw-medium small">${EduApp.escapeHtml(course ? course.name : 'Unassigned')}</div>
            <div class="text-muted" style="font-size:0.76rem;">${EduApp.escapeHtml(s.department)}</div>
          </td>
          <td data-label="Year"><span class="small">${EduApp.escapeHtml(s.yearOfStudy)}</span></td>
          <td data-label="Enrolled" class="small">${EduApp.formatDate(s.enrollmentDate)}</td>
          <td data-label="Status"><span class="status-pill ${statusClass}">${EduApp.escapeHtml(s.status)}</span></td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-light border me-1" data-action="view" data-id="${s.id}" data-edu-tooltip title="View Profile" aria-label="View ${EduApp.escapeHtml(s.fullName)}">
              <i class="bi bi-eye"></i>
            </button>
            <button type="button" class="btn btn-sm btn-light border me-1" data-action="idcard" data-id="${s.id}" data-edu-tooltip title="Generate ID Card" aria-label="ID Card for ${EduApp.escapeHtml(s.fullName)}">
              <i class="bi bi-person-badge"></i>
            </button>
            <button type="button" class="btn btn-sm btn-light border me-1" data-action="edit" data-id="${s.id}" data-edu-tooltip title="Edit Student" aria-label="Edit ${EduApp.escapeHtml(s.fullName)}">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-light border text-danger" data-action="delete" data-id="${s.id}" data-edu-tooltip title="Delete Student" aria-label="Delete ${EduApp.escapeHtml(s.fullName)}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>`;
    }).join('');

    EduApp.initTooltips(tbody);
    EduApp.renderPagination(document.getElementById('studentsPagination'), {
      totalItems: filtered.length,
      currentPage: state.page,
      pageSize: state.pageSize,
      onPageChange: (nextPage) => {
        state.page = nextPage;
        renderTable();
      }
    });
  }

  function updateAvatarPreview(name, imgSrc) {
    const wrap = document.getElementById('stuAvatarPreviewWrap');
    wrap.innerHTML = EduApp.renderAvatar(name || 'Student', imgSrc, 'edu-avatar-lg');
  }

  function clearValidation() {
    const form = document.getElementById('studentForm');
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  }

  function openAddModal() {
    clearValidation();
    document.getElementById('studentForm').reset();
    document.getElementById('stuEditId').value = '';
    document.getElementById('studentFormModalTitle').textContent = 'Add New Student';
    document.getElementById('saveStudentBtn').textContent = 'Add Student';
    document.getElementById('stuStudentId').value = EduStorage.generateNextStudentId();
    document.getElementById('stuEnrollmentDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('stuStatus').value = 'Active';
    state.pendingImageData = '';
    updateAvatarPreview('New Student', '');
    formModal.show();
  }

  function openEditModal(id) {
    const student = EduStorage.getStudents().find((s) => s.id === id);
    if (!student) return;
    clearValidation();
    document.getElementById('stuEditId').value = student.id;
    document.getElementById('studentFormModalTitle').textContent = `Edit Student • ${student.studentId}`;
    document.getElementById('saveStudentBtn').textContent = 'Update Student';
    document.getElementById('stuStudentId').value = student.studentId;
    document.getElementById('stuFullName').value = student.fullName;
    document.getElementById('stuEmail').value = student.email;
    document.getElementById('stuPhone').value = student.phone;
    document.getElementById('stuGender').value = student.gender;
    document.getElementById('stuDob').value = student.dob;
    document.getElementById('stuDepartment').value = student.department;
    document.getElementById('stuCourse').value = student.courseId;
    document.getElementById('stuYear').value = student.yearOfStudy;
    document.getElementById('stuEnrollmentDate').value = student.enrollmentDate;
    document.getElementById('stuStatus').value = student.status;
    document.getElementById('stuAddress').value = student.address;
    document.getElementById('stuProfileImageInput').value = '';
    state.pendingImageData = student.profileImage || '';
    updateAvatarPreview(student.fullName, state.pendingImageData);
    formModal.show();
  }

  function openDetailModal(id) {
    const student = EduStorage.getStudents().find((s) => s.id === id);
    if (!student) return;
    activeDetailStudentId = id;
    const course = EduStorage.getCourses().find((c) => c.id === student.courseId);
    const attRate = EduStorage.getStudentAttendanceRate(student.id);
    const results = EduStorage.getResults().filter((r) => r.studentId === student.id);
    const subjects = Object.fromEntries(EduStorage.getSubjects().map((sub) => [sub.id, sub]));

    const statusClass = student.status === 'Active' ? 'success' : 'warning';
    const resultsHtml = results.length
      ? results.map((r) => `
          <div class="d-flex justify-content-between align-items-center py-2 border-bottom">
            <div>
              <div class="fw-medium small">${EduApp.escapeHtml(subjects[r.subjectId]?.name || 'Subject')}</div>
              <div class="text-muted" style="font-size:0.75rem;">${EduApp.escapeHtml(r.term || 'Exam')} • ${EduApp.formatDate(r.examDate)}</div>
            </div>
            <div class="text-end">
              <span class="fw-bold small">${r.marksObtained}/${r.maxMarks} (${r.percentage}%)</span>
              <span class="badge text-bg-${r.status === 'Pass' ? 'success' : 'danger'} ms-1">${EduApp.escapeHtml(r.grade)}</span>
            </div>
          </div>`).join('')
      : '<p class="text-muted small mb-0">No exam marks recorded yet.</p>';

    document.getElementById('studentDetailBody').innerHTML = `
      <div class="d-flex flex-wrap align-items-center gap-3 pb-3 border-bottom mb-3">
        ${EduApp.renderAvatar(student.fullName, student.profileImage, 'edu-avatar-lg')}
        <div class="flex-grow-1">
          <div class="d-flex flex-wrap align-items-center gap-2 mb-1">
            <h5 class="fw-bold mb-0">${EduApp.escapeHtml(student.fullName)}</h5>
            <span class="status-pill ${statusClass}">${EduApp.escapeHtml(student.status)}</span>
          </div>
          <div class="text-muted small">${EduApp.escapeHtml(student.studentId)} • ${EduApp.escapeHtml(student.email)}</div>
        </div>
        <div class="text-end">
          <div class="small text-muted">Attendance Rate</div>
          <div class="fs-5 fw-bold text-primary">${attRate !== null ? attRate + '%' : 'N/A'}</div>
        </div>
      </div>

      <div class="row g-3 mb-3">
        <div class="col-sm-6"><div class="small text-muted">Course</div><div class="fw-medium">${EduApp.escapeHtml(course ? `${course.name} (${course.code})` : 'Unassigned')}</div></div>
        <div class="col-sm-6"><div class="small text-muted">Department</div><div class="fw-medium">${EduApp.escapeHtml(student.department)}</div></div>
        <div class="col-sm-4"><div class="small text-muted">Year of Study</div><div class="fw-medium">${EduApp.escapeHtml(student.yearOfStudy)}</div></div>
        <div class="col-sm-4"><div class="small text-muted">Phone</div><div class="fw-medium">${EduApp.escapeHtml(student.phone)}</div></div>
        <div class="col-sm-4"><div class="small text-muted">Gender</div><div class="fw-medium">${EduApp.escapeHtml(student.gender)}</div></div>
        <div class="col-sm-4"><div class="small text-muted">Date of Birth</div><div class="fw-medium">${EduApp.formatDate(student.dob)}</div></div>
        <div class="col-sm-4"><div class="small text-muted">Enrollment Date</div><div class="fw-medium">${EduApp.formatDate(student.enrollmentDate)}</div></div>
        <div class="col-sm-12"><div class="small text-muted">Address</div><div class="fw-medium">${EduApp.escapeHtml(student.address)}</div></div>
      </div>

      <div class="p-3 rounded-3 border" style="background:var(--edu-surface-alt);">
        <h6 class="fw-semibold small text-uppercase text-muted mb-2">Recent Academic Results</h6>
        ${resultsHtml}
      </div>`;

    detailModal.show();
  }

  function openIdCardModal(preferredStudentId = '') {
    const students = EduStorage.getStudents();
    const sel = document.getElementById('idCardStudentSelect');
    if (!students.length) {
      sel.innerHTML = '<option value="">No students enrolled yet</option>';
      EduIDCard.renderPreview(document.getElementById('idCardPreviewStage'), '');
      idCardModal.show();
      return;
    }

    sel.innerHTML = students
      .map((s) => `<option value="${s.id}">${EduApp.escapeHtml(s.fullName)} (${EduApp.escapeHtml(s.studentId)})</option>`)
      .join('');

    const targetId = preferredStudentId && students.some((s) => s.id === preferredStudentId)
      ? preferredStudentId
      : students[0].id;
    sel.value = targetId;
    EduIDCard.renderPreview(document.getElementById('idCardPreviewStage'), targetId);
    idCardModal.show();
  }

  function validateStudentForm() {
    clearValidation();
    let valid = true;

    const editId = document.getElementById('stuEditId').value;
    const fullName = document.getElementById('stuFullName');
    const email = document.getElementById('stuEmail');
    const emailFeedback = document.getElementById('stuEmailFeedback');
    const phone = document.getElementById('stuPhone');
    const gender = document.getElementById('stuGender');
    const dob = document.getElementById('stuDob');
    const dept = document.getElementById('stuDepartment');
    const course = document.getElementById('stuCourse');
    const enrollDate = document.getElementById('stuEnrollmentDate');
    const address = document.getElementById('stuAddress');

    if (fullName.value.trim().length < 2) {
      fullName.classList.add('is-invalid');
      valid = false;
    }

    const emailVal = email.value.trim().toLowerCase();
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(emailVal)) {
      emailFeedback.textContent = 'Please enter a valid email address.';
      email.classList.add('is-invalid');
      valid = false;
    } else {
      const duplicate = EduStorage.getStudents().some(
        (s) => s.email.toLowerCase() === emailVal && s.id !== editId
      );
      if (duplicate) {
        emailFeedback.textContent = 'This email address is already registered to another student.';
        email.classList.add('is-invalid');
        valid = false;
      }
    }

    if (phone.value.trim().length < 7) {
      phone.classList.add('is-invalid');
      valid = false;
    }
    if (!gender.value) {
      gender.classList.add('is-invalid');
      valid = false;
    }
    if (!dob.value || new Date(dob.value) >= new Date()) {
      dob.classList.add('is-invalid');
      valid = false;
    }
    if (!dept.value) {
      dept.classList.add('is-invalid');
      valid = false;
    }
    if (!course.value) {
      course.classList.add('is-invalid');
      valid = false;
    }
    if (!enrollDate.value) {
      enrollDate.classList.add('is-invalid');
      valid = false;
    }
    if (address.value.trim().length < 4) {
      address.classList.add('is-invalid');
      valid = false;
    }

    return valid;
  }

  function handleImageUpload(file) {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      EduApp.showToast('Please select a valid image file.', 'warning');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 180;
        let w = img.width;
        let h = img.height;
        if (w > h && w > maxSize) {
          h = Math.round((h * maxSize) / w);
          w = maxSize;
        } else if (h >= w && h > maxSize) {
          w = Math.round((w * maxSize) / h);
          h = maxSize;
        }
        canvas.width = w;
        canvas.height = h;
        canvas.getContext('2d').drawImage(img, 0, 0, w, h);
        state.pendingImageData = canvas.toDataURL('image/jpeg', 0.82);
        updateAvatarPreview(document.getElementById('stuFullName').value, state.pendingImageData);
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function bindEvents() {
    document.getElementById('addStudentBtn').addEventListener('click', openAddModal);
    document.getElementById('openIdCardGeneratorBtn').addEventListener('click', () => openIdCardModal(''));

    document.getElementById('studentSearch').addEventListener('input', (e) => {
      state.search = e.target.value.trim();
      state.page = 1;
      renderTable();
    });
    document.getElementById('filterDepartment').addEventListener('change', (e) => {
      state.department = e.target.value;
      state.page = 1;
      renderTable();
    });
    document.getElementById('filterCourse').addEventListener('change', (e) => {
      state.courseId = e.target.value;
      state.page = 1;
      renderTable();
    });
    document.getElementById('filterStatus').addEventListener('change', (e) => {
      state.status = e.target.value;
      state.page = 1;
      renderTable();
    });
    document.getElementById('sortStudents').addEventListener('change', (e) => {
      state.sort = e.target.value;
      state.page = 1;
      renderTable();
    });
    document.getElementById('pageSizeSelect').addEventListener('change', (e) => {
      state.pageSize = parseInt(e.target.value, 10) || 8;
      state.page = 1;
      renderTable();
    });
    document.getElementById('resetFiltersBtn').addEventListener('click', () => {
      state.search = '';
      state.department = '';
      state.courseId = '';
      state.status = '';
      state.sort = 'date_desc';
      state.page = 1;
      document.getElementById('studentSearch').value = '';
      document.getElementById('filterDepartment').value = '';
      document.getElementById('filterCourse').value = '';
      document.getElementById('filterStatus').value = '';
      document.getElementById('sortStudents').value = 'date_desc';
      renderTable();
    });

    // Auto-sync department when selecting a course if department is empty
    document.getElementById('stuCourse').addEventListener('change', (e) => {
      const opt = e.target.selectedOptions[0];
      const dept = opt?.dataset?.dept;
      if (dept) {
        document.getElementById('stuDepartment').value = dept;
      }
    });

    document.getElementById('stuFullName').addEventListener('input', (e) => {
      if (!state.pendingImageData) {
        updateAvatarPreview(e.target.value, '');
      }
    });

    document.getElementById('stuProfileImageInput').addEventListener('change', (e) => {
      if (e.target.files?.[0]) handleImageUpload(e.target.files[0]);
    });

    document.getElementById('clearStuImageBtn').addEventListener('click', () => {
      state.pendingImageData = '';
      document.getElementById('stuProfileImageInput').value = '';
      updateAvatarPreview(document.getElementById('stuFullName').value, '');
    });

    document.getElementById('studentForm').addEventListener('submit', (e) => {
      e.preventDefault();
      if (!validateStudentForm()) return;

      const editId = document.getElementById('stuEditId').value;
      const payload = {
        id: editId || undefined,
        studentId: document.getElementById('stuStudentId').value.trim(),
        fullName: document.getElementById('stuFullName').value.trim(),
        email: document.getElementById('stuEmail').value.trim(),
        phone: document.getElementById('stuPhone').value.trim(),
        gender: document.getElementById('stuGender').value,
        dob: document.getElementById('stuDob').value,
        department: document.getElementById('stuDepartment').value,
        courseId: document.getElementById('stuCourse').value,
        yearOfStudy: document.getElementById('stuYear').value,
        enrollmentDate: document.getElementById('stuEnrollmentDate').value,
        status: document.getElementById('stuStatus').value,
        address: document.getElementById('stuAddress').value.trim(),
        profileImage: state.pendingImageData
      };

      EduApp.showLoading();
      EduStorage.saveStudent(payload);
      formModal.hide();
      renderTable();
      EduApp.refreshNotifications();
      EduApp.hideLoading();
      EduApp.showToast(editId ? 'Student updated successfully' : 'New student added successfully', 'success');
    });

    document.getElementById('studentsTableBody').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-action]');
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (action === 'view') openDetailModal(id);
      if (action === 'idcard') openIdCardModal(id);
      if (action === 'edit') openEditModal(id);
      if (action === 'delete') {
        const student = EduStorage.getStudents().find((s) => s.id === id);
        if (!student) return;
        const confirmed = await EduApp.confirmAction({
          title: 'Delete Student',
          message: `Remove ${student.fullName} (${student.studentId}) and all linked attendance/result records?`,
          confirmText: 'Delete Student'
        });
        if (confirmed) {
          EduStorage.deleteStudent(id);
          renderTable();
          EduApp.refreshNotifications();
          EduApp.showToast('Student deleted', 'info');
        }
      }
    });

    document.getElementById('detailEditStudentBtn').addEventListener('click', () => {
      if (!activeDetailStudentId) return;
      detailModal.hide();
      openEditModal(activeDetailStudentId);
    });

    document.getElementById('detailIdCardBtn').addEventListener('click', () => {
      if (!activeDetailStudentId) return;
      detailModal.hide();
      openIdCardModal(activeDetailStudentId);
    });

    document.getElementById('detailPdfReportBtn').addEventListener('click', () => {
      if (!activeDetailStudentId) return;
      EduPDF.downloadStudentReportCard(activeDetailStudentId);
    });

    document.getElementById('idCardStudentSelect').addEventListener('change', (e) => {
      EduIDCard.renderPreview(document.getElementById('idCardPreviewStage'), e.target.value);
    });

    document.getElementById('printIdCardBtn').addEventListener('click', () => {
      if (!document.getElementById('idCardStudentSelect').value) {
        EduApp.showToast('Please select a student first.', 'warning');
        return;
      }
      EduIDCard.printCard();
    });

    document.getElementById('downloadIdCardBtn').addEventListener('click', () => {
      const stuId = document.getElementById('idCardStudentSelect').value;
      EduIDCard.downloadPng(stuId);
    });

    document.getElementById('exportStudentsCsvBtn').addEventListener('click', () => {
      const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c.name]));
      const rows = getFilteredStudents().map((s) => [
        s.studentId, s.fullName, s.email, s.phone, s.gender, s.dob,
        s.department, courses[s.courseId] || 'Unassigned', s.yearOfStudy,
        s.enrollmentDate, s.status, s.address
      ]);
      EduApp.exportCSV(
        `students-${new Date().toISOString().slice(0, 10)}.csv`,
        ['Student ID', 'Full Name', 'Email', 'Phone', 'Gender', 'DOB', 'Department', 'Course', 'Year', 'Enrollment Date', 'Status', 'Address'],
        rows
      );
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    const isIdCardRoute = Boolean(params.get('idcard'));
    EduApp.initShell({
      pageId: isIdCardRoute ? 'id-cards' : 'students',
      pageTitle: isIdCardRoute ? 'Student ID Cards' : 'Student Management'
    });
    formModal = new bootstrap.Modal(document.getElementById('studentFormModal'));
    detailModal = new bootstrap.Modal(document.getElementById('studentDetailModal'));
    idCardModal = new bootstrap.Modal(document.getElementById('idCardModal'));

    populateDropdowns();
    bindEvents();

    if (params.get('search')) {
      state.search = params.get('search');
      document.getElementById('studentSearch').value = state.search;
    }
    renderTable();
    if (params.get('action') === 'new') {
      openAddModal();
    } else if (params.get('view')) {
      openDetailModal(params.get('view'));
    } else if (params.get('idcard')) {
      const idParam = params.get('idcard');
      openIdCardModal(idParam === 'pick' ? '' : idParam);
    }
  });
})();
