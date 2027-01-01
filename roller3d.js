/* Siddharth Auto Products — Interactive 3D Conveyor Roller Viewer
 * Powered by Three.js r128 with procedural brushed-steel PBR textures,
 * 4 distinct roller geometries (carrying, impact, return spiral, gravity),
 * live OD & length scaling, smooth Exploded View animation, drag-to-orbit,
 * and automatic amber studio lighting matched to the SAP brand logo.
 */

(function () {
  function createBrushedSteelTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#c8ccd2';
    ctx.fillRect(0, 0, 512, 512);
    for (var y = 0; y < 512; y++) {
      var v = 185 + Math.floor((Math.random() - 0.5) * 44);
      ctx.fillStyle = 'rgb(' + v + ',' + (v + 2) + ',' + (v + 6) + ')';
      ctx.fillRect(0, y, 512, 1);
    }
    // subtle machined turn rings
    for (var i = 0; i < 40; i++) {
      var yy = Math.floor(Math.random() * 512);
      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      ctx.fillRect(0, yy, 512, 2);
    }
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 1);
    return tex;
  }

  function createAmberRingTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 64;
    var ctx = canvas.getContext('2d');
    var g = ctx.createLinearGradient(0, 0, 256, 0);
    g.addColorStop(0, '#FFBE2E');
    g.addColorStop(0.55, '#FDA636');
    g.addColorStop(1, '#FF8C24');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 64);
    var tex = new THREE.CanvasTexture(canvas);
    return tex;
  }

  function createRubberTexture() {
    var canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 128;
    var ctx = canvas.getContext('2d');
    ctx.fillStyle = '#18181b';
    ctx.fillRect(0, 0, 128, 128);
    for (var i = 0; i < 900; i++) {
      var x = Math.random() * 128;
      var y = Math.random() * 128;
      var s = 14 + Math.random() * 20;
      ctx.fillStyle = 'rgb(' + s + ',' + s + ',' + (s + 2) + ')';
      ctx.fillRect(x, y, 2, 2);
    }
    var tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function SAPRoller3D(container, options) {
    if (!container || typeof THREE === 'undefined') return null;

    var opts = Object.assign(
      {
        type: 'carrying',
        od: 108, // mm (50 - 219)
        length: 750, // mm (150 - 2400)
        autoRotate: true,
        exploded: false,
        onUpdateSpecs: null,
      },
      options || {}
    );

    var state = {
      type: opts.type,
      od: opts.od,
      length: opts.length,
      autoRotate: opts.autoRotate,
      explodeTarget: opts.exploded ? 1 : 0,
      explodeCurrent: opts.exploded ? 1 : 0,
      rotX: 0.28,
      rotY: -0.58,
      targetRotX: 0.28,
      targetRotY: -0.58,
      zoom: 6.2,
      targetZoom: 6.2,
      dragging: false,
      lastX: 0,
      lastY: 0,
    };

    var width = container.clientWidth || 560;
    var height = container.clientHeight || 400;

    var scene = new THREE.Scene();

    var camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(0, 0, state.zoom);

    var renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studio Lighting Rig (Crisp key + cool steel fill + SAP Amber rim light!)
    var ambient = new THREE.AmbientLight(0xffffff, 0.55);
    scene.add(ambient);

    var keyLight = new THREE.DirectionalLight(0xfff5e6, 1.5);
    keyLight.position.set(6, 7, 6);
    scene.add(keyLight);

    var rimAmber = new THREE.DirectionalLight(0xfda636, 1.9);
    rimAmber.position.set(-6, 2, -4);
    scene.add(rimAmber);

    var fillCool = new THREE.DirectionalLight(0xdce6f5, 0.85);
    fillCool.position.set(0, -5, 4);
    scene.add(fillCool);

    var frontSpec = new THREE.PointLight(0xffbe2e, 0.8, 18);
    frontSpec.position.set(3, 1, 4);
    scene.add(frontSpec);

    // Floor Grid Ring for precision CAD studio vibe
    var gridGroup = new THREE.Group();
    gridGroup.position.y = -1.65;
    var gridHelper = new THREE.GridHelper(12, 16, 0xfda636, 0x2c2c34);
    gridHelper.material.transparent = true;
    gridHelper.material.opacity = 0.28;
    gridGroup.add(gridHelper);
    scene.add(gridGroup);

    // Shared procedural PBR materials
    var steelTex = createBrushedSteelTexture();
    var amberTex = createAmberRingTexture();
    var rubberTex = createRubberTexture();

    var matShellSteel = new THREE.MeshStandardMaterial({
      color: 0xd9dde3,
      map: steelTex,
      bumpMap: steelTex,
      bumpScale: 0.015,
      metalness: 0.88,
      roughness: 0.26,
    });

    var matInnerSteel = new THREE.MeshStandardMaterial({
      color: 0x3b3e46,
      metalness: 0.82,
      roughness: 0.42,
    });

    var matShaft = new THREE.MeshStandardMaterial({
      color: 0xf1f3f7,
      metalness: 0.94,
      roughness: 0.18,
    });

    var matAmber = new THREE.MeshStandardMaterial({
      color: 0xfda636,
      map: amberTex,
      metalness: 0.42,
      roughness: 0.28,
      emissive: 0xff8c24,
      emissiveIntensity: 0.16,
    });

    var matRubber = new THREE.MeshStandardMaterial({
      color: 0x1e1e23,
      map: rubberTex,
      bumpMap: rubberTex,
      bumpScale: 0.02,
      metalness: 0.1,
      roughness: 0.82,
    });

    var matChromeBall = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.98,
      roughness: 0.08,
    });

    var matSealBlack = new THREE.MeshStandardMaterial({
      color: 0x141418,
      metalness: 0.25,
      roughness: 0.65,
    });

    var rollerRoot = new THREE.Group();
    scene.add(rollerRoot);

    var parts = {
      shellGroup: null,
      leftCap: null,
      rightCap: null,
      leftBearing: null,
      rightBearing: null,
      leftSeal: null,
      rightSeal: null,
      shaft: null,
      decorGroup: null,
    };

    var halfL = 1.6;
    var rOuter = 0.5;

    function buildBearing(radius) {
      var g = new THREE.Group();
      var outerRace = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.72, radius * 0.72, 0.18, 32, 1, true),
        matInnerSteel
      );
      outerRace.rotation.z = Math.PI / 2;
      g.add(outerRace);

      var outerRing = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.62, radius * 0.1, 14, 32),
        matInnerSteel
      );
      outerRing.rotation.y = Math.PI / 2;
      g.add(outerRing);

      var innerRing = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.34, radius * 0.075, 14, 32),
        matShaft
      );
      innerRing.rotation.y = Math.PI / 2;
      g.add(innerRing);

      var ballCount = 9;
      var ballR = Math.max(0.032, radius * 0.082);
      var ballOrbit = radius * 0.48;
      var ballGeo = new THREE.SphereGeometry(ballR, 14, 14);
      for (var i = 0; i < ballCount; i++) {
        var ang = (i / ballCount) * Math.PI * 2;
        var ball = new THREE.Mesh(ballGeo, matChromeBall);
        ball.position.set(0, Math.cos(ang) * ballOrbit, Math.sin(ang) * ballOrbit);
        g.add(ball);
      }

      // Amber bearing retainer ring
      var retainer = new THREE.Mesh(
        new THREE.TorusGeometry(ballOrbit, ballR * 0.28, 10, 32),
        matAmber
      );
      retainer.rotation.y = Math.PI / 2;
      g.add(retainer);

      return g;
    }

    function buildSeal(radius) {
      var g = new THREE.Group();
      var body = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.78, radius * 0.78, 0.11, 32),
        matSealBlack
      );
      body.rotation.z = Math.PI / 2;
      g.add(body);

      var lip = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.64, radius * 0.045, 12, 36),
        matAmber
      );
      lip.rotation.y = Math.PI / 2;
      lip.position.x = 0.04;
      g.add(lip);

      var lip2 = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.44, radius * 0.032, 10, 32),
        matAmber
      );
      lip2.rotation.y = Math.PI / 2;
      lip2.position.x = 0.055;
      g.add(lip2);

      return g;
    }

    function buildEndCap(radius) {
      var g = new THREE.Group();
      var plate = new THREE.Mesh(
        new THREE.CylinderGeometry(radius * 0.99, radius * 0.99, 0.12, 40),
        matInnerSteel
      );
      plate.rotation.z = Math.PI / 2;
      g.add(plate);

      var weldRing = new THREE.Mesh(
        new THREE.TorusGeometry(radius * 0.97, 0.022, 12, 48),
        matAmber
      );
      weldRing.rotation.y = Math.PI / 2;
      weldRing.position.x = 0.05;
      g.add(weldRing);

      return g;
    }

    function rebuildModel() {
      while (rollerRoot.children.length > 0) {
        rollerRoot.remove(rollerRoot.children[0]);
      }

      // Normalize engineering mm values to clean 3D scene units
      var normR = 0.28 + ((state.od - 50) / (219 - 50)) * 0.56; // 0.28 .. 0.84
      var normL = 1.65 + ((state.length - 150) / (2400 - 150)) * 2.15; // 1.65 .. 3.80
      halfL = normL / 2;
      rOuter = normR;

      var shaftR = Math.max(0.085, rOuter * 0.22);
      var shaftL = normL + (state.type === 'gravity' ? 0.58 : 0.85);

      // Central EN8 Shaft
      var shaftGroup = new THREE.Group();
      var shaftMain = new THREE.Mesh(
        new THREE.CylinderGeometry(shaftR, shaftR, shaftL, 28),
        matShaft
      );
      shaftMain.rotation.z = Math.PI / 2;
      shaftGroup.add(shaftMain);

      // Chamfered shaft flat ends
      [-1, 1].forEach(function (side) {
        var collar = new THREE.Mesh(
          new THREE.CylinderGeometry(shaftR * 0.82, shaftR * 0.82, 0.22, 16),
          matInnerSteel
        );
        collar.rotation.z = Math.PI / 2;
        collar.position.x = side * (shaftL / 2 + 0.06);
        shaftGroup.add(collar);
      });
      parts.shaft = shaftGroup;
      rollerRoot.add(shaftGroup);

      // Outer Shell Group
      var shellGroup = new THREE.Group();
      var shellColor = state.type === 'gravity' ? 0xe7ebf0 : 0xd9dde3;
      matShellSteel.color.setHex(shellColor);
      matShellSteel.roughness = state.type === 'gravity' ? 0.16 : 0.26;

      var outerCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(rOuter, rOuter, normL, 48, 1, true),
        matShellSteel
      );
      outerCyl.rotation.z = Math.PI / 2;
      shellGroup.add(outerCyl);

      // Precision inner sleeve
      var innerCyl = new THREE.Mesh(
        new THREE.CylinderGeometry(rOuter * 0.89, rOuter * 0.89, normL - 0.04, 36, 1, true),
        matInnerSteel
      );
      innerCyl.rotation.z = Math.PI / 2;
      innerCyl.material.side = THREE.BackSide;
      shellGroup.add(innerCyl);

      // Subtle SAP brand amber shoulder bands on carrying/gravity rollers
      var bandOffset = normL * 0.42;
      [-1, 1].forEach(function (side) {
        var band = new THREE.Mesh(
          new THREE.CylinderGeometry(rOuter + 0.008, rOuter + 0.008, 0.085, 48, 1, true),
          matAmber
        );
        band.rotation.z = Math.PI / 2;
        band.position.x = side * bandOffset;
        shellGroup.add(band);
      });

      // Variant attachments
      if (state.type === 'impact') {
        var discCount = Math.max(7, Math.min(15, Math.round(normL * 4.2)));
        var discThick = (normL * 0.82) / discCount * 0.62;
        for (var d = 0; d < discCount; d++) {
          var t = discCount === 1 ? 0 : d / (discCount - 1) - 0.5;
          var xPos = t * normL * 0.82;
          var disc = new THREE.Mesh(
            new THREE.CylinderGeometry(rOuter * 1.19, rOuter * 1.19, discThick, 40),
            matRubber
          );
          disc.rotation.z = Math.PI / 2;
          disc.position.x = xPos;
          shellGroup.add(disc);

          if (d === 0 || d === discCount - 1 || d === Math.floor(discCount / 2)) {
            var accent = new THREE.Mesh(
              new THREE.TorusGeometry(rOuter * 1.195, 0.015, 10, 42),
              matAmber
            );
            accent.rotation.y = Math.PI / 2;
            accent.position.x = xPos;
            shellGroup.add(accent);
          }
        }
      } else if (state.type === 'return') {
        // Double helical rubber self-cleaning spiral rings
        [-1, 1].forEach(function (dir) {
          var pts = [];
          var turns = 3.2;
          var steps = 90;
          for (var s = 0; s <= steps; s++) {
            var frac = s / steps;
            var x = dir * (frac * (halfL - 0.14));
            var angle = frac * turns * Math.PI * 2 + (dir < 0 ? Math.PI : 0);
            pts.push(
              new THREE.Vector3(
                x,
                Math.cos(angle) * (rOuter + 0.055),
                Math.sin(angle) * (rOuter + 0.055)
              )
            );
          }
          var curve = new THREE.CatmullRomCurve3(pts);
          var tubeGeo = new THREE.TubeGeometry(curve, 80, 0.048, 10, false);
          var helix = new THREE.Mesh(tubeGeo, matRubber);
          shellGroup.add(helix);
        });
      } else if (state.type === 'gravity') {
        // Precision machined groove rings for drive belt / O-ring
        [-0.3, 0.3].forEach(function (frac) {
          var groove = new THREE.Mesh(
            new THREE.TorusGeometry(rOuter + 0.004, 0.024, 12, 42),
            matSealBlack
          );
          groove.rotation.y = Math.PI / 2;
          groove.position.x = normL * frac;
          shellGroup.add(groove);
        });
      }

      parts.shellGroup = shellGroup;
      rollerRoot.add(shellGroup);

      // End Caps, Bearings, Seals
      parts.leftCap = buildEndCap(rOuter);
      parts.rightCap = buildEndCap(rOuter);
      parts.leftCap.rotation.y = Math.PI;
      rollerRoot.add(parts.leftCap, parts.rightCap);

      parts.leftBearing = buildBearing(rOuter);
      parts.rightBearing = buildBearing(rOuter);
      parts.leftBearing.rotation.y = Math.PI;
      rollerRoot.add(parts.leftBearing, parts.rightBearing);

      parts.leftSeal = buildSeal(rOuter);
      parts.rightSeal = buildSeal(rOuter);
      parts.leftSeal.rotation.y = Math.PI;
      rollerRoot.add(parts.leftSeal, parts.rightSeal);

      applyExplodeOffset();

      if (typeof opts.onUpdateSpecs === 'function') {
        opts.onUpdateSpecs(computeSpecs());
      }
    }

    function applyExplodeOffset() {
      var e = state.explodeCurrent;
      if (!parts.leftCap) return;
      parts.leftCap.position.x = -(halfL + e * 0.42);
      parts.rightCap.position.x = halfL + e * 0.42;

      parts.leftBearing.position.x = -(halfL - 0.14 + e * 0.92);
      parts.rightBearing.position.x = halfL - 0.14 + e * 0.92;

      parts.leftSeal.position.x = -(halfL + 0.02 + e * 1.38);
      parts.rightSeal.position.x = halfL + 0.02 + e * 1.38;
    }

    function computeSpecs() {
      var wall = state.od >= 133 ? 4.5 : state.od >= 89 ? 3.5 : state.od >= 63.5 ? 2.6 : 2.0;
      var shaftMm = state.od >= 159 ? 35 : state.od >= 127 ? 30 : state.od >= 89 ? 25 : 20;
      var bearing =
        shaftMm >= 35 ? '6307 2RS' : shaftMm >= 30 ? '6306 2RS' : shaftMm >= 25 ? '6205 2RS' : '6204 2RS';
      var tubeArea = Math.PI * (Math.pow(state.od / 2, 2) - Math.pow(state.od / 2 - wall, 2));
      var steelVol = tubeArea * state.length + Math.PI * Math.pow(shaftMm / 2, 2) * (state.length + 120);
      var weightKg = (steelVol * 7.85e-6) * (state.type === 'impact' ? 1.24 : state.type === 'return' ? 1.12 : 1.0);
      var loadKg = Math.round((shaftMm * shaftMm * 0.42) * (state.type === 'gravity' ? 0.55 : 1.0));
      return {
        type: state.type,
        od: state.od,
        length: state.length,
        wall: wall.toFixed(1),
        shaft: shaftMm,
        bearing: bearing,
        weight: weightKg.toFixed(1),
        load: loadKg,
      };
    }

    rebuildModel();

    // Pointer Drag Orbit Controls
    function onDown(x, y) {
      state.dragging = true;
      state.lastX = x;
      state.lastY = y;
    }
    function onMove(x, y) {
      if (!state.dragging) return;
      var dx = x - state.lastX;
      var dy = y - state.lastY;
      state.lastX = x;
      state.lastY = y;
      state.targetRotY += dx * 0.0085;
      state.targetRotX = Math.max(-1.1, Math.min(1.1, state.targetRotX + dy * 0.0065));
    }
    function onUp() {
      state.dragging = false;
    }

    renderer.domElement.addEventListener('pointerdown', function (e) {
      onDown(e.clientX, e.clientY);
      renderer.domElement.setPointerCapture && renderer.domElement.setPointerCapture(e.pointerId);
    });
    window.addEventListener('pointermove', function (e) {
      onMove(e.clientX, e.clientY);
    });
    window.addEventListener('pointerup', onUp);

    renderer.domElement.addEventListener(
      'wheel',
      function (e) {
        e.preventDefault();
        state.targetZoom = Math.max(3.6, Math.min(9.5, state.targetZoom + e.deltaY * 0.004));
      },
      { passive: false }
    );

    renderer.domElement.addEventListener('dblclick', function () {
      state.targetRotX = 0.28;
      state.targetRotY = -0.58;
      state.targetZoom = 6.2;
    });

    function handleResize() {
      var w = container.clientWidth || 560;
      var h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    window.addEventListener('resize', handleResize);

    var clock = new THREE.Clock();
    var rafId = null;

    function animate() {
      rafId = requestAnimationFrame(animate);
      var dt = Math.min(clock.getDelta(), 0.05);

      if (state.autoRotate && !state.dragging) {
        state.targetRotY += dt * 0.42;
      }

      // Spin roller around its own axis gently
      if (parts.shellGroup) {
        parts.shellGroup.rotation.x += dt * 0.65;
      }
      if (parts.leftCap) parts.leftCap.rotation.x += dt * 0.65;
      if (parts.rightCap) parts.rightCap.rotation.x += dt * 0.65;
      if (parts.leftBearing) parts.leftBearing.rotation.x += dt * 0.65;
      if (parts.rightBearing) parts.rightBearing.rotation.x += dt * 0.65;

      // Smooth damped camera & explode transitions
      state.rotX += (state.targetRotX - state.rotX) * 0.09;
      state.rotY += (state.targetRotY - state.rotY) * 0.09;
      state.zoom += (state.targetZoom - state.zoom) * 0.1;
      state.explodeCurrent += (state.explodeTarget - state.explodeCurrent) * 0.08;

      rollerRoot.rotation.x = state.rotX;
      rollerRoot.rotation.y = state.rotY;
      camera.position.z = state.zoom;
      applyExplodeOffset();

      renderer.render(scene, camera);
    }
    animate();

    return {
      setType: function (t) {
        state.type = t;
        rebuildModel();
      },
      setOD: function (od) {
        state.od = Number(od);
        rebuildModel();
      },
      setLength: function (len) {
        state.length = Number(len);
        rebuildModel();
      },
      setExploded: function (flag) {
        state.explodeTarget = flag ? 1 : 0;
      },
      toggleExploded: function () {
        state.explodeTarget = state.explodeTarget > 0.5 ? 0 : 1;
        return state.explodeTarget > 0.5;
      },
      toggleAutoRotate: function () {
        state.autoRotate = !state.autoRotate;
        return state.autoRotate;
      },
      resetView: function () {
        state.targetRotX = 0.28;
        state.targetRotY = -0.58;
        state.targetZoom = 6.2;
      },
      getSpecs: computeSpecs,
      destroy: function () {
        cancelAnimationFrame(rafId);
        window.removeEventListener('resize', handleResize);
        renderer.dispose();
      },
    };
  }

  window.SAPRoller3D = SAPRoller3D;
})();
