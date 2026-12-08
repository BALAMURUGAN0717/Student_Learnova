/**
 * Learnova - Faculty Management Module
 */
(function () {
  'use strict';

  let modal = null;

  function populateFiltersAndOptions() {
    const depts = EduStorage.getDepartments();
    const filter = document.getElementById('facDeptFilter');
    const cur = filter.value;
    filter.innerHTML = '<option value="">All Departments</option>' +
      depts.map((d) => `<option value="${EduApp.escapeHtml(d)}">${EduApp.escapeHtml(d)}</option>`).join('');
    filter.value = cur;

    document.getElementById('facDeptList').innerHTML = depts
      .map((d) => `<option value="${EduApp.escapeHtml(d)}">`)
      .join('');
  }

  function renderCourseCheckboxes(selectedIds = []) {
    const container = document.getElementById('facCoursesCheckboxes');
    const courses = EduStorage.getCourses();
    if (!courses.length) {
      container.innerHTML = '<div class="text-muted small p-1">No courses created yet.</div>';
      return;
    }
    container.innerHTML = courses.map((c) => `
      <div class="form-check">
        <input class="form-check-input fac-course-cb" type="checkbox" value="${c.id}" id="fac_crs_${c.id}" ${selectedIds.includes(c.id) ? 'checked' : ''}>
        <label class="form-check-label small" for="fac_crs_${c.id}">
          <strong>${EduApp.escapeHtml(c.code)}</strong> — ${EduApp.escapeHtml(c.name)}
        </label>
      </div>`).join('');
  }

  function renderTable() {
    const allFaculty = EduStorage.getFaculty();
    const courses = Object.fromEntries(EduStorage.getCourses().map((c) => [c.id, c]));

    const uniqueDepts = new Set(allFaculty.map((f) => f.department).filter(Boolean));
    const totalAssignments = allFaculty.reduce((sum, f) => sum + (f.assignedCourseIds?.length || 0), 0);

    document.getElementById('facTotalCount').textContent = allFaculty.length;
    document.getElementById('facDeptCount').textContent = uniqueDepts.size;
    document.getElementById('facAssignCount').textContent = totalAssignments;

    const q = document.getElementById('facSearch').value.trim().toLowerCase();
    const dept = document.getElementById('facDeptFilter').value;

    const filtered = allFaculty.filter((f) => {
      const matchSearch = !q ||
        f.name.toLowerCase().includes(q) ||
        f.facultyId.toLowerCase().includes(q) ||
        f.email.toLowerCase().includes(q);
      const matchDept = !dept || f.department === dept;
      return matchSearch && matchDept;
    });

    const tbody = document.getElementById('facultyTableBody');
    if (!filtered.length) {
      tbody.innerHTML = `<tr><td colspan="6">${EduApp.renderEmptyState('bi-person-workspace', 'No faculty members found', 'Add faculty members to assign courses and manage departments.')}</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map((f) => {
      const badges = (f.assignedCourseIds || [])
        .map((cid) => courses[cid])
        .filter(Boolean)
        .map((c) => `<span class="badge text-bg-primary-subtle text-primary border border-primary-subtle me-1 mb-1">${EduApp.escapeHtml(c.code)}</span>`)
        .join('') || '<span class="text-muted small">None assigned</span>';

      return `
        <tr>
          <td>
            <div class="d-flex align-items-center gap-2">
              ${EduApp.renderAvatar(f.name, '')}
              <div>
                <div class="fw-semibold small">${EduApp.escapeHtml(f.name)}</div>
                <div class="text-muted" style="font-size:0.75rem;">${EduApp.escapeHtml(f.email)}${f.designation ? ' • ' + EduApp.escapeHtml(f.designation) : ''}</div>
              </div>
            </div>
          </td>
          <td data-label="Faculty ID"><span class="badge text-bg-light border">${EduApp.escapeHtml(f.facultyId)}</span></td>
          <td data-label="Department" class="small">${EduApp.escapeHtml(f.department)}</td>
          <td data-label="Phone" class="small">${EduApp.escapeHtml(f.phone)}</td>
          <td data-label="Courses">${badges}</td>
          <td class="text-end text-nowrap">
            <button type="button" class="btn btn-sm btn-light border me-1" data-fac-action="edit" data-id="${f.id}" title="Edit">
              <i class="bi bi-pencil"></i>
            </button>
            <button type="button" class="btn btn-sm btn-light border text-danger" data-fac-action="delete" data-id="${f.id}" title="Delete">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        </tr>`;
    }).join('');
  }

  function openAddModal() {
    const form = document.getElementById('facultyForm');
    form.reset();
    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    document.getElementById('facEditId').value = '';
    document.getElementById('facModalTitle').textContent = 'Add Faculty Member';
    document.getElementById('facFacultyId').value = EduStorage.generateNextFacultyId();
    renderCourseCheckboxes([]);
    modal.show();
  }

  function openEditModal(id) {
    const f = EduStorage.getFaculty().find((item) => item.id === id);
    if (!f) return;
    document.getElementById('facultyForm').querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));
    document.getElementById('facEditId').value = f.id;
    document.getElementById('facModalTitle').textContent = `Edit Faculty • ${f.facultyId}`;
    document.getElementById('facFacultyId').value = f.facultyId;
    document.getElementById('facName').value = f.name;
    document.getElementById('facEmail').value = f.email;
    document.getElementById('facPhone').value = f.phone;
    document.getElementById('facDepartment').value = f.department;
    document.getElementById('facDesignation').value = f.designation || '';
    renderCourseCheckboxes(f.assignedCourseIds || []);
    modal.show();
  }

  function bindEvents() {
    document.getElementById('addFacultyBtn').addEventListener('click', openAddModal);
    document.getElementById('facSearch').addEventListener('input', renderTable);
    document.getElementById('facDeptFilter').addEventListener('change', renderTable);
    document.getElementById('resetFacFilters').addEventListener('click', () => {
      document.getElementById('facSearch').value = '';
      document.getElementById('facDeptFilter').value = '';
      renderTable();
    });

    document.getElementById('facultyForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const form = e.target;
      form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'));

      const editId = document.getElementById('facEditId').value;
      const name = document.getElementById('facName');
      const email = document.getElementById('facEmail');
      const emailFb = document.getElementById('facEmailFeedback');
      const phone = document.getElementById('facPhone');
      const dept = document.getElementById('facDepartment');

      let valid = true;
      if (name.value.trim().length < 2) { name.classList.add('is-invalid'); valid = false; }

      const emailVal = email.value.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
        emailFb.textContent = 'Please enter a valid email address.';
        email.classList.add('is-invalid');
        valid = false;
      } else {
        const dup = EduStorage.getFaculty().some((f) => f.email.toLowerCase() === emailVal && f.id !== editId);
        if (dup) {
          emailFb.textContent = 'Email already belongs to another faculty member.';
          email.classList.add('is-invalid');
          valid = false;
        }
      }

      if (phone.value.trim().length < 7) { phone.classList.add('is-invalid'); valid = false; }
      if (dept.value.trim().length < 2) { dept.classList.add('is-invalid'); valid = false; }
      if (!valid) return;

      const assignedCourseIds = Array.from(document.querySelectorAll('.fac-course-cb:checked')).map((cb) => cb.value);

      EduStorage.saveFaculty({
        id: editId || undefined,
        facultyId: document.getElementById('facFacultyId').value.trim(),
        name: name.value.trim(),
        email: email.value.trim(),
        phone: phone.value.trim(),
        department: dept.value.trim(),
        designation: document.getElementById('facDesignation').value.trim(),
        assignedCourseIds
      });

      modal.hide();
      populateFiltersAndOptions();
      renderTable();
      EduApp.refreshNotifications();
      EduApp.showToast(editId ? 'Faculty updated' : 'Faculty member added', 'success');
    });

    document.getElementById('facultyTableBody').addEventListener('click', async (e) => {
      const btn = e.target.closest('button[data-fac-action]');
      if (!btn) return;
      const { facAction, id } = btn.dataset;
      if (facAction === 'edit') openEditModal(id);
      if (facAction === 'delete') {
        const fac = EduStorage.getFaculty().find((f) => f.id === id);
        if (!fac) return;
        const ok = await EduApp.confirmAction({
          title: 'Delete Faculty Member',
          message: `Remove ${fac.name} (${fac.facultyId}) from faculty directory?`,
          confirmText: 'Delete'
        });
        if (ok) {
          EduStorage.deleteFaculty(id);
          populateFiltersAndOptions();
          renderTable();
          EduApp.showToast('Faculty member removed', 'info');
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'faculty', pageTitle: 'Faculty Management' });
    modal = new bootstrap.Modal(document.getElementById('facultyModal'));
    populateFiltersAndOptions();
    bindEvents();

    const params = new URLSearchParams(window.location.search);
    if (params.get('search')) {
      document.getElementById('facSearch').value = params.get('search');
    }
    renderTable();
  });
})();
