/**
 * Learnova - Centralized LocalStorage Data Layer
 * Pure client-side persistence with schema seeding, CRUD helpers,
 * automatic statistics sync, and JSON import/export.
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    INIT: 'learnova_init_v1',
    SETTINGS: 'learnova_settings',
    COURSES: 'learnova_courses',
    STUDENTS: 'learnova_students',
    FACULTY: 'learnova_faculty',
    ATTENDANCE: 'learnova_attendance',
    SUBJECTS: 'learnova_subjects',
    RESULTS: 'learnova_results',
    TIMETABLE: 'learnova_timetable',
    NOTIFICATIONS: 'learnova_notifications',
    ACTIVITIES: 'learnova_activities',
    SMART_DISMISSED: 'learnova_smart_dismissed'
  };

  function migrateLegacyStorage() {
    const legacyPrefix = ['edu', 'manage_'].join('');
    if (localStorage.getItem(STORAGE_KEYS.INIT) || !localStorage.getItem(`${legacyPrefix}init_v1`)) {
      return;
    }
    const keySuffixes = [
      ['INIT', 'init_v1'],
      ['SETTINGS', 'settings'],
      ['COURSES', 'courses'],
      ['STUDENTS', 'students'],
      ['FACULTY', 'faculty'],
      ['ATTENDANCE', 'attendance'],
      ['SUBJECTS', 'subjects'],
      ['RESULTS', 'results'],
      ['TIMETABLE', 'timetable'],
      ['NOTIFICATIONS', 'notifications'],
      ['ACTIVITIES', 'activities'],
      ['SMART_DISMISSED', 'smart_dismissed']
    ];
    keySuffixes.forEach(([keyName, suffix]) => {
      const legacyVal = localStorage.getItem(`${legacyPrefix}${suffix}`);
      if (legacyVal !== null && localStorage.getItem(STORAGE_KEYS[keyName]) === null) {
        localStorage.setItem(STORAGE_KEYS[keyName], legacyVal);
      }
    });
  }

  const DEFAULT_SETTINGS = {
    institutionName: 'Horizon Institute of Technology',
    academicYear: '2026 - 2027',
    theme: 'light',
    sidebarCollapsed: false,
    adminName: 'Dr. Elena Vance',
    adminEmail: 'elena.vance@learnova.edu',
    adminRole: 'Academic Administrator',
    adminAvatar: 'assets/images/avatar-admin.svg',
    passThreshold: 40,
    gradeRanges: [
      { grade: 'A+', min: 90, max: 100, label: 'Outstanding' },
      { grade: 'A', min: 80, max: 89.99, label: 'Excellent' },
      { grade: 'B', min: 70, max: 79.99, label: 'Very Good' },
      { grade: 'C', min: 60, max: 69.99, label: 'Good' },
      { grade: 'D', min: 40, max: 59.99, label: 'Pass' },
      { grade: 'F', min: 0, max: 39.99, label: 'Fail' }
    ]
  };

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function readJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.error(`Failed to parse LocalStorage key "${key}":`, err);
      return fallback;
    }
  }

  function writeJSON(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (err) {
      console.error(`Failed to write LocalStorage key "${key}":`, err);
      return false;
    }
  }

  function buildDemoData() {
    const today = new Date();
    const fmt = (daysAgo) => {
      const d = new Date(today);
      d.setDate(d.getDate() - daysAgo);
      return d.toISOString().slice(0, 10);
    };

    const courses = [
      {
        id: 'crs_cs',
        code: 'BSC-CS',
        name: 'B.Sc. Computer Science',
        department: 'Computer Science',
        duration: '3 Years',
        description: 'Foundations of algorithms, software engineering, databases, and distributed systems.',
        createdAt: '2026-06-15'
      },
      {
        id: 'crs_ai',
        code: 'BTECH-AI',
        name: 'B.Tech Artificial Intelligence',
        department: 'Computer Science',
        duration: '4 Years',
        description: 'Machine learning, deep neural networks, natural language processing, and data ethics.',
        createdAt: '2026-06-16'
      },
      {
        id: 'crs_bba',
        code: 'BBA-FIN',
        name: 'BBA Financial Analytics',
        department: 'Business & Management',
        duration: '3 Years',
        description: 'Corporate finance, quantitative business modeling, risk assessment, and strategy.',
        createdAt: '2026-06-18'
      },
      {
        id: 'crs_ece',
        code: 'BE-ECE',
        name: 'B.E. Electronics & Embedded Systems',
        department: 'Electrical Engineering',
        duration: '4 Years',
        description: 'Microcontrollers, VLSI design, IoT hardware architecture, and signal processing.',
        createdAt: '2026-06-20'
      },
      {
        id: 'crs_ds',
        code: 'MSC-DS',
        name: 'M.Sc. Data Science',
        department: 'Mathematics & Data',
        duration: '2 Years',
        description: 'Statistical inference, big data engineering, predictive modeling, and visualization.',
        createdAt: '2026-06-22'
      }
    ];

    const students = [
      {
        id: 'stu_1',
        studentId: 'STU-2026-001',
        fullName: 'Aarav Sharma',
        email: 'aarav.sharma@student.edu',
        phone: '+1 (555) 234-8910',
        gender: 'Male',
        dob: '2005-04-12',
        department: 'Computer Science',
        courseId: 'crs_cs',
        yearOfStudy: '2nd Year',
        address: '412 Oakridge Ave, Austin, TX',
        enrollmentDate: '2026-07-08',
        status: 'Active',
        profileImage: '',
        createdAt: fmt(40)
      },
      {
        id: 'stu_2',
        studentId: 'STU-2026-002',
        fullName: 'Maya Lin',
        email: 'maya.lin@student.edu',
        phone: '+1 (555) 349-1120',
        gender: 'Female',
        dob: '2004-11-23',
        department: 'Computer Science',
        courseId: 'crs_ai',
        yearOfStudy: '3rd Year',
        address: '89 Harbor View Dr, Seattle, WA',
        enrollmentDate: '2026-07-12',
        status: 'Active',
        profileImage: '',
        createdAt: fmt(35)
      },
      {
        id: 'stu_3',
        studentId: 'STU-2026-003',
        fullName: 'Liam O\'Connor',
        email: 'liam.oconnor@student.edu',
        phone: '+1 (555) 482-7731',
        gender: 'Male',
        dob: '2005-02-19',
        department: 'Business & Management',
        courseId: 'crs_bba',
        yearOfStudy: '1st Year',
        address: '215 Beacon St, Boston, MA',
        enrollmentDate: '2026-08-03',
        status: 'Active',
        profileImage: '',
        createdAt: fmt(28)
      },
      {
        id: 'stu_4',
        studentId: 'STU-2026-004',
        fullName: 'Priya Nair',
        email: 'priya.nair@student.edu',
        phone: '+1 (555) 619-4402',
        gender: 'Female',
        dob: '2003-08-30',
        department: 'Mathematics & Data',
        courseId: 'crs_ds',
        yearOfStudy: '2nd Year',
        address: '740 Pinecrest Rd, San Jose, CA',
        enrollmentDate: '2026-08-14',
        status: 'Active',
        profileImage: '',
        createdAt: fmt(21)
      },
      {
        id: 'stu_5',
        studentId: 'STU-2026-005',
        fullName: 'Noah Martinez',
        email: 'noah.martinez@student.edu',
        phone: '+1 (555) 774-2094',
        gender: 'Male',
        dob: '2004-06-07',
        department: 'Electrical Engineering',
        courseId: 'crs_ece',
        yearOfStudy: '3rd Year',
        address: '308 Cedar Ln, Denver, CO',
        enrollmentDate: '2026-09-02',
        status: 'Inactive',
        profileImage: '',
        createdAt: fmt(15)
      },
      {
        id: 'stu_6',
        studentId: 'STU-2026-006',
        fullName: 'Sophia Patel',
        email: 'sophia.patel@student.edu',
        phone: '+1 (555) 892-3318',
        gender: 'Female',
        dob: '2005-01-15',
        department: 'Computer Science',
        courseId: 'crs_cs',
        yearOfStudy: '1st Year',
        address: '122 Maple Blvd, Chicago, IL',
        enrollmentDate: '2026-09-19',
        status: 'Active',
        profileImage: '',
        createdAt: fmt(9)
      },
      {
        id: 'stu_7',
        studentId: 'STU-2026-007',
        fullName: 'Ethan Brooks',
        email: 'ethan.brooks@student.edu',
        phone: '+1 (555) 901-6520',
        gender: 'Male',
        dob: '2004-03-28',
        department: 'Computer Science',
        courseId: 'crs_ai',
        yearOfStudy: '2nd Year',
        address: '550 Elm Park, Raleigh, NC',
        enrollmentDate: '2026-10-05',
        status: 'Active',
        profileImage: '',
        createdAt: fmt(4)
      },
      {
        id: 'stu_8',
        studentId: 'STU-2026-008',
        fullName: 'Zara Al-Mansoor',
        email: 'zara.almansoor@student.edu',
        phone: '+1 (555) 318-9942',
        gender: 'Female',
        dob: '2003-12-04',
        department: 'Business & Management',
        courseId: 'crs_bba',
        yearOfStudy: '3rd Year',
        address: '618 Riverfront Pkwy, Atlanta, GA',
        enrollmentDate: '2026-11-04',
        status: 'Inactive',
        profileImage: '',
        createdAt: fmt(2)
      }
    ];

    const faculty = [
      {
        id: 'fac_1',
        facultyId: 'FAC-001',
        name: 'Dr. Marcus Chen',
        email: 'marcus.chen@learnova.edu',
        phone: '+1 (555) 201-4401',
        department: 'Computer Science',
        designation: 'Associate Professor',
        assignedCourseIds: ['crs_cs', 'crs_ai'],
        createdAt: fmt(60)
      },
      {
        id: 'fac_2',
        facultyId: 'FAC-002',
        name: 'Prof. Claire Bennett',
        email: 'claire.bennett@learnova.edu',
        phone: '+1 (555) 201-4402',
        department: 'Business & Management',
        designation: 'Senior Lecturer',
        assignedCourseIds: ['crs_bba'],
        createdAt: fmt(55)
      },
      {
        id: 'fac_3',
        facultyId: 'FAC-003',
        name: 'Dr. Vikram Rao',
        email: 'vikram.rao@learnova.edu',
        phone: '+1 (555) 201-4403',
        department: 'Electrical Engineering',
        designation: 'Professor & Chair',
        assignedCourseIds: ['crs_ece'],
        createdAt: fmt(50)
      },
      {
        id: 'fac_4',
        facultyId: 'FAC-004',
        name: 'Dr. Hannah Morales',
        email: 'hannah.morales@learnova.edu',
        phone: '+1 (555) 201-4404',
        department: 'Mathematics & Data',
        designation: 'Assistant Professor',
        assignedCourseIds: ['crs_ds', 'crs_ai'],
        createdAt: fmt(45)
      }
    ];

    const subjects = [
      { id: 'sub_1', code: 'CS201', name: 'Data Structures & Algorithms', courseId: 'crs_cs', maxMarks: 100, passMarks: 40 },
      { id: 'sub_2', code: 'CS204', name: 'Database Management Systems', courseId: 'crs_cs', maxMarks: 100, passMarks: 40 },
      { id: 'sub_3', code: 'AI301', name: 'Machine Learning Foundations', courseId: 'crs_ai', maxMarks: 100, passMarks: 40 },
      { id: 'sub_4', code: 'AI305', name: 'Deep Neural Architectures', courseId: 'crs_ai', maxMarks: 100, passMarks: 40 },
      { id: 'sub_5', code: 'FIN102', name: 'Corporate Financial Modeling', courseId: 'crs_bba', maxMarks: 100, passMarks: 40 },
      { id: 'sub_6', code: 'ECE210', name: 'Embedded Microcontrollers', courseId: 'crs_ece', maxMarks: 100, passMarks: 40 },
      { id: 'sub_7', code: 'DS401', name: 'Applied Statistical Inference', courseId: 'crs_ds', maxMarks: 100, passMarks: 40 }
    ];

    const attendance = [
      { id: 'att_1', studentId: 'stu_1', courseId: 'crs_cs', date: fmt(4), status: 'Present', remarks: '', updatedAt: fmt(4) },
      { id: 'att_2', studentId: 'stu_6', courseId: 'crs_cs', date: fmt(4), status: 'Present', remarks: '', updatedAt: fmt(4) },
      { id: 'att_3', studentId: 'stu_1', courseId: 'crs_cs', date: fmt(2), status: 'Present', remarks: '', updatedAt: fmt(2) },
      { id: 'att_4', studentId: 'stu_6', courseId: 'crs_cs', date: fmt(2), status: 'Late', remarks: 'Traffic delay', updatedAt: fmt(2) },
      { id: 'att_5', studentId: 'stu_2', courseId: 'crs_ai', date: fmt(3), status: 'Present', remarks: '', updatedAt: fmt(3) },
      { id: 'att_6', studentId: 'stu_7', courseId: 'crs_ai', date: fmt(3), status: 'Present', remarks: '', updatedAt: fmt(3) },
      { id: 'att_7', studentId: 'stu_2', courseId: 'crs_ai', date: fmt(1), status: 'Present', remarks: '', updatedAt: fmt(1) },
      { id: 'att_8', studentId: 'stu_7', courseId: 'crs_ai', date: fmt(1), status: 'Absent', remarks: 'Medical leave', updatedAt: fmt(1) },
      { id: 'att_9', studentId: 'stu_3', courseId: 'crs_bba', date: fmt(2), status: 'Present', remarks: '', updatedAt: fmt(2) },
      { id: 'att_10', studentId: 'stu_8', courseId: 'crs_bba', date: fmt(2), status: 'Absent', remarks: 'Uninformed', updatedAt: fmt(2) },
      { id: 'att_11', studentId: 'stu_4', courseId: 'crs_ds', date: fmt(1), status: 'Present', remarks: '', updatedAt: fmt(1) },
      { id: 'att_12', studentId: 'stu_5', courseId: 'crs_ece', date: fmt(1), status: 'Late', remarks: 'Lab setup', updatedAt: fmt(1) }
    ];

    const results = [
      { id: 'res_1', studentId: 'stu_1', courseId: 'crs_cs', subjectId: 'sub_1', marksObtained: 92, maxMarks: 100, percentage: 92, grade: 'A+', status: 'Pass', examDate: fmt(12), term: 'Midterm 2026', updatedAt: fmt(12) },
      { id: 'res_2', studentId: 'stu_1', courseId: 'crs_cs', subjectId: 'sub_2', marksObtained: 84, maxMarks: 100, percentage: 84, grade: 'A', status: 'Pass', examDate: fmt(10), term: 'Midterm 2026', updatedAt: fmt(10) },
      { id: 'res_3', studentId: 'stu_6', courseId: 'crs_cs', subjectId: 'sub_1', marksObtained: 78, maxMarks: 100, percentage: 78, grade: 'B', status: 'Pass', examDate: fmt(12), term: 'Midterm 2026', updatedAt: fmt(12) },
      { id: 'res_4', studentId: 'stu_2', courseId: 'crs_ai', subjectId: 'sub_3', marksObtained: 95, maxMarks: 100, percentage: 95, grade: 'A+', status: 'Pass', examDate: fmt(8), term: 'Midterm 2026', updatedAt: fmt(8) },
      { id: 'res_5', studentId: 'stu_7', courseId: 'crs_ai', subjectId: 'sub_3', marksObtained: 66, maxMarks: 100, percentage: 66, grade: 'C', status: 'Pass', examDate: fmt(8), term: 'Midterm 2026', updatedAt: fmt(8) },
      { id: 'res_6', studentId: 'stu_3', courseId: 'crs_bba', subjectId: 'sub_5', marksObtained: 74, maxMarks: 100, percentage: 74, grade: 'B', status: 'Pass', examDate: fmt(7), term: 'Midterm 2026', updatedAt: fmt(7) },
      { id: 'res_7', studentId: 'stu_8', courseId: 'crs_bba', subjectId: 'sub_5', marksObtained: 34, maxMarks: 100, percentage: 34, grade: 'F', status: 'Fail', examDate: fmt(7), term: 'Midterm 2026', updatedAt: fmt(7) },
      { id: 'res_8', studentId: 'stu_4', courseId: 'crs_ds', subjectId: 'sub_7', marksObtained: 89, maxMarks: 100, percentage: 89, grade: 'A', status: 'Pass', examDate: fmt(5), term: 'Midterm 2026', updatedAt: fmt(5) }
    ];

    const timetable = [
      { id: 'tt_1', courseId: 'crs_cs', subjectName: 'Data Structures & Algorithms', facultyName: 'Dr. Marcus Chen', day: 'Monday', startTime: '09:00', endTime: '10:30', classroom: 'Lab 204' },
      { id: 'tt_2', courseId: 'crs_ai', subjectName: 'Machine Learning Foundations', facultyName: 'Dr. Hannah Morales', day: 'Monday', startTime: '11:00', endTime: '12:30', classroom: 'Room 301' },
      { id: 'tt_3', courseId: 'crs_bba', subjectName: 'Corporate Financial Modeling', facultyName: 'Prof. Claire Bennett', day: 'Tuesday', startTime: '09:30', endTime: '11:00', classroom: 'Hall B-12' },
      { id: 'tt_4', courseId: 'crs_cs', subjectName: 'Database Management Systems', facultyName: 'Dr. Marcus Chen', day: 'Wednesday', startTime: '10:00', endTime: '11:30', classroom: 'Lab 108' },
      { id: 'tt_5', courseId: 'crs_ece', subjectName: 'Embedded Microcontrollers', facultyName: 'Dr. Vikram Rao', day: 'Thursday', startTime: '13:30', endTime: '15:00', classroom: 'ECE Lab 1' },
      { id: 'tt_6', courseId: 'crs_ds', subjectName: 'Applied Statistical Inference', facultyName: 'Dr. Hannah Morales', day: 'Friday', startTime: '09:00', endTime: '10:30', classroom: 'Room 405' },
      { id: 'tt_7', courseId: 'crs_ai', subjectName: 'Deep Neural Architectures', facultyName: 'Dr. Marcus Chen', day: 'Saturday', startTime: '10:00', endTime: '11:30', classroom: 'AI Studio' }
    ];

    const nowIso = new Date().toISOString();
    const notifications = [
      {
        id: 'notif_1',
        title: 'New student enrolled',
        message: 'Ethan Brooks joined B.Tech Artificial Intelligence.',
        type: 'student',
        link: 'students.html',
        read: false,
        createdAt: nowIso
      },
      {
        id: 'notif_2',
        title: 'Attendance updated',
        message: 'Attendance marked for B.Tech Artificial Intelligence.',
        type: 'attendance',
        link: 'attendance.html',
        read: false,
        createdAt: nowIso
      },
      {
        id: 'notif_3',
        title: 'Midterm results published',
        message: 'Applied Statistical Inference marks have been recorded.',
        type: 'results',
        link: 'results.html',
        read: true,
        createdAt: nowIso
      }
    ];

    const activities = [
      {
        id: 'act_1',
        title: 'Student Enrolled',
        description: 'Ethan Brooks (STU-2026-007) enrolled in B.Tech Artificial Intelligence.',
        icon: 'bi-person-plus',
        tone: 'primary',
        createdAt: nowIso
      },
      {
        id: 'act_2',
        title: 'Attendance Recorded',
        description: 'Daily attendance saved for M.Sc. Data Science and B.E. Electronics.',
        icon: 'bi-calendar-check',
        tone: 'success',
        createdAt: nowIso
      },
      {
        id: 'act_3',
        title: 'Marks Published',
        description: 'Midterm 2026 grades updated for 8 student assessments.',
        icon: 'bi-award',
        tone: 'info',
        createdAt: nowIso
      },
      {
        id: 'act_4',
        title: 'Timetable Configured',
        description: 'Weekly class schedule verified across 5 active programs.',
        icon: 'bi-clock-history',
        tone: 'warning',
        createdAt: nowIso
      }
    ];

    return {
      settings: JSON.parse(JSON.stringify(DEFAULT_SETTINGS)),
      courses,
      students,
      faculty,
      subjects,
      attendance,
      results,
      timetable,
      notifications,
      activities
    };
  }

  function init() {
    migrateLegacyStorage();
    if (!localStorage.getItem(STORAGE_KEYS.INIT)) {
      seedDemoData();
    } else {
      // Ensure settings object always has required defaults
      const currentSettings = readJSON(STORAGE_KEYS.SETTINGS, {});
      writeJSON(STORAGE_KEYS.SETTINGS, Object.assign({}, DEFAULT_SETTINGS, currentSettings));
    }
  }

  function seedDemoData() {
    const demo = buildDemoData();
    writeJSON(STORAGE_KEYS.SETTINGS, demo.settings);
    writeJSON(STORAGE_KEYS.COURSES, demo.courses);
    writeJSON(STORAGE_KEYS.STUDENTS, demo.students);
    writeJSON(STORAGE_KEYS.FACULTY, demo.faculty);
    writeJSON(STORAGE_KEYS.SUBJECTS, demo.subjects);
    writeJSON(STORAGE_KEYS.ATTENDANCE, demo.attendance);
    writeJSON(STORAGE_KEYS.RESULTS, demo.results);
    writeJSON(STORAGE_KEYS.TIMETABLE, demo.timetable);
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, demo.notifications);
    writeJSON(STORAGE_KEYS.ACTIVITIES, demo.activities);
    writeJSON(STORAGE_KEYS.SMART_DISMISSED, []);
    localStorage.setItem(STORAGE_KEYS.INIT, '1');
    syncSmartNotifications();
  }

  function clearDemoData() {
    writeJSON(STORAGE_KEYS.COURSES, []);
    writeJSON(STORAGE_KEYS.STUDENTS, []);
    writeJSON(STORAGE_KEYS.FACULTY, []);
    writeJSON(STORAGE_KEYS.SUBJECTS, []);
    writeJSON(STORAGE_KEYS.ATTENDANCE, []);
    writeJSON(STORAGE_KEYS.RESULTS, []);
    writeJSON(STORAGE_KEYS.TIMETABLE, []);
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, []);
    writeJSON(STORAGE_KEYS.ACTIVITIES, []);
    writeJSON(STORAGE_KEYS.SMART_DISMISSED, []);
    localStorage.setItem(STORAGE_KEYS.INIT, '1');
  }

  // Settings
  function getSettings() {
    const saved = readJSON(STORAGE_KEYS.SETTINGS, {});
    return Object.assign({}, DEFAULT_SETTINGS, saved);
  }

  function saveSettings(partial) {
    const merged = Object.assign({}, getSettings(), partial);
    writeJSON(STORAGE_KEYS.SETTINGS, merged);
    return merged;
  }

  // Notifications & Activities
  function getNotifications() {
    return readJSON(STORAGE_KEYS.NOTIFICATIONS, []);
  }

  function getUnreadNotificationCount() {
    return getNotifications().filter((n) => !n.read).length;
  }

  function addNotification(title, message, type = 'info', link = 'dashboard.html', dedupeKey = '') {
    const list = getNotifications();
    if (dedupeKey && list.some((n) => n.dedupeKey === dedupeKey)) {
      return null;
    }
    const entry = {
      id: uid('notif'),
      title,
      message,
      type,
      link,
      dedupeKey: dedupeKey || '',
      read: false,
      createdAt: new Date().toISOString()
    };
    list.unshift(entry);
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, list.slice(0, 60));
    return entry;
  }

  function markAllNotificationsRead() {
    const list = getNotifications().map((n) => Object.assign({}, n, { read: true }));
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, list);
  }

  function markNotificationRead(id) {
    const list = getNotifications().map((n) => (n.id === id ? Object.assign({}, n, { read: true }) : n));
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, list);
  }

  function deleteNotification(id) {
    const list = getNotifications();
    const target = list.find((n) => n.id === id);
    if (target?.dedupeKey) {
      const dismissed = readJSON(STORAGE_KEYS.SMART_DISMISSED, []);
      if (!dismissed.includes(target.dedupeKey)) {
        dismissed.push(target.dedupeKey);
        writeJSON(STORAGE_KEYS.SMART_DISMISSED, dismissed);
      }
    }
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, list.filter((n) => n.id !== id));
  }

  function clearNotifications() {
    const list = getNotifications();
    const dismissed = new Set(readJSON(STORAGE_KEYS.SMART_DISMISSED, []));
    list.forEach((n) => {
      if (n.dedupeKey) dismissed.add(n.dedupeKey);
    });
    writeJSON(STORAGE_KEYS.SMART_DISMISSED, Array.from(dismissed));
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, []);
  }

  function syncSmartNotifications(ignoreDismissed = false) {
    const students = getStudents();
    const courses = getCourses();
    const subjects = getSubjects();
    const attendance = getAttendance();
    const results = getResults();
    const timetable = getTimetable();
    if (!students.length && !courses.length) return 0;

    if (ignoreDismissed) {
      writeJSON(STORAGE_KEYS.SMART_DISMISSED, []);
    }
    const dismissed = new Set(readJSON(STORAGE_KEYS.SMART_DISMISSED, []));
    const existingKeys = new Set(getNotifications().map((n) => n.dedupeKey).filter(Boolean));
    let added = 0;

    const pushSmart = (dedupeKey, title, message, type, link) => {
      if (dismissed.has(dedupeKey) || existingKeys.has(dedupeKey)) return;
      const created = addNotification(title, message, type, link, dedupeKey);
      if (created) {
        existingKeys.add(dedupeKey);
        added++;
      }
    };

    // 1. Low Attendance Alerts (< 75% among students with recorded attendance)
    students.forEach((s) => {
      const rate = getStudentAttendanceRate(s.id);
      if (rate !== null && rate < 75) {
        pushSmart(
          `smart_low_att_${s.id}`,
          'Low Attendance Alert',
          `${s.fullName} (${s.studentId}) is at ${rate}% attendance (below 75% threshold).`,
          'low_attendance',
          `students.html?view=${encodeURIComponent(s.id)}`
        );
      }
    });

    // 2. Pending Marks Entry (active students missing marks for course subjects)
    const resultKeySet = new Set(results.map((r) => `${r.studentId}::${r.subjectId}`));
    courses.forEach((c) => {
      const activeCourseStudents = students.filter((s) => s.courseId === c.id && s.status === 'Active');
      const courseSubjects = subjects.filter((sub) => sub.courseId === c.id);
      if (!activeCourseStudents.length || !courseSubjects.length) return;
      let missingPairs = 0;
      activeCourseStudents.forEach((s) => {
        courseSubjects.forEach((sub) => {
          if (!resultKeySet.has(`${s.id}::${sub.id}`)) missingPairs++;
        });
      });
      if (missingPairs > 0) {
        pushSmart(
          `smart_pending_marks_${c.id}`,
          'Pending Marks Entry',
          `${c.code}: ${missingPairs} student-subject assessment${missingPairs === 1 ? '' : 's'} still pending marks.`,
          'pending_marks',
          'results.html'
        );
      }
    });

    // 3. Upcoming Examination Reminders
    const todayStr = new Date().toISOString().slice(0, 10);
    const in14Days = new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10);
    const upcomingResults = results.filter((r) => r.examDate && r.examDate >= todayStr && r.examDate <= in14Days);
    if (upcomingResults.length > 0) {
      const nextDate = upcomingResults.map((r) => r.examDate).sort()[0];
      pushSmart(
        `smart_exam_upcoming_${nextDate}`,
        'Upcoming Examination Reminder',
        `${upcomingResults.length} examination record(s) scheduled starting ${nextDate}.`,
        'exam',
        'results.html'
      );
    } else if (subjects.length > 0) {
      pushSmart(
        'smart_exam_term_reminder',
        'Examination Schedule Reminder',
        `Verify midterm & final assessment schedules across ${subjects.length} active subjects.`,
        'exam',
        'results.html'
      );
    }

    // 4. Academic Reminders (e.g., courses without timetable slots or missing attendance)
    const scheduledCourseIds = new Set(timetable.map((t) => t.courseId));
    courses.forEach((c) => {
      if (!scheduledCourseIds.has(c.id)) {
        pushSmart(
          `smart_reminder_tt_${c.id}`,
          'Timetable Reminder',
          `${c.name} (${c.code}) has no class slots scheduled yet.`,
          'reminder',
          'timetable.html'
        );
      }
    });

    const recordedStudentIds = new Set(attendance.map((a) => a.studentId));
    const missingAttCount = students.filter((s) => s.status === 'Active' && !recordedStudentIds.has(s.id)).length;
    if (missingAttCount > 0) {
      pushSmart(
        'smart_reminder_missing_att',
        'Academic Reminder',
        `${missingAttCount} active student${missingAttCount === 1 ? '' : 's'} have no attendance logs yet.`,
        'reminder',
        'attendance.html'
      );
    }

    return added;
  }

  function getActivities() {
    return readJSON(STORAGE_KEYS.ACTIVITIES, []);
  }

  function logActivity(title, description, icon = 'bi-lightning', tone = 'primary') {
    const list = getActivities();
    list.unshift({
      id: uid('act'),
      title,
      description,
      icon,
      tone,
      createdAt: new Date().toISOString()
    });
    writeJSON(STORAGE_KEYS.ACTIVITIES, list.slice(0, 30));
  }

  // Courses
  function getCourses() {
    const courses = readJSON(STORAGE_KEYS.COURSES, []);
    const students = readJSON(STORAGE_KEYS.STUDENTS, []);
    return courses.map((course) => ({
      ...course,
      enrolledStudents: students.filter((s) => s.courseId === course.id).length
    }));
  }

  function saveCourse(courseData) {
    const courses = readJSON(STORAGE_KEYS.COURSES, []);
    const isEdit = Boolean(courseData.id);
    if (isEdit) {
      const idx = courses.findIndex((c) => c.id === courseData.id);
      if (idx === -1) return null;
      courses[idx] = { ...courses[idx], ...courseData };
      writeJSON(STORAGE_KEYS.COURSES, courses);
      logActivity('Course Updated', `${courses[idx].name} (${courses[idx].code}) details updated.`, 'bi-book', 'info');
      addNotification('Course updated', `${courses[idx].name} has been updated.`, 'course', 'courses.html');
      return courses[idx];
    }
    const created = {
      ...courseData,
      id: uid('crs'),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    courses.unshift(created);
    writeJSON(STORAGE_KEYS.COURSES, courses);
    logActivity('New Course Created', `${created.name} (${created.code}) added to ${created.department}.`, 'bi-journal-plus', 'success');
    addNotification('New course created', `${created.name} (${created.code}) is now open.`, 'course', 'courses.html');
    return created;
  }

  function deleteCourse(id) {
    const courses = readJSON(STORAGE_KEYS.COURSES, []);
    const target = courses.find((c) => c.id === id);
    if (!target) return false;
    writeJSON(STORAGE_KEYS.COURSES, courses.filter((c) => c.id !== id));
    logActivity('Course Removed', `${target.name} (${target.code}) was removed.`, 'bi-trash', 'danger');
    return true;
  }

  // Students
  function getStudents() {
    return readJSON(STORAGE_KEYS.STUDENTS, []);
  }

  function generateNextStudentId() {
    const students = getStudents();
    const year = new Date().getFullYear();
    let maxNum = 0;
    students.forEach((s) => {
      const match = String(s.studentId || '').match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
    return `STU-${year}-${String(maxNum + 1).padStart(3, '0')}`;
  }

  function saveStudent(studentData) {
    const students = getStudents();
    const isEdit = Boolean(studentData.id);
    if (isEdit) {
      const idx = students.findIndex((s) => s.id === studentData.id);
      if (idx === -1) return null;
      students[idx] = { ...students[idx], ...studentData };
      writeJSON(STORAGE_KEYS.STUDENTS, students);
      logActivity('Student Updated', `${students[idx].fullName} (${students[idx].studentId}) profile updated.`, 'bi-person-check', 'info');
      addNotification('Student profile updated', `${students[idx].fullName} record saved.`, 'student', 'students.html');
      return students[idx];
    }
    const created = {
      ...studentData,
      id: uid('stu'),
      studentId: studentData.studentId || generateNextStudentId(),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    students.unshift(created);
    writeJSON(STORAGE_KEYS.STUDENTS, students);
    logActivity('New Student Added', `${created.fullName} (${created.studentId}) enrolled.`, 'bi-person-plus', 'primary');
    addNotification('New student added', `${created.fullName} (${created.studentId}) has been enrolled.`, 'student', 'students.html');
    return created;
  }

  function deleteStudent(id) {
    const students = getStudents();
    const target = students.find((s) => s.id === id);
    if (!target) return false;
    writeJSON(STORAGE_KEYS.STUDENTS, students.filter((s) => s.id !== id));
    // Clean up dependent attendance and results so statistics remain consistent
    writeJSON(STORAGE_KEYS.ATTENDANCE, getAttendance().filter((a) => a.studentId !== id));
    writeJSON(STORAGE_KEYS.RESULTS, getResults().filter((r) => r.studentId !== id));
    logActivity('Student Deleted', `${target.fullName} (${target.studentId}) was removed.`, 'bi-person-dash', 'danger');
    return true;
  }

  // Faculty
  function getFaculty() {
    return readJSON(STORAGE_KEYS.FACULTY, []);
  }

  function generateNextFacultyId() {
    const list = getFaculty();
    let maxNum = 0;
    list.forEach((f) => {
      const match = String(f.facultyId || '').match(/(\d+)$/);
      if (match) {
        const num = parseInt(match[1], 10);
        if (num > maxNum) maxNum = num;
      }
    });
    return `FAC-${String(maxNum + 1).padStart(3, '0')}`;
  }

  function saveFaculty(facultyData) {
    const list = getFaculty();
    const isEdit = Boolean(facultyData.id);
    if (isEdit) {
      const idx = list.findIndex((f) => f.id === facultyData.id);
      if (idx === -1) return null;
      list[idx] = { ...list[idx], ...facultyData };
      writeJSON(STORAGE_KEYS.FACULTY, list);
      logActivity('Faculty Updated', `${list[idx].name} (${list[idx].facultyId}) details updated.`, 'bi-person-badge', 'info');
      return list[idx];
    }
    const created = {
      ...facultyData,
      id: uid('fac'),
      facultyId: facultyData.facultyId || generateNextFacultyId(),
      createdAt: new Date().toISOString().slice(0, 10)
    };
    list.unshift(created);
    writeJSON(STORAGE_KEYS.FACULTY, list);
    logActivity('Faculty Added', `${created.name} joined ${created.department}.`, 'bi-person-plus', 'success');
    addNotification('New faculty member', `${created.name} added to ${created.department}.`, 'faculty', 'faculty.html');
    return created;
  }

  function deleteFaculty(id) {
    const list = getFaculty();
    const target = list.find((f) => f.id === id);
    if (!target) return false;
    writeJSON(STORAGE_KEYS.FACULTY, list.filter((f) => f.id !== id));
    logActivity('Faculty Removed', `${target.name} (${target.facultyId}) removed.`, 'bi-trash', 'danger');
    return true;
  }

  // Attendance
  function getAttendance() {
    return readJSON(STORAGE_KEYS.ATTENDANCE, []);
  }

  /**
   * Saves attendance entries while preventing duplicates for the same studentId + date.
   * @param {Array<{studentId: string, courseId: string, date: string, status: string, remarks?: string}>} entries
   */
  function saveAttendanceBatch(entries) {
    const records = getAttendance();
    const now = new Date().toISOString().slice(0, 10);
    let updatedCount = 0;
    let createdCount = 0;

    entries.forEach((entry) => {
      const existingIdx = records.findIndex(
        (r) => r.studentId === entry.studentId && r.date === entry.date
      );
      if (existingIdx !== -1) {
        records[existingIdx] = {
          ...records[existingIdx],
          courseId: entry.courseId,
          status: entry.status,
          remarks: entry.remarks || '',
          updatedAt: now
        };
        updatedCount++;
      } else {
        records.unshift({
          id: uid('att'),
          studentId: entry.studentId,
          courseId: entry.courseId,
          date: entry.date,
          status: entry.status,
          remarks: entry.remarks || '',
          updatedAt: now
        });
        createdCount++;
      }
    });

    writeJSON(STORAGE_KEYS.ATTENDANCE, records);
    const total = updatedCount + createdCount;
    if (total > 0) {
      logActivity(
        'Attendance Updated',
        `Saved ${total} attendance record(s) (${createdCount} new, ${updatedCount} updated).`,
        'bi-calendar-check',
        'success'
      );
      addNotification(
        'Attendance updated',
        `Attendance saved for ${total} student(s) on ${entries[0]?.date || now}.`,
        'attendance',
        'attendance.html'
      );
    }
    return { createdCount, updatedCount };
  }

  function deleteAttendance(id) {
    const list = getAttendance();
    writeJSON(STORAGE_KEYS.ATTENDANCE, list.filter((a) => a.id !== id));
    return true;
  }

  // Subjects & Results
  function getSubjects() {
    return readJSON(STORAGE_KEYS.SUBJECTS, []);
  }

  function saveSubject(subjectData) {
    const list = getSubjects();
    if (subjectData.id) {
      const idx = list.findIndex((s) => s.id === subjectData.id);
      if (idx === -1) return null;
      list[idx] = { ...list[idx], ...subjectData };
      writeJSON(STORAGE_KEYS.SUBJECTS, list);
      return list[idx];
    }
    const created = { ...subjectData, id: uid('sub') };
    list.unshift(created);
    writeJSON(STORAGE_KEYS.SUBJECTS, list);
    logActivity('Subject Added', `${created.name} (${created.code}) created.`, 'bi-journal-bookmark', 'primary');
    return created;
  }

  function deleteSubject(id) {
    writeJSON(STORAGE_KEYS.SUBJECTS, getSubjects().filter((s) => s.id !== id));
    return true;
  }

  function calculateResultMetrics(marksObtained, maxMarks) {
    const settings = getSettings();
    const max = Number(maxMarks) || 100;
    const obtained = Math.max(0, Math.min(Number(marksObtained) || 0, max));
    const percentage = max > 0 ? Number(((obtained / max) * 100).toFixed(2)) : 0;

    const ranges = [...(settings.gradeRanges || DEFAULT_SETTINGS.gradeRanges)].sort((a, b) => b.min - a.min);
    let grade = 'F';
    for (const r of ranges) {
      if (percentage >= Number(r.min) && percentage <= Number(r.max) + 0.001) {
        grade = r.grade;
        break;
      }
    }
    const passThreshold = Number(settings.passThreshold ?? 40);
    const status = percentage >= passThreshold && grade !== 'F' ? 'Pass' : 'Fail';
    return { percentage, grade, status };
  }

  function getResults() {
    return readJSON(STORAGE_KEYS.RESULTS, []);
  }

  function saveResult(resultData) {
    const list = getResults();
    const metrics = calculateResultMetrics(resultData.marksObtained, resultData.maxMarks);
    const now = new Date().toISOString().slice(0, 10);

    if (resultData.id) {
      const idx = list.findIndex((r) => r.id === resultData.id);
      if (idx === -1) return null;
      list[idx] = {
        ...list[idx],
        ...resultData,
        ...metrics,
        updatedAt: now
      };
      writeJSON(STORAGE_KEYS.RESULTS, list);
      logActivity('Marks Updated', `Updated exam marks (${metrics.percentage}% - ${metrics.grade}).`, 'bi-award', 'info');
      addNotification('Marks updated', `Student marks updated (${metrics.grade} / ${metrics.status}).`, 'results', 'results.html');
      return list[idx];
    }

    const created = {
      ...resultData,
      ...metrics,
      id: uid('res'),
      updatedAt: now
    };
    list.unshift(created);
    writeJSON(STORAGE_KEYS.RESULTS, list);
    logActivity('Marks Recorded', `Recorded score ${created.marksObtained}/${created.maxMarks} (${metrics.grade}).`, 'bi-award', 'success');
    addNotification('Marks updated', `New exam marks entered (${metrics.percentage}%, Grade ${metrics.grade}).`, 'results', 'results.html');
    return created;
  }

  function deleteResult(id) {
    writeJSON(STORAGE_KEYS.RESULTS, getResults().filter((r) => r.id !== id));
    return true;
  }

  function recalculateAllResults() {
    const list = getResults().map((r) => {
      const metrics = calculateResultMetrics(r.marksObtained, r.maxMarks);
      return { ...r, ...metrics };
    });
    writeJSON(STORAGE_KEYS.RESULTS, list);
    return list;
  }

  // Timetable
  function getTimetable() {
    return readJSON(STORAGE_KEYS.TIMETABLE, []);
  }

  function saveTimetableEntry(entryData) {
    const list = getTimetable();
    if (entryData.id) {
      const idx = list.findIndex((t) => t.id === entryData.id);
      if (idx === -1) return null;
      list[idx] = { ...list[idx], ...entryData };
      writeJSON(STORAGE_KEYS.TIMETABLE, list);
      logActivity('Timetable Updated', `${list[idx].subjectName} on ${list[idx].day} updated.`, 'bi-calendar-week', 'info');
      addNotification('Timetable updated', `${list[idx].subjectName} (${list[idx].day}, ${list[idx].startTime}) updated.`, 'timetable', 'timetable.html');
      return list[idx];
    }
    const created = { ...entryData, id: uid('tt') };
    list.push(created);
    writeJSON(STORAGE_KEYS.TIMETABLE, list);
    logActivity('Class Scheduled', `${created.subjectName} scheduled for ${created.day} (${created.startTime}).`, 'bi-calendar-plus', 'primary');
    addNotification('Timetable updated', `New slot added: ${created.subjectName} on ${created.day} at ${created.startTime}.`, 'timetable', 'timetable.html');
    return created;
  }

  function deleteTimetableEntry(id) {
    writeJSON(STORAGE_KEYS.TIMETABLE, getTimetable().filter((t) => t.id !== id));
    return true;
  }

  // Dashboard / Aggregate Statistics
  function getDepartments() {
    const fromCourses = getCourses().map((c) => c.department);
    const fromStudents = getStudents().map((s) => s.department);
    const fromFaculty = getFaculty().map((f) => f.department);
    const defaults = [
      'Computer Science',
      'Business & Management',
      'Electrical Engineering',
      'Mathematics & Data'
    ];
    return Array.from(new Set([...defaults, ...fromCourses, ...fromStudents, ...fromFaculty].filter(Boolean))).sort();
  }

  function getStudentAttendanceRate(studentId) {
    const records = getAttendance().filter((a) => a.studentId === studentId);
    if (!records.length) return null;
    const attended = records.filter((r) => r.status === 'Present' || r.status === 'Late').length;
    return Math.round((attended / records.length) * 100);
  }

  function getDashboardStats() {
    const students = getStudents();
    const courses = getCourses();
    const attendance = getAttendance();
    const activeStudents = students.filter((s) => s.status === 'Active').length;
    const inactiveStudents = students.filter((s) => s.status !== 'Active').length;

    let avgAttendance = 0;
    if (attendance.length > 0) {
      const attended = attendance.filter((a) => a.status === 'Present' || a.status === 'Late').length;
      avgAttendance = Math.round((attended / attendance.length) * 100);
    }

    return {
      totalStudents: students.length,
      activeStudents,
      inactiveStudents,
      totalCourses: courses.length,
      avgAttendance,
      totalFaculty: getFaculty().length,
      totalAttendanceRecords: attendance.length
    };
  }

  function getPerformanceInsights() {
    const settings = getSettings();
    const passThreshold = Number(settings.passThreshold ?? 40);
    const students = getStudents();
    const courses = getCourses();
    const results = getResults();
    const attendance = getAttendance();
    const courseMap = Object.fromEntries(courses.map((c) => [c.id, c]));

    const totalResults = results.length;
    const passCount = results.filter((r) => r.status === 'Pass').length;
    const failCount = results.filter((r) => r.status === 'Fail').length;
    const passRate = totalResults > 0 ? Math.round((passCount / totalResults) * 100) : null;
    const avgScore = totalResults > 0
      ? Number((results.reduce((sum, r) => sum + Number(r.percentage || 0), 0) / totalResults).toFixed(1))
      : null;

    const gradeRanges = settings.gradeRanges || DEFAULT_SETTINGS.gradeRanges;
    const gradeDistribution = gradeRanges.map((g) => ({
      grade: g.grade,
      label: g.label,
      count: results.filter((r) => r.grade === g.grade).length
    }));

    const studentSummaries = students.map((s) => {
      const sResults = results.filter((r) => r.studentId === s.id);
      const sAtt = attendance.filter((a) => a.studentId === s.id);
      const examCount = sResults.length;
      const avgPercentage = examCount > 0
        ? Number((sResults.reduce((sum, r) => sum + Number(r.percentage || 0), 0) / examCount).toFixed(1))
        : null;
      const sPass = sResults.filter((r) => r.status === 'Pass').length;
      const sFail = sResults.filter((r) => r.status === 'Fail').length;
      const attendanceRate = sAtt.length > 0
        ? Math.round((sAtt.filter((a) => a.status === 'Present' || a.status === 'Late').length / sAtt.length) * 100)
        : null;

      return {
        student: s,
        courseName: courseMap[s.courseId]?.name || 'Unassigned',
        courseCode: courseMap[s.courseId]?.code || '—',
        examCount,
        avgPercentage,
        passCount: sPass,
        failCount: sFail,
        attendanceCount: sAtt.length,
        attendanceRate
      };
    });

    const gradedStudents = studentSummaries.filter((item) => item.examCount > 0);
    const topPerformers = [...gradedStudents]
      .sort((a, b) => b.avgPercentage - a.avgPercentage || b.examCount - a.examCount)
      .slice(0, 5);

    const lowMarksStudents = [...gradedStudents]
      .filter((item) => item.avgPercentage < Math.max(passThreshold, 60) || item.failCount > 0)
      .sort((a, b) => a.avgPercentage - b.avgPercentage);

    const lowAttendanceStudents = studentSummaries
      .filter((item) => item.attendanceCount > 0 && item.attendanceRate < 75)
      .sort((a, b) => a.attendanceRate - b.attendanceRate);

    const coursePerformance = courses.map((c) => {
      const cResults = results.filter((r) => r.courseId === c.id);
      const cAtt = attendance.filter((a) => a.courseId === c.id);
      const cAvg = cResults.length > 0
        ? Number((cResults.reduce((sum, r) => sum + Number(r.percentage || 0), 0) / cResults.length).toFixed(1))
        : null;
      const cPassRate = cResults.length > 0
        ? Math.round((cResults.filter((r) => r.status === 'Pass').length / cResults.length) * 100)
        : null;
      const cAttRate = cAtt.length > 0
        ? Math.round((cAtt.filter((a) => a.status === 'Present' || a.status === 'Late').length / cAtt.length) * 100)
        : null;
      return {
        courseId: c.id,
        code: c.code,
        name: c.name,
        gradedCount: cResults.length,
        avgPercentage: cAvg,
        passRate: cPassRate,
        attendanceRate: cAttRate
      };
    });

    // Performance trend across exam dates
    const byDate = {};
    results.forEach((r) => {
      const key = r.examDate || r.updatedAt || 'Undated';
      if (!byDate[key]) byDate[key] = [];
      byDate[key].push(Number(r.percentage || 0));
    });
    const performanceTrend = Object.keys(byDate)
      .sort()
      .map((date) => {
        const scores = byDate[date];
        const avg = Number((scores.reduce((s, v) => s + v, 0) / scores.length).toFixed(1));
        return { date, avgPercentage: avg, count: scores.length };
      });

    return {
      totalResults,
      passCount,
      failCount,
      passRate,
      avgScore,
      passThreshold,
      gradeDistribution,
      studentSummaries,
      topPerformers,
      lowMarksStudents,
      lowAttendanceStudents,
      ungradedStudentsCount: studentSummaries.filter((item) => item.examCount === 0).length,
      noAttendanceStudentsCount: studentSummaries.filter((item) => item.attendanceCount === 0).length,
      coursePerformance,
      performanceTrend
    };
  }

  // Export & Import JSON
  function exportAllData() {
    return {
      app: 'Learnova',
      version: 2,
      exportedAt: new Date().toISOString(),
      data: {
        settings: getSettings(),
        courses: readJSON(STORAGE_KEYS.COURSES, []),
        students: getStudents(),
        faculty: getFaculty(),
        subjects: getSubjects(),
        attendance: getAttendance(),
        results: getResults(),
        timetable: getTimetable(),
        notifications: getNotifications(),
        activities: getActivities(),
        smartDismissed: readJSON(STORAGE_KEYS.SMART_DISMISSED, [])
      }
    };
  }

  function importAllData(payload) {
    if (!payload || typeof payload !== 'object' || !payload.data) {
      throw new Error('Invalid Learnova JSON backup file.');
    }
    const d = payload.data;
    const requiredArrays = ['courses', 'students', 'faculty', 'subjects', 'attendance', 'results', 'timetable'];
    for (const key of requiredArrays) {
      if (!Array.isArray(d[key])) {
        throw new Error(`Missing or invalid "${key}" array in backup file.`);
      }
    }
    writeJSON(STORAGE_KEYS.SETTINGS, Object.assign({}, DEFAULT_SETTINGS, d.settings || {}));
    writeJSON(STORAGE_KEYS.COURSES, d.courses);
    writeJSON(STORAGE_KEYS.STUDENTS, d.students);
    writeJSON(STORAGE_KEYS.FACULTY, d.faculty);
    writeJSON(STORAGE_KEYS.SUBJECTS, d.subjects);
    writeJSON(STORAGE_KEYS.ATTENDANCE, d.attendance);
    writeJSON(STORAGE_KEYS.RESULTS, d.results);
    writeJSON(STORAGE_KEYS.TIMETABLE, d.timetable);
    writeJSON(STORAGE_KEYS.NOTIFICATIONS, Array.isArray(d.notifications) ? d.notifications : []);
    writeJSON(STORAGE_KEYS.ACTIVITIES, Array.isArray(d.activities) ? d.activities : []);
    writeJSON(STORAGE_KEYS.SMART_DISMISSED, Array.isArray(d.smartDismissed) ? d.smartDismissed : []);
    localStorage.setItem(STORAGE_KEYS.INIT, '1');
    recalculateAllResults();
    logActivity('Data Imported', 'Workspace data restored from JSON backup.', 'bi-upload', 'info');
    return true;
  }

  init();
  syncSmartNotifications();

  global.EduStorage = {
    DEFAULT_SETTINGS,
    init,
    seedDemoData,
    clearDemoData,
    getSettings,
    saveSettings,
    getNotifications,
    getUnreadNotificationCount,
    addNotification,
    markAllNotificationsRead,
    markNotificationRead,
    deleteNotification,
    clearNotifications,
    syncSmartNotifications,
    getActivities,
    logActivity,
    getCourses,
    saveCourse,
    deleteCourse,
    getStudents,
    generateNextStudentId,
    saveStudent,
    deleteStudent,
    getFaculty,
    generateNextFacultyId,
    saveFaculty,
    deleteFaculty,
    getAttendance,
    saveAttendanceBatch,
    deleteAttendance,
    getSubjects,
    saveSubject,
    deleteSubject,
    calculateResultMetrics,
    getResults,
    saveResult,
    deleteResult,
    recalculateAllResults,
    getTimetable,
    saveTimetableEntry,
    deleteTimetableEntry,
    getDepartments,
    getStudentAttendanceRate,
    getDashboardStats,
    getPerformanceInsights,
    exportAllData,
    importAllData
  };
})(window);
