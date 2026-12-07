/* «Бұйрық жеткен сәт» — 3D анимация (three.js r149).
   Барлық қозғалыс уақытқа (t, секунд) тәуелді: renderAt(t) кез келген кадрды бірдей салады. */
(function () {
  'use strict';
  var DURATION = 58;

  /* Диктор мәтіні / субтитрлер. 5–8 жолдар — «Зілді бұйрық» өлеңінің 1-шумағы (оқулық, 75-бет). */
  var SUBS = [
    [4.5, 10.3, 'Алатаудың етегі. Жайлауда ауыл бейбіт тіршілігін кешіп жатыр.'],
    [10.5, 16.2, 'Ошақта қазан қайнап, бала-шаға ойнап, мал өрісте жайылып жүр.'],
    [16.5, 21.6, 'Кенет алыстан шаң көтерілді. Верный жақтан шабарман келе жатыр.'],
    [22.0, 27.6, 'Ауыл үнсіз қалды. Жұрт шабарманның айналасына жиналды.'],
    [28.0, 31.4, '«Верныйдан» жандаралдар бұйрық қылды,'],
    [31.5, 34.9, 'Құйрығы бұйрығының тіпті зілді.'],
    [35.0, 38.4, '«Отыз бір – он тоғызды алады» деген.'],
    [38.5, 42.2, 'Суық хабар халықты бұлқындырды.'],
    [42.5, 45.4, 'Ана баласына қарады. Қария үнсіз жерге көз салды.'],
    [45.5, 48.5, 'Жігіттер бір-біріне қарасты. Ауылды ауыр үнсіздік басты.'],
    [49.0, 53.4, 'Бір хабар елдің көңіл күйін қалай өзгертті?'],
    [53.5, 58.0, 'Одан кейін не болғанын өлеңнен бірге анықтайық.']
  ];

  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function smooth(a, b, x) { var k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }
  function ease(k) { k = clamp(k, 0, 1); return k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; }
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function angLerp(a, b, k) { var d = ((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI; return a + d * k; }

  function create(container, opts) {
    opts = opts || {};
    var T = window.THREE;
    if (T.ColorManagement) T.ColorManagement.legacyMode = false;
    var W = container.clientWidth || 1280, H = container.clientHeight || 720;
    var renderer = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: !!opts.capture });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.pixelRatio || 1.5));
    renderer.setSize(W, H);
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.95;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    var scene = new T.Scene();
    var fogWarm = new T.Color('#f0d9b4'), fogCold = new T.Color('#a3adb8');
    scene.fog = new T.FogExp2(fogWarm.clone(), 0.0021);
    var camera = new T.PerspectiveCamera(40, W / H, 0.1, 1500);

    /* ---------- Аспан ---------- */
    var skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, fog: false,
      uniforms: { mood: { value: 0 }, sunDir: { value: new T.Vector3(0.6, 0.35, 0.7).normalize() } },
      vertexShader: 'varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
      fragmentShader: [
        'uniform float mood; uniform vec3 sunDir; varying vec3 vP;',
        'void main(){ float h = clamp(vP.y,0.0,1.0);',
        ' vec3 topW = vec3(0.36,0.60,0.82), horW = vec3(0.98,0.86,0.66);',
        ' vec3 topC = vec3(0.33,0.40,0.50), horC = vec3(0.70,0.73,0.76);',
        ' vec3 top = mix(topW, topC, mood), hor = mix(horW, horC, mood);',
        ' vec3 c = mix(hor, top, pow(h, 0.55));',
        ' float s = max(dot(normalize(vP), sunDir), 0.0);',
        ' c += vec3(1.0,0.80,0.5) * pow(s, 24.0) * 0.55 * (1.0-mood*0.8);',
        ' if (vP.y < 0.0) c = hor;',
        ' gl_FragColor = vec4(c,1.0); }'
      ].join('\n')
    });
    var sky = new T.Mesh(new T.SphereGeometry(900, 32, 16), skyMat);
    scene.add(sky);

    /* ---------- Жарық ---------- */
    var hemi = new T.HemisphereLight('#cfe3f2', '#8a7148', 0.55);
    scene.add(hemi);
    var sun = new T.DirectionalLight('#ffd9a3', 2.1);
    sun.position.set(55, 40, 45);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.near = 10; sc.far = 160;
    sun.shadow.bias = -0.0004;
    scene.add(sun); scene.add(sun.target);
    var fireLight = new T.PointLight('#ff9a4a', 1.2, 6, 2);
    fireLight.position.set(-3, 0.6, 3);
    scene.add(fireLight);

    /* ---------- Текстуралар ---------- */
    function canvasTex(w, h, draw) {
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
    }
    var puffTex = canvasTex(128, 128, function (g, w) {
      var gr = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2);
      gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, w, w);
    });
    var feltTex = canvasTex(256, 128, function (g, w, h) {
      g.fillStyle = '#f1e6cf'; g.fillRect(0, 0, w, h);
      var r = rng(7);
      for (var i = 0; i < 1600; i++) { g.fillStyle = 'rgba(120,90,50,' + (r() * 0.06) + ')'; g.fillRect(r() * w, r() * h, 2, 2); }
      g.fillStyle = '#a3322a'; g.fillRect(0, h * 0.62, w, h * 0.07);
      g.fillStyle = '#e4b04a';
      for (var x = 0; x < w; x += 16) { g.beginPath(); g.moveTo(x, h * 0.655); g.lineTo(x + 8, h * 0.625); g.lineTo(x + 16, h * 0.655); g.lineTo(x + 8, h * 0.685); g.closePath(); g.fill(); }
    });
    feltTex.wrapS = T.RepeatWrapping; feltTex.repeat.set(4, 1);
    var doorTex = canvasTex(128, 192, function (g, w, h) {
      g.fillStyle = '#b5482c'; g.fillRect(0, 0, w, h);
      g.strokeStyle = '#f0c25a'; g.lineWidth = 6; g.strokeRect(10, 10, w - 20, h - 20);
      g.lineWidth = 4;
      for (var k = 0; k < 2; k++) {
        var cy = h * (0.32 + k * 0.36);
        g.beginPath(); g.moveTo(w / 2, cy - 26); g.bezierCurveTo(w / 2 + 34, cy - 30, w / 2 + 30, cy + 10, w / 2, cy + 2);
        g.bezierCurveTo(w / 2 - 30, cy + 10, w / 2 - 34, cy - 30, w / 2, cy - 26); g.stroke();
        g.beginPath(); g.moveTo(w / 2 - 30, cy + 24); g.quadraticCurveTo(w / 2, cy + 4, w / 2 + 30, cy + 24); g.stroke();
      }
    });
    var paperTex = canvasTex(256, 180, function (g, w, h) {
      g.fillStyle = '#f4ecd6'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#5b4632';
      for (var i = 0; i < 9; i++) g.fillRect(24, 28 + i * 15, w - 48 - (i % 3) * 22, 4);
      g.fillStyle = '#9b2c22'; g.beginPath(); g.arc(w - 46, h - 34, 18, 0, 7); g.fill();
    });

    /* Бет-әлпет: mood 0 = күлімсіреу, 1 = бейтарап, 2 = алаң */
    function faceTex(o, mood) {
      return canvasTex(512, 256, function (g, w, h) {
        g.fillStyle = o.skin; g.fillRect(0, 0, w, h);
        var cx = w * 0.25, cy = h * 0.52;
        g.fillStyle = 'rgba(214,110,90,0.28)';
        g.beginPath(); g.ellipse(cx - 40, cy + 20, 15, 9, 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx + 40, cy + 20, 15, 9, 0, 0, 7); g.fill();
        var down = o.eyesDown && mood === 2;
        for (var s = -1; s <= 1; s += 2) {
          var ex = cx + s * 27, ey = cy - 8;
          g.fillStyle = '#fbf6ee'; g.beginPath(); g.ellipse(ex, ey, 11, down ? 5 : 9, 0, 0, 7); g.fill();
          g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(ex + (mood === 2 && !down ? -1 : 0), ey + (down ? 2 : 1), down ? 4 : 6, 0, 7); g.fill();
          g.fillStyle = '#ffffff'; g.beginPath(); g.arc(ex + 2, ey - 2, 1.8, 0, 7); g.fill();
          if (down) { g.fillStyle = o.skin; g.fillRect(ex - 13, ey - 12, 26, 9); }
          g.strokeStyle = o.brow; g.lineWidth = 5; g.lineCap = 'round';
          g.beginPath();
          if (mood === 2) { g.moveTo(ex - s * 13, ey - 27); g.quadraticCurveTo(ex, ey - 22, ex + s * 12, ey - 17); }
          else if (mood === 1) { g.moveTo(ex - s * 13, ey - 20); g.lineTo(ex + s * 12, ey - 21); }
          else { g.moveTo(ex - s * 13, ey - 21); g.quadraticCurveTo(ex, ey - 27, ex + s * 12, ey - 20); }
          g.stroke();
        }
        g.strokeStyle = 'rgba(120,70,45,0.55)'; g.lineWidth = 3;
        g.beginPath(); g.moveTo(cx - 3, cy + 4); g.lineTo(cx - 6, cy + 20); g.lineTo(cx + 3, cy + 21); g.stroke();
        if (o.age) {
          g.strokeStyle = 'rgba(110,60,40,0.35)'; g.lineWidth = 2;
          for (var k = 0; k < 3; k++) { g.beginPath(); g.moveTo(cx - 22, cy - 42 - k * 7); g.lineTo(cx + 22, cy - 42 - k * 7); g.stroke(); }
        }
        g.strokeStyle = '#7a3428'; g.lineWidth = 4; g.beginPath();
        if (mood === 0) { g.moveTo(cx - 16, cy + 32); g.quadraticCurveTo(cx, cy + 44, cx + 16, cy + 32); }
        else if (mood === 1) { g.moveTo(cx - 12, cy + 36); g.lineTo(cx + 12, cy + 36); }
        else { g.moveTo(cx - 14, cy + 40); g.quadraticCurveTo(cx, cy + 32, cx + 14, cy + 40); }
        g.stroke();
        if (o.moustache) {
          g.fillStyle = o.moustache; g.beginPath(); g.ellipse(cx - 12, cy + 27, 14, 5, 0.25, 0, 7); g.ellipse(cx + 12, cy + 27, 14, 5, -0.25, 0, 7); g.fill();
        }
      });
    }

    /* ---------- Материалдар ---------- */
    var matCache = {};
    function mat(color, rough, extra) {
      var k = color + '|' + (rough || 0.85) + (extra ? JSON.stringify(extra) : '');
      if (!matCache[k]) { var p = { color: color, roughness: rough == null ? 0.85 : rough, metalness: 0 }; if (extra) for (var e in extra) p[e] = extra[e]; matCache[k] = new T.MeshStandardMaterial(p); }
      return matCache[k];
    }
    function mesh(geo, m, cast) { var x = new T.Mesh(geo, m); x.castShadow = cast !== false; x.receiveShadow = true; return x; }

    /* ---------- Жер бедері ---------- */
    function hNoise(x, z) {
      return Math.sin(x * 0.021) * Math.cos(z * 0.017) * 6 + Math.sin(x * 0.053 + 1.3) * Math.sin(z * 0.047) * 2.4 + Math.cos(x * 0.011 - z * 0.013) * 4;
    }
    function heightAt(x, z) { var r = Math.sqrt(x * x + z * z); return smooth(30, 120, r) * (hNoise(x, z) + 5) + smooth(140, 320, -z) * 30; }
    var gGeo = new T.PlaneGeometry(1400, 1400, 160, 160); gGeo.rotateX(-Math.PI / 2);
    var gPos = gGeo.attributes.position, gCol = [];
    var cA = new T.Color('#909447'), cB = new T.Color('#6e7c3e'), cC = new T.Color('#ad9557'), tmpC = new T.Color();
    for (var i = 0; i < gPos.count; i++) {
      var x = gPos.getX(i), z = gPos.getZ(i);
      gPos.setY(i, heightAt(x, z));
      var n = (Math.sin(x * 0.09) * Math.cos(z * 0.11) + 1) / 2;
      tmpC.copy(cA).lerp(cB, n).lerp(cC, clamp((Math.sqrt(x * x + z * z) - 40) / 200, 0, 0.6));
      gCol.push(tmpC.r, tmpC.g, tmpC.b);
    }
    gGeo.setAttribute('color', new T.Float32BufferAttribute(gCol, 3));
    gGeo.computeVertexNormals();
    var ground = mesh(gGeo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), false);
    scene.add(ground);
    // жол
    var road = mesh(new T.PlaneGeometry(3, 140), mat('#b39a6e', 1), false);
    road.rotation.x = -Math.PI / 2; road.rotation.z = Math.atan2(85, -55) + Math.PI / 2; road.position.set(44, 0.03, -30);
    scene.add(road);

    /* ---------- Таулар (Алатау) ---------- */
    var R = rng(42);
    for (var m = 0; m < 16; m++) {
      var hgt = 140 + R() * 160, rad = 130 + R() * 110;
      var geo = new T.ConeGeometry(rad, hgt, 28, 8, true);
      var p = geo.attributes.position, cols = [];
      var snow = new T.Color('#eef2f8'), rock = new T.Color('#8a9ab4'), rockD = new T.Color('#66748f');
      for (var j = 0; j < p.count; j++) {
        var px = p.getX(j), py = p.getY(j), pz = p.getZ(j);
        var k = (py + hgt / 2) / hgt;
        var jit = (Math.sin(px * 0.11 + m) + Math.cos(pz * 0.13 + m * 2)) * 7 * (1 - k);
        if (k < 0.98) { p.setX(j, px + jit); p.setZ(j, pz + jit * 0.8); p.setY(j, py + Math.sin(px * 0.05 + pz * 0.07) * 6 * (1 - k)); }
        var sn = k > 0.8 + Math.sin(px * 0.2) * 0.05 ? 1 : 0;
        tmpC.copy(rockD).lerp(rock, (Math.sin(px * 0.3 + pz * 0.2) + 1) / 2).lerp(snow, sn);
        cols.push(tmpC.r, tmpC.g, tmpC.b);
      }
      geo.setAttribute('color', new T.Float32BufferAttribute(cols, 3));
      geo.computeVertexNormals();
      var mt = mesh(geo, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.95, flatShading: true, fog: false }), false); mt.userData.mtn = 1;
      mt.position.set(-560 + m * 75 + R() * 40, hgt / 2 + 4, -360 - R() * 120);
      scene.add(mt);
    }

    /* ---------- Шөп, гүл (instanced) ---------- */
    var R2 = rng(5);
    var grassGeo = new T.ConeGeometry(0.035, 0.3, 3); grassGeo.translate(0, 0.15, 0);
    var grass = new T.InstancedMesh(grassGeo, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }), 7000);
    var flowerGeo = new T.SphereGeometry(0.045, 6, 4); flowerGeo.translate(0, 0.28, 0);
    var flowers = new T.InstancedMesh(flowerGeo, new T.MeshStandardMaterial({ color: '#ffffff', roughness: 0.6 }), 700);
    var dm = new T.Object3D(), gc = new T.Color();
    for (var g = 0; g < 7000; g++) {
      var a = R2() * 6.283, rr = 3 + Math.pow(R2(), 0.8) * 48;
      var gx = Math.cos(a) * rr, gz = Math.sin(a) * rr;
      dm.position.set(gx, heightAt(gx, gz), gz); dm.rotation.set((R2() - .5) * .4, R2() * 6, (R2() - .5) * .4);
      var sc2 = 0.5 + R2() * 0.8; dm.scale.set(sc2, sc2 * (0.8 + R2()), sc2); dm.updateMatrix();
      grass.setMatrixAt(g, dm.matrix); grass.setColorAt(g, gc.setHSL(0.17 + R2() * 0.06, 0.38, 0.2 + R2() * 0.1));
    }
    for (var f = 0; f < 700; f++) {
      var a2 = R2() * 6.283, r3 = 8 + R2() * 55, fx = Math.cos(a2) * r3, fz = Math.sin(a2) * r3;
      dm.position.set(fx, heightAt(fx, fz), fz); dm.rotation.set(0, 0, 0); dm.scale.setScalar(0.7 + R2() * 0.7); dm.updateMatrix();
      flowers.setMatrixAt(f, dm.matrix); flowers.setColorAt(f, gc.set(R2() < 0.7 ? '#d8352a' : (R2() < .5 ? '#f2c94c' : '#f3efe6')));
    }
    grass.receiveShadow = true; scene.add(grass); scene.add(flowers);

    /* ---------- Қойлар ---------- */
    var sheepBody = new T.SphereGeometry(0.42, 10, 8); sheepBody.scale(1.25, 0.85, 0.9); sheepBody.translate(0, 0.55, 0);
    var sheep = new T.InstancedMesh(sheepBody, mat('#efe7d6', 1), 46); sheep.castShadow = true;
    var sheepHead = new T.SphereGeometry(0.17, 8, 6); sheepHead.translate(0.55, 0.62, 0);
    var sheepH = new T.InstancedMesh(sheepHead, mat('#3b2c22', 0.9), 46);
    var sheepPos = [];
    for (var s = 0; s < 46; s++) {
      var sx = -40 + R2() * 22, sz = 18 + R2() * 18; sheepPos.push([sx, sz, R2() * 6.28, R2()]);
    }
    scene.add(sheep); scene.add(sheepH);

    /* ---------- Киіз үйлер ---------- */
    function yurt(x, z, scale) {
      var gp = new T.Group();
      var wall = mesh(new T.CylinderGeometry(2.6, 2.6, 1.6, 40, 1, true), new T.MeshStandardMaterial({ map: feltTex, roughness: 0.95, side: T.DoubleSide }));
      wall.position.y = 0.8; gp.add(wall);
      var prof = [];
      for (var q = 0; q <= 10; q++) { var kq = q / 10; prof.push(new T.Vector2(lerp(2.68, 0.45, kq), 1.6 + Math.sin(kq * Math.PI / 2) * 1.35)); }
      var roof = mesh(new T.LatheGeometry(prof, 40), mat('#e9dcc1', 0.95)); gp.add(roof);
      var band = mesh(new T.TorusGeometry(2.64, 0.05, 6, 48), mat('#8a2f23', 0.8)); band.rotation.x = Math.PI / 2; band.position.y = 1.62; gp.add(band);
      for (var b = 0; b < 8; b++) {
        var strap = mesh(new T.BoxGeometry(0.06, 1.4, 0.02), mat('#7a2a20', 0.8));
        var aa = b / 8 * 6.283; strap.position.set(Math.cos(aa) * 1.85, 2.35, Math.sin(aa) * 1.85);
        strap.lookAt(0, 3.4, 0); gp.add(strap);
      }
      var shan = mesh(new T.TorusGeometry(0.48, 0.08, 8, 24), mat('#6b4426', 0.7)); shan.rotation.x = Math.PI / 2; shan.position.y = 2.95; gp.add(shan);
      var door = mesh(new T.PlaneGeometry(0.95, 1.4), new T.MeshStandardMaterial({ map: doorTex, roughness: 0.8 }));
      door.position.set(0, 0.7, 2.62); gp.add(door);
      gp.position.set(x, 0, z); gp.scale.setScalar(scale || 1);
      gp.rotation.y = Math.atan2(-x, -z);
      scene.add(gp);
      return [x, 3.0 * (scale || 1), z];
    }
    var chimneys = [];
    [[-9, -6, 1], [-11, 5, 1.05], [10, -7, 1], [12, 5, 1.1], [0, -12, 1.15], [-4, 14, 0.95], [6, 14, 1]].forEach(function (y) { chimneys.push(yurt(y[0], y[1], y[2])); });

    // Ошақ пен қазан
    var hearth = new T.Group();
    for (var st = 0; st < 3; st++) { var stone = mesh(new T.DodecahedronGeometry(0.22), mat('#6c645a', 1)); stone.position.set(Math.cos(st * 2.1) * 0.45, 0.15, Math.sin(st * 2.1) * 0.45); hearth.add(stone); }
    var qazan = mesh(new T.SphereGeometry(0.5, 20, 10, 0, 6.283, Math.PI / 2, Math.PI / 2), mat('#1f1c1a', 0.45, { side: T.DoubleSide }));
    qazan.position.y = 0.78; hearth.add(qazan);
    var rim = mesh(new T.TorusGeometry(0.5, 0.04, 6, 24), mat('#2a2522', 0.4)); rim.rotation.x = Math.PI / 2; rim.position.y = 0.78; hearth.add(rim);
    var flame = mesh(new T.ConeGeometry(0.22, 0.45, 8), new T.MeshBasicMaterial({ color: '#ffb347', transparent: true, opacity: 0.85 }), false); flame.position.y = 0.3; hearth.add(flame);
    hearth.position.set(-3, 0, 3); scene.add(hearth);
    // Күбі (саба орнына)
    var kubi = mesh(new T.CylinderGeometry(0.32, 0.4, 1.0, 16), mat('#6e4a2c', 0.8)); kubi.position.set(6.6, 0.5, 1.4); scene.add(kubi);
    var pispek = mesh(new T.CylinderGeometry(0.03, 0.03, 1.3, 6), mat('#a77d4e', 0.8)); scene.add(pispek);
    // Керме (ат байлайтын арқан)
    for (var pl = 0; pl < 2; pl++) { var post = mesh(new T.CylinderGeometry(0.06, 0.07, 1.5, 6), mat('#6b4c2e')); post.position.set(-9 + pl * 4, 0.75, -1.5); scene.add(post); }
    var rope = mesh(new T.CylinderGeometry(0.02, 0.02, 4, 4), mat('#8a7350')); rope.rotation.z = Math.PI / 2; rope.position.set(-7, 1.35, -1.5); scene.add(rope);

    /* ---------- Жылқы ---------- */
    function horse(color, maneColor) {
      var gp = new T.Group(), body = mat(color, 0.75), dark = mat(maneColor || '#1e1612', 0.9);
      var torso = mesh(new T.CapsuleGeometry(0.36, 1.0, 6, 12), body); torso.rotation.x = Math.PI / 2; torso.position.y = 1.25; gp.add(torso);
      var neckP = new T.Group(); neckP.position.set(0, 1.45, 0.62); gp.add(neckP);
      var neck = mesh(new T.CylinderGeometry(0.17, 0.26, 0.85, 10), body); neck.position.set(0, 0.32, 0.12); neck.rotation.x = 0.6; neckP.add(neck);
      var head = mesh(new T.CapsuleGeometry(0.15, 0.45, 4, 10), body); head.rotation.x = 1.9; head.position.set(0, 0.68, 0.48); neckP.add(head);
      var mane = mesh(new T.BoxGeometry(0.06, 0.7, 0.18), dark); mane.position.set(0, 0.42, -0.05); mane.rotation.x = 0.6; neckP.add(mane);
      for (var e = -1; e <= 1; e += 2) { var ear = mesh(new T.ConeGeometry(0.05, 0.14, 4), body); ear.position.set(e * 0.08, 0.86, 0.33); neckP.add(ear); }
      var tail = mesh(new T.CylinderGeometry(0.05, 0.11, 0.8, 6), dark); tail.position.set(0, 1.1, -0.95); tail.rotation.x = -0.4; gp.add(tail);
      var blanket = mesh(new T.BoxGeometry(0.8, 0.06, 0.7), mat('#a8322a', 0.8)); blanket.position.set(0, 1.62, 0); gp.add(blanket);
      var legs = [];
      [[-0.2, 0.55], [0.2, 0.55], [-0.2, -0.55], [0.2, -0.55]].forEach(function (lp) {
        var piv = new T.Group(); piv.position.set(lp[0], 1.05, lp[1]);
        var leg = mesh(new T.CylinderGeometry(0.07, 0.06, 1.0, 6), body); leg.position.y = -0.5; piv.add(leg);
        var hoof = mesh(new T.CylinderGeometry(0.075, 0.085, 0.12, 6), dark); hoof.position.y = -1.0; piv.add(hoof);
        gp.add(piv); legs.push(piv);
      });
      scene.add(gp);
      return { root: gp, legs: legs, neck: neckP };
    }
    function animHorse(hh, phase, gallop, graze) {
      var a = gallop ? 0.75 : 0.25;
      hh.legs[0].rotation.x = Math.sin(phase) * a; hh.legs[1].rotation.x = Math.sin(phase + 0.6) * a;
      hh.legs[2].rotation.x = Math.sin(phase + Math.PI) * a; hh.legs[3].rotation.x = Math.sin(phase + Math.PI + 0.6) * a;
      if (!gallop && !(phase)) { hh.legs.forEach(function (l) { l.rotation.x = 0; }); }
      hh.neck.rotation.x = graze ? 1.05 : (gallop ? Math.sin(phase * 2) * 0.08 : 0);
      hh.root.children[0].position.y = 1.25 + (gallop ? Math.abs(Math.sin(phase)) * 0.12 : 0);
    }

    /* ---------- Адамдар ---------- */
    var SKIN = ['#d9a77c', '#c9946a', '#e0b38c', '#c48a62'];
    var people = [];
    function person(o) {
      var root = new T.Group(), s = o.scale || 1;
      var coatM = mat(o.coat, 0.9), trimM = mat(o.trim || '#3b2414', 0.8), skinM = mat(o.skin, 0.7);
      if (!o.seated) {
        for (var l = -1; l <= 1; l += 2) { var boot = mesh(new T.CylinderGeometry(0.075, 0.09, 0.42, 8), mat('#2a1d15', 0.6)); boot.position.set(l * 0.1, 0.21, 0); root.add(boot); }
      }
      var prof = o.female
        ? [[0.05, 0.12], [0.36, 0.14], [0.31, 0.6], [0.25, 1.0], [0.24, 1.25], [0.15, 1.38], [0.05, 1.4]]
        : [[0.05, 0.32], [0.3, 0.34], [0.27, 0.7], [0.25, 1.0], [0.26, 1.25], [0.16, 1.38], [0.05, 1.4]];
      var coat = mesh(new T.LatheGeometry(prof.map(function (p) { return new T.Vector2(p[0], p[1]); }), 16), coatM); root.add(coat);
      var belt = mesh(new T.TorusGeometry(0.255, 0.035, 6, 20), trimM); belt.rotation.x = Math.PI / 2; belt.position.y = 0.98; root.add(belt);
      var arms = [];
      for (var a = -1; a <= 1; a += 2) {
        var piv = new T.Group(); piv.position.set(a * 0.29, 1.28, 0);
        var arm = mesh(new T.CylinderGeometry(0.07, 0.085, 0.58, 8), coatM); arm.position.y = -0.29; piv.add(arm);
        var hand = mesh(new T.SphereGeometry(0.065, 8, 6), skinM); hand.position.y = -0.6; piv.add(hand);
        piv.rotation.z = a * 0.12; root.add(piv); arms.push(piv);
      }
      var headP = new T.Group(); headP.position.y = 1.43; root.add(headP);
      var tex = [faceTex(o, 0), faceTex(o, 1), faceTex(o, 2)];
      var faceM = new T.MeshStandardMaterial({ map: tex[0], roughness: 0.65 });
      var head = mesh(new T.SphereGeometry(0.21, 24, 16), faceM); head.position.y = 0.2; headP.add(head);
      var hm = mat(o.hatColor || '#5a3a22', 0.95);
      if (o.hat === 'tymaq') {
        var crown = mesh(new T.SphereGeometry(0.25, 16, 10, 0, 6.283, 0, Math.PI * 0.55), hm); crown.position.y = 0.26; crown.scale.set(1.05, 1.15, 1.05); headP.add(crown);
        var rimT = mesh(new T.TorusGeometry(0.22, 0.07, 8, 18), mat('#8a6040', 1)); rimT.rotation.x = Math.PI / 2; rimT.position.y = 0.3; headP.add(rimT);
        for (var e = -1; e <= 1; e += 2) { var flap = mesh(new T.BoxGeometry(0.08, 0.26, 0.2), mat('#8a6040', 1)); flap.position.set(e * 0.22, 0.12, -0.03); headP.add(flap); }
        var back = mesh(new T.BoxGeometry(0.34, 0.24, 0.07), mat('#8a6040', 1)); back.position.set(0, 0.12, -0.2); headP.add(back);
      } else if (o.hat === 'borik') {
        var fur = mesh(new T.CylinderGeometry(0.235, 0.225, 0.12, 18), mat('#4a3020', 1)); fur.position.y = 0.33; headP.add(fur);
        var top = mesh(new T.SphereGeometry(0.2, 16, 8, 0, 6.283, 0, Math.PI / 2), hm); top.position.y = 0.37; top.scale.y = 0.8; headP.add(top);
      } else if (o.hat === 'kimeshek') {
        var wrap = mesh(new T.SphereGeometry(0.235, 20, 14, Math.PI * 0.95, Math.PI * 1.1), mat('#f4f1ea', 0.9, { side: T.DoubleSide })); wrap.position.y = 0.2; headP.add(wrap);
        var wtop = mesh(new T.SphereGeometry(0.235, 20, 10, 0, 6.283, 0, Math.PI * 0.32), mat('#f4f1ea', 0.9)); wtop.position.y = 0.2; headP.add(wtop);
        var turban = mesh(new T.TorusGeometry(0.2, 0.08, 10, 20), mat('#efe9dd', 0.9)); turban.rotation.x = Math.PI / 2; turban.position.y = 0.36; headP.add(turban);
        var bib = mesh(new T.CylinderGeometry(0.17, 0.26, 0.34, 16, 1, true, -1.1, 2.2), mat('#f4f1ea', 0.9, { side: T.DoubleSide })); bib.position.y = -0.15; headP.add(bib);
      } else if (o.hat === 'taqiya') {
        var tq = mesh(new T.CylinderGeometry(0.17, 0.2, 0.14, 16), hm); tq.position.y = 0.37; headP.add(tq);
        if (o.uki) { var uk = mesh(new T.ConeGeometry(0.04, 0.26, 6), mat('#f6f3ee', 1)); uk.scale.setScalar(0.8); uk.position.set(0.06, 0.5, -0.08); uk.rotation.set(-0.4, 0, -0.35); headP.add(uk); }
        if (o.braids) for (var br = -1; br <= 1; br += 2) { var bd = mesh(new T.CylinderGeometry(0.035, 0.025, 0.55, 6), mat('#1c1410', 0.8)); bd.position.set(br * 0.15, -0.05, -0.12); headP.add(bd); }
        var hair = mesh(new T.SphereGeometry(0.215, 16, 8, 0, 6.283, 0, Math.PI * 0.42), mat('#1c1410', 0.9)); hair.position.y = 0.2; hair.rotation.x = -0.25; headP.add(hair);
      }
      if (o.beard) { var beard = mesh(new T.ConeGeometry(0.13, 0.34, 10), mat(o.beard, 1)); beard.rotation.x = Math.PI; beard.position.set(0, -0.12, 0.13); headP.add(beard); }
      if (o.staff) { var stf = mesh(new T.CylinderGeometry(0.025, 0.03, 1.5, 6), mat('#5a3d24')); stf.position.set(0, -0.1, 0.05); arms[1].add(stf); }
      if (o.paper) { var pp = mesh(new T.PlaneGeometry(0.34, 0.24), new T.MeshStandardMaterial({ map: paperTex, side: T.DoubleSide, roughness: 0.9 })); pp.position.set(0, -0.7, 0.08); arms[1].add(pp); o.paperMesh = pp; }
      root.scale.setScalar(s);
      scene.add(root);
      var P = { o: o, root: root, head: headP, arms: arms, faceM: faceM, tex: tex, mood: 0 };
      people.push(P);
      return P;
    }
    function setMood(P, m) { if (P.mood !== m) { P.mood = m; P.faceM.map = P.tex[m]; P.faceM.needsUpdate = true; } }

    var C = {
      mother: person({ female: 1, hat: 'kimeshek', coat: '#7b2d35', skin: SKIN[2], brow: '#2c1c12' }),
      child: person({ hat: 'taqiya', hatColor: '#2f6d8f', coat: '#c78b3c', skin: SKIN[0], brow: '#2c1c12', scale: 0.62 }),
      elder: person({ hat: 'tymaq', hatColor: '#6b4a2e', coat: '#2f4f5c', skin: SKIN[1], brow: '#d8d2c4', beard: '#ece7dc', moustache: '#ece7dc', age: 1, eyesDown: 1, staff: 1 }),
      youthA: person({ hat: 'borik', hatColor: '#2f5d46', coat: '#3a2c3f', skin: SKIN[3], brow: '#1a120c', moustache: '#2a1a10' }),
      youthB: person({ hat: 'tymaq', hatColor: '#4a3122', coat: '#5c4a2a', skin: SKIN[1], brow: '#1a120c' }),
      churner: person({ female: 1, hat: 'kimeshek', coat: '#2e5a72', skin: SKIN[0], brow: '#2c1c12' }),
      girl: person({ female: 1, hat: 'taqiya', hatColor: '#b0302c', uki: 1, braids: 1, coat: '#d9a441', skin: SKIN[2], brow: '#2c1c12', scale: 0.66 }),
      kid1: person({ hat: 'taqiya', hatColor: '#355e3b', coat: '#4d7aa6', skin: SKIN[0], brow: '#2c1c12', scale: 0.6 }),
      kid2: person({ hat: 'taqiya', hatColor: '#7a2d2d', coat: '#8a6d3b', skin: SKIN[3], brow: '#2c1c12', scale: 0.58 }),
      man1: person({ hat: 'tymaq', hatColor: '#3d2a1c', coat: '#6b3a24', skin: SKIN[1], brow: '#1a120c', moustache: '#2a1a10' }),
      man2: person({ hat: 'borik', hatColor: '#7a2a24', coat: '#2d3e2e', skin: SKIN[2], brow: '#1a120c' }),
      woman2: person({ female: 1, hat: 'kimeshek', coat: '#5a3a5e', skin: SKIN[1], brow: '#2c1c12', age: 1 }),
      man3: person({ hat: 'borik', hatColor: '#3a4f7a', coat: '#7a5a3a', skin: SKIN[0], brow: '#1a120c', beard: '#2a1a10' }),
      rider: person({ hat: 'tymaq', hatColor: '#3a2618', coat: '#556070', skin: SKIN[3], brow: '#1a120c', moustache: '#1a120c', seated: 1, paper: 1 })
    };
    var hRider = horse('#7a4a2a', '#1a120d');
    var hA = horse('#c9a06a', '#3a2a1a');
    var hB = horse('#3a2a22', '#120d0a');
    var hFar = horse('#e8e0d0', '#9a8a7a');

    /* Қай жерде тұрады: белсенділік орны → жиын орны */
    var RP = new T.Vector3(2.5, 0, -4.8); // шабарман тоқтайтын жер
    function slot(ang, rad) { var base = Math.atan2(-2.5, 6.8); var a = base + ang; return [RP.x + Math.sin(a) * rad, RP.z + Math.cos(a) * rad]; }
    var plan = {
      mother: { home: [-2.2, 3.6], slot: slot(-0.1, 4.2), t0: 23.0 },
      child: { home: [-1.2, 4.2], slot: slot(-0.22, 3.9), t0: 22.6 },
      elder: { home: [3.6, 4.8], slot: slot(0.12, 4.2), t0: 22.4 },
      youthA: { home: [-7.4, -0.4], slot: slot(-0.42, 4.6), t0: 21.6 },
      youthB: { home: [-6.4, 0.2], slot: slot(-0.56, 4.9), t0: 21.8 },
      churner: { home: [6.0, 2.0], slot: slot(0.36, 4.5), t0: 22.8 },
      girl: { home: null, slot: slot(-0.02, 3.5), t0: 22.0 },
      kid1: { home: null, slot: slot(0.24, 3.6), t0: 22.1 },
      kid2: { home: null, slot: slot(0.46, 3.8), t0: 22.3 },
      man1: { home: [8.4, -3.0], slot: slot(0.6, 5.2), t0: 22.0 },
      man2: { home: [-4.5, 9.5], slot: slot(-0.25, 5.6), t0: 22.4 },
      woman2: { home: [2.0, 9.0], slot: slot(0.05, 5.6), t0: 22.9 },
      man3: { home: [9.6, 8.6], slot: slot(0.3, 5.9), t0: 22.5 }
    };
    var playC = [-0.6, 7.6];
    function homePos(name, t) {
      var pl = plan[name];
      if (pl.home) return pl.home;
      var idx = { girl: 0, kid1: 1, kid2: 2 }[name], a = t * 1.7 + idx * 2.09;
      return [playC[0] + Math.cos(a) * 1.7, playC[1] + Math.sin(a) * 1.7];
    }

    var riderPath = { t0: 15.0, t1: 24.0, from: new T.Vector3(88, 0, -58) };

    /* ---------- Түтін, шаң бөлшектері ---------- */
    var smokeMat = new T.SpriteMaterial({ map: puffTex, color: '#d9d3cb', transparent: true, depthWrite: false, opacity: 0.4 });
    var smokes = [];
    var sources = chimneys.concat([[-3, 0.9, 3]]);
    sources.forEach(function (c, ci) {
      for (var k = 0; k < 9; k++) { var sp = new T.Sprite(smokeMat.clone()); scene.add(sp); smokes.push({ s: sp, c: c, k: k, ci: ci }); }
    });
    var dustMat = new T.SpriteMaterial({ map: puffTex, color: '#cdb48a', transparent: true, depthWrite: false, opacity: 0.5 });
    var dusts = [];
    for (var d = 0; d < 40; d++) { var ds = new T.Sprite(dustMat.clone()); scene.add(ds); dusts.push(ds); }
    var clouds = [];
    var R4 = rng(11);
    for (var cl = 0; cl < 16; cl++) {
      var cs = new T.Sprite(new T.SpriteMaterial({ map: puffTex, color: '#ffffff', transparent: true, depthWrite: false, opacity: 0.6, fog: false }));
      cs.position.set(-500 + R4() * 1000, 120 + R4() * 90, -250 - R4() * 300); cs.scale.set(220 + R4() * 200, 70 + R4() * 50, 1);
      scene.add(cs); clouds.push({ s: cs, x: cs.position.x, v: 1 + R4() * 2 });
    }

    /* ---------- Камера кадрлары ---------- */
    var V = function (x, y, z) { return new T.Vector3(x, y, z); };
    function headWorld(P) { var v = new T.Vector3(); P.head.getWorldPosition(v); v.y += 0.2 * P.root.scale.y; return v; }
    function closeUp(P, side, dist, up) {
      var h = headWorld(P), yaw = P.root.rotation.y + (side || 0);
      return { pos: V(h.x + Math.sin(yaw) * dist, h.y + (up || 0), h.z + Math.cos(yaw) * dist), look: h };
    }
    var shots = [
      { t0: 0, t1: 5, fov: 42, f: function (k) { return { pos: V(lerp(-34, -19, k), lerp(15, 7.5, k), lerp(40, 25, k)), look: V(0, 2, -8) }; } },
      { t0: 5, t1: 10.5, fov: 38, f: function (k) { return { pos: V(lerp(-8.2, -6.0, k), lerp(1.9, 1.7, k), lerp(12.5, 11.6, k)), look: V(lerp(-2.4, -1.4, k), 0.9, 5.2) }; } },
      { t0: 10.5, t1: 16.5, fov: 38, f: function (k) { return { pos: V(lerp(9.6, 9.9, k), lerp(2.0, 1.8, k), lerp(-1.8, 0.4, k)), look: V(lerp(5.6, 5.0, k), 1.2, lerp(2.6, 3.2, k)) }; } },
      { t0: 16.5, t1: 21.6, fov: 34, f: function (k, t) { var r = riderPos(t); return { pos: V(-1.5, 2.1, 7.5), look: V(lerp(r.x, 4, 0.15), 1.6 + k * 0.4, r.z) }; } },
      { t0: 21.6, t1: 28, fov: 40, f: function (k) { return { pos: V(lerp(-10, -7.5, k), lerp(5.5, 4.4, k), lerp(11, 8.6, k)), look: V(1, 1.2, -1.6) }; } },
      { t0: 28, t1: 32, fov: 36, f: function (k) { return { pos: V(lerp(-0.9, -0.5, k), 1.15, lerp(-2.9, -3.3, k)), look: V(2.5, 2.75, -4.8) }; } },
      { t0: 32, t1: 36, fov: 34, f: function (k) { return { pos: V(lerp(-1.6, -1.1, k), 1.95, lerp(3.4, 2.8, k)), look: V(2.4, 2.3, -4.6) }; } },
      { t0: 36, t1: 42.5, fov: 34, f: function (k) { var x = lerp(-1.2, 3.4, ease(k)); return { pos: V(x, 1.6, -3.1), look: V(x - 0.3, 1.4, 1.5) }; } },
      { t0: 42.5, t1: 44.5, fov: 30, f: function (k) { return closeUp(C.mother, lerp(0.15, 0.05, k), 1.15, -0.1); } },
      { t0: 44.5, t1: 46.5, fov: 30, f: function (k) { return closeUp(C.elder, lerp(-0.25, -0.15, k), 1.15, -0.06); } },
      { t0: 46.5, t1: 48.6, fov: 32, f: function (k) { var a = headWorld(C.youthA), b = headWorld(C.youthB); var m = a.clone().add(b).multiplyScalar(0.5); var yaw = C.youthA.root.rotation.y + 0.2; return { pos: V(m.x + Math.sin(yaw) * lerp(2.0, 1.75, k), m.y + 0.05, m.z + Math.cos(yaw) * lerp(2.0, 1.75, k)), look: m }; } },
      { t0: 48.6, t1: 58.1, fov: 40, f: function (k) { var e = ease(k); return { pos: V(lerp(0.5, -2, e), lerp(2.2, 15, e), lerp(7.5, 27, e)), look: V(lerp(0.8, 1.0, e), lerp(1.5, 0.0, e), lerp(-1.0, -12, e)) }; } }
    ];

    function riderPos(t) {
      var k = clamp((t - riderPath.t0) / (riderPath.t1 - riderPath.t0), 0, 1);
      var e = 1 - Math.pow(1 - k, 2.2);
      return riderPath.from.clone().lerp(RP, e);
    }

    /* ---------- Кадр салу ---------- */
    var tmp = new T.Vector3();
    function update(t) {
      var mood = smooth(21, 36, t);
      skyMat.uniforms.mood.value = mood;
      scene.fog.color.copy(fogWarm).lerp(fogCold, mood);
      sun.intensity = lerp(2.3, 0.85, mood);
      sun.color.set('#ffd9a3').lerp(new T.Color('#c8d2e0'), mood);
      hemi.intensity = lerp(0.75, 0.62, mood);
      renderer.toneMappingExposure = lerp(1.05, 0.92, mood);
      fireLight.intensity = 1.0 + Math.sin(t * 13) * 0.25 + Math.sin(t * 7.3) * 0.2;
      flame.scale.set(1, 1 + Math.sin(t * 11) * 0.18, 1);
      clouds.forEach(function (c) { c.s.position.x = c.x + t * c.v * 2; c.s.material.color.setRGB(lerp(1, 0.62, mood), lerp(1, 0.66, mood), lerp(1, 0.72, mood)); c.s.material.opacity = lerp(0.55, 0.9, mood); });

      // Қойлар
      for (var q = 0; q < sheepPos.length; q++) {
        var sp = sheepPos[q];
        dm.position.set(sp[0] + Math.sin(t * 0.2 + sp[3] * 6) * 0.5, heightAt(sp[0], sp[1]), sp[1] + Math.cos(t * 0.17 + sp[3] * 5) * 0.5);
        dm.rotation.set(0, sp[2] + Math.sin(t * 0.3 + q) * 0.3, 0); dm.scale.setScalar(1); dm.updateMatrix();
        sheep.setMatrixAt(q, dm.matrix); sheepH.setMatrixAt(q, dm.matrix);
      }
      sheep.instanceMatrix.needsUpdate = true; sheepH.instanceMatrix.needsUpdate = true;

      // Түтін
      smokes.forEach(function (o) {
        var life = ((t * 0.32 + o.k / 9 + o.ci * 0.13) % 1);
        o.s.position.set(o.c[0] + Math.sin(life * 3 + o.k) * 0.3 + life * 1.8, o.c[1] + 0.2 + life * 5.5, o.c[2] + life * 0.6);
        var sz = 0.6 + life * 2.6; o.s.scale.set(sz, sz, 1);
        o.s.material.opacity = (1 - life) * 0.38 * smooth(0, 0.1, life);
      });

      // Шабарман
      var rp = riderPos(t), moving = t > riderPath.t0 && t < riderPath.t1 + 0.4;
      var spd = clamp((riderPath.t1 - t) / 3, 0, 1);
      hRider.root.position.copy(rp); hRider.root.position.y = 0;
      var dir = RP.clone().sub(riderPath.from); hRider.root.rotation.y = Math.atan2(dir.x, dir.z);
      if (t > riderPath.t1) hRider.root.rotation.y = angLerp(hRider.root.rotation.y, Math.atan2(-RP.x + 0.5, -RP.z + 1.5), smooth(24, 26, t));
      animHorse(hRider, moving ? t * 13 * (0.4 + spd * 0.6) : 0, moving && spd > 0.15, false);
      var rid = C.rider;
      rid.root.position.set(rp.x, 1.1, rp.z); rid.root.rotation.y = hRider.root.rotation.y;
      rid.root.position.y = 1.1 + (moving ? Math.abs(Math.sin(t * 13)) * 0.1 * spd : 0);
      var raise = smooth(27.5, 29, t);
      rid.arms[1].rotation.x = -raise * 2.5; rid.arms[1].rotation.z = 0.12 - raise * 0.15;
      rid.arms[0].rotation.x = -0.5;
      rid.o.paperMesh.visible = t > 26.5;
      setMood(rid, t > 27 ? 1 : 0);
      // шаң
      dusts.forEach(function (ds, i) {
        var age = (i / dusts.length) * 1.6, tt = t - age;
        var vis = tt > riderPath.t0 && tt < riderPath.t1 + 0.3;
        var p0 = riderPos(tt), sinceSpawn = age;
        ds.position.set(p0.x + Math.sin(i * 7.1) * 0.6, 0.3 + sinceSpawn * 0.9, p0.z + Math.cos(i * 3.7) * 0.6);
        var sz = 0.8 + sinceSpawn * 2.4; ds.scale.set(sz, sz, 1);
        ds.material.opacity = vis ? (1 - sinceSpawn / 1.6) * 0.45 * spd + 0.05 : 0;
      });

      // Байлаулы аттар
      hA.root.position.set(-8.2, 0, -2.6); hA.root.rotation.y = 0.3; animHorse(hA, 0, false, t < 18 && Math.sin(t * 0.7) > -0.3);
      hB.root.position.set(-5.6, 0, -2.8); hB.root.rotation.y = -0.2; animHorse(hB, 0, false, t < 18 && Math.sin(t * 0.6 + 1) > 0);
      hFar.root.position.set(-24, heightAt(-24, -16), -16); hFar.root.rotation.y = 1.2 + t * 0.02; animHorse(hFar, 0, false, true);

      // Ауыл адамдары
      Object.keys(plan).forEach(function (name) {
        var P = C[name], pl = plan[name];
        var h0 = homePos(name, Math.min(t, pl.t0)), k = smooth(pl.t0, pl.t0 + 4.2, t);
        var x = lerp(h0[0], pl.slot[0], k), z = lerp(h0[1], pl.slot[1], k);
        var walking = k > 0.02 && k < 0.98;
        P.root.position.set(x, walking ? Math.abs(Math.sin(t * 9)) * 0.04 : 0, z);
        var faceRider = Math.atan2(rp.x - x, rp.z - z);
        var baseYaw;
        if (name === 'girl' || name === 'kid1' || name === 'kid2') {
          var a = Math.min(t, pl.t0) * 1.7 + { girl: 0, kid1: 1, kid2: 2 }[name] * 2.09; baseYaw = a + Math.PI; // айналып жүгіру
          if (t < pl.t0) P.root.position.y = Math.abs(Math.sin(t * 10 + a)) * 0.08;
        } else if (name === 'mother') baseYaw = Math.atan2(-3 - h0[0], 3 - h0[1]);
        else if (name === 'churner') baseYaw = Math.atan2(6.6 - x, 1.4 - z);
        else if (name === 'youthA' || name === 'youthB') baseYaw = Math.atan2(-7 - x, -2.6 - z);
        else baseYaw = Math.atan2(0 - x, 3 - z) + (name === 'elder' ? 0.6 : 0);
        var notice = smooth(18.2 + (pl.t0 - 22) * 0.8, 20.5 + (pl.t0 - 22), t);
        var walkYaw = Math.atan2(pl.slot[0] - h0[0], pl.slot[1] - h0[1]);
        var yaw = angLerp(baseYaw, faceRider, notice);
        if (walking) yaw = walkYaw;
        if (k >= 0.98) yaw = faceRider;
        P.root.rotation.y = yaw;
        // қол қимылдары
        var arR = P.arms[1], arL = P.arms[0];
        arR.rotation.x = 0; arL.rotation.x = 0;
        if (walking) { arR.rotation.x = Math.sin(t * 9) * 0.5; arL.rotation.x = -Math.sin(t * 9) * 0.5; }
        else if (t < pl.t0) {
          if (name === 'mother') arR.rotation.x = -0.9 + Math.sin(t * 3) * 0.25;
          if (name === 'churner') { arR.rotation.x = -0.9 + Math.sin(t * 4) * 0.35; arL.rotation.x = -0.9 + Math.sin(t * 4) * 0.35; }
          if (name === 'youthA') arR.rotation.x = -0.6;
          if (name === 'kid1' || name === 'kid2' || name === 'girl') { arR.rotation.x = Math.sin(t * 10) * 0.7; arL.rotation.x = -Math.sin(t * 10) * 0.7; }
        }
        if (name === 'mother' && t > 41) { arL.rotation.x = -0.5 * smooth(41, 42.5, t); arL.rotation.z = -0.3; }
        if (name === 'elder') { arR.rotation.x = -0.25; }
        // бас
        P.head.rotation.set(0, 0, 0);
        if (name === 'mother') { var lk = smooth(42.6, 43.6, t); P.head.rotation.x = 0.28 * lk; P.head.rotation.y = -0.35 * lk; }
        if (name === 'elder') P.head.rotation.x = 0.22 * smooth(44.6, 45.8, t);
        if (name === 'youthA') P.head.rotation.y = 0.55 * smooth(46.6, 47.4, t);
        if (name === 'youthB') P.head.rotation.y = -0.55 * smooth(46.8, 47.6, t);
        setMood(P, t < 20 ? 0 : (t < 35.2 ? 1 : 2));
      });
      pispek.position.set(6.6, 1.1 + (t < plan.churner.t0 ? Math.sin(t * 4) * 0.18 : 0), 1.4);

      // Камера
      var sh = shots[shots.length - 1];
      for (var si = 0; si < shots.length; si++) if (t >= shots[si].t0 && t < shots[si].t1) { sh = shots[si]; break; }
      var cam = sh.f(clamp((t - sh.t0) / (sh.t1 - sh.t0), 0, 1), t);
      camera.position.copy(cam.pos);
      camera.position.y = Math.max(camera.position.y, heightAt(cam.pos.x, cam.pos.z) + 0.4);
      camera.fov = sh.fov; camera.updateProjectionMatrix();
      camera.lookAt(cam.look);
      sun.target.position.set(camera.position.x * 0.3, 0, camera.position.z * 0.3 - 4);
      sun.position.set(sun.target.position.x + 55, 40, sun.target.position.z + 45);
    }

    function renderAt(t) { update(clamp(t, 0, DURATION)); renderer.render(scene, camera); }
    function resize() {
      var w = container.clientWidth, h = container.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    return { renderAt: renderAt, resize: resize, canvas: renderer.domElement, duration: DURATION };
  }


  /* ---------- Дыбыс фоны (WebAudio синтезі: жел, құс, домбыра, тұяқ дүбірі, ауыр үн) ---------- */
  function scheduleAudio(ctx, dest, fromT) {
    var now = ctx.currentTime + 0.05, nodes = [];
    function at(t) { return now + (t - fromT); }
    function env(param, pts) {
      var v0 = pts[0][1];
      for (var i = 0; i < pts.length; i++) {
        if (pts[i][0] <= fromT) v0 = pts[i][1];
        else { var a = pts[i - 1]; v0 = a[1] + (pts[i][1] - a[1]) * (fromT - a[0]) / (pts[i][0] - a[0]); break; }
      }
      param.setValueAtTime(v0, now);
      pts.forEach(function (p) { if (p[0] > fromT) param.linearRampToValueAtTime(p[1], at(p[0])); });
    }
    var master = ctx.createGain(); master.connect(dest); nodes.push(master);
    env(master.gain, [[0, 0], [1, 1], [21, 1], [24.5, 0.38], [49, 0.38], [51, 0.5], [57, 0.5], [58, 0]]);
    var sr = ctx.sampleRate, nb = ctx.createBuffer(1, sr * 2, sr), nd = nb.getChannelData(0), r = rng(3);
    for (var i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1;
    // жел
    var wind = ctx.createBufferSource(); wind.buffer = nb; wind.loop = true;
    var bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 0.6;
    env(bp.frequency, [[0, 520], [22, 520], [27, 300], [58, 260]]);
    var wg = ctx.createGain(); env(wg.gain, [[0, 0.08], [22, 0.08], [27, 0.2], [40, 0.16], [50, 0.24], [58, 0.2]]);
    wind.connect(bp); bp.connect(wg); wg.connect(master); wind.start(now); nodes.push(wind);
    function fut(t) { return t >= fromT; }
    // құстар
    var rb = rng(9);
    for (var bt = 1.2; bt < 20; bt += 1.1 + rb() * 1.6) {
      var f0 = 2600 + rb() * 1200;
      for (var c = 0; c < 2 + Math.floor(rb() * 2); c++) {
        var ct = bt + c * 0.13; if (!fut(ct)) continue;
        var o = ctx.createOscillator(), g = ctx.createGain();
        o.frequency.setValueAtTime(f0, at(ct)); o.frequency.exponentialRampToValueAtTime(f0 * 1.45, at(ct + 0.07));
        g.gain.setValueAtTime(0, at(ct)); g.gain.linearRampToValueAtTime(0.035, at(ct + 0.01)); g.gain.exponentialRampToValueAtTime(0.0001, at(ct + 0.09));
        o.connect(g); g.connect(master); o.start(at(ct)); o.stop(at(ct + 0.1)); nodes.push(o);
      }
    }
    // домбыра (Karplus–Strong)
    var plucks = {};
    function pluck(freq) {
      if (plucks[freq]) return plucks[freq];
      var len = Math.floor(sr * 1.6), b = ctx.createBuffer(1, len, sr), d = b.getChannelData(0), N = Math.round(sr / freq), buf = new Float32Array(N), rr = rng(Math.round(freq));
      for (var k = 0; k < N; k++) buf[k] = rr() * 2 - 1;
      for (var n = 0, idx = 0; n < len; n++) { var nx = (idx + 1) % N; var v = 0.497 * (buf[idx] + buf[nx]); d[n] = buf[idx]; buf[idx] = v; idx = nx; }
      return (plucks[freq] = b);
    }
    var mel = [293.7, 329.6, 349.2, 392, 440, 392, 349.2, 329.6, 293.7, 261.6, 293.7, 349.2, 329.6, 293.7, 220, 293.7];
    var dg = ctx.createGain(); env(dg.gain, [[0, 0.32], [17, 0.32], [20.5, 0]]); dg.connect(master);
    for (var st = 0; st < 76; st++) {
      var tt = 1.0 + st * 0.25; if (tt > 20.4 || !fut(tt)) continue;
      var notes = st % 2 === 0 ? [146.8, mel[(st / 2) % mel.length]] : [146.8];
      notes.forEach(function (fq, ni) { var src = ctx.createBufferSource(); src.buffer = pluck(fq); var g2 = ctx.createGain(); g2.gain.value = ni ? 0.55 : 0.3; src.connect(g2); g2.connect(dg); src.start(at(tt + ni * 0.012)); nodes.push(src); });
    }
    // тұяқ дүбірі
    var hl = ctx.createBiquadFilter(); hl.type = 'lowpass'; hl.frequency.value = 260; hl.connect(master);
    for (var ht = 15.2; ht < 24.2; ht += 0.42) {
      [0, 0.1, 0.19].forEach(function (off) {
        var t2 = ht + off; if (!fut(t2)) return;
        var vol = 0.12 + 0.5 * smooth(15, 23, t2) * (t2 > 23.5 ? 0.3 : 1);
        var src = ctx.createBufferSource(); src.buffer = nb; var g3 = ctx.createGain();
        g3.gain.setValueAtTime(vol, at(t2)); g3.gain.exponentialRampToValueAtTime(0.001, at(t2 + 0.09));
        src.connect(g3); g3.connect(hl); src.start(at(t2), r() * 1.5, 0.1); nodes.push(src);
      });
    }
    // ауыр үн (drone)
    var dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.value = 420; dl.connect(master);
    var drg = ctx.createGain(); env(drg.gain, [[0, 0], [24, 0], [29, 0.22], [35, 0.3], [48, 0.36], [58, 0.3]]); drg.connect(dl);
    [73.4, 110, 146.8].forEach(function (fq, k) { var o = ctx.createOscillator(); o.type = k === 1 ? 'sawtooth' : 'sine'; o.frequency.value = fq; o.detune.value = k * 4; var g4 = ctx.createGain(); g4.gain.value = k === 1 ? 0.18 : 0.5; o.connect(g4); g4.connect(drg); o.start(now); nodes.push(o); });
    // дүңк (бұйрық сөзі)
    [[28.0, 0.35], [35.0, 0.6], [49.0, 0.4]].forEach(function (b) {
      if (!fut(b[0])) return;
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(90, at(b[0])); o.frequency.exponentialRampToValueAtTime(42, at(b[0] + 1.2));
      g.gain.setValueAtTime(b[1], at(b[0])); g.gain.exponentialRampToValueAtTime(0.001, at(b[0] + 2.6));
      o.connect(g); g.connect(master); o.start(at(b[0])); o.stop(at(b[0] + 2.7)); nodes.push(o);
    });
    // соңғы сұрақтағы жалғыз домбыра үні
    [49.6, 51.8, 54.0, 56.2].forEach(function (t3, k) {
      if (!fut(t3)) return; var src = ctx.createBufferSource(); src.buffer = pluck(k % 2 ? 220 : 293.7); var g5 = ctx.createGain(); g5.gain.value = 0.45; src.connect(g5); g5.connect(master); src.start(at(t3)); nodes.push(src);
    });
    return function stop() { nodes.forEach(function (n) { try { if (n.stop) n.stop(); n.disconnect(); } catch (e) {} }); };
  }


  function overlayAt(t) {
    var sub = '';
    for (var i = 0; i < SUBS.length; i++) if (t >= SUBS[i][0] && t < SUBS[i][1]) sub = SUBS[i][2];
    return {
      title: smooth(0.3, 1.2, t) * (1 - smooth(3.8, 4.6, t)),
      question: smooth(49.0, 50.2, t),
      question2: smooth(53.4, 54.4, t),
      sub: t >= 49 ? '' : sub,
      fade: 1 - smooth(0, 0.8, t)
    };
  }
  window.BuiryqFilm = { overlayAt: overlayAt, create: create, SUBS: SUBS, DURATION: DURATION, scheduleAudio: scheduleAudio };
})();
