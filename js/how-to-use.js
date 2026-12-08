/**
 * Learnova - Dedicated How to Use Guide Controller
 * All documented buttons, labels, and workflows strictly match the live application.
 */
(function () {
  'use strict';

  const TUTORIALS = [
    {
      id: 'getting-started',
      code: 'A',
      title: 'Getting Started',
      icon: 'bi-rocket-takeoff-fill',
      tone: 'primary',
      pageLink: 'dashboard.html',
      pageLabel: 'Open Dashboard',
      summary: 'Understand the Learnova workspace, Dashboard overview, sidebar navigation, theme switching, and notifications.',
      steps: [
        {
          heading: 'Introduction to Learnova',
          detail: 'Learnova is a browser-based Student & Academic Management System. All records are stored locally in your browser (localStorage), and sample demo data is pre-loaded on first launch so you can explore right away.'
        },
        {
          heading: 'Dashboard Overview',
          detail: 'The Dashboard displays live KPI cards (Total Students, Active Students, Inactive Students, Total Courses, Average Attendance), Quick Actions, Enrollment Trend, Course Distribution, Attendance Analytics, Recent Activities, Recently Added Students, and Student Performance Insights.'
        },
        {
          heading: 'Sidebar Navigation',
          detail: 'On desktop, click the sidebar toggle icon in the top-left corner to collapse or expand the menu. On phones and tablets, tap the same icon to slide out the navigation drawer.'
        },
        {
          heading: 'Theme Switching',
          detail: 'Click the Moon/Sun icon in the topbar (or select Light Mode / Dark Mode in Settings) to switch themes. Your preference is saved automatically across all pages and charts.'
        },
        {
          heading: 'Understanding Notifications',
          detail: 'Click the Bell icon in the topbar for a quick notification preview, or open Notifications in the sidebar to view categorized smart alerts and workspace updates.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <span class="badge text-bg-primary-subtle text-primary border border-primary-subtle"><i class="bi bi-grid-1x2-fill me-1"></i>Dashboard</span>
          <span class="badge text-bg-light border"><i class="bi bi-moon-stars-fill me-1"></i>Theme Toggle</span>
          <span class="badge text-bg-light border"><i class="bi bi-bell-fill text-danger me-1"></i>Bell Badge</span>
        </div>`
    },
    {
      id: 'student-management',
      code: 'B',
      title: 'Student Management',
      icon: 'bi-people-fill',
      tone: 'primary',
      pageLink: 'students.html',
      pageLabel: 'Go to Students',
      summary: 'Add students, upload photos, assign courses and departments, edit details, view profiles, export CSV, and generate ID cards.',
      steps: [
        {
          heading: 'How to Add a Student',
          detail: 'Open Students from the sidebar (or click "Add Student" in Dashboard Quick Actions). Click "Add Student", review the auto-generated Student ID, fill in required fields marked with *, and click "Add Student" to save.'
        },
        {
          heading: 'How to Upload a Student Photo',
          detail: 'Inside the Add/Edit Student modal, click the file input under "Profile Image" to pick a JPG, PNG, or WebP image. It is automatically resized and previewed. Click "Remove Photo" to revert to initials.'
        },
        {
          heading: 'How to Assign a Course and Department',
          detail: 'Select a Department and Course in the student form. Choosing a Course automatically syncs the matching Department if available.'
        },
        {
          heading: 'How to Edit Student Details',
          detail: 'In the Student Directory table, click the pencil icon ("Edit Student") on any row, or open a student profile and click "Edit Student".'
        },
        {
          heading: 'How to View Student Profiles',
          detail: 'Click the eye icon ("View Profile") on any student row to inspect contact details, attendance percentage, and recent exam results—and generate their PDF Report Card or ID Card.'
        },
        {
          heading: 'How to Search, Filter and Export Students',
          detail: 'Use the search bar (name, ID, email) and dropdown filters (Department, Course, Status, Sort order). Click "Export CSV" to download the currently filtered student list.'
        },
        {
          heading: 'How to Generate a Student ID Card',
          detail: 'Click "ID Card Generator" at the top of the Students page, click the badge icon on any student row, or click "Generate ID Card" inside a student profile modal.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2">
          <span class="btn btn-sm btn-primary disabled opacity-100"><i class="bi bi-person-plus-fill me-1"></i>Add Student</span>
          <span class="btn btn-sm btn-outline-secondary disabled opacity-100"><i class="bi bi-person-badge me-1"></i>ID Card Generator</span>
          <span class="btn btn-sm btn-outline-secondary disabled opacity-100"><i class="bi bi-filetype-csv me-1"></i>Export CSV</span>
        </div>`
    },
    {
      id: 'course-management',
      code: 'C',
      title: 'Course Management',
      icon: 'bi-journal-bookmark-fill',
      tone: 'success',
      pageLink: 'courses.html',
      pageLabel: 'Go to Courses',
      summary: 'Create academic programs, organize departments, view enrolled student rosters, and edit or delete courses.',
      steps: [
        {
          heading: 'How to Create a Course',
          detail: 'Open Courses in the sidebar and click "Add Course". Enter the Course Name, a unique Course Code (e.g., BSC-CS), Department, Duration, and Course Description, then click "Create Course".'
        },
        {
          heading: 'How to Assign Departments',
          detail: 'Type an existing department from the suggestions list or enter a new department name in the Department field. The department filter updates automatically.'
        },
        {
          heading: 'How to View Enrolled Students',
          detail: 'Each course card shows the live count of enrolled students. Click "View Roster" (or open the three-dots menu and choose "View Enrolled") to inspect the student list.'
        },
        {
          heading: 'How to Edit and Delete Courses',
          detail: 'Click the three-dots icon on the top-right of any course card and choose "Edit Course" to update details, or "Delete Course" (with a confirmation warning if students are enrolled).'
        }
      ],
      previewHtml: `
        <div class="d-flex justify-content-between align-items-center">
          <div><span class="badge text-bg-primary-subtle text-primary">BSC-CS</span> <strong class="ms-1">B.Sc. Computer Science</strong></div>
          <span class="btn btn-sm btn-soft-primary disabled opacity-100">View Roster</span>
        </div>`
    },
    {
      id: 'attendance-management',
      code: 'D',
      title: 'Attendance Management',
      icon: 'bi-calendar2-check-fill',
      tone: 'info',
      pageLink: 'attendance.html',
      pageLabel: 'Go to Attendance',
      summary: 'Mark daily course attendance, add remarks, update history without duplicates, and review attendance percentages.',
      steps: [
        {
          heading: 'How to Select a Course and Date',
          detail: 'On the "Mark / Edit Attendance" tab, use the "Select Course" and "Select Date" controls to load the enrolled student roster.'
        },
        {
          heading: 'How to Mark Present, Late and Absent',
          detail: 'Use the Present / Late / Absent toggle buttons next to each student, or use "All Present" / "All Absent" for bulk marking, then click "Save Attendance".'
        },
        {
          heading: 'How to Add Remarks',
          detail: 'Type an optional note (e.g., "Medical leave" or "Traffic delay") in the Remarks input on any student row before clicking "Save Attendance".'
        },
        {
          heading: 'How to Edit Attendance History',
          detail: 'Switch to the "Attendance History" tab to search and filter past logs. Click the pencil icon to edit a record, or select the same course and date in the first tab—Learnova updates existing records without creating duplicates.'
        },
        {
          heading: 'How to Check Attendance Percentages',
          detail: 'Overall % appears inline in the marking roster, and the "Statistics & Charts" tab shows status breakdowns, course-wise rates, and a Student Attendance Summary progress table.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2 align-items-center">
          <span class="status-pill success">Present</span>
          <span class="status-pill warning">Late</span>
          <span class="status-pill danger">Absent</span>
          <span class="btn btn-sm btn-primary disabled opacity-100 ms-auto">Save Attendance</span>
        </div>`
    },
    {
      id: 'marks-results',
      code: 'E',
      title: 'Marks & Results',
      icon: 'bi-award-fill',
      tone: 'warning',
      pageLink: 'results.html',
      pageLabel: 'Go to Marks & Results',
      summary: 'Manage course subjects, enter exam marks with live calculation preview, configure grading scales, and review results.',
      steps: [
        {
          heading: 'How to Manage Subjects',
          detail: 'Click "Add Subject" (or open the "Subjects Catalog" tab) to define a Subject Code, Subject Name, linked Course, Max Marks, and Pass Marks.'
        },
        {
          heading: 'How to Enter Examination Marks',
          detail: 'Click "Enter Marks", select the Course, Student, and Subject, enter Marks Obtained, Maximum Marks, Exam / Term, and Exam Date, then click "Save Marks".'
        },
        {
          heading: 'How Grades Are Calculated',
          detail: 'As you type Marks Obtained and Maximum Marks, the live preview panel automatically calculates the Percentage, Grade letter, and Pass/Fail status using your configured grade ranges and pass threshold.'
        },
        {
          heading: 'How to Configure Grading Scales',
          detail: 'Click "Grade Ranges" at the top of the page to adjust the Minimum Pass Percentage and min/max bounds for A+, A, B, C, D, and F. Clicking "Save & Recalculate" updates all stored results immediately.'
        },
        {
          heading: 'How to View Results',
          detail: 'Use the "Result History" tab to search by student or subject, filter by Course, Subject, or Pass/Fail status, and edit or delete entries.'
        }
      ],
      previewHtml: `
        <div class="d-flex justify-content-between align-items-center">
          <span>Preview: <strong>92%</strong></span>
          <span class="badge text-bg-primary">A+</span>
          <span class="status-pill success">Pass</span>
        </div>`
    },
    {
      id: 'timetable',
      code: 'F',
      title: 'Timetable',
      icon: 'bi-clock-fill',
      tone: 'primary',
      pageLink: 'timetable.html',
      pageLabel: 'Go to Timetable',
      summary: 'Build weekly class schedules, assign faculty and classrooms, switch views, and edit or remove slots.',
      steps: [
        {
          heading: 'How to Create Class Schedules',
          detail: 'Open Timetable and click "Add Class Slot". Choose the Course, enter the Subject Name, select the Day (Monday–Saturday), Start Time, and End Time, then click "Save Schedule".'
        },
        {
          heading: 'How to Assign Faculty',
          detail: 'Enter or pick a faculty member in the "Faculty Name" field using the built-in faculty suggestions dropdown.'
        },
        {
          heading: 'How to Select Classrooms',
          detail: 'Specify the room or lab in "Classroom Number" (e.g., Lab 204, Room 301).'
        },
        {
          heading: 'How to Edit and Delete Schedules',
          detail: 'Switch between "Weekly Grid" and "List View" at the top right, filter by Course, Faculty, or Day, and click the pencil or trash icon on any slot card or table row.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2 align-items-center justify-content-between">
          <span class="badge text-bg-primary-subtle text-primary">09:00 – 10:30</span>
          <span class="fw-semibold">Data Structures &bull; Lab 204</span>
        </div>`
    },
    {
      id: 'faculty-management',
      code: 'G',
      title: 'Faculty Management',
      icon: 'bi-person-workspace',
      tone: 'info',
      pageLink: 'faculty.html',
      pageLabel: 'Go to Faculty',
      summary: 'Add academic staff, assign departments and multiple courses, and update faculty profiles.',
      steps: [
        {
          heading: 'How to Add Faculty',
          detail: 'Open Faculty in the sidebar and click "Add Faculty". Learnova generates the next Faculty ID (e.g., FAC-005). Enter Full Name, Email Address, Phone Number, Department, and optional Designation.'
        },
        {
          heading: 'How to Assign Departments and Courses',
          detail: 'Enter or select the Department and check one or more programs under "Assigned Courses" inside the modal, then click "Save Faculty".'
        },
        {
          heading: 'How to Edit Faculty Details',
          detail: 'Search by name, ID, or email, filter by Department, and click the pencil icon on any faculty row to edit contact details or course allocations.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2 align-items-center">
          <span class="badge text-bg-light border">FAC-001</span>
          <span class="fw-semibold">Dr. Marcus Chen</span>
          <span class="badge text-bg-primary-subtle text-primary ms-auto">BSC-CS</span>
          <span class="badge text-bg-primary-subtle text-primary">BTECH-AI</span>
        </div>`
    },
    {
      id: 'reports-analytics',
      code: 'H',
      title: 'Reports & Analytics',
      icon: 'bi-bar-chart-line-fill',
      tone: 'success',
      pageLink: 'reports.html',
      pageLabel: 'Go to Reports',
      summary: 'Generate 5 institutional report categories, filter and sort data, and export CSV, PDF, or print copies.',
      steps: [
        {
          heading: 'How to Generate Reports',
          detail: 'Select a category pill at the top of Reports & Analytics: Student Enrollment, Attendance, Courses, Academic Performance, or Department-wise Stats. Both the chart and table update instantly.'
        },
        {
          heading: 'How to Filter and Sort Reports',
          detail: 'Use the Search box and From Date / To Date filters to narrow records. Click any table column header to toggle ascending or descending sort order.'
        },
        {
          heading: 'How to Export CSV',
          detail: 'Click "Export CSV" to download the currently filtered and sorted report table as a spreadsheet-ready CSV file.'
        },
        {
          heading: 'How to Download PDF Reports',
          detail: 'Click "Download PDF" for any active institutional report, or select a student in the "Individual Student Report Card (PDF)" bar and click "Report Card".'
        },
        {
          heading: 'How to Print Reports',
          detail: 'Click "Print Report" to open a clean print-ready layout with navigation bars and filter controls automatically hidden.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2">
          <span class="btn btn-sm btn-outline-secondary disabled opacity-100"><i class="bi bi-printer me-1"></i>Print Report</span>
          <span class="btn btn-sm btn-outline-primary disabled opacity-100"><i class="bi bi-filetype-csv me-1"></i>Export CSV</span>
          <span class="btn btn-sm btn-primary disabled opacity-100"><i class="bi bi-file-earmark-pdf-fill me-1"></i>Download PDF</span>
        </div>`
    },
    {
      id: 'settings-backup',
      code: 'I',
      title: 'Settings & Data Backup',
      icon: 'bi-gear-fill',
      tone: 'secondary',
      pageLink: 'settings.html',
      pageLabel: 'Go to Settings',
      summary: 'Customize administrator profile, institution branding, themes, JSON backups, demo data reset, and safe clearing.',
      steps: [
        {
          heading: 'How to Update Administrator Details',
          detail: 'In Settings under "Profile Settings", update Administrator Name, Email Address, Role / Title, or upload a new Profile Picture, then click "Save Profile".'
        },
        {
          heading: 'How to Change Institute Information',
          detail: 'Under "Institute Information", edit the Institute Name and click "Save Changes". You can also update Academic Year and Light/Dark Mode under "Academic Year & Theme". The sidebar, dashboard, ID cards, and PDF headers update automatically.'
        },
        {
          heading: 'How to Change Themes',
          detail: 'Choose Light Mode or Dark Mode under "Application Theme", or click the Moon/Sun icon in the topbar at any time.'
        },
        {
          heading: 'How to Export JSON Backups',
          detail: 'Click "Export JSON Backup" under Data Management (or "Export Backup (JSON)" in the top-right admin menu) to download a complete workspace snapshot.'
        },
        {
          heading: 'How to Import Backups',
          detail: 'Click "Choose JSON File" under "Import Data from JSON", select a previously exported Learnova .json file, and confirm the prompt to restore all records.'
        },
        {
          heading: 'How to Restore Demo Data',
          detail: 'Click "Restore Demo Data" and confirm to repopulate the built-in sample students, courses, faculty, attendance, marks, and timetable.'
        },
        {
          heading: 'How to Clear Data Safely',
          detail: 'Export a JSON backup first! Then click "Clear All Data" and confirm the safety dialog to erase all records for a fresh start.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2">
          <span class="btn btn-sm btn-outline-primary disabled opacity-100"><i class="bi bi-download me-1"></i>Export JSON Backup</span>
          <span class="btn btn-sm btn-outline-success disabled opacity-100"><i class="bi bi-upload me-1"></i>Choose JSON File</span>
        </div>`
    },
    {
      id: 'new-features',
      code: 'J',
      title: 'New Features Guide',
      icon: 'bi-stars',
      tone: 'primary',
      pageLink: 'dashboard.html#performance-insights',
      pageLabel: 'View Performance Insights',
      summary: 'Master the five newest Learnova capabilities: Student ID Card Generator, Smart Notifications, Performance Insights, Global Search, and PDF Reports.',
      steps: [
        {
          heading: 'How to Generate Student ID Cards',
          detail: 'Open Students and click "ID Card Generator" (or the badge icon on any student row). Choose a student to preview their card with institution logo, photo, course, academic year, and scannable QR code, then click "Print ID Card" or "Download ID Card (PNG)".'
        },
        {
          heading: 'How to Use Smart Notifications',
          detail: 'Open Notifications from the sidebar or bell dropdown. Smart alerts automatically detect low attendance (<75%), pending marks entry, upcoming exam reminders, and timetable reminders without duplicating alerts on refresh. Use "Mark Read", "Clear All", or "Scan Smart Alerts".'
        },
        {
          heading: 'How to Understand Student Performance Insights',
          detail: 'Scroll to "Student Performance Insights" on the Dashboard to review Pass Rate, Average Exam Score, Grade Distribution, Course-wise Performance, Performance Trend, Top Performers, Low Marks, and Low Attendance lists. Ungraded students are clearly separated from 0% scores.'
        },
        {
          heading: 'How to Use Global Search',
          detail: 'Press Ctrl+K (or tap the topbar search input / mobile search icon) and start typing. Results are grouped into Students, Faculty, Courses, Academic Records, and Navigation with matching text highlighted. Click any result to jump straight to it.'
        },
        {
          heading: 'How to Generate PDF Reports',
          detail: 'Click "Download PDF" in Reports & Analytics for multi-record institutional PDFs, or generate an individual Student Report Card PDF from either the Student Profile modal or Reports & Analytics.'
        }
      ],
      previewHtml: `
        <div class="d-flex flex-wrap gap-2">
          <span class="badge text-bg-primary-subtle text-primary">QR ID Cards</span>
          <span class="badge text-bg-danger-subtle text-danger">Smart Alerts</span>
          <span class="badge text-bg-success-subtle text-success">Performance Insights</span>
          <span class="badge text-bg-info-subtle text-info">Global Search</span>
          <span class="badge text-bg-warning-subtle text-warning">PDF Export</span>
        </div>`
    }
  ];

  let activeCategory = 'all';

  function renderToc() {
    const toc = document.getElementById('guideTocContainer');
    const pills = [
      `<button type="button" class="guide-toc-pill ${activeCategory === 'all' ? 'active' : ''}" data-cat="all"><i class="bi bi-grid-fill"></i>All Guides (${TUTORIALS.length})</button>`,
      ...TUTORIALS.map((t) => `
        <button type="button" class="guide-toc-pill ${activeCategory === t.id ? 'active' : ''}" data-cat="${t.id}">
          <span class="fw-bold">${t.code}.</span> ${EduApp.escapeHtml(t.title)}
        </button>`)
    ];
    toc.innerHTML = pills.join('');
  }

  function renderGuides() {
    const query = document.getElementById('guideSearchInput').value.trim().toLowerCase();
    const grid = document.getElementById('guideSectionsGrid');

    const filtered = TUTORIALS.filter((t) => {
      const matchCat = activeCategory === 'all' || t.id === activeCategory;
      if (!matchCat) return false;
      if (!query) return true;
      const haystack = [
        t.code,
        t.title,
        t.summary,
        ...t.steps.map((s) => `${s.heading} ${s.detail}`)
      ].join(' ').toLowerCase();
      return haystack.includes(query);
    });

    document.getElementById('guideMatchCount').textContent =
      `Showing ${filtered.length} of ${TUTORIALS.length} guide${TUTORIALS.length === 1 ? '' : 's'}`;

    if (!filtered.length) {
      grid.innerHTML = `
        <div class="col-12">
          <div class="edu-card">
            ${EduApp.renderEmptyState(
              'bi-journal-x',
              'No tutorials match your search',
              'Try keywords like "student", "ID card", "attendance", "marks", "PDF", or "backup".',
              '<button type="button" class="btn btn-sm btn-primary" id="emptyGuideResetBtn">Show All Guides</button>'
            )}
          </div>
        </div>`;
      document.getElementById('emptyGuideResetBtn')?.addEventListener('click', resetFilters);
      return;
    }

    grid.innerHTML = filtered.map((t) => `
      <div class="col-12 col-xl-6" id="guide-${t.id}">
        <div class="edu-card h-100 d-flex flex-column">
          <div class="edu-card-header">
            <div class="d-flex align-items-center gap-2 min-width-0">
              <div class="kpi-icon ${t.tone === 'secondary' ? 'primary' : t.tone}" style="width:38px;height:38px;font-size:1rem;">
                <i class="bi ${t.icon}"></i>
              </div>
              <div class="min-width-0">
                <h3 class="edu-card-title text-truncate">${t.code}. ${EduApp.highlightMatch(t.title, query)}</h3>
                <div class="text-muted small text-truncate">${EduApp.highlightMatch(t.summary, query)}</div>
              </div>
            </div>
            <a href="${t.pageLink}" class="btn btn-sm btn-soft-primary flex-shrink-0">
              ${EduApp.escapeHtml(t.pageLabel)} <i class="bi bi-arrow-right ms-1"></i>
            </a>
          </div>

          <div class="edu-card-body d-flex flex-column gap-3 flex-grow-1">
            <div class="guide-step-list flex-grow-1">
              ${t.steps.map((step, idx) => `
                <div class="guide-step-item">
                  <span class="guide-step-num">${idx + 1}</span>
                  <div class="min-width-0">
                    <div class="fw-semibold small mb-1">${EduApp.highlightMatch(step.heading, query)}</div>
                    <p class="text-muted small mb-0">${EduApp.highlightMatch(step.detail, query)}</p>
                  </div>
                </div>`).join('')}
            </div>

            <div class="guide-ui-preview mt-auto">
              <div class="text-muted text-uppercase fw-semibold mb-2" style="font-size:0.68rem;letter-spacing:0.06em;">
                Actual UI Controls
              </div>
              ${t.previewHtml}
            </div>
          </div>
        </div>
      </div>`).join('');
  }

  function resetFilters() {
    activeCategory = 'all';
    document.getElementById('guideSearchInput').value = '';
    renderToc();
    renderGuides();
  }

  function bindEvents() {
    document.getElementById('guideSearchInput').addEventListener('input', renderGuides);
    document.getElementById('guideResetBtn').addEventListener('click', resetFilters);

    document.getElementById('guideTocContainer').addEventListener('click', (e) => {
      const btn = e.target.closest('button[data-cat]');
      if (!btn) return;
      activeCategory = btn.dataset.cat;
      renderToc();
      renderGuides();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    EduApp.initShell({ pageId: 'how-to-use', pageTitle: 'How to Use Learnova' });
    const params = new URLSearchParams(window.location.search);
    if (params.get('q')) {
      document.getElementById('guideSearchInput').value = params.get('q');
    }
    bindEvents();
    renderToc();
    renderGuides();
  });
})();
