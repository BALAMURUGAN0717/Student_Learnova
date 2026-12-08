/**
 * Learnova - Marks & Results Management Module
 */
(function () {
  'use strict';

  let marksModal = null;
  let subjectModal = null;
  let gradeModal = null;

  function updateKPIs() {
    const results = EduStorage.getResults();
    const subjects = EduStorage.getSubjects();
    const avgPct = results.length
      ? (results.reduce((sum, r) => sum + Number(r.percentage || 0), 0) / results.length).toFixed(1)
      : '0';
    const passCount = results.filter((r) => r.status === 'Pass').length;
    const passRate = results.length ? Math.round((passCount / results.length) * 100) : 0;

    document.getElementById('resTotalCount').textContent = results.length;
    document.getElementById('resAvgPct').textContent = `${avgPct}%`;
    document.getElementById('resPassRate').textContent = `${passRate}%`;
    document.getElementById('resSubjectsCount').textContent = subjects.length;
  }

  function populateDropdowns() {
    const courses = EduStorage.getCourses();
    const subjects = EduStorage.getSubjects();

    document.getElementById('resCourseFilter').innerHTML = '<option value="">All Courses</option>' +
      courses.map((c) => `<option value="${c.id}">${EduApp.escapeHtml(c.code)} — ${EduApp.escapeHtml(c.name)}</option>`).join('');

    document.getElementById('resSubjectFilter').innerHTML = '<option value="">All Subjects</option>' +
      subjects.map((s) => `<option value="${s.id}">${EduApp.escapeHtml(s.code)} — ${EduApp.escapeHtml(s.name)}</option>`).join('');

    const courseOpts = courses.length
      ? courses.map((c) => `<option value="${c.id}">${EduApp.escapeHtml(c.code)} — ${EduApp.escapeHtml(c.name)}</option>`).join('')
      : '<option value="">No courses available</option>';

    document.getElementById('resCourseSelect').innerHTML = courseOpts;
    document.getElementById('subCourse').innerHTML = courseOpts;
  }

  function populateCourseDependents(courseId, selectedStudentId = '', selectedSubjectId = '') {
    const students = EduStorage.getStudents().filter((s) => !courseId || s.courseId === courseId);
    const subjects = EduStorage.getSubjects().filter((s) => !courseId || s.courseId === courseId);

    const stuSel = document.getElementById('resStudentSelect');
    const subSel = document.getElementById('resSubjectSelect');

    stuSel.innerHTML = students.length
      ? students.map((s) => `<option value="${s.id}">${EduApp.escapeHtml(s.fullName)} (${EduApp.escapeHtml(s.studentId)})</option>`).join('')
      : '<option value="">No students in this course</option>';

    subSel.innerHTML = subjects.length
      ? subjects.map((s) => `<option value="${s.id}" data-max="${s.maxMarks}">${EduApp.escapeHtml(s.code)} — ${EduApp.escapeHtml(s.name)}</option>`).join('')
      : '<option value="">No subjects for this course</option>';

    if (selectedStudentId) stuSel.value = selectedStudentId;
    if (selectedSubjectId) subSel.value = selectedSubjectId;

    const activeSubOpt = subSel.selectedOptions[0];
    if (activeSubOpt?.dataset?.max && !document.getElementById('resEditId').value) {
      document.getElementById('resMaxMarks').value = activeSubOpt.dataset.max;
    }
    updateMarksPreview();
  }

  function updateMarksPreview() {
    const obtained = parseFloat(document.getElementById('resMarksObtained').value);
    const max = parseFloat(document.getElementById('resMaxMarks').value);
    const pctEl = document.getElementById('previewPct');
    const gradeEl = document.getElementById('previewGrade');
    const statusEl = document.getElementById('previewStatus');

    if (Number.isNaN(obtained) || Number.isNaN(max) || max <= 0 || obtained < 0 || obtained > max) {
      pctEl.textContent = '—';
      gradeEl.textContent = '—';
      statusEl.textContent = 'Invalid';
      statusEl.className = 'status-pill secondary';
      return;
    }

    const metrics = EduStorage.calculateResultMetrics(obtained, max);
    pctEl.textContent = `${metrics.percentage}%`;
    gradeEl.textContent = metrics.grade;
    statusEl.textContent = metrics.status;
    statusEl.className = `status-pill ${metrics.status === 'Pass' ? 'success' : 'danger'}`;
  }

  function renderResultsTable() {
    const tbody = document.getElementById('resultsTableBody');
    const students = Object.fromEntries(EduStorage.getStudents().map((s) => [s.id, s]));
    const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c]));
    const subjects = Object.fromEntries(EduStorage.getSubjects().map((s) => [s.id, s]));

    const q = document.getElementById('resSearch').value.trim().toLowerCase();
    const courseFilter = document.getElementById('resCourseFilter').value;
    const subjectFilter = document.getElementById('resSubjectFilter').value;
    const statusFilter = document.getElementById('resStatusFilter').value;

    const list = EduStorage.getResults().filter((r) => {
      const stu = students[r.studentId];
      const sub = subjects[r.subjectId];
      if (!stu) return false;
      const matchSearch = !q ||
        stu.fullName.toLowerCase().includes(q) ||
        stu.studentId.toLowerCase().includes(q) ||
        (sub?.name || '').toLowerCase().includes(q) ||
        (sub?.code || '').toLowerCase().includes(q) ||
        (r.term || '').toLowerCase().includes(q);
      const matchCourse = !courseFilter || r.courseId === courseFilter;
      const matchSubject = !subjectFilter || r.subjectId === subjectFilter;
      const matchStatus = !statusFilter || r.status === statusFilter;
      return matchSearch && matchCourse && matchSubject && matchStatus;
    });

    if (!list.length) {
      tbody.innerHTML = `<tr><td colspan="8">${EduApp.renderEmptyState('bi-award', 'No marks recorded yet', 'Click "Enter Marks" to record student exam results.')}</td></tr>`;
      return;
    }

    tbody.innerHTML = list.map((r) => {
      const stu = students[r.studentId];
      const crs = courses[r.courseId];
      const sub = subjects[r.subjectId];
      const passClass = r.status === 'Pass' ? 'success' : 'danger';

      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${EduApp.renderAvatar(stu.fullName, stu.profileImage)}
              <div>
                <div class="fw-semibold small">${EduApp.escapeHtml(stu.fullName)}</div>
                <div class="text-muted" style="font-size:0.74rem;">${EduApp.escapeHtml(stu.studentId)}</div>
              </div>
            </div>
          </td>
          <td data-label="Subject">
            <div class="fw-medium small">${EduApp.escapeHtml(sub ? `${sub.code} — ${sub.name}` : 'Unknown Subject')}</div>
            <div class="text-muted" style="font-size:0.74rem;">${EduApp.escapeHtml(crs?.name || '—')}</div>
          </td>
          <td data-label="Exam" class="small">
            <div>${EduApp.escapeHtml(r.term || 'Exam')}</div>
            <div class="text-muted" style="font-size:0.74rem;">${EduApp.formatDate(r.examDate)}</div>
          </td>
          <td data-label="Marks" class="fw-semibold small">${r.marksObtained} / ${r.maxMarks}</td>
          <td data-label="Percentage" class="small">${r.percentage}%</td>
          <td data-label="Grade"><span class="badge text-bg-${r.status === 'Pass' ? 'primary' : 'danger'}">${EduApp.escapeHtml(r.grade)}</span></td>
          <td data-label="Status"><span class="status-pill ${passClass}">${EduApp.escapeHtml(r.status)}</span></td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-light border me-1" data-res-action="edit" data-id="${r.id}" data-edu-tooltip title="Edit marks">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-light border text-danger" data-res-action="delete" data-id="${r.id}" data-edu-tooltip title="Delete marks">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>`;
    }).join('');
  }

  function renderSubjectsTable() {
    const tbody = document.getElementById('subjectsTableBody');
    const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c]));
    const subjects = EduStorage.getSubjects();

    if (!subjects.length) {
      tbody.innerHTML = `<tr><td colspan="6">${EduApp.renderEmptyState('bi-journals', 'No subjects added', 'Add subjects to link them to student marks.')}</td></tr>`;
      return;
    }

    tbody.innerHTML = subjects.map((s) => `
      <tr>
        <td><span class="badge text-bg-light border">${EduApp.escapeHtml(s.code)}</span></td>
        <td class="fw-semibold small">${EduApp.escapeHtml(s.name)}</td>
        <td class="small">${EduApp.escapeHtml(courses[s.courseId]?.name || '—')}</td>
        <td class="small">${s.maxMarks}</td>
        <td class="small">${s.passMarks}</td>
        <td class="text-end text-nowrap">
          <button type="button" class="btn btn-sm btn-light border me-1" data-sub-action="edit" data-id="${s.id}"><i class="bi bi-pencil"></i></button>
          <button type="button" class="btn btn-sm btn-light border text-danger" data-sub-action="delete" data-id="${s.id}"><i class="bi bi-trash"></i></button>
        </td>
      </tr>`).join('');
  }

  function openEnterMarksModal() {
    document.getElementById('marksForm').reset();
    document.getElementById('marksForm').querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    document.getElementById('resEditId').value = '';
    document.getElementById('marksModalTitle').textContent = 'Enter Student Marks';
    document.getElementById('resExamDate').value = new Date().toISOString().slice(0, 10);
    document.getElementById('resTerm').value = 'Midterm 2026';
    const courseSel = document.getElementById('resCourseSelect');
    if (courseSel.options.length) {
      populateCourseDependents(courseSel.value);
    }
    marksModal.show();
  }

  function openEditMarksModal(id) {
    const r = EduStorage.getResults().find((item) => item.id === id);
    if (!r) return;
    document.getElementById('marksForm').querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    document.getElementById('resEditId').value = r.id;
    document.getElementById('marksModalTitle').textContent = 'Edit Student Marks';
    document.getElementById('resCourseSelect').value = r.courseId;
    populateCourseDependents(r.courseId, r.studentId, r.subjectId);
    document.getElementById('resMarksObtained').value = r.marksObtained;
    document.getElementById('resMaxMarks').value = r.maxMarks;
    document.getElementById('resTerm').value = r.term || '';
    document.getElementById('resExamDate').value = r.examDate || new Date().toISOString().slice(0, 10);
    updateMarksPreview();
    marksModal.show();
  }

  function openGradeConfigModal() {
    const settings = EduStorage.getSettings();
    document.getElementById('passThresholdInput').value = settings.passThreshold ?? 40;
    const tbody = document.getElementById('gradeRangesBody');
    tbody.innerHTML = settings.gradeRanges.map((g, idx) => `
      <tr data-grade-idx="${idx}">
        <td class="fw-bold">${EduApp.escapeHtml(g.grade)}</td>
        <td><input type="number" class="form-control form-control-sm grade-min" step="0.01" min="0" max="100" value="${g.min}" required></td>
        <td><input type="number" class="form-control form-control-sm grade-max" step="0.01" min="0" max="100" value="${g.max}" required></td>
        <td><input type="text" class="form-control form-control-sm grade-label" value="${EduApp.escapeHtml(g.label)}" required></td>
      </tr>`).join('');
    gradeModal.show();
  }

  function bindEvents() {
    document.getElementById('enterMarksBtn').addEventListener('click', openEnterMarksModal);
    document.getElementById('configGradesBtn').addEventListener('click', openGradeConfigModal);

    document.getElementById('addSubjectBtn').addEventListener('click', () => {
      document.getElementById('subjectForm').reset();
      document.getElementById('subjectForm').querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
      document.getElementById('subEditId').value = '';
      document.getElementById('subjectModalTitle').textContent = 'Add Subject';
      subjectModal.show();
    });

    document.getElementById('resCourseSelect').addEventListener('change', (e) => {
      populateCourseDependents(e.target.value);
    });
    document.getElementById('resSubjectSelect').addEventListener('change', (e) => {
      const opt = e.target.selectedOptions[0];
      if (opt?.dataset?.max && !document.getElementById('resEditId').value) {
        document.getElementById('resMaxMarks').value = opt.dataset.max;
      }
      updateMarksPreview();
    });
    document.getElementById('resMarksObtained').addEventListener('input', updateMarksPreview);
    document.getElementById('resMaxMarks').addEventListener('input', updateMarksPreview);

    ['resSearch', 'resCourseFilter', 'resSubjectFilter', 'resStatusFilter'].forEach((id) => {
      document.getElementById(id).addEventListener('input', renderResultsTable);
      document.getElementById(id).addEventListener('change', renderResultsTable);
    });

    document.getElementById('resetResFilters').addEventListener('click', () => {
      document.getElementById('resSearch').value = '';
      document.getElementById('resCourseFilter').value = '';
      document.getElementById('resSubjectFilter').value = '';
      document.getElementById('resStatusFilter').value = '';
      renderResultsTable();
    });

    document.getElementById('marksForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;
      form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

      const courseId = document.getElementById('resCourseSelect').value;
      const studentId = document.getElementById('resStudentSelect').value;
      const subjectId = document.getElementById('resSubjectSelect').value;
      const marks = parseFloat(document.getElementById('resMarksObtained').value);
      const maxMarks = parseFloat(document.getElementById('resMaxMarks').value);

      let valid = true;
      if (!courseId) { document.getElementById('resCourseSelect').classList.add('is-invalid'); valid = false; }
      if (!studentId) { document.getElementById('resStudentSelect').classList.add('is-invalid'); valid = false; }
      if (!subjectId) { document.getElementById('resSubjectSelect').classList.add('is-invalid'); valid = false; }
      if (Number.isNaN(maxMarks) || maxMarks < 1) { document.getElementById('resMaxMarks').classList.add('is-invalid'); valid = false; }
      if (Number.isNaN(marks) || marks < 0 || marks > maxMarks) {
        document.getElementById('resMarksFeedback').textContent = `Marks must be between 0 and ${maxMarks || 100}.`;
        document.getElementById('resMarksObtained').classList.add('is-invalid');
        valid = false;
      }
      if (!valid) return;

      const editId = document.getElementById('resEditId').value;
      EduStorage.saveResult({
        id: editId || undefined,
        courseId,
        studentId,
        subjectId,
        marksObtained: marks,
        maxMarks,
        term: document.getElementById('resTerm').value.trim() || 'Exam',
        examDate: document.getElementById('resExamDate').value
      });

      marksModal.hide();
      updateKPIs();
      renderResultsTable();
      EduApp.refreshNotifications();
      EduApp.showToast(editId ? 'Marks updated' : 'Marks saved & grade calculated', 'success');
    });

    document.getElementById('subjectForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;
      form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

      const code = document.getElementById('subCode');
      const name = document.getElementById('subName');
      const course = document.getElementById('subCourse');
      let valid = true;
      if (code.value.trim().length < 2) { code.classList.add('is-invalid'); valid = false; }
      if (name.value.trim().length < 2) { name.classList.add('is-invalid'); valid = false; }
      if (!course.value) { course.classList.add('is-invalid'); valid = false; }
      if (!valid) return;

      const editId = document.getElementById('subEditId').value;
      EduStorage.saveSubject({
        id: editId || undefined,
        code: code.value.trim().toUpperCase(),
        name: name.value.trim(),
        courseId: course.value,
        maxMarks: parseInt(document.getElementById('subMaxMarks').value, 10) || 100,
        passMarks: parseInt(document.getElementById('subPassMarks').value, 10) || 40
      });

      subjectModal.hide();
      populateDropdowns();
      updateKPIs();
      renderSubjectsTable();
      renderResultsTable();
      EduApp.showToast(editId ? 'Subject updated' : 'Subject added', 'success');
    });

    document.getElementById('gradeConfigForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const current = EduStorage.getSettings().gradeRanges;
      const updatedRanges = [];
      document.querySelectorAll('#gradeRangesBody tr').forEach((tr, idx) => {
        updatedRanges.push({
          grade: current[idx].grade,
          min: parseFloat(tr.querySelector('.grade-min').value) || 0,
          max: parseFloat(tr.querySelector('.grade-max').value) || 100,
          label: tr.querySelector('.grade-label').value.trim() || current[idx].label
        });
      });

      EduStorage.saveSettings({
        passThreshold: parseFloat(document.getElementById('passThresholdInput').value) || 40,
        gradeRanges: updatedRanges
      });
      EduStorage.recalculateAllResults();
      gradeModal.hide();
      updateKPIs();
      renderResultsTable();
      EduApp.showToast('Grade ranges saved & all results recalculated', 'success');
    });

    document.getElementById('resultsTableBody').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-res-action]');
      if (!btn) return;
      const { resAction, id } = btn.dataset;
      if (resAction === 'edit') openEditMarksModal(id);
      if (resAction === 'delete') {
        const ok = await EduApp.confirmAction({
          title: 'Delete Result Record',
          message: 'Are you sure you want to delete this exam score?',
          confirmText: 'Delete'
        });
        if (ok) {
          EduStorage.deleteResult(id);
          updateKPIs();
          renderResultsTable();
          EduApp.showToast('Result deleted', 'info');
        }
      }
    });

    document.getElementById('subjectsTableBody').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-sub-action]');
      if (!btn) return;
      const { subAction, id } = btn.dataset;
      const sub = EduStorage.getSubjects().find((s) => s.id === id);
      if (!sub) return;
      if (subAction === 'edit') {
        document.getElementById('subEditId').value = sub.id;
        document.getElementById('subjectModalTitle').textContent = `Edit Subject • ${sub.code}`;
        document.getElementById('subCode').value = sub.code;
        document.getElementById('subName').value = sub.name;
        document.getElementById('subCourse').value = sub.courseId;
        document.getElementById('subMaxMarks').value = sub.maxMarks;
        document.getElementById('subPassMarks').value = sub.passMarks;
        subjectModal.show();
      }
      if (subAction === 'delete') {
        const ok = await EduApp.confirmAction({
          title: 'Delete Subject',
          message: `Remove ${sub.name} (${sub.code}) from the catalog?`,
          confirmText: 'Delete'
        });
        if (ok) {
          EduStorage.deleteSubject(id);
          populateDropdowns();
          updateKPIs();
          renderSubjectsTable();
          EduApp.showToast('Subject deleted', 'info');
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'results', pageTitle: 'Marks & Results' });
    marksModal = new bootstrap.Modal(document.getElementById('marksModal'));
    subjectModal = new bootstrap.Modal(document.getElementById('subjectModal'));
    gradeModal = new bootstrap.Modal(document.getElementById('gradeConfigModal'));

    populateDropdowns();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    if (params.get('search')) {
      document.getElementById('resSearch').value = params.get('search');
    }

    updateKPIs();
    renderResultsTable();
    renderSubjectsTable();
    EduApp.initTooltips(document);
  });
})();
