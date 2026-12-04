(function () {
  "use strict";
  var CAR_TYPES = [
    {
      name: "Бизнес-седан", wf: -1.45, wr: 1.50, r: 0.36, w: 0.24, ev: false,
      st: [
        { x: -2.42, y: [0.26, 0.36, 0.56, 0.63], w: [0.42, 0.58, 0.54, 0.36] },
        { x: -2.22, y: [0.20, 0.31, 0.63, 0.73], w: [0.62, 0.78, 0.74, 0.58] },
        { x: -1.92, y: [0.16, 0.28, 0.73, 0.83], w: [0.74, 0.90, 0.86, 0.74] },
        { x: -1.40, y: [0.16, 0.28, 0.82, 0.91], w: [0.80, 0.94, 0.90, 0.80] },
        { x: -0.52, y: [0.16, 0.28, 0.86, 0.96], w: [0.80, 0.94, 0.91, 0.78] },
        { x:  0.18, y: [0.16, 0.28, 0.88, 1.41], w: [0.80, 0.94, 0.90, 0.71] },
        { x:  0.98, y: [0.16, 0.28, 0.88, 1.41], w: [0.80, 0.94, 0.90, 0.71] },
        { x:  1.68, y: [0.16, 0.28, 0.86, 1.33], w: [0.78, 0.92, 0.88, 0.69] },
        { x:  2.14, y: [0.20, 0.31, 0.82, 0.92], w: [0.72, 0.86, 0.83, 0.68] },
        { x:  2.44, y: [0.26, 0.36, 0.70, 0.75], w: [0.52, 0.66, 0.63, 0.46] }
      ]
    },
    {
      name: "Универсал / Shooting Brake", wf: -1.48, wr: 1.56, r: 0.37, w: 0.25, ev: false,
      st: [
        { x: -2.45, y: [0.26, 0.36, 0.56, 0.63], w: [0.42, 0.58, 0.54, 0.36] },
        { x: -2.25, y: [0.20, 0.31, 0.63, 0.73], w: [0.62, 0.78, 0.74, 0.58] },
        { x: -1.95, y: [0.16, 0.28, 0.73, 0.83], w: [0.74, 0.90, 0.86, 0.74] },
        { x: -1.40, y: [0.16, 0.28, 0.82, 0.91], w: [0.80, 0.94, 0.90, 0.80] },
        { x: -0.52, y: [0.16, 0.28, 0.86, 0.96], w: [0.80, 0.94, 0.91, 0.78] },
        { x:  0.18, y: [0.16, 0.28, 0.88, 1.42], w: [0.80, 0.94, 0.90, 0.71] },
        { x:  1.10, y: [0.16, 0.28, 0.88, 1.41], w: [0.80, 0.94, 0.90, 0.71] },
        { x:  1.88, y: [0.16, 0.28, 0.86, 1.36], w: [0.78, 0.92, 0.88, 0.69] },
        { x:  2.32, y: [0.20, 0.31, 0.83, 1.18], w: [0.72, 0.86, 0.82, 0.64] },
        { x:  2.55, y: [0.26, 0.36, 0.72, 0.82], w: [0.54, 0.68, 0.64, 0.48] }
      ]
    },
    {
      name: "Среднеразмерный кроссовер", wf: -1.42, wr: 1.52, r: 0.41, w: 0.28, ev: true,
      st: [
        { x: -2.38, y: [0.32, 0.44, 0.66, 0.74], w: [0.45, 0.62, 0.58, 0.40] },
        { x: -2.18, y: [0.26, 0.38, 0.74, 0.86], w: [0.66, 0.84, 0.80, 0.62] },
        { x: -1.88, y: [0.22, 0.35, 0.85, 0.96], w: [0.78, 0.96, 0.92, 0.78] },
        { x: -1.38, y: [0.22, 0.35, 0.94, 1.04], w: [0.84, 1.02, 0.98, 0.84] },
        { x: -0.50, y: [0.22, 0.35, 0.98, 1.09], w: [0.84, 1.02, 0.98, 0.82] },
        { x:  0.18, y: [0.22, 0.35, 1.00, 1.58], w: [0.84, 1.02, 0.96, 0.75] },
        { x:  1.05, y: [0.22, 0.35, 1.00, 1.57], w: [0.84, 1.02, 0.96, 0.75] },
        { x:  1.78, y: [0.22, 0.35, 0.98, 1.48], w: [0.82, 0.98, 0.94, 0.73] },
        { x:  2.20, y: [0.26, 0.38, 0.92, 1.15], w: [0.76, 0.92, 0.88, 0.68] },
        { x:  2.44, y: [0.32, 0.44, 0.80, 0.88], w: [0.56, 0.72, 0.68, 0.52] }
      ]
    },
    {
      name: "Рамный внедорожник", wf: -1.46, wr: 1.56, r: 0.44, w: 0.30, ev: false,
      st: [
        { x: -2.42, y: [0.38, 0.52, 0.76, 0.85], w: [0.54, 0.72, 0.68, 0.54] },
        { x: -2.25, y: [0.32, 0.46, 0.84, 0.98], w: [0.74, 0.92, 0.88, 0.76] },
        { x: -1.95, y: [0.28, 0.42, 0.96, 1.08], w: [0.82, 1.00, 0.96, 0.84] },
        { x: -1.40, y: [0.28, 0.42, 1.04, 1.14], w: [0.86, 1.04, 1.00, 0.88] },
        { x: -0.58, y: [0.28, 0.42, 1.06, 1.16], w: [0.86, 1.04, 1.00, 0.88] },
        { x: -0.18, y: [0.28, 0.42, 1.08, 1.72], w: [0.86, 1.04, 1.00, 0.82] },
        { x:  0.95, y: [0.28, 0.42, 1.08, 1.72], w: [0.86, 1.04, 1.00, 0.82] },
        { x:  1.95, y: [0.28, 0.42, 1.08, 1.70], w: [0.86, 1.04, 1.00, 0.82] },
        { x:  2.28, y: [0.32, 0.46, 1.02, 1.56], w: [0.82, 0.98, 0.94, 0.78] },
        { x:  2.42, y: [0.38, 0.52, 0.86, 0.96], w: [0.66, 0.82, 0.78, 0.64] }
      ]
    },
    {
      name: "Бизнес-минивэн", wf: -1.48, wr: 1.62, r: 0.37, w: 0.25, ev: true,
      st: [
        { x: -2.42, y: [0.28, 0.38, 0.58, 0.66], w: [0.48, 0.66, 0.62, 0.46] },
        { x: -2.22, y: [0.22, 0.33, 0.68, 0.80], w: [0.68, 0.86, 0.82, 0.68] },
        { x: -1.85, y: [0.18, 0.30, 0.84, 1.02], w: [0.80, 0.98, 0.94, 0.80] },
        { x: -1.35, y: [0.18, 0.30, 0.92, 1.24], w: [0.84, 1.02, 0.98, 0.82] },
        { x: -0.75, y: [0.18, 0.30, 0.96, 1.66], w: [0.84, 1.02, 0.98, 0.78] },
        { x:  0.15, y: [0.18, 0.30, 0.96, 1.68], w: [0.84, 1.02, 0.98, 0.78] },
        { x:  1.15, y: [0.18, 0.30, 0.96, 1.68], w: [0.84, 1.02, 0.98, 0.78] },
        { x:  2.05, y: [0.18, 0.30, 0.95, 1.64], w: [0.82, 1.00, 0.96, 0.76] },
        { x:  2.42, y: [0.22, 0.33, 0.90, 1.42], w: [0.76, 0.92, 0.88, 0.70] },
        { x:  2.60, y: [0.28, 0.38, 0.74, 0.84], w: [0.58, 0.74, 0.70, 0.54] }
      ]
    }
  ];

  function start3D() {
    var stage = document.getElementById("heroStage");
    var labelEl = document.getElementById("heroBodyLabel");
    var dotsEl = document.getElementById("heroBodyDots");
    var oldSvg = document.getElementById("heroBlueprintSvg");
    if (!stage || typeof THREE === "undefined") return;
    if (oldSvg) oldSvg.style.display = "none";

    var wrap = stage.querySelector(".car-3d-container");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "car-3d-container";
      (oldSvg && oldSvg.parentNode ? oldSvg.parentNode : stage).insertBefore(wrap, oldSvg || stage.firstChild);
    }

    var hint = document.createElement("div");
    hint.textContent = "360° CAD · вращайте мышью";
    hint.style.cssText = "position:absolute;top:10px;right:12px;font-size:11px;font-weight:600;color:#64748b;background:rgba(255,255,255,.88);padding:4px 10px;border-radius:999px;border:1px solid rgba(148,163,184,.35);pointer-events:none;z-index:2;";
    wrap.appendChild(hint);

    var w = wrap.clientWidth || 520;
    var h = wrap.clientHeight || 360;

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(36, w / h, 0.1, 100);
    camera.position.set(-4.6, 2.15, 4.4);
    camera.lookAt(0, 0.72, 0);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    wrap.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 0.95));
    var l1 = new THREE.DirectionalLight(0x3b82f6, 1.4);
    l1.position.set(-5, 8, 6);
    scene.add(l1);
    var l2 = new THREE.DirectionalLight(0x0ea5e9, 0.8);
    l2.position.set(6, 4, -5);
    scene.add(l2);

    var grid = new THREE.GridHelper(8.5, 22, 0x3b82f6, 0xcbd5e1);
    grid.material.opacity = 0.4;
    grid.material.transparent = true;
    scene.add(grid);

    var carGroup = new THREE.Group();
    scene.add(carGroup);

    function buildMesh(car) {
      var g = new THREE.Group(), st = car.st, pos = [], idx = [], n = 8;
      for (var i = 0; i < st.length; i++) {
        var s = st[i];
        var r = [
          [s.x, s.y[0], -s.w[0]], [s.x, s.y[1], -s.w[1]], [s.x, s.y[2], -s.w[2]], [s.x, s.y[3], -s.w[3]],
          [s.x, s.y[3],  s.w[3]], [s.x, s.y[2],  s.w[2]], [s.x, s.y[1],  s.w[1]], [s.x, s.y[0],  s.w[0]]
        ];
        for (var k = 0; k < n; k++) { pos.push(r[k][0], r[k][1], r[k][2]); }
      }
      for (var i = 0; i < st.length - 1; i++) {
        var r1 = i * n, r2 = (i + 1) * n;
        for (var k = 0; k < n; k++) {
          var nk = (k + 1) % n;
          idx.push(r1 + k, r1 + nk, r2 + nk, r1 + k, r2 + nk, r2 + k);
        }
      }
      var last = (st.length - 1) * n;
      for (var k = 1; k < n - 1; k++) { idx.push(0, k + 1, k, last, last + k, last + k + 1); }

      var geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
      geo.setIndex(idx);
      geo.computeVertexNormals();

      g.add(new THREE.Mesh(geo, new THREE.MeshPhongMaterial({ color: 0x1d4ed8, transparent: true, opacity: 0.14, side: THREE.DoubleSide, depthWrite: false })));
      var edgeMat = new THREE.LineBasicMaterial({ color: 0x1e40af, transparent: true, opacity: 0.88 });
      g.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo, 12), edgeMat));
      g.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: 0x3b82f6, wireframe: true, transparent: true, opacity: 0.22 })));

      var sF = st[1], sR = st[st.length - 2], sM = st[4];
      [-1, 1].forEach(function (side) {
        var hl = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.28), new THREE.MeshBasicMaterial({ color: 0x00d4ff }));
        hl.position.set(sF.x - 0.04, sF.y[2] - 0.03, side * (sF.w[2] - 0.16));
        g.add(hl);
        var tl = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.06, 0.30), new THREE.MeshBasicMaterial({ color: 0xef4444 }));
        tl.position.set(sR.x + 0.04, sR.y[2] - 0.03, side * (sR.w[2] - 0.16));
        g.add(tl);
        var mr = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.16, 0.10, 0.18)), edgeMat);
        mr.position.set(sM.x - 0.15, sM.y[2] + 0.05, side * (sM.w[2] + 0.09));
        g.add(mr);
      });

      var engMat = new THREE.MeshPhongMaterial({ color: 0x0284c7, emissive: 0x0369a1, transparent: true, opacity: 0.55 });
      var engEdge = new THREE.LineBasicMaterial({ color: 0x0ea5e9 });
      var engBox = new THREE.BoxGeometry(0.68, 0.44, 0.54);
      var eng = new THREE.Mesh(engBox, engMat);
      eng.position.set(car.wf + 0.05, car.r + 0.18, 0);
      eng.add(new THREE.LineSegments(new THREE.EdgesGeometry(engBox), engEdge));
      g.add(eng);

      var gbBox = new THREE.BoxGeometry(0.62, 0.28, 0.34);
      var gb = new THREE.Mesh(gbBox, engMat);
      gb.position.set(car.wf + 0.72, car.r + 0.06, 0);
      gb.add(new THREE.LineSegments(new THREE.EdgesGeometry(gbBox), engEdge));
      g.add(gb);

      var batBox = new THREE.BoxGeometry((car.wr - car.wf) * 0.66, 0.09, 1.08);
      var bat = new THREE.Mesh(batBox, new THREE.MeshPhongMaterial({ color: car.ev ? 0x10b981 : 0x2563eb, emissive: car.ev ? 0x059669 : 0x1d4ed8, transparent: true, opacity: 0.48 }));
      bat.position.set((car.wf + car.wr) / 2 + 0.1, car.r - 0.08, 0);
      bat.add(new THREE.LineSegments(new THREE.EdgesGeometry(batBox), new THREE.LineBasicMaterial({ color: car.ev ? 0x34d399 : 0x60a5fa })));
      g.add(bat);

      var spinners = [], rad = car.r, ww = car.w;
      var tireMat = new THREE.LineBasicMaterial({ color: 0x0f172a });
      var rimMat = new THREE.LineBasicMaterial({ color: 0x2563eb });
      var wCoords = [
        { x: car.wf, z: -0.88 },
        { x: car.wf, z:  0.88 },
        { x: car.wr, z: -0.88 },
        { x: car.wr, z:  0.88 }
      ];
      wCoords.forEach(function (p) {
        var wh = new THREE.Group();
        wh.position.set(p.x, rad, p.z);
        var sp = new THREE.Group();

        var tGeo = new THREE.CylinderGeometry(rad, rad, ww, 24);
        tGeo.rotateX(Math.PI / 2);
        sp.add(new THREE.LineSegments(new THREE.EdgesGeometry(tGeo, 15), tireMat));

        var rGeo = new THREE.CylinderGeometry(rad * 0.68, rad * 0.68, ww + 0.01, 20, 1, true);
        rGeo.rotateX(Math.PI / 2);
        sp.add(new THREE.LineSegments(new THREE.EdgesGeometry(rGeo), rimMat));

        var pts = [];
        var zOut = (p.z > 0 ? 1 : -1) * (ww * 0.51);
        for (var s = 0; s < 5; s++) {
          var a = (s / 5) * Math.PI * 2;
          pts.push(new THREE.Vector3(0, 0, zOut));
          pts.push(new THREE.Vector3(Math.cos(a) * rad * 0.66, Math.sin(a) * rad * 0.66, zOut));
        }
        sp.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), rimMat));
        wh.add(sp);
        spinners.push(sp);

        var brGeo = new THREE.CylinderGeometry(rad * 0.52, rad * 0.52, 0.04, 18);
        brGeo.rotateX(Math.PI / 2);
        wh.add(new THREE.Mesh(brGeo, new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.45 })));
        g.add(wh);
      });

      g.userData.spinners = spinners;
      return g;
    }

    var idx = 0, activeCar = buildMesh(CAR_TYPES[0]);
    carGroup.add(activeCar);

    function updateDots() {
      if (!dotsEl) return;
      Array.prototype.forEach.call(dotsEl.children, function (b, i) { b.classList.toggle("active", i === idx); });
    }
    function switchCar(n) {
      idx = n;
      carGroup.remove(activeCar);
      activeCar = buildMesh(CAR_TYPES[n]);
      carGroup.add(activeCar);
      if (labelEl) labelEl.textContent = CAR_TYPES[n].name;
      updateDots();
    }
    if (dotsEl) {
      dotsEl.innerHTML = "";
      CAR_TYPES.forEach(function (c, i) {
        var b = document.createElement("button");
        b.type = "button";
        b.title = c.name;
        b.addEventListener("click", function () { switchCar(i); resetTimer(); });
        dotsEl.appendChild(b);
      });
      updateDots();
    }
    var timer = null;
    function resetTimer() {
      if (timer) clearInterval(timer);
      timer = setInterval(function () { switchCar((idx + 1) % CAR_TYPES.length); }, 4000);
    }
    resetTimer();

    var drag = false, px = 0, py = 0, ry = 0.35, rx = 0, autoSpin = true;
    wrap.addEventListener("pointerdown", function (e) {
      drag = true; autoSpin = false; px = e.clientX; py = e.clientY; wrap.style.cursor = "grabbing";
    });
    window.addEventListener("pointermove", function (e) {
      if (!drag) return;
      ry += (e.clientX - px) * 0.01;
      rx = Math.max(-0.25, Math.min(0.45, rx + (e.clientY - py) * 0.005));
      px = e.clientX; py = e.clientY;
    });
    window.addEventListener("pointerup", function () {
      if (!drag) return;
      drag = false; wrap.style.cursor = "grab";
      setTimeout(function () { autoSpin = true; }, 2500);
    });

    (function loop() {
      requestAnimationFrame(loop);
      if (autoSpin) ry += 0.0045;
      carGroup.rotation.y += (ry - carGroup.rotation.y) * 0.1;
      carGroup.rotation.x += (rx - carGroup.rotation.x) * 0.1;
      if (activeCar.userData.spinners) {
        activeCar.userData.spinners.forEach(function (s) { s.rotation.z += 0.035; });
      }
      renderer.render(scene, camera);
    })();

    window.addEventListener("resize", function () {
      var nw = wrap.clientWidth || 520;
      var nh = wrap.clientHeight || 360;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start3D);
  } else {
    start3D();
  }
})();
