// Palco 3D: abertura, sorteio, eliminação, impostor descoberto, vitórias e empate
const PALCO = (() => {
  if (!C3D) return null;
  const { T, V, Kit, mat, tube, ball, xf, lights, blit, Char, clamp, mix, sst } = C3D, PI = Math.PI;
  const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 80), key = lights(sc, .75);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -6, right: 6, top: 7, bottom: -3, near: 1, far: 22 }); key.shadow.bias = -.0015; key.shadow.normalBias = .03; key.shadow.radius = 4; key.position.set(-3.5, 8, 8);
  // cortina
  { const g = new T.PlaneGeometry(26, 14, 260, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, Math.sin(x * 3.1) * .22 + Math.sin(x * 7.3) * .06); } g.computeVertexNormals(); const m = new T.Mesh(g, mat("#b3202f", { roughness: .8 })); m.position.set(0, 5.6, -5.2); m.receiveShadow = true; sc.add(m); }
  // piso e luzinhas
  const fl = new T.Mesh(new T.CylinderGeometry(7, 7, .5, 72), [mat("#7a1526"), mat("#f3c79b", { roughness: .5 }), mat("#7a1526")]); fl.position.set(0, -.25, -1.5); fl.receiveShadow = true; sc.add(fl);
  const chao = new T.Mesh(new T.PlaneGeometry(60, 30), mat("#3c0b17")); chao.rotation.x = -PI / 2; chao.position.y = -.5; sc.add(chao);
  const bulbM = [0, 1].map(() => new T.MeshStandardMaterial({ color: "#fff0b8", emissive: "#ffc93a", emissiveIntensity: 1 }));
  for (let i = 0; i < 2; i++) { const l = []; for (let j = i; j < 27; j += 2) { const a = (j / 26 - .5) * 2.3; l.push(xf(ball(.12, 12, 8), Math.sin(a) * 7.02, -.22, Math.cos(a) * 7.02 - 1.5)); } new Kit(sc).add(bulbM[i], ...l).end(); }
  // alçapão
  const buraco = new T.Group(); buraco.add(new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ color: "#16040a" })), new T.Mesh(new T.RingGeometry(.96, 1.1, 48), mat("#f2c230"))); buraco.children[1].position.z = .004; buraco.rotation.x = -PI / 2; buraco.position.y = .012; sc.add(buraco);
  // gaiola
  const jaula = new T.Group(); { const st = mat("#59606c", { roughness: .3, metalness: .5 }), k = new Kit(jaula); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + PI / 14; k.add(st, xf(new T.CylinderGeometry(.05, .05, 4.1, 10), Math.sin(a) * 1.45, 2.05, Math.cos(a) * 1.45)); } for (const y of [.08, 2.2, 4.1]) k.add(st, xf(new T.TorusGeometry(1.45, y === 2.2 ? .05 : .1, 10, 48), 0, y, 0, PI / 2, 0, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; k.add(st, tube([[Math.sin(a) * 1.45, 4.1, Math.cos(a) * 1.45], [Math.sin(a) * 1.05, 4.65, Math.cos(a) * 1.05], [0, 4.95, 0]], .045)); } k.add(st, xf(new T.TorusGeometry(.2, .06, 10, 24), 0, 5.12, 0)); k.end(); } sc.add(jaula);
  // confete e fumaça
  const N = 240, conf = new T.InstancedMesh(new T.PlaneGeometry(.15, .24), new T.MeshStandardMaterial({ side: T.DoubleSide, roughness: .5 }), N), cd = [...Array(N)].map(() => [Math.random(), Math.random(), Math.random(), Math.random()]), mt = new T.Matrix4(), qt = new T.Quaternion(), eu = new T.Euler(); conf.frustumCulled = false; sc.add(conf);
  const corConf = l => { cd.forEach((_, i) => conf.setColorAt(i, new T.Color(l[i % l.length]))); conf.instanceColor.needsUpdate = true; };
  const fumo = [...Array(16)].map((_, i) => { const m = new T.Mesh(ball(.42, 14, 10), new T.MeshStandardMaterial({ color: "#fff3e6", transparent: true, roughness: 1 })); m.userData.a = i / 16 * 2 * PI; sc.add(m); return m; });
  const sirenes = ["#ff1530", "#2a5bff"].map(c => { const l = new T.PointLight(c, 0, 22, 1.2); sc.add(l); return l; });
  const degraus = [1, 2, 3, 4].map(i => { const m = new T.Mesh(new T.BoxGeometry(11, .75 * i, 1.5), mat("#8f1c2d")); m.position.set(0, .375 * i, -1.55 * i); m.receiveShadow = true; m.visible = false; sc.add(m); return m; });
  let at = [], tipo = "", D = {}, t0 = 0, on = () => { }, feitos, alvo = { w: 5, h: 5, y: 1.9 }, asp = 1, puff = -9, calmo = false;
  const add = (av, cor, x = 0, z = 0, y = 0, anim = "parado", fant) => { const c = new Char(av, cor, fant); c.root.position.set(x, y, z); c.play(anim, 0); c.pose(0, 1); sc.add(c.root); at.push(c); return c; };
  function fileiras(l, anim, z0 = 0) { const per = asp < .9 ? 3 : 5, rows = Math.ceil(l.length / per); l.forEach((p, i) => { const r = Math.floor(i / per), n = Math.min(per, l.length - r * per), x = (i % per - (n - 1) / 2) * 1.95; add(p.av, p.cor, x, z0 - r * 1.55, r * .75, anim); }); degraus.forEach((d, i) => d.visible = i < rows - 1); return { w: Math.min(per, l.length) * 1.95 + .7, h: 3.6 + (rows - 1) * 1.1, y: 1.6 + (rows - 1) * .5 }; }
  function limpa() { at.forEach(c => sc.remove(c.root)); at = []; buraco.scale.setScalar(.001); buraco.visible = jaula.visible = conf.visible = false; fumo.forEach(f => f.visible = false); puff = -9; sirenes.forEach(s => s.intensity = 0); degraus.forEach(d => d.visible = false); jaula.position.set(0, 0, 0); jaula.scale.setScalar(1); }
  function set(k, d, fn, aspecto) {
    limpa(); tipo = k; D = d; on = fn || (() => { }); feitos = new Set(); t0 = 0; asp = aspecto || 1;
    if (k === "home") { alvo = asp < 1.15 ? { w: 6.3, h: 4.4, y: 1.72 } : { w: 9.4, h: 4.5, y: 1.72 }; const e = asp < 1.15 ? .88 : 1; [[2, 5, -2.3, -.2], [1, 2, 2.3, -.2], [6, 1, -4.5, -.9], [11, 8, 4.5, -.9]].forEach(([a, c, x, z]) => add(a, c, x * e, z, 0, "parado")); const i = add(14, 0, 0, .35, 0, "espiar"); i.mask.visible = true; }
    if (k === "sorteio") alvo = fileiras(d.pl, "suspense");
    if (k === "eliminado") { alvo = { w: 4.4, h: 5.2, y: 2.05 }; add(d.p.av, d.p.cor, 0, 0, 0, "suspense"); }
    if (k === "empate") { alvo = fileiras(d.pl, "empate"); }
    if (k === "civis") { alvo = fileiras(d.civis, "comemorar", .6); const n = Math.ceil(d.civis.length / (asp < .9 ? 3 : 5)); d.imps.forEach((p, i) => { add(p.av, p.cor, (i - (d.imps.length - 1) / 2) * 3.1, -1.9 - (n - 1) * 1.55, n * .75 - .1, "preso"); }); alvo.h += 3.3; alvo.y += 1.45; corConf(["#f2c230", "#e8483f", "#1f9aa0", "#fbf8f2", "#ea7fa6"]); conf.visible = true; degraus.forEach((q, i) => q.visible = i < n); if (d.imps.length === 1) { jaula.visible = true; jaula.position.copy(at[at.length - 1].root.position); } }
    if (k === "impostor") { const w = d.imps.length; d.imps.forEach((p, i) => { const c = add(p.av, p.cor, (i - (w - 1) / 2) * 2.1, .9, 0, "rir"); c.horns.visible = c.crown.visible = true; }); const v = d.civis.slice(0, asp < .9 ? 4 : 6); v.forEach((p, i) => { const l = i % 2 ? 1 : -1, r = Math.floor(i / 2); add(p.av, p.cor, l * (1.75 + r * (asp < .9 ? .35 : 1.7) + (w - 1) * .9), -1.1 - r * 1.3, asp < .9 ? r * .75 : 0, i % 3 ? "chorar" : "triste"); }); if (asp < .9) degraus[1].visible = v.length > 2; alvo = { w: asp < .9 ? 5.7 : 9, h: 6.4, y: 2.6 }; corConf(["#2b0f16", "#e8483f", "#5c1226", "#f2c230"]); conf.visible = true; }
  }
  const pula = (g, u) => g.scale.setScalar(Math.max(.001, u < 1 ? 1 + 2.7 * Math.pow(u - 1, 3) + 1.7 * Math.pow(u - 1, 2) : 1));
  const uma = (n, t, a, f) => { if (t >= a && !feitos.has(n)) { feitos.add(n); f(); } };
  function frame(cv, dt) {
    const t = t0 += dt; asp = cv.width / cv.height; let shake = 0, zoom = 1, cy = 0;
    const p = at[0];
    if (tipo === "eliminado") {
      const S = 2.6; zoom = 1 - .22 * sst(0, S, t) * (1 - sst(S, S + .35, t));
      uma("rufar", t, 0, () => on("rufar")); 
      if (!D.imp) {
        uma("a", t, S, () => { p.play("negar", t); on("inocente"); }); uma("b", t, S + 1.5, () => { p.play("triste", t); });
        uma("c", t, S + 2.3, () => { on("abre"); p.play("correrNoAr", t); buraco.visible = true; });
        if (t > S + 2.3) pula(buraco, clamp((t - S - 2.3) / .35) * (1 - sst(S + 4.05, S + 4.3, t)));
        uma("d", t, S + 3.35, () => { p.play("cair", t); on("cai"); }); if (t > S + 3.35) { const u = t - S - 3.35; p.root.position.y = -9 * u * u; if (u > .95) p.root.visible = false; }
        uma("e", t, S + 4.35, () => { puff = t; on("puf"); const g = add(D.p.av, D.p.cor, 0, 0, -.4, "anjo", true); g.root.scale.setScalar(.01); });
        if (at[1]) { const u = t - S - 4.35; at[1].root.scale.setScalar(.92 * sst(0, .5, u)); at[1].root.position.y = mix(-.4, .75, sst(0, 1.6, u)); }
      } else {
        uma("a", t, S, () => { p.play("choque", t); on("impostor"); }); uma("b", t, S + 1.2, () => { p.play("rir", t); p.horns.visible = p.mask.visible = true; puff = t; on("chifres"); });
        if (t > S + 1.2) pula(p.horns, clamp((t - S - 1.2) / .4));
        const L = 45 * (t > S ? 1 : 0) * (1 - .6 * sst(S + 4.5, S + 6, t)); sirenes.forEach((s, i) => { const a = t * 7 + i * PI; s.intensity = L * (.5 + .5 * Math.sin(a)); s.position.set(Math.cos(a) * 4, 3.5, Math.sin(a) * 2 + 3); });
        const Q = S + 3; if (t > Q) { jaula.visible = true; const u = (t - Q) / .42; jaula.position.y = u < 1 ? 8 * (1 - u * u) : Math.abs(Math.sin((u - 1) * 4)) * .22 * Math.exp(-(u - 1) * 2); if (t > Q + .42) shake = .22 * Math.exp(-(t - Q - .42) * 5); }
        uma("c", t, Q + .1, () => p.play("choque", t)); uma("d", t, Q + .42, () => { on("jaula"); puff = t; }); uma("e", t, Q + 1.3, () => { p.play("preso", t); p.mask.visible = false; });
      }
    }
    if (tipo === "sorteio") { zoom = 1.06 - .1 * sst(0, 3, t); uma("r", t, 0, () => on("rufar")); }
    if (tipo === "civis") { uma("v", t, .05, () => on("vitoria")); uma("dc", t, 3.2, () => at.slice(0, D.civis.length).forEach(c => c.play("dancar", t))); }
    if (tipo === "impostor") { uma("v", t, .05, () => on("maldade")); const n = D.imps.length; const f = Math.floor(t / 3) % 2 ? "malvado" : "rir"; for (let i = 0; i < n; i++) at[i].play(f, t); }
    if (tipo === "empate") uma("v", t, .05, () => on("empate"));
    if (conf.visible) { cd.forEach((c, i) => { const y = 9.5 - ((t * (1 + c[1] * 1.3) + c[2] * 10) % 10); eu.set(t * 3 * c[1] + c[0] * 6, t * 2 * c[2], t * 4 * c[3]); mt.compose(V((c[0] - .5) * 13 + Math.sin(t * 1.5 + i) * .4, y, (c[3] - .5) * 6 + .5), qt.setFromEuler(eu), V(1, 1, 1)); conf.setMatrixAt(i, mt); }); conf.instanceMatrix.needsUpdate = true; }
    const u = (t - puff) / .9; fumo.forEach((f, i) => { f.visible = u >= 0 && u < 1; if (f.visible) { const r = .5 + u * 1.5; f.position.set(Math.sin(f.userData.a) * r, .25 + u * .9 + (i % 3) * .35, Math.cos(f.userData.a) * r * .8 + .3); f.scale.setScalar(.6 + u * .9); f.material.opacity = 1 - u; } });
    bulbM[0].emissiveIntensity = 1 + Math.sin(t * 5); bulbM[1].emissiveIntensity = 1 - Math.sin(t * 5);
    at.forEach(c => c.pose(t, dt));
    const tn = Math.tan(15 * PI / 180), dist = Math.max(alvo.h / 2 / tn, alvo.w / 2 / tn / asp) * zoom + 1.2; if (calmo) shake = 0;
    cam.aspect = asp; cam.position.set(Math.sin(t * .4) * .25 + (Math.random() - .5) * shake, alvo.y + .55 + (Math.random() - .5) * shake, dist); cam.lookAt(0, alvo.y - (zoom < 1 ? -(1 - zoom) * 1.2 : 0) + cy, 0); cam.updateProjectionMatrix();
    blit(cv, sc, cam, true);
  }
  return { set, frame, get t() { return t0; }, set calmo(v) { calmo = v; } };
})();
