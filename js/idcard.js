/**
 * Learnova - Student ID Card Generator (Preview, Print & High-DPI PNG Download)
 */
(function (global) {
  'use strict';

  function buildQrPayload(student, course, settings) {
    return JSON.stringify({
      id: student.studentId,
      name: student.fullName,
      dept: student.department,
      course: course ? `${course.code} - ${course.name}` : 'Unassigned',
      year: settings.academicYear,
      inst: settings.institutionName
    });
  }

  function drawQrToCanvas(text, size = 148) {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, size, size);

    if (typeof global.qrcode === 'function') {
      try {
        const qr = global.qrcode(0, 'M');
        qr.addData(text);
        qr.make();
        const count = qr.getModuleCount();
        const quiet = 2;
        const cell = size / (count + quiet * 2);
        ctx.fillStyle = '#0f172a';
        for (let r = 0; r < count; r++) {
          for (let c = 0; c < count; c++) {
            if (qr.isDark(r, c)) {
              ctx.fillRect(
                Math.floor((c + quiet) * cell),
                Math.floor((r + quiet) * cell),
                Math.ceil(cell),
                Math.ceil(cell)
              );
            }
          }
        }
        return canvas;
      } catch (err) {
        console.warn('QR library fallback triggered:', err);
      }
    }

    // Deterministic offline fallback matrix with finder patterns
    const grid = 21;
    const quiet = 2;
    const cell = size / (grid + quiet * 2);
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }

    const drawFinder = (sr, sc) => {
      for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
          const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
          const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
          if (isBorder || isCenter) {
            ctx.fillRect(
              Math.floor((sc + c + quiet) * cell),
              Math.floor((sr + r + quiet) * cell),
              Math.ceil(cell),
              Math.ceil(cell)
            );
          }
        }
      }
    };

    ctx.fillStyle = '#0f172a';
    drawFinder(0, 0);
    drawFinder(0, grid - 7);
    drawFinder(grid - 7, 0);

    for (let r = 0; r < grid; r++) {
      for (let c = 0; c < grid; c++) {
        const inFinder =
          (r < 8 && c < 8) ||
          (r < 8 && c >= grid - 8) ||
          (r >= grid - 8 && c < 8);
        if (inFinder) continue;
        hash ^= (r * 31 + c * 17);
        hash = Math.imul(hash, 16777619);
        if ((hash >>> 0) % 2 === 0) {
          ctx.fillRect(
            Math.floor((c + quiet) * cell),
            Math.floor((r + quiet) * cell),
            Math.ceil(cell),
            Math.ceil(cell)
          );
        }
      }
    }
    return canvas;
  }

  function renderPreview(containerEl, studentId) {
    if (!containerEl) return null;
    const student = EduStorage.getStudents().find((s) => s.id === studentId);
    if (!student) {
      containerEl.innerHTML = EduApp.renderEmptyState(
        'bi-person-badge',
        'No student selected',
        'Select a student to preview and generate their official ID card.'
      );
      return null;
    }

    const settings = EduStorage.getSettings();
    const course = EduStorage.getCourses().find((c) => c.id === student.courseId);
    const qrPayload = buildQrPayload(student, course, settings);
    const qrCanvas = drawQrToCanvas(qrPayload, 148);
    const initials = EduApp.getInitials(student.fullName);

    const photoHtml = student.profileImage
      ? `<img src="${EduApp.escapeHtml(student.profileImage)}" alt="${EduApp.escapeHtml(student.fullName)}">`
      : `<span>${EduApp.escapeHtml(initials)}</span>`;

    containerEl.innerHTML = `
      <div class="edu-id-card" id="printableStudentIdCard">
        <div class="edu-id-card-header">
          <div class="edu-id-card-brand">
            <img src="assets/images/logo.svg?v=20261208d" alt="Learnova Logo">
            <div class="min-width-0">
              <div class="fw-bold small text-truncate">${EduApp.escapeHtml(settings.institutionName)}</div>
              <div style="font-size:0.68rem;opacity:0.88;">OFFICIAL STUDENT IDENTITY CARD</div>
            </div>
          </div>
          <span class="badge bg-white text-primary fw-semibold" style="font-size:0.7rem;">
            ${EduApp.escapeHtml(settings.academicYear)}
          </span>
        </div>

        <div class="edu-id-card-body">
          <div class="edu-id-photo-box">${photoHtml}</div>
          <div class="min-width-0">
            <div class="fw-bold fs-6 text-truncate" style="color:#1E293B;">${EduApp.escapeHtml(student.fullName)}</div>
            <div class="fw-semibold small" style="color:#2563EB;">${EduApp.escapeHtml(student.studentId)}</div>

            <div class="edu-id-meta-row">
              <div>
                <div class="edu-id-meta-label">Department</div>
                <div class="edu-id-meta-value text-truncate">${EduApp.escapeHtml(student.department)}</div>
              </div>
              <div>
                <div class="edu-id-meta-label">Year</div>
                <div class="edu-id-meta-value">${EduApp.escapeHtml(student.yearOfStudy)}</div>
              </div>
              <div style="grid-column: 1 / -1;">
                <div class="edu-id-meta-label">Course / Program</div>
                <div class="edu-id-meta-value">${EduApp.escapeHtml(course ? `${course.code} — ${course.name}` : 'Unassigned')}</div>
              </div>
            </div>
          </div>
        </div>

        <div class="edu-id-card-footer">
          <div class="min-width-0">
            <div class="edu-id-meta-label">Academic Session</div>
            <div class="edu-id-meta-value mb-1">${EduApp.escapeHtml(settings.academicYear)}</div>
            <div style="font-size:0.7rem;color:#64748b;">
              Status: <strong style="color:${student.status === 'Active' ? '#059669' : '#d97706'};">${EduApp.escapeHtml(student.status)}</strong>
              &bull; Scan QR to verify
            </div>
          </div>
          <div class="edu-id-qr-box" id="idCardQrMount"></div>
        </div>
      </div>`;

    const qrMount = containerEl.querySelector('#idCardQrMount');
    if (qrMount) {
      qrMount.appendChild(qrCanvas);
    }

    return { student, course, settings, qrCanvas };
  }

  function loadImage(src) {
    return new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || '').split(' ');
    let line = '';
    let curY = y;
    for (let n = 0; n < words.length; n++) {
      const testLine = line + words[n] + ' ';
      if (ctx.measureText(testLine).width > maxWidth && n > 0) {
        ctx.fillText(line.trim(), x, curY);
        line = words[n] + ' ';
        curY += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line.trim()) ctx.fillText(line.trim(), x, curY);
  }

  async function downloadPng(studentId) {
    const student = EduStorage.getStudents().find((s) => s.id === studentId);
    if (!student) {
      EduApp.showToast('Please select a student first.', 'warning');
      return;
    }

    const settings = EduStorage.getSettings();
    const course = EduStorage.getCourses().find((c) => c.id === student.courseId);
    const qrPayload = buildQrPayload(student, course, settings);
    const qrCanvas = drawQrToCanvas(qrPayload, 160);

    const W = 880;
    const H = 540;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');

    // Card background
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 0, 0, W, H, 28);
    ctx.fill();

    // Header band (Learnova Blue -> Violet gradient)
    ctx.save();
    drawRoundedRect(ctx, 0, 0, W, 118, 28);
    ctx.clip();
    const headerGrad = ctx.createLinearGradient(0, 0, W, 118);
    headerGrad.addColorStop(0, '#1E3A8A');
    headerGrad.addColorStop(0.55, '#4F46E5');
    headerGrad.addColorStop(1, '#5B21B6');
    ctx.fillStyle = headerGrad;
    ctx.fillRect(0, 0, W, 118);
    ctx.restore();
    ctx.fillStyle = '#4F46E5';
    ctx.fillRect(0, 113, W, 5);

    // Logo badge
    const logoImg = await loadImage('assets/images/logo.svg?v=20261208d');
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 34, 26, 66, 66, 14);
    ctx.fill();
    if (logoImg) {
      ctx.drawImage(logoImg, 40, 32, 54, 54);
    }

    // Institution & subtitle
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px Inter, Segoe UI, sans-serif';
    ctx.fillText(settings.institutionName, 118, 56, 520);
    ctx.fillStyle = '#e0e7ff';
    ctx.font = '600 15px Inter, Segoe UI, sans-serif';
    ctx.fillText('OFFICIAL STUDENT IDENTITY CARD', 118, 84);

    // Academic year pill
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, W - 190, 38, 156, 42, 12);
    ctx.fill();
    ctx.fillStyle = '#4F46E5';
    ctx.font = 'bold 18px Inter, Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(settings.academicYear, W - 112, 65);
    ctx.textAlign = 'left';

    // Student photo box
    const photoX = 36;
    const photoY = 152;
    const photoW = 176;
    const photoH = 208;
    ctx.save();
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 18);
    ctx.clip();
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(photoX, photoY, photoW, photoH);
    const stuImg = await loadImage(student.profileImage);
    if (stuImg) {
      ctx.drawImage(stuImg, photoX, photoY, photoW, photoH);
    } else {
      ctx.fillStyle = '#4F46E5';
      ctx.font = 'bold 58px Inter, Segoe UI, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(EduApp.getInitials(student.fullName), photoX + photoW / 2, photoY + 124);
      ctx.textAlign = 'left';
    }
    ctx.restore();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, 18);
    ctx.stroke();

    // Student Details
    const infoX = 244;
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 34px Inter, Segoe UI, sans-serif';
    ctx.fillText(student.fullName, infoX, 186, 600);

    ctx.fillStyle = '#4F46E5';
    ctx.font = 'bold 22px Inter, Segoe UI, sans-serif';
    ctx.fillText(student.studentId, infoX, 222);

    const drawField = (label, value, x, y, maxW) => {
      ctx.fillStyle = '#64748b';
      ctx.font = '600 13px Inter, Segoe UI, sans-serif';
      ctx.fillText(label.toUpperCase(), x, y);
      ctx.fillStyle = '#0f172a';
      ctx.font = '600 20px Inter, Segoe UI, sans-serif';
      wrapText(ctx, value, x, y + 26, maxW, 25);
    };

    drawField('Department', student.department, infoX, 266, 310);
    drawField('Year of Study', student.yearOfStudy, infoX + 335, 266, 250);
    drawField('Course / Program', course ? `${course.code} — ${course.name}` : 'Unassigned', infoX, 342, 590);

    // Footer band
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 404, W, 136);
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 404);
    ctx.lineTo(W, 404);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '600 13px Inter, Segoe UI, sans-serif';
    ctx.fillText('ACADEMIC YEAR', 36, 442);
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 21px Inter, Segoe UI, sans-serif';
    ctx.fillText(settings.academicYear, 36, 472);

    ctx.fillStyle = student.status === 'Active' ? '#059669' : '#d97706';
    ctx.font = '600 16px Inter, Segoe UI, sans-serif';
    ctx.fillText(`Status: ${student.status}  •  Verified Digital Student ID`, 36, 506);

    // QR box
    const qrBoxSize = 112;
    const qrX = W - qrBoxSize - 36;
    const qrY = 416;
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, qrX, qrY, qrBoxSize, qrBoxSize, 12);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.drawImage(qrCanvas, qrX + 6, qrY + 6, qrBoxSize - 12, qrBoxSize - 12);

    // Outer border
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 3;
    drawRoundedRect(ctx, 1.5, 1.5, W - 3, H - 3, 28);
    ctx.stroke();

    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `id-card-${student.studentId}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    EduApp.showToast(`ID card downloaded for ${student.fullName}`, 'success');
  }

  function printCard() {
    document.body.classList.add('printing-id-card');
    const cleanup = () => document.body.classList.remove('printing-id-card');
    window.addEventListener('afterprint', cleanup, { once: true });
    window.print();
    setTimeout(cleanup, 1200);
  }

  global.EduIDCard = {
    renderPreview,
    downloadPng,
    printCard
  };
})(window);
