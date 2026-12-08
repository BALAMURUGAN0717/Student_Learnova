/**
 * Learnova - Premium 3D Animated Student Hero Scene (Three.js + WebGL)
 */
(function (global) {
  'use strict';

  function createRoundedBoxMesh(w, h, d, r, material) {
    const hw = w / 2 - r;
    const hh = h / 2 - r;
    const shape = new global.THREE.Shape();
    shape.moveTo(-hw, -hh - r);
    shape.lineTo(hw, -hh - r);
    shape.quadraticCurveTo(hw + r, -hh - r, hw + r, -hh);
    shape.lineTo(hw + r, hh);
    shape.quadraticCurveTo(hw + r, hh + r, hw, hh + r);
    shape.lineTo(-hw, hh + r);
    shape.quadraticCurveTo(-hw - r, hh + r, -hw - r, hh);
    shape.lineTo(-hw - r, -hh);
    shape.quadraticCurveTo(-hw - r, -hh - r, -hw, -hh - r);

    const geom = new global.THREE.ExtrudeGeometry(shape, {
      depth: Math.max(0.01, d - r * 2),
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: r,
      bevelThickness: r
    });
    geom.center();
    const mesh = new global.THREE.Mesh(geom, material);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  function createCardTexture(drawFn, w = 340, h = 224) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    drawFn(ctx, w, h, 0);
    const tex = new global.THREE.CanvasTexture(canvas);
    tex.colorSpace = global.THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { canvas, ctx, tex, drawFn };
  }

  function drawLaptopScreen(ctx, w, h, phase) {
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#0F172A');
    bg.addColorStop(1, '#1E1B4B');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Mini Sidebar
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, 0, 76, h);
    ctx.fillStyle = '#38BDF8';
    ctx.beginPath();
    ctx.roundRect(14, 16, 48, 12, 4);
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === 0 ? 'rgba(99,102,241,0.75)' : 'rgba(148,163,184,0.22)';
      ctx.beginPath();
      ctx.roundRect(14, 44 + i * 26, 48, 13, 4);
      ctx.fill();
    }

    // Green Quick Actions Banner
    const bannerGrad = ctx.createLinearGradient(92, 16, w - 16, 72);
    bannerGrad.addColorStop(0, '#16A34A');
    bannerGrad.addColorStop(1, '#059669');
    ctx.fillStyle = bannerGrad;
    ctx.beginPath();
    ctx.roundRect(92, 16, w - 108, 56, 10);
    ctx.fill();

    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.beginPath();
      ctx.roundRect(106 + i * 52, 29, 36, 30, 8);
      ctx.fill();
    }

    // Animated Bar Chart
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(92, 84, 142, 124, 10);
    ctx.fill();

    const bars = [0.55, 0.78, 0.66, 0.94, 0.74, 0.88];
    bars.forEach((b, idx) => {
      const pulse = 0.08 * Math.sin(phase * 2.4 + idx * 0.9);
      const bh = Math.max(16, (b + pulse) * 80);
      const barGrad = ctx.createLinearGradient(0, 194 - bh, 0, 194);
      barGrad.addColorStop(0, '#60A5FA');
      barGrad.addColorStop(1, '#8B5CF6');
      ctx.fillStyle = barGrad;
      ctx.beginPath();
      ctx.roundRect(105 + idx * 20, 194 - bh, 12, bh, 4);
      ctx.fill();
    });

    // Attendance Ring Card
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.beginPath();
    ctx.roundRect(244, 84, 80, 124, 10);
    ctx.fill();

    const cx = 284;
    const cy = 136;
    ctx.strokeStyle = 'rgba(255,255,255,0.16)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.stroke();

    const sweep = 1.68 * Math.PI + 0.12 * Math.sin(phase);
    ctx.strokeStyle = '#34D399';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(cx, cy, 22, -Math.PI / 2, -Math.PI / 2 + sweep);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('94%', cx, cy + 5);
    ctx.fillStyle = '#A5B4FC';
    ctx.font = '600 9px Inter, sans-serif';
    ctx.fillText('ATTEND', cx, 184);
  }

  function drawChartFloatingCard(ctx, w, h) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 24);
    ctx.fill();

    ctx.fillStyle = '#EEF2FF';
    ctx.beginPath();
    ctx.roundRect(20, 20, 162, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#4F46E5';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText('ACADEMIC GROWTH +18%', 32, 39);

    ctx.fillStyle = '#DCFCE7';
    ctx.beginPath();
    ctx.roundRect(w - 92, 20, 72, 30, 15);
    ctx.fill();
    ctx.fillStyle = '#15803D';
    ctx.font = 'bold 13px Inter, sans-serif';
    ctx.fillText('96% AVG', w - 80, 39);

    const pts = [[30, 174], [84, 146], [140, 156], [196, 108], [250, 114], [306, 72]];
    const areaGrad = ctx.createLinearGradient(0, 68, 0, 192);
    areaGrad.addColorStop(0, 'rgba(99,102,241,0.34)');
    areaGrad.addColorStop(1, 'rgba(99,102,241,0.02)');
    ctx.fillStyle = areaGrad;
    ctx.beginPath();
    ctx.moveTo(pts[0][0], 192);
    pts.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(pts[pts.length - 1][0], 192);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#4F46E5';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    pts.forEach(([x, y], idx) => (idx === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    pts.forEach(([x, y], idx) => {
      ctx.fillStyle = idx === pts.length - 1 ? '#10B981' : '#FFFFFF';
      ctx.strokeStyle = '#4F46E5';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(x, y, idx === pts.length - 1 ? 8 : 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  function drawAssignmentFloatingCard(ctx, w, h) {
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(0, 0, w, h, 24);
    ctx.fill();

    ctx.fillStyle = '#DCFCE7';
    ctx.beginPath();
    ctx.arc(48, 56, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#16A34A';
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(37, 56);
    ctx.lineTo(46, 65);
    ctx.lineTo(60, 48);
    ctx.stroke();

    ctx.fillStyle = '#1E293B';
    ctx.font = 'bold 20px Inter, sans-serif';
    ctx.fillText('Coursework', 88, 52);
    ctx.fillStyle = '#64748B';
    ctx.font = '600 14px Inter, sans-serif';
    ctx.fillText('All modules synced', 88, 74);

    [114, 148, 182].forEach((y, idx) => {
      ctx.fillStyle = idx === 0 ? '#6366F1' : idx === 1 ? '#3B82F6' : '#8B5CF6';
      ctx.beginPath();
      ctx.roundRect(28, y, 18, 18, 6);
      ctx.fill();

      ctx.fillStyle = '#E2E8F0';
      ctx.beginPath();
      ctx.roundRect(58, y + 4, idx === 1 ? 195 : 240, 10, 5);
      ctx.fill();
    });
  }

  function initWelcome3D() {
    const container = document.getElementById('welcome3dStage');
    const canvas = document.getElementById('welcome3dCanvas');
    const fallback = document.getElementById('welcome3dFallback');
    if (!container || !canvas || !global.THREE) return;

    const THREE = global.THREE;
    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance'
      });
    } catch (err) {
      console.warn('WebGL unavailable, using fallback illustration:', err);
      return;
    }

    if (fallback) fallback.classList.add('d-none');

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0.05, 1.92, 5.75);
    camera.lookAt(0, 0.62, 0);

    // 3-Point Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xeef2ff, 0x312e81, 1.1);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
    keyLight.position.set(-2.6, 5.4, 4.6);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -3.8;
    keyLight.shadow.camera.right = 3.8;
    keyLight.shadow.camera.top = 3.8;
    keyLight.shadow.camera.bottom = -2.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const violetRim = new THREE.DirectionalLight(0xa78bfa, 0.9);
    violetRim.position.set(3.8, 3.2, -2.6);
    scene.add(violetRim);

    const blueFill = new THREE.DirectionalLight(0x60a5fa, 0.7);
    blueFill.position.set(2.8, 1.4, 3.4);
    scene.add(blueFill);

    const heroGroup = new THREE.Group();
    heroGroup.position.set(0, 0.06, 0);
    scene.add(heroGroup);

    // Materials
    const matDesk = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34, metalness: 0.04 });
    const matDeskLeg = new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.4, metalness: 0.25 });
    const matChair = new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.5, metalness: 0.08 });
    const matSweater = new THREE.MeshStandardMaterial({ color: 0x4f46e5, roughness: 0.65, metalness: 0.04 });
    const matCollar = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.48, metalness: 0.02 });
    const matSkin = new THREE.MeshStandardMaterial({ color: 0xf4c2a3, roughness: 0.55, metalness: 0.02 });
    const matHair = new THREE.MeshStandardMaterial({ color: 0x1e1b4b, roughness: 0.46, metalness: 0.1 });
    const matEye = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2, metalness: 0.1 });
    const matSpec = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const matLaptopBody = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.26, metalness: 0.45 });
    const matBezel = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.2 });

    // Ground Pedestal Disc
    const baseDisc = new THREE.Mesh(
      new THREE.CylinderGeometry(2.25, 2.35, 0.06, 64),
      new THREE.MeshStandardMaterial({ color: 0xe0e7ff, roughness: 0.85, metalness: 0.02, transparent: true, opacity: 0.55 })
    );
    baseDisc.position.set(0, -0.78, 0);
    baseDisc.receiveShadow = true;
    heroGroup.add(baseDisc);

    // Sleek Modern Desk (centered slightly forward)
    const deskGroup = new THREE.Group();
    deskGroup.position.set(0.05, 0, 0.22);
    const deskTop = createRoundedBoxMesh(2.95, 0.11, 1.38, 0.05, matDesk);
    deskGroup.add(deskTop);

    const deskTrim = createRoundedBoxMesh(2.82, 0.03, 1.28, 0.015, new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.4 }));
    deskTrim.position.set(0, -0.04, 0);
    deskGroup.add(deskTrim);

    [[-1.22, -0.46], [1.22, -0.46], [-1.22, 0.46], [1.22, 0.46]].forEach(([lx, lz]) => {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.03, 0.75, 16), matDeskLeg);
      leg.position.set(lx, -0.4, lz);
      leg.castShadow = true;
      deskGroup.add(leg);
    });

    // Desk mug on far left
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.095, 0.08, 0.17, 24),
      new THREE.MeshStandardMaterial({ color: 0x8b5cf6, roughness: 0.35 })
    );
    mug.position.set(-1.12, 0.14, 0.34);
    mug.castShadow = true;
    deskGroup.add(mug);

    // Desk notebook on far right
    const pad = createRoundedBoxMesh(0.42, 0.045, 0.56, 0.015, new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.5 }));
    pad.position.set(1.06, 0.08, 0.24);
    pad.rotation.y = -0.35;
    deskGroup.add(pad);

    heroGroup.add(deskGroup);

    // Laptop on Right-Center angled toward BOTH Student (Left) and Camera (+Z)!
    const laptopGroup = new THREE.Group();
    laptopGroup.position.set(0.26, 0.075, 0.14);
    laptopGroup.rotation.y = -0.78; // Screen faces (-X, +Z) toward student and viewer

    const laptopBase = createRoundedBoxMesh(0.96, 0.035, 0.64, 0.015, matLaptopBody);
    laptopGroup.add(laptopBase);

    const keyboardPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.8, 0.008, 0.38),
      new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
    );
    keyboardPlate.position.set(0, 0.018, 0.04);
    laptopGroup.add(keyboardPlate);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.018, -0.29);
    lidPivot.rotation.x = -0.26;

    const lidBack = createRoundedBoxMesh(0.96, 0.64, 0.024, 0.012, matLaptopBody);
    lidBack.position.set(0, 0.32, 0);
    lidPivot.add(lidBack);

    const bezelFrame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.60, 0.01), matBezel);
    bezelFrame.position.set(0, 0.32, 0.011);
    lidPivot.add(bezelFrame);

    const screenData = createCardTexture(drawLaptopScreen, 340, 224);
    const screenMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(0.88, 0.56),
      new THREE.MeshBasicMaterial({ map: screenData.tex })
    );
    screenMesh.position.set(0, 0.32, 0.018);
    lidPivot.add(screenMesh);

    const screenGlow = new THREE.PointLight(0x60a5fa, 1.35, 3.2);
    screenGlow.position.set(0, 0.32, 0.38);
    lidPivot.add(screenGlow);

    laptopGroup.add(lidPivot);
    heroGroup.add(laptopGroup);

    // 3D Student Character (Left-Back, facing Right-Forward toward Laptop & Camera)
    const studentGroup = new THREE.Group();
    studentGroup.position.set(-0.56, 0.02, -0.14);
    studentGroup.rotation.y = 0.86; // Faces (+X, +Z) directly at laptop & 3/4 toward viewer

    // Chair tucked right behind student
    const chairGroup = new THREE.Group();
    chairGroup.position.set(0, 0.06, -0.46);
    const chairBack = createRoundedBoxMesh(0.82, 0.9, 0.13, 0.055, matChair);
    chairBack.position.set(0, 0.36, 0);
    chairGroup.add(chairBack);
    const chairSeat = createRoundedBoxMesh(0.86, 0.13, 0.66, 0.055, matChair);
    chairSeat.position.set(0, -0.22, 0.24);
    chairGroup.add(chairSeat);
    const chairStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.075, 0.5, 20), matDeskLeg);
    chairStem.position.set(0, -0.5, 0.24);
    chairGroup.add(chairStem);
    studentGroup.add(chairGroup);

    const torsoGroup = new THREE.Group();
    studentGroup.add(torsoGroup);

    // Sweater Torso
    const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.3, 0.38, 16, 32), matSweater);
    torso.scale.set(1.14, 1.0, 0.78);
    torso.position.set(0, 0.34, 0);
    torso.castShadow = true;
    torso.receiveShadow = true;
    torsoGroup.add(torso);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.034, 16, 32), matCollar);
    collar.rotation.x = Math.PI / 2 + 0.14;
    collar.position.set(0, 0.65, 0.02);
    torsoGroup.add(collar);

    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.102, 0.18, 24), matSkin);
    neck.position.set(0, 0.72, 0.01);
    neck.castShadow = true;
    torsoGroup.add(neck);

    // Head Group
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.96, 0.03);
    torsoGroup.add(headGroup);

    const headMesh = new THREE.Mesh(new THREE.SphereGeometry(0.28, 36, 36), matSkin);
    headMesh.scale.set(0.95, 1.06, 0.98);
    headMesh.castShadow = true;
    headMesh.receiveShadow = true;
    headGroup.add(headMesh);

    [-0.255, 0.255].forEach((ex) => {
      const ear = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), matSkin);
      ear.scale.set(0.55, 1.0, 0.75);
      ear.position.set(ex, -0.02, -0.02);
      headGroup.add(ear);
    });

    // Sculpted Crown Hair (cleanly above brow/glasses)
    const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.298, 32, 32, 0, Math.PI * 2, 0, Math.PI * 0.56), matHair);
    hairBack.scale.set(0.98, 1.04, 1.02);
    hairBack.rotation.x = -0.36;
    hairBack.position.set(0, 0.06, -0.03);
    hairBack.castShadow = true;
    headGroup.add(hairBack);

    const hairSwoop = new THREE.Mesh(new THREE.CapsuleGeometry(0.075, 0.24, 12, 24), matHair);
    hairSwoop.rotation.z = 1.32;
    hairSwoop.rotation.y = 0.25;
    hairSwoop.position.set(0.03, 0.26, 0.14);
    hairSwoop.castShadow = true;
    headGroup.add(hairSwoop);

    const hairSideL = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.14, 10, 20), matHair);
    hairSideL.position.set(-0.225, 0.09, 0.06);
    hairSideL.rotation.z = 0.14;
    headGroup.add(hairSideL);

    const hairSideR = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.14, 10, 20), matHair);
    hairSideR.position.set(0.225, 0.09, 0.06);
    hairSideR.rotation.z = -0.14;
    headGroup.add(hairSideR);

    // Eyes + Catchlights + Brows
    const eyePair = [];
    [-0.095, 0.095].forEach((ex) => {
      const eyeWrap = new THREE.Group();
      eyeWrap.position.set(ex, 0.015, 0.255);
      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.033, 16, 16), matEye);
      pupil.scale.set(0.95, 1.15, 0.6);
      eyeWrap.add(pupil);
      const catchLight = new THREE.Mesh(new THREE.SphereGeometry(0.011, 10, 10), matSpec);
      catchLight.position.set(0.01, 0.012, 0.018);
      eyeWrap.add(catchLight);
      headGroup.add(eyeWrap);
      eyePair.push(eyeWrap);

      const brow = createRoundedBoxMesh(0.072, 0.016, 0.018, 0.007, matHair);
      brow.position.set(ex, 0.088, 0.256);
      brow.rotation.z = ex < 0 ? 0.08 : -0.08;
      headGroup.add(brow);
    });

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.052, 0.011, 12, 24, Math.PI * 0.72),
      new THREE.MeshStandardMaterial({ color: 0xb4533c, roughness: 0.5 })
    );
    smile.rotation.z = Math.PI + Math.PI * 0.14;
    smile.position.set(0, -0.085, 0.258);
    headGroup.add(smile);

    const glassMat = new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.25, metalness: 0.5 });
    [-0.095, 0.095].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.009, 12, 28), glassMat);
      rim.position.set(gx, 0.018, 0.278);
      headGroup.add(rim);
    });
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.066, 12), glassMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.022, 0.28);
    headGroup.add(bridge);

    // Articulated Arms & Hands reaching neatly onto Laptop Keyboard
    function buildArm(side) {
      const sign = side === 'left' ? -1 : 1;
      const shoulder = new THREE.Group();
      shoulder.position.set(sign * 0.34, 0.52, 0.02);

      const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.086, 16, 16), matSweater);
      shoulder.add(shoulderJoint);

      const upperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.26, 12, 20), matSweater);
      upperArm.position.set(sign * 0.03, -0.14, 0.11);
      upperArm.rotation.x = -0.58;
      upperArm.rotation.z = sign * -0.14;
      upperArm.castShadow = true;
      shoulder.add(upperArm);

      const forearmPivot = new THREE.Group();
      forearmPivot.position.set(sign * 0.04, -0.26, 0.24);
      shoulder.add(forearmPivot);

      const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.076, 16, 16), matSweater);
      forearmPivot.add(elbowJoint);

      const forearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.28, 12, 20), matSweater);
      forearm.position.set(sign * -0.05, -0.06, 0.18);
      forearm.rotation.x = -1.28;
      forearm.rotation.z = sign * 0.22;
      forearm.castShadow = true;
      forearmPivot.add(forearm);

      const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.016, 10, 20), matCollar);
      cuff.position.set(sign * -0.11, -0.12, 0.34);
      cuff.rotation.x = 0.2;
      cuff.rotation.y = sign * -0.22;
      forearmPivot.add(cuff);

      const handGroup = new THREE.Group();
      handGroup.position.set(sign * -0.13, -0.13, 0.42);
      const palm = createRoundedBoxMesh(0.105, 0.044, 0.125, 0.018, matSkin);
      handGroup.add(palm);
      [-0.03, -0.009, 0.012, 0.032].forEach((fx, fIdx) => {
        const finger = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, 0.042, 6, 10), matSkin);
        finger.rotation.x = Math.PI / 2 + 0.18;
        finger.position.set(fx, -0.008, 0.074 - Math.abs(fIdx - 1.5) * 0.005);
        handGroup.add(finger);
      });
      forearmPivot.add(handGroup);

      torsoGroup.add(shoulder);
      return { shoulder, forearmPivot, handGroup, baseY: handGroup.position.y };
    }

    const leftArm = buildArm('left');
    const rightArm = buildArm('right');

    heroGroup.add(studentGroup);

    // Floating 3D Educational Elements (notice card face z = 0.042 cleanly in front of backing bevel!)
    const floaters = [];

    // 1. Floating 3D Stacked Books (Upper Left)
    const booksGroup = new THREE.Group();
    booksGroup.position.set(-1.52, 1.48, 0.1);
    const book1 = createRoundedBoxMesh(0.58, 0.12, 0.42, 0.02, new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35 }));
    const pages1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.09, 0.36), new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.7 }));
    pages1.position.set(0.02, 0, 0);
    book1.add(pages1);
    booksGroup.add(book1);

    const book2 = createRoundedBoxMesh(0.52, 0.11, 0.38, 0.02, new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: 0.35 }));
    book2.position.set(0.04, 0.12, -0.02);
    book2.rotation.y = 0.24;
    const pages2 = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.32), new THREE.MeshStandardMaterial({ color: 0xfefce8, roughness: 0.7 }));
    pages2.position.set(0.02, 0, 0);
    book2.add(pages2);
    booksGroup.add(book2);

    heroGroup.add(booksGroup);
    floaters.push({ obj: booksGroup, basePos: booksGroup.position.clone(), amp: 0.085, speed: 1.35, phase: 0.2, rotY: 0.28, rotZ: 0.12 });

    // 2. Floating 3D Graduation Cap (Upper Right)
    const capGroup = new THREE.Group();
    capGroup.position.set(1.52, 1.58, -0.05);
    const capCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.16, 24),
      new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.35 })
    );
    capGroup.add(capCrown);
    const capBoard = createRoundedBoxMesh(0.62, 0.04, 0.62, 0.015, new THREE.MeshStandardMaterial({ color: 0x6d28d9, roughness: 0.3 }));
    capBoard.position.set(0, 0.09, 0);
    capBoard.rotation.y = Math.PI / 4;
    capGroup.add(capBoard);
    const tasselCord = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.24, 10),
      new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.3, metalness: 0.4 })
    );
    tasselCord.position.set(0.31, -0.02, 0.02);
    tasselCord.rotation.z = -0.22;
    capGroup.add(tasselCord);
    const tasselBob = new THREE.Mesh(
      new THREE.SphereGeometry(0.036, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.25, roughness: 0.3 })
    );
    tasselBob.position.set(0.34, -0.15, 0.02);
    capGroup.add(tasselBob);

    heroGroup.add(capGroup);
    floaters.push({ obj: capGroup, basePos: capGroup.position.clone(), amp: 0.1, speed: 1.15, phase: 1.6, rotY: -0.24, rotZ: -0.14 });

    // 3. Floating 3D Analytics Chart Card (Mid Right)
    const chartCardData = createCardTexture(drawChartFloatingCard, 340, 224);
    const chartCardGroup = new THREE.Group();
    chartCardGroup.position.set(1.58, 0.78, 0.46);
    const chartCardBacking = createRoundedBoxMesh(0.96, 0.64, 0.04, 0.018, new THREE.MeshStandardMaterial({ color: 0xc7d2fe, roughness: 0.28 }));
    chartCardGroup.add(chartCardBacking);
    const chartCardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.91, 0.59),
      new THREE.MeshBasicMaterial({ map: chartCardData.tex })
    );
    chartCardFace.position.set(0, 0, 0.042); // Safely in front of ExtrudeGeometry front bevel!
    chartCardGroup.add(chartCardFace);
    heroGroup.add(chartCardGroup);
    floaters.push({ obj: chartCardGroup, basePos: chartCardGroup.position.clone(), amp: 0.075, speed: 1.5, phase: 2.9, rotY: -0.32, rotZ: 0.04 });

    // 4. Floating 3D Coursework / Assignment Card (Mid Left)
    const assignData = createCardTexture(drawAssignmentFloatingCard, 340, 224);
    const assignCardGroup = new THREE.Group();
    assignCardGroup.position.set(-1.58, 0.72, 0.44);
    const assignBacking = createRoundedBoxMesh(0.92, 0.61, 0.04, 0.018, new THREE.MeshStandardMaterial({ color: 0xddd6fe, roughness: 0.28 }));
    assignCardGroup.add(assignBacking);
    const assignFace = new THREE.Mesh(
      new THREE.PlaneGeometry(0.87, 0.56),
      new THREE.MeshBasicMaterial({ map: assignData.tex })
    );
    assignFace.position.set(0, 0, 0.042); // Safely in front of ExtrudeGeometry front bevel!
    assignCardGroup.add(assignFace);
    heroGroup.add(assignCardGroup);
    floaters.push({ obj: assignCardGroup, basePos: assignCardGroup.position.clone(), amp: 0.08, speed: 1.25, phase: 4.1, rotY: 0.34, rotZ: -0.05 });

    // 5. Ambient 3D Educational Geometric Nodes
    const nodeConfigs = [
      { pos: [-0.95, 1.88, -0.3], color: 0x60a5fa, radius: 0.08, kind: 'octa' },
      { pos: [0.85, 1.82, -0.4], color: 0xa78bfa, radius: 0.075, kind: 'sphere' },
      { pos: [1.32, 0.14, 0.84], color: 0x34d399, radius: 0.065, kind: 'octa' },
      { pos: [-1.22, 0.1, 0.86], color: 0x818cf8, radius: 0.068, kind: 'sphere' }
    ];
    nodeConfigs.forEach((cfg, idx) => {
      const geom = cfg.kind === 'octa'
        ? new THREE.OctahedronGeometry(cfg.radius)
        : new THREE.SphereGeometry(cfg.radius, 18, 18);
      const mesh = new THREE.Mesh(geom, new THREE.MeshStandardMaterial({
        color: cfg.color,
        emissive: cfg.color,
        emissiveIntensity: 0.3,
        roughness: 0.22,
        metalness: 0.25
      }));
      mesh.position.set(...cfg.pos);
      heroGroup.add(mesh);
      floaters.push({ obj: mesh, basePos: mesh.position.clone(), amp: 0.08, speed: 1.7 + idx * 0.2, phase: idx * 1.4, rotY: 0.8, rotZ: 0.4 });
    });

    function handleResize() {
      const w = container.clientWidth || 480;
      const h = container.clientHeight || 420;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.position.z = w < 420 ? 6.95 : 5.75;
      camera.updateProjectionMatrix();
    }
    handleResize();

    const resizeObs = typeof ResizeObserver === 'function' ? new ResizeObserver(handleResize) : null;
    if (resizeObs) resizeObs.observe(container);
    window.addEventListener('resize', handleResize);

    let targetPtrX = 0;
    let targetPtrY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    container.addEventListener('pointermove', (e) => {
      const rect = container.getBoundingClientRect();
      targetPtrX = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      targetPtrY = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    });
    container.addEventListener('pointerleave', () => {
      targetPtrX = 0;
      targetPtrY = 0;
    });

    let isVisible = true;
    if (typeof IntersectionObserver === 'function') {
      const visObs = new IntersectionObserver((entries) => {
        isVisible = entries[0]?.isIntersecting !== false;
      }, { threshold: 0.05 });
      visObs.observe(container);
    }

    const clock = new THREE.Clock();
    let lastScreenRedraw = 0;

    function animate() {
      requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();

      smoothPtrX += (targetPtrX - smoothPtrX) * 0.05;
      smoothPtrY += (targetPtrY - smoothPtrY) * 0.05;
      heroGroup.rotation.y = smoothPtrX * 0.14;
      heroGroup.rotation.x = smoothPtrY * 0.06;

      // Subtle student torso breathing & gentle sway
      torsoGroup.position.y = Math.sin(t * 1.9) * 0.014;
      torsoGroup.rotation.x = 0.06 + Math.sin(t * 1.4) * 0.022;
      torsoGroup.rotation.z = Math.sin(t * 0.95) * 0.018;

      // Natural head movements (looking toward laptop screen + gentle tilt)
      headGroup.rotation.x = 0.12 + Math.sin(t * 1.6 + 0.5) * 0.04;
      headGroup.rotation.y = -0.06 + Math.sin(t * 0.7) * 0.1;
      headGroup.rotation.z = Math.sin(t * 1.05) * 0.04;

      const blinkPhase = t % 3.8;
      const blinkScaleY = blinkPhase > 3.64 ? Math.max(0.12, Math.abs(Math.sin((blinkPhase - 3.64) / 0.16 * Math.PI))) : 1;
      eyePair.forEach((eye) => { eye.scale.y = blinkScaleY; });

      // Natural alternating hand movements while typing
      const typeLeft = Math.sin(t * 7.8) * 0.024 + Math.sin(t * 13.4) * 0.008;
      const typeRight = Math.sin(t * 7.8 + Math.PI * 0.92) * 0.024 + Math.cos(t * 12.1) * 0.008;
      leftArm.handGroup.position.y = leftArm.baseY + Math.max(-0.016, typeLeft);
      leftArm.handGroup.rotation.x = typeLeft * 4.5;
      leftArm.forearmPivot.rotation.x = Math.sin(t * 3.9) * 0.035;

      rightArm.handGroup.position.y = rightArm.baseY + Math.max(-0.016, typeRight);
      rightArm.handGroup.rotation.x = typeRight * 4.5;
      rightArm.forearmPivot.rotation.x = Math.cos(t * 3.7) * 0.035;

      // Floating educational objects
      floaters.forEach((f) => {
        f.obj.position.y = f.basePos.y + Math.sin(t * f.speed + f.phase) * f.amp;
        f.obj.rotation.y = f.rotY + Math.sin(t * 0.65 + f.phase) * 0.11;
        f.obj.rotation.z = f.rotZ + Math.cos(t * 0.8 + f.phase) * 0.045;
      });

      if (t - lastScreenRedraw > 0.12) {
        lastScreenRedraw = t;
        drawLaptopScreen(screenData.ctx, screenData.canvas.width, screenData.canvas.height, t);
        screenData.tex.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }

    animate();
  }

  document.addEventListener('DOMContentLoaded', initWelcome3D);
})(window);
