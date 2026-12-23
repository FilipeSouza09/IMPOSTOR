// Personagens 3D do jogo: todos modelados por código, sem imagens externas.
const CORES = ["#e8483f", "#f59a23", "#f2c230", "#3fa66b", "#1f9aa0", "#3d74d6", "#8a5bd0", "#ea7fa6", "#f1ece2", "#3b3f4a"];
const NOMES_COR = ["vermelho", "laranja", "amarelo", "verde", "turquesa", "azul", "roxo", "rosa", "branco", "grafite"];
const P1 = "#f7cdb0", P2 = "#eeb38c", P3 = "#c98a5e", P4 = "#8f5a3a", P5 = "#6b3f29";
// pele, cabelo (cor/estilo), roupa, calça, sapato, acessórios
const AVATARES = [
  { n: "Téo", s: P1, h: "#c4582a", hs: "cachos", top: "hoodie", c: 3, p: "#5a4a3f", sh: "#f1ece2", sardas: 1 },
  { n: "Bia", s: P4, h: "#2e1c17", hs: "pompons", top: "vestido", c: 2, p: 0, sh: "#e8483f", ac: ["laco"] },
  { n: "Nico", s: P1, h: "#2b2a33", hs: "tigela", top: "listras", c: 5, p: "#3b3f4a", sh: "#f59a23", ac: ["redondo", "fone"] },
  { n: "Lua", s: P2, h: "#2f8fb0", hs: "longo", top: "jaqueta", c: 7, p: "#3b3f4a", sh: "#f1ece2", ac: ["estrela"] },
  { n: "Vô Zeca", s: P1, h: "#efebe4", hs: "careca", top: "suspensorio", c: 8, p: "#6d5442", sh: "#3a2a22", ac: ["quadrado", "bigode"], sob: "#e6e0d6" },
  { n: "Dona Cida", s: P3, h: "#c9c4c6", hs: "coque", top: "cardigan", c: 6, p: 0, sh: "#8a3b4a", ac: ["gatinho", "brincos"], sob: "#a8a0a0" },
  { n: "Caio", s: P5, h: "#1f1614", hs: "alto", top: "regata", c: 1, p: "#f1ece2", sh: "#e8483f", ac: ["faixa"] },
  { n: "Mel", s: P1, h: "#f0c25c", hs: "marias", top: "macacao", c: 4, p: "macacao", sh: "#f2c230", sardas: 1 },
  { n: "Davi", s: P2, h: "#6b3a22", hs: "gorro", top: "jaqueta", c: 0, p: "#46566e", sh: "#5b3b2a", ac: ["barba"] },
  { n: "Iara", s: P3, h: "#1d1820", hs: "franja", top: "vestido", c: 4, p: 0, sh: "#f1ece2", ac: ["flor"] },
  { n: "Duda", s: P1, h: "#ec5f94", hs: "curto", top: "jaqueta", c: 9, p: "#2d2d36", sh: "#e8483f", ac: ["brincos"] },
  { n: "Chef Beto", s: P2, h: "#4a2c1e", hs: "chef", top: "dolma", c: 8, p: "#3b3f4a", sh: "#2b2a33", ac: ["bigode"] },
  { n: "Dra. Pipa", s: P1, h: "#d9d4e4", hs: "maluco", top: "jaleco", c: 3, p: "#6d6a78", sh: "#3a2a22", ac: ["oculosTesta"], sob: "#8d879c" },
  { n: "Max", s: P4, h: "#2a1a14", hs: "bone", top: "camiseta", c: 5, p: "#a98a62", sh: "#f1ece2" },
  { n: "Nina", s: P2, h: "#7c3f22", hs: "detetive", top: "sobretudo", c: 1, p: "#4b3a33", sh: "#5b3b2a", ac: ["redondo"] },
  { n: "Astro", s: P3, h: "#3a2219", hs: "topete", top: "astronauta", c: 8, p: "astro", sh: "#e8483f", ac: ["capacete"] }
];

const C3D = (() => {
  if (typeof THREE === "undefined") return null;
  const T = THREE, V = (x, y, z) => new T.Vector3(x, y, z), PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t;
  const sst = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

  // ---------- materiais ----------
  const mats = new Map();
  function mat(color, o = {}) {
    const k = color + JSON.stringify(o);
    if (!mats.has(k)) mats.set(k, new T.MeshStandardMaterial({ color, roughness: .62, metalness: 0, ...o }));
    return mats.get(k);
  }
  // junta várias geometrias numa só (menos trabalho para o celular)
  function merge(list) {
    let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
    const p = new Float32Array(nv * 3), n = new Float32Array(nv * 3), ix = new Uint32Array(ni); let a = 0, b = 0;
    for (const g of list) {
      p.set(g.attributes.position.array, a * 3); n.set(g.attributes.normal.array, a * 3);
      const c = g.attributes.position.count;
      if (g.index) for (let i = 0; i < g.index.count; i++) ix[b++] = g.index.array[i] + a; else for (let i = 0; i < c; i++) ix[b++] = i + a;
      a += c;
    }
    const r = new T.BufferGeometry(); r.setAttribute("position", new T.BufferAttribute(p, 3)); r.setAttribute("normal", new T.BufferAttribute(n, 3)); r.setIndex(new T.BufferAttribute(ix, 1)); return r;
  }
  const xf = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) =>
    g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), V(sx, sy, sz)));
  const ball = (r, w = 20, h = 16) => new T.SphereGeometry(r, w, h);
  // um conjunto de peças agrupadas por material
  class Kit {
    constructor(g) { this.g = g; this.m = new Map(); }
    add(m, ...geos) { if (!this.m.has(m)) this.m.set(m, []); this.m.get(m).push(...geos); return this; }
    end() { for (const [m, l] of this.m) { const me = new T.Mesh(merge(l), m); me.castShadow = !m.transparent; me.receiveShadow = true; this.g.add(me); } return this.g; }
  }
  // mecha de massinha: tubo que afina nas pontas
  function lock(pts, w, flat = .6, tip = .12, start = .55) {
    const c = new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p))), N = 18, M = 10, fr = c.computeFrenetFrames(N, false);
    const pos = [], idx = [];
    for (let i = 0; i <= N; i++) {
      const t = i / N, p = c.getPointAt(t);
      let r = w * (t < .35 ? mix(start, 1, sst(0, .35, t)) : mix(1, tip, Math.pow((t - .35) / .65, 1.5)));
      if (i === 0 || i === N) r *= .02;
      for (let j = 0; j < M; j++) {
        const a = j / M * 2 * PI, q = p.clone().addScaledVector(fr.normals[i], Math.cos(a) * r).addScaledVector(fr.binormals[i], Math.sin(a) * r * flat);
        pos.push(q.x, q.y, q.z);
        if (i < N) { const k = i * M + j, l = i * M + (j + 1) % M; idx.push(k, l, k + M, l, l + M, k + M); }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  }
  const tube = (pts, r, closed = false, seg = 24, rs = 8) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V(...p)), closed), seg, r, rs, closed);

  // ---------- cabeça ----------
  function headP(d) {
    const ch = Math.exp(-Math.pow(d.y + .3, 2) / .16) * .13, k = 1 + ch;
    return V(d.x * .86 * k, d.y * .8 + (d.y > 0 ? d.y * .05 : 0), d.z * .77 * (1 + ch * .35));
  }
  const heads = {};
  function headGeo(skin) {
    if (heads[skin]) return heads[skin];
    const g = ball(1, 72, 54), p = g.attributes.position, col = [], base = new T.Color(skin), hs = {}; base.getHSL(hs);
    const blush = new T.Color(skin).lerp(new T.Color(hs.l > .3 ? "#f0645a" : "#a83226"), .55), c = new T.Color();
    for (let i = 0; i < p.count; i++) {
      const d = V(p.getX(i), p.getY(i), p.getZ(i)).normalize(), q = headP(d); p.setXYZ(i, q.x, q.y, q.z);
      const m = d.z > 0 ? Math.exp(-(Math.pow(Math.abs(q.x) - .54, 2) + Math.pow(q.y + .27, 2)) / .028) : 0;
      c.copy(base).lerp(blush, m * .8); col.push(c.r, c.g, c.b);
    }
    g.setAttribute("color", new T.Float32BufferAttribute(col, 3)); g.computeVertexNormals();
    return heads[skin] = g;
  }
  // z da superfície do rosto no ponto (x,y)
  function faceZ(x, y) { let dy = clamp(y / .82, -.98, .98), dx = clamp(x / .9, -.98, .98); for (let i = 0; i < 6; i++) { const z = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)), q = headP(V(dx, dy, z)); dx += (x - q.x) / .9; dy += (y - q.y) / .82; } return headP(V(dx, dy, Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy)))).z; }
  const onFace = (x, y, off = 0) => V(x, y, faceZ(x, y) + off);

  // capacete de cabelo com sulcos de mechas; hl(az) = altura da linha do cabelo
  function cap(hl, o = {}) {
    const A = 160, B = 40, th = o.th ?? .1, top = o.top ?? .08, K = o.k ?? 13, amp = o.amp ?? .03, ax = V(...(o.ax || [.35, .9, -.1])).normalize();
    const e1 = V(0, 0, 1).cross(ax).normalize(), e2 = ax.clone().cross(e1), pos = [], idx = [];
    for (let i = 0; i <= A; i++) {
      const az = i / A * 2 * PI - PI, tb = Math.acos(clamp(hl(az), -.95, .95));
      for (let j = 0; j <= B; j++) {
        const s = Math.min(1, j / (B - 5)), t = s * tb, d = V(Math.sin(t) * Math.sin(az), Math.cos(t), Math.sin(t) * Math.cos(az)), q = headP(d);
        const ph = Math.atan2(d.dot(e1), d.dot(e2)), dist = 1 - Math.abs(d.dot(ax));
        const gr = Math.pow(Math.abs(Math.sin(ph * K / 2 + dist * (o.tw || 0))), .6) - .6;
        let k = 1 + th * Math.sqrt(1 - Math.pow(s, 7) * .75) + top * Math.max(0, d.y) + gr * amp * sst(0, .12, dist);
        if (o.vol) k += o.vol(d);
        if (j > B - 5) k = mix(1 + th * .5, .92, (j - (B - 5)) / 5);
        pos.push(q.x * k, q.y * k, q.z * k);
        if (i < A && j < B) { const a = i * (B + 1) + j, b = a + B + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
      }
    }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    // costura invisível atrás
    const n = g.attributes.normal; for (let j = 0; j <= B; j++) { const a = j, b = A * (B + 1) + j, v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
    return g;
  }
  // linha do cabelo: f = testa, s = lado (acima da orelha), b = nuca
  const line = (f, s, b, w = .3) => az => { const a = Math.abs(az) / PI; return a < .5 ? mix(f, s, sst(w, w + .14, a)) : mix(s, b, sst(.5, .72, a)); };
  const surf = (az, el, k = 1.08) => headP(V(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az))).multiplyScalar(k);

  const HAIR = {
    cachos(k, m) {
      k.add(m, cap(line(.5, .05, -.5), { th: .1, amp: 0 }));
      let i = 0; for (const [el, n, r] of [[1.45, 1, .24], [1.05, 7, .23], [.66, 11, .2], [.28, 9, .18], [-.08, 7, .17], [-.36, 6, .15]]) for (let j = 0; j < n; j++) {
        const back = el < .5, az = back ? PI * .55 + j / (n - 1) * PI * .9 : j / n * 2 * PI + el; if (!back && Math.cos(az) > .5 && el < .6) continue;
        const p = surf(az, el, 1.12); i++; k.add(m, xf(ball(r, 14, 10), p.x, p.y, p.z, 0, 0, 0, 1, .92, 1), xf(new T.TorusGeometry(r * .62, r * .34, 8, 14), p.x * 1.07, p.y * 1.07, p.z * 1.07, -el, az, i));
      }
    },
    pompons(k, m, c) {
      k.add(m, cap(line(.52, .12, -.5), { th: .07, k: 22, amp: .025, ax: [0, .6, -.8] }));
      for (const s of [-1, 1]) {
        k.add(m, xf(ball(.36, 22, 18), s * .78, .8, -.12));
        for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, a = i * 2.4, r = Math.sqrt(1 - y * y); k.add(m, xf(ball(.115, 10, 8), s * .78 + Math.cos(a) * r * .33, .8 + y * .33, -.12 + Math.sin(a) * r * .33)); }
        k.add(c, xf(new T.TorusGeometry(.17, .055, 10, 20), s * .6, .6, -.1, PI / 2, 0, 0).applyMatrix4(new T.Matrix4()));
      }
    },
    tigela(k, m) {
      k.add(m, cap(az => { const a = Math.abs(az) / PI; return mix(.3 + .035 * Math.sin(az * 16), mix(-.02, -.42, sst(.5, .7, a)), sst(.3, .4, a)); }, { th: .15, top: .1, k: 18, amp: .035, ax: [.15, 1, -.25] }));
      k.add(m, lock([[.1, .98, -.2], [.22, 1.14, -.25], [.4, 1.12, -.28]], .07));
    },
    longo(k, m) {
      k.add(m, cap(line(.5, -.1, -.7, .26), { th: .12, top: .08, k: 16, ax: [-.4, .85, .3], tw: 1 }));
      for (let i = 0; i < 9; i++) { const a = PI * .5 + i / 8 * PI, p = surf(a, .1, 1.05), q = Math.sin(a), z = Math.cos(a); k.add(m, lock([[p.x, p.y, p.z], [q * .98, -.35, z * .8 - .02], [q * .92, -.85, z * .72], [q * .7, -1.22, z * .6 - .05 + (i % 2) * .08]], .2, .7, .25, .7)); }
      k.add(m, lock([surf(-.35, 1.0, 1.1), surf(.1, .82, 1.17), surf(.62, .5, 1.17), surf(1.1, .1, 1.12), surf(1.3, -.2, 1.1)], .17, .55), lock([surf(-.4, .98, 1.1), surf(-.75, .62, 1.14), surf(-1.12, .15, 1.12), surf(-1.3, -.2, 1.1)], .14, .55));
    },
    careca(k, m) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const p = surf(s * (1.75 + i * .27), .1 - i * .06, 1.03); k.add(m, xf(ball(.17, 14, 10), p.x, p.y, p.z, 0, 0, 0, .8, 1, .8)); } },
    coque(k, m) {
      k.add(m, cap(line(.5, .05, -.52), { th: .1, top: .05, k: 20, ax: [0, .95, -.45] }), xf(ball(.33, 24, 18), 0, 1.02, -.32, 0, 0, 0, 1.1, .9, 1.05));
      for (let i = 0; i < 3; i++) k.add(m, xf(new T.TorusGeometry(.27 - i * .06, .09, 10, 24), 0, 1.02 + i * .1, -.32 - i * .02, PI / 2 + .1, 0, 0));
      k.add(m, lock([surf(.35, .95, 1.1), surf(0, .72, 1.14), surf(-.5, .5, 1.12), surf(-.95, .25, 1.08)], .13, .5), lock([surf(.4, .95, 1.1), surf(.7, .62, 1.12), surf(1.05, .25, 1.08)], .11, .5));
    },
    alto(k, m) {
      k.add(m, cap(line(.46, .1, -.42), { th: .05, top: 0, amp: 0, vol: d => .3 * sst(.42, .8, d.y) }));
      for (let i = 0; i < 90; i++) { const y = .42 + .58 * (i + .5) / 90, a = i * 2.4, d = V(Math.cos(a) * Math.sqrt(1 - y * y), y, Math.sin(a) * Math.sqrt(1 - y * y)), q = headP(d).multiplyScalar(1.06 + .3 * sst(.42, .8, y)); if (d.z > 0 && y < .55) continue; k.add(m, xf(ball(.085, 8, 6), q.x, q.y, q.z)); }
    },
    marias(k, m, c) {
      k.add(m, cap(line(.5, .02, -.5), { th: .11, top: .05, k: 16, ax: [0, .95, .35] }));
      for (const s of [-1, 1]) {
        k.add(m, lock([[0, .93, .28], [s * .32, .84, .55], [s * .66, .52, .52], [s * .86, .2, .3]], .16, .5));
        const f = [[s * .88, .02, -.12], [s * 1.12, -.1, -.1], [s * 1.2, -.42, -.05], [s * 1.12, -.78, .02]];
        for (let i = 0; i < 3; i++) k.add(m, lock(f.map(([x, y, z], j) => [x + Math.sin(i * 2.1) * .07 * j / 2, y, z + Math.cos(i * 2.1) * .08 * j / 2]), .15, .85));
        k.add(c, xf(new T.TorusGeometry(.12, .055, 10, 18), s * .97, -.02, -.12, 0, PI / 2, 0));
      }
    },
    gorro(k, m, c) {
      k.add(m, cap(line(.42, -.12, -.45), { th: .06, amp: .02, k: 20 }));
      k.add(c, cap(() => .3, { th: .16, top: .12, k: 26, amp: .02, ax: [0, 1, 0] }), xf(ball(.2, 16, 12), 0, 1.13, 0));
      const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, q = headP(V(Math.sin(a) * .95, .3, Math.cos(a) * .95)); pts.push(V(q.x * 1.12, .27, q.z * 1.12)); } k.add(c, tube(pts, .105, true, 60, 10));
      k.add(m, lock([surf(.5, .45, 1.1), surf(.2, .4, 1.14), surf(-.15, .3, 1.1)], .09, .5), lock([surf(.6, .42, 1.1), surf(.75, .3, 1.1), surf(.95, .12, 1.06)], .09, .5));
    },
    franja(k, m) {
      k.add(m, cap(az => { const a = Math.abs(az) / PI; return mix(.36, mix(-.25, -.75, sst(.5, .7, a)), sst(.27, .34, a)); }, { th: .13, top: .07, k: 22, amp: .022, ax: [0, 1, -.05] }));
      for (let i = 0; i < 9; i++) { const a = PI * .46 + i / 8 * PI * 1.08, q = Math.sin(a), z = Math.cos(a), p = surf(a, .1, 1.06); k.add(m, lock([[p.x, p.y, p.z], [q * .97, -.4, z * .82], [q * .92, -.9, z * .74], [q * .88, -1.2, z * .68]], .2, .7, .55, .7)); }
    },
    curto(k, m) {
      k.add(m, cap(line(.52, .0, -.5), { th: .09, top: .08, k: 14, ax: [.6, .8, 0] }));
      for (let i = 0; i < 6; i++) { const t = i / 5; k.add(m, lock([surf(.85 - t * .4, 1.02 + t * .2, 1.12), surf(.35 - t * .5, .95, 1.26 + t * .03), surf(-.35 - t * .35, .74 + t * .06, 1.26), surf(-.85 - t * .2, .34 + t * .22, 1.17)], .16, .55)); }
      for (const s of [-1, 1]) k.add(m, lock([surf(s * 1.15, .35, 1.08), surf(s * 1.25, 0, 1.08), surf(s * 1.15, -.25, 1.05)], .11, .5));
    },
    topete(k, m) {
      k.add(m, cap(line(.5, .08, -.5), { th: .08, top: .08, k: 14, ax: [.5, .85, -.2] }));
      for (let i = 0; i < 5; i++) { const x = -.36 + i * .18; k.add(m, lock([[x * .8, .72, .5], [x, .98, .56], [x * 1.05 + .06, 1.1, .3], [x + .12, 1.02, -.05]], .16, .7)); }
    },
    chef(k, m, c) {
      k.add(m, cap(line(.42, .02, -.45), { th: .06, amp: .02, k: 20 }));
      const w = mat("#fbf8f2"); k.add(w, xf(new T.CylinderGeometry(.72, .74, .4, 40, 1), 0, .86, -.02));
      for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI; k.add(w, xf(ball(.36, 18, 14), Math.cos(a) * .5, 1.24, Math.sin(a) * .5 - .02)); } k.add(w, xf(ball(.6, 20, 16), 0, 1.3, -.02, 0, 0, 0, 1, .7, 1));
      k.add(c, xf(new T.CylinderGeometry(.745, .755, .1, 40, 1), 0, .72, -.02));
    },
    maluco(k, m) {
      k.add(m, cap(line(.5, .0, -.55), { th: .1, k: 12, amp: .05 }));
      let i = 0; for (const [el, n, L] of [[1.3, 5, .5], [.85, 9, .5], [.4, 8, .52], [0, 7, .46], [-.35, 6, .36]]) for (let j = 0; j < n; j++) { const az = el > .6 ? j / n * 2 * PI + el : PI * .42 + j / (n - 1) * PI * 1.16; if (el > .6 && Math.cos(az) > .75 && el < 1) continue; i++; const a = surf(az, el, 1), b = surf(az + .1, el + .08, 1 + L * .55), c2 = surf(az + .28, el + .2 * Math.sin(i * 3), 1 + L); k.add(m, lock([a, b, c2], .19, .7)); }
    },
    bone(k, m, c) {
      k.add(m, cap(line(.42, .0, -.48), { th: .06, k: 24, amp: .03 }));
      k.add(c, cap(az => .36, { th: .13, top: .06, k: 6, amp: .025, ax: [0, 1, 0] }), xf(ball(.07, 12, 8), 0, .98, 0));
      const b = new T.CylinderGeometry(.5, .5, .07, 36, 1, false, PI * .5, PI); k.add(c, xf(b, 0, .26, -.68, -.3, 0, 0, 1.15, 1, 1.1));
      k.add(mat("#f1ece2"), xf(new T.TorusGeometry(.26, .035, 8, 24, PI), 0, .37, .835, -.35, 0, 0));
    },
    detetive(k, m, c) {
      k.add(m, cap(line(.45, -.15, -.6), { th: .09, k: 18, ax: [.3, .9, 0] }));
      for (let i = 0; i < 7; i++) { const a = PI * .5 + i / 6 * PI, q = Math.sin(a), z = Math.cos(a), p = surf(a, 0, 1.05); k.add(m, lock([[p.x, p.y, p.z], [q * 1.0, -.4, z * .84], [q * 1.02, -.78, z * .86], [q * .84, -.88, z * .7]], .2, .8, .4)); }
      const f = mat("#8a6a48"); k.add(f, cap(() => .36, { th: .16, top: .14, amp: 0, vol: d => -.16 * Math.exp(-(d.x * d.x) / .03) * sst(.7, .95, d.y) }));
      const pts = []; for (let i = 0; i <= 10; i++) { const r = .72 + i * .05; pts.push(new T.Vector2(r, .4 - .1 * Math.sin(i / 10 * PI) - (i / 10) * .02)); } for (let i = 10; i >= 0; i--) { const r = .72 + i * .05; pts.push(new T.Vector2(r, .35 - .1 * Math.sin(i / 10 * PI) - (i / 10) * .02)); }
      k.add(f, xf(new T.LatheGeometry(pts, 48), 0, 0, 0, -.06, 0, 0, 1, 1, .95));
      const r2 = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI; r2.push(V(Math.sin(a) * .93, .42, Math.cos(a) * .86)); } k.add(c, xf(tube(r2, .06, true, 60, 8), 0, 0, 0, -.04, 0, 0, 1, 1.3, 1));
    }
  };

  // armação de óculos (super-elipse)
  function rim(cx, cy, rx, ry, n, r) { const p = []; for (let i = 0; i < 32; i++) { const a = i / 32 * 2 * PI, c = Math.cos(a), s = Math.sin(a), x = cx + rx * Math.sign(c) * Math.pow(Math.abs(c), 2 / n), y = cy + ry * Math.sign(s) * Math.pow(Math.abs(s), 2 / n); p.push(V(x, y, .9 - Math.abs(x) * .16)); } return tube(p, r, true, 48, 8); }
  function glasses(k, tipo) {
    const m = mat({ redondo: "#b5493f", quadrado: "#3a2b26", gatinho: "#8f2f5a" }[tipo], { roughness: .35 }), [rx, ry, n] = { redondo: [.29, .29, 2], quadrado: [.31, .25, 4], gatinho: [.31, .24, 2.6] }[tipo];
    for (const s of [-1, 1]) {
      k.add(m, rim(s * .34, .02, rx, ry, n, .034), tube([[s * (.34 + rx), .08, .8], [s * .88, .08, .6], [s * .95, .04, .05]], .026));
      if (tipo === "gatinho") k.add(m, lock([[s * .42, .24, .84], [s * .6, .27, .8], [s * .76, .38, .74]], .055, .6));
    }
    k.add(m, tube([[-.06, .06, .87], [0, .1, .9], [.06, .06, .87]], .03));
  }

  // ---------- personagem ----------
  const JOINTS = { y: 0, x: 0, z: 0, rx: 0, ry: 0, rz: 0, hx: 0, hy: 0, hz: 0, lf: 0, lo: .2, le: .25, rf: 0, ro: .2, re: .25, ll: 0, lr: 0, kl: 0, kr: 0, sq: 0, br: 0, bt: 0, lid: 0, gx: 0, gy: 0 };
  class Char {
    constructor(av, cor, fantasma) {
      const d = this.d = AVATARES[av] || AVATARES[0]; this.root = new T.Group(); this.body = new T.Group(); this.root.add(this.body);
      this.p = { ...JOINTS }; this.seed = Math.random() * 10; this.mood = "sorriso"; this.anim = "parado"; this.t0 = 0; this.lastT = 0;
      const cr = CORES[cor ?? d.c], main = mat(cr), skin = mat(d.s), dark = mat(new T.Color(cr).multiplyScalar(.62).getStyle()), pants = d.p === "macacao" ? main : d.p === "astro" ? mat("#ece8e0") : d.p ? mat(d.p) : skin, shoe = mat(d.sh), hair = mat(d.h, { roughness: .5 }), white = mat("#fbf8f2");
      this.buildBody(d, { cr, main, skin, dark, pants, shoe, hair, white });
      this.buildHead(d, { main, skin, dark, hair, white });
      if (fantasma) this.ghost();
      this.pose(0, 1);
    }
    buildBody(d, m) {
      const b = this.body, hip = this.hip = new T.Group(); hip.position.y = .72; b.add(hip);
      // pernas
      this.legs = [-1, 1].map(s => {
        const g = new T.Group(), kn = new T.Group(); g.position.set(s * .17, .02, 0); kn.position.y = -.33; g.add(kn); hip.add(g);
        const w = d.p ? .135 : .095; new Kit(g).add(m.pants, xf(new T.CapsuleGeometry(w, .26, 6, 16), 0, -.16, 0)).end();
        const k = new Kit(kn).add(m.pants, xf(new T.CapsuleGeometry(w * .92, .16, 6, 16), 0, -.1, 0));
        if (d.p) k.add(d.p === "astro" ? m.main : m.pants, xf(new T.TorusGeometry(w * .92, .035, 8, 20), 0, -.2, 0, PI / 2, 0, 0)); else k.add(m.white, xf(new T.CylinderGeometry(.105, .1, .1, 18), 0, -.2, 0));
        k.add(m.shoe, xf(ball(.15, 20, 14), 0, -.29, .07, 0, 0, 0, .95, .72, 1.5)); k.add(d.sh === "#f1ece2" ? m.dark : m.white, xf(new T.CapsuleGeometry(.135, .16, 4, 16), 0, -.365, .075, PI / 2, 0, 0, 1.02, 1.02, .34));
        k.end(); return [g, kn];
      });
      // tronco
      const pr = (r0, r1, r2, y0 = -.06, top = .66) => [[.001, y0], [r0 * .8, y0], [r0, y0 + .04], [mix(r0, r1, .5), .2], [r1, .4], [r2, .56], [r2 * .62, top - .02], [.1, top]].map(p => new T.Vector2(...p));
      const lathe = (pts, a = 0, l = 2 * PI) => xf(new T.LatheGeometry(new T.SplineCurve(pts).getPoints(26), 40, a, l), 0, 0, 0, 0, 0, 0, 1, 1, .8);
      const t = d.top, k = new Kit(hip), ds = { side: T.DoubleSide };
      const shell = (color, r0, r1, r2, y0, gap = .32) => k.add(mat(color, ds), lathe([[r0, y0], [r0 * 1.0, y0 + .05], [mix(r0, r1, .5), .2], [r1, .4], [r2, .57], [r2 * .66, .645], [.13, .67]].map(p => new T.Vector2(...p)), gap, 2 * PI - gap * 2));
      const collar = c => { for (const s of [-1, 1]) k.add(c, xf(ball(.12, 14, 10), s * .1, .62, .16, .5, 0, s * .75, .62, 1.15, .28)); };
      const buttons = (c, n, y0 = .08, z = .31, x = 0) => { for (let i = 0; i < n; i++) k.add(c, xf(ball(.026, 10, 8), x, y0 + i * .14, z - i * .012)); };
      if (d.p) k.add(m.pants, xf(ball(.29, 24, 16), 0, -.01, 0, 0, 0, 0, 1, .55, .8));
      if (t === "vestido") {
        k.add(m.main, lathe([[.001, -.2], [.5, -.22], [.52, -.17], [.4, .06], [.27, .3], [.29, .5], [.18, .63], [.1, .66]].map(p => new T.Vector2(...p))));
        k.add(m.white, xf(new T.TorusGeometry(.505, .03, 8, 40), 0, -.2, 0, PI / 2, 0, 0, 1, .8, 1)); k.add(m.dark, xf(new T.TorusGeometry(.275, .035, 8, 36), 0, .28, 0, PI / 2, 0, 0, 1, .8, 1)); collar(m.white); buttons(m.white, 2, .38, .25);
      } else if (t === "listras") {
        const cv = document.createElement("canvas"); cv.width = 8; cv.height = 128; const x = cv.getContext("2d"); x.fillStyle = "#fbf1e6"; x.fillRect(0, 0, 8, 128); x.fillStyle = m.cr; for (let i = 0; i < 4; i++) x.fillRect(0, i * 34 + 4, 8, 17);
        const tx = new T.CanvasTexture(cv); tx.colorSpace = T.SRGBColorSpace; const me = new T.Mesh(lathe(pr(.33, .32, .31)), new T.MeshStandardMaterial({ map: tx, roughness: .75 })); me.castShadow = me.receiveShadow = true; hip.add(me);
        k.add(m.main, xf(new T.TorusGeometry(.32, .045, 8, 36), 0, -.03, 0, PI / 2, 0, 0, 1, .8, 1), xf(new T.TorusGeometry(.14, .045, 8, 24), 0, .64, 0, PI / 2, 0, 0));
      } else {
        const inner = { jaqueta: m.white, cardigan: m.white, jaleco: m.main, sobretudo: m.white, suspensorio: m.main, macacao: m.white }[t] || (t === "dolma" || t === "astronauta" ? mat("#f4f0e8") : m.main);
        k.add(inner, lathe(pr(.31, .3, .3)));
        if (t === "hoodie") { k.add(m.main, xf(new T.TorusGeometry(.22, .1, 12, 28), 0, .6, -.06, PI / 2 - .35, 0, 0, 1, .95, 1), xf(ball(.2, 18, 12), 0, .5, -.24, 0, 0, 0, 1, 1, .6)); k.add(m.dark, xf(ball(.2, 20, 12), 0, .1, .2, 0, 0, 0, 1, .55, .42)); for (const s of [-1, 1]) k.add(m.white, lock([[s * .08, .56, .25], [s * .09, .44, .29], [s * .085, .33, .29]], .02, 1, .9)); }
        if (t === "camiseta") { k.add(m.white, xf(new T.TorusGeometry(.13, .035, 8, 24), 0, .63, 0, PI / 2, 0, 0)); k.add(m.white, xf(new T.TorusGeometry(.085, .03, 8, 5), 0, .33, .245, 0, 0, .3)); }
        if (t === "regata") { k.add(m.white, xf(new T.TorusGeometry(.17, .035, 8, 26), 0, .61, .02, PI / 2, 0, 0)); k.add(m.white, xf(new T.BoxGeometry(.05, .2, .03), .07, .32, .25), xf(new T.BoxGeometry(.13, .045, .03), -.07, .41, .245), xf(new T.CylinderGeometry(.025, .025, .19, 8), -.06, .31, .25, 0, 0, -.35)); }
        if (t === "jaqueta" || t === "cardigan") { shell(m.cr, .36, .35, .33, -.05, .34); collar(m.main); k.add(m.dark, xf(new T.TorusGeometry(.345, .045, 8, 40, 2 * PI - .8), 0, -.03, 0, PI / 2, 0, PI / 2 + .4, 1, .8, 1)); for (const s of [-1, 1]) k.add(m.dark, xf(new T.BoxGeometry(.13, .03, .03), s * .24, .16, .235, 0, s * .7, 0)); if (t === "cardigan") buttons(m.white, 3, .06, .275, .14); }
        if (t === "cardigan") k.add(mat("#6b4a63"), lathe([[.001, -.24], [.34, -.25], [.36, -.2], [.32, 0], [.2, .06]].map(p => new T.Vector2(...p))));
        if (t === "jaleco") { shell("#fbf8f2", .42, .355, .33, -.26, .3); collar(m.white); k.add(mat("#d8d3ca"), xf(new T.BoxGeometry(.14, .12, .03), .2, .38, .24, 0, .6, 0)); k.add(m.main, xf(new T.CylinderGeometry(.014, .014, .12, 8), .21, .46, .26)); }
        if (t === "sobretudo") { shell(m.cr, .44, .345, .34, -.3, .16); collar(m.main); k.add(m.dark, xf(new T.TorusGeometry(.345, .04, 8, 40), 0, .16, 0, PI / 2, 0, 0, 1, .82, 1.4)); k.add(mat("#f2c230", { roughness: .3 }), xf(new T.TorusGeometry(.055, .018, 6, 4), .02, .16, .3, 0, 0, PI / 4)); }
        if (t === "suspensorio" || t === "macacao") { const c = t === "macacao" ? m.main : mat("#a5402f"); for (const s of [-1, 1]) { k.add(c, tube([[s * .15, .08, .27], [s * .16, .34, .26], [s * .17, .57, .14], [s * .15, .62, -.02], [s * .14, .5, -.2], [s * .1, .1, -.27]], .032)); k.add(mat("#f2c230", { roughness: .3 }), xf(ball(.034, 10, 8), s * .155, .3, .285)); } }
        if (t === "macacao") k.add(m.main, lathe([[.31, -.05], [.335, .02], [.325, .16]].map(p => new T.Vector2(...p))), xf(new T.BoxGeometry(.36, .3, .06, 4, 4, 1), 0, .2, .245), xf(ball(.29, 20, 14), 0, 0, 0, 0, 0, 0, 1.08, .6, .9)), k.add(m.dark, xf(new T.BoxGeometry(.18, .13, .03), 0, .2, .285));
        if (t === "suspensorio") { collar(m.main); k.add(mat("#a5402f"), xf(ball(.07, 10, 8), -.06, .57, .24, 0, 0, .3, 1, .7, .5), xf(ball(.07, 10, 8), .06, .57, .24, 0, 0, -.3, 1, .7, .5)); }
        if (t === "dolma") { for (const s of [-1, 1]) buttons(m.dark, 4, .06, .265, s * .1); k.add(mat("#e8483f"), xf(new T.TorusGeometry(.15, .055, 8, 24), 0, .62, .01, PI / 2, 0, 0), xf(ball(.07, 10, 8), 0, .56, .2)); k.add(mat("#fbf8f2"), lathe([[.32, -.2], [.335, -.05], [.33, .1]].map(p => new T.Vector2(...p)))); }
        if (t === "astronauta") { k.add(m.main, xf(new T.TorusGeometry(.3, .04, 8, 36), 0, .02, 0, PI / 2, 0, 0, 1, .8, 1)); k.add(mat("#5b6270"), xf(new T.BoxGeometry(.24, .17, .06), 0, .3, .24)); k.add(mat("#e8483f"), xf(ball(.03, 8, 6), -.06, .32, .28)); k.add(mat("#f2c230"), xf(ball(.03, 8, 6), .02, .32, .28)); k.add(mat("#3fa66b"), xf(ball(.03, 8, 6), .08, .27, .28)); k.add(mat("#d8d3ca"), xf(new T.BoxGeometry(.42, .5, .2, 2, 2, 2), 0, .32, -.3)); }
      }
      k.add(m.skin, xf(new T.CylinderGeometry(.1, .11, .2, 18), 0, .7, 0)); k.end();
      // braços
      const slv = { jaleco: m.white, dolma: mat("#f4f0e8"), astronauta: mat("#f4f0e8"), macacao: m.white, suspensorio: m.main }[t] || m.main, short = ["vestido", "camiseta", "regata", "macacao"].includes(t);
      this.arms = [-1, 1].map(s => {
        const g = new T.Group(), e = new T.Group(); g.position.set(s * .29, .52, 0); e.position.y = -.27; g.add(e); hip.add(g);
        const w = .088, k1 = new Kit(g), k2 = new Kit(e);
        if (t === "regata") k1.add(m.skin, xf(new T.CapsuleGeometry(.075, .22, 6, 14), 0, -.13, 0)); else k1.add(slv, xf(new T.CapsuleGeometry(short ? .11 : w + .015, short ? .1 : .2, 6, 14), 0, short ? -.07 : -.12, 0)), short && k1.add(m.skin, xf(new T.CapsuleGeometry(.07, .2, 6, 14), 0, -.15, 0));
        k2.add(short ? m.skin : slv, xf(new T.CapsuleGeometry(short ? .068 : w, .16, 6, 14), 0, -.1, 0)); if (!short) k2.add(t === "astronauta" ? m.main : ["jaqueta", "hoodie", "listras"].includes(t) ? m.dark : slv, xf(new T.TorusGeometry(.08, .032, 8, 18), 0, -.21, 0, PI / 2, 0, 0));
        const hs = t === "astronauta" ? m.main : m.skin; k2.add(hs, xf(ball(.085, 16, 12), 0, -.3, 0, 0, 0, 0, .75, 1, 1)); for (let i = 0; i < 4; i++) k2.add(hs, xf(new T.CapsuleGeometry(.027, .07, 4, 8), -s * .01, -.4 + Math.abs(i - 1.4) * .012, -.055 + i * .037, (1.5 - i) * .12, 0, 0)); k2.add(hs, xf(new T.CapsuleGeometry(.028, .06, 4, 8), -s * .03, -.31, .09, -.75, 0, 0));
        if (d.n === "Nina" && s === 1) { k2.add(mat("#5b3b2a"), xf(new T.CylinderGeometry(.025, .03, .22, 10), 0, -.36, .13, PI / 2, 0, 0)); k2.add(mat("#d6a93a", { roughness: .3 }), xf(new T.TorusGeometry(.13, .024, 8, 28), 0, -.36, .37, 0, PI / 2, PI / 2)); k2.add(mat("#cfeef2", { transparent: true, opacity: .45, roughness: .1 }), xf(new T.CylinderGeometry(.12, .12, .01, 24), 0, -.36, .37, 0, 0, PI / 2)); }
        k1.end(); k2.end(); return [g, e];
      });
    }
    buildHead(d, m) {
      const nk = this.head = new T.Group(); nk.position.y = .74; this.hip.add(nk); const h = new T.Group(); h.position.y = .74; nk.add(h); this.hd = h;
      const hm = new T.MeshStandardMaterial({ vertexColors: true, roughness: .58 }), face = new T.Mesh(headGeo(d.s), hm); face.castShadow = face.receiveShadow = true; h.add(face);
      const k = new Kit(h), hs = {}; new T.Color(d.s).getHSL(hs); const pink = mat(new T.Color(d.s).lerp(new T.Color(hs.l > .3 ? "#ee5f52" : "#a83226"), .42).getStyle()), ac = d.ac || [];
      for (const s of [-1, 1]) { k.add(m.skin, xf(ball(.23, 22, 16), s * .97, -.1, -.03, 0, s * -.45, s * -.12, .5, 1, .85)); k.add(pink, xf(ball(.15, 18, 12), s * 1.015, -.1, .045, 0, s * -.45, s * -.12, .45, .95, .75)); }
      const nz = faceZ(0, -.17); k.add(pink, xf(ball(.105, 20, 14), 0, -.17, nz + .035, 0, 0, 0, 1.1, .92, .95));
      if (d.sardas) for (const [x, y] of [[.4, -.2], [.5, -.17], [.46, -.27], [.57, -.25]]) for (const s of [-1, 1]) { const p = onFace(s * x, y, -.004); k.add(mat("#c77a4e"), xf(ball(.017, 8, 6), p.x, p.y, p.z)); }
      (HAIR[d.hs] || HAIR.curto)(k, m.hair, m.main);
      for (const g of ["redondo", "quadrado", "gatinho"]) if (ac.includes(g)) glasses(k, g);
      if (ac.includes("bigode")) for (const s of [-1, 1]) k.add(m.hair, lock([[s * .02, -.31, .81], [s * .17, -.33, .82], [s * .32, -.36, .75], [s * .4, -.28, .72]], .085, .8));
      if (ac.includes("barba")) { for (let i = 0; i <= 14; i++) { const a = -1.32 + i / 14 * 2.64, e = -.72 - .12 * Math.cos(a), p = surf(a, mix(e, -.2, Math.pow(Math.abs(a) / 1.32, 3)), 1.02); k.add(m.hair, xf(ball(.15, 14, 10), p.x, p.y, p.z, 0, a, 0, .95, 1.15, .7)); } for (const s of [-1, 1]) k.add(m.hair, lock([[0, -.3, .81], [s * .16, -.32, .81], [s * .32, -.42, .74]], .06, .8)); }
      if (ac.includes("brincos")) for (const s of [-1, 1]) k.add(mat("#f2c230", { roughness: .25, metalness: .3 }), xf(new T.TorusGeometry(.07, .02, 8, 20), s * 1.02, -.36, .02, 0, .6, 0));
      if (ac.includes("laco")) { k.add(m.main, xf(ball(.1, 12, 10), 0, .95, .32)); for (const s of [-1, 1]) k.add(m.main, xf(ball(.18, 16, 12), s * .2, .98, .32, 0, 0, s * .35, 1.1, .75, .45)); }
      if (ac.includes("estrela")) { const st = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * 2 * PI + PI / 2, r = i % 2 ? .08 : .17; st[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r); } k.add(mat("#f2c230", { roughness: .35 }), xf(new T.ExtrudeGeometry(st, { depth: .04, bevelSize: .025, bevelThickness: .025, bevelSegments: 3 }), -.62, .58, .58, -.4, -.65, .2)); }
      if (ac.includes("flor")) { const q = [.74, .5, .5]; for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI; k.add(mat("#f2607e"), xf(ball(.095, 12, 10), q[0] + Math.cos(a) * .1, q[1] + Math.sin(a) * .13, q[2] - Math.cos(a) * .09, 0, .75, 0, 1, 1, .5)); } k.add(mat("#f2c230"), xf(ball(.065, 12, 10), q[0] + .04, q[1], q[2] + .04)); }
      if (ac.includes("faixa")) { const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, q = headP(V(Math.sin(a) * .93, .4, Math.cos(a) * .93).normalize()); p.push(V(q.x * 1.05, q.y + .02, q.z * 1.05)); } k.add(m.main, xf(tube(p, .06, true, 70, 8), 0, 0, 0)); }
      if (ac.includes("fone")) { k.add(mat("#f59a23"), tube([[-1.0, .1, 0], [-.92, .72, -.02], [-.4, 1.08, -.04], [.4, 1.08, -.04], [.92, .72, -.02], [1.0, .1, 0]], .05, false, 40)); for (const s of [-1, 1]) k.add(mat("#f59a23"), xf(new T.CylinderGeometry(.23, .25, .16, 24), s * 1.08, -.08, 0, 0, 0, PI / 2)), k.add(mat("#2b2a33"), xf(new T.CylinderGeometry(.16, .16, .03, 24), s * 1.17, -.08, 0, 0, 0, PI / 2)); }
      if (ac.includes("oculosTesta")) { const g = mat("#8b5a34"), l = mat("#8fe0d8", { roughness: .08, metalness: .2 }); for (const s of [-1, 1]) { k.add(g, xf(new T.CylinderGeometry(.21, .24, .16, 26), s * .25, .56, .74, PI / 2 - .55, 0, 0)); k.add(l, xf(ball(.18, 18, 12), s * .25, .59, .8, -.55, 0, 0, 1, 1, .35)); } const p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * 2 * PI, q = headP(V(Math.sin(a) * .85, .52, Math.cos(a) * .85).normalize()); p.push(V(q.x * 1.14, q.y, q.z * 1.14)); } k.add(mat("#3b3f4a"), tube(p, .05, true, 60, 8)); }
      if (ac.includes("capacete")) { k.add(mat("#f4f0e8"), xf(new T.TorusGeometry(.62, .1, 12, 40), 0, -.72, 0, PI / 2, 0, 0)); this.vidro = new T.Mesh(ball(1.24, 40, 30), new T.MeshStandardMaterial({ color: "#dff6ff", transparent: true, opacity: .14, roughness: .05, metalness: .1, depthWrite: false })); this.vidro.position.y = .08; h.add(this.vidro); k.add(m.main, xf(new T.CylinderGeometry(.13, .15, .16, 20), 1.24, 0, 0, 0, 0, PI / 2), xf(new T.CylinderGeometry(.13, .15, .16, 20), -1.24, 0, 0, 0, 0, -PI / 2)); }
      k.end();
      // olhos: bola, íris, pupila, brilho e pálpebra que pisca
      const E = .225, iris = mat({ "#2f8fb0": "#3aa0a8", "#f0c25c": "#4d8fd0", "#c4582a": "#5a9a4a" }[d.h] || "#7a4526", { roughness: .3 });
      this.eyes = [-1, 1].map(s => {
        const g = new T.Group(); g.position.set(s * .33, .02, faceZ(s * .33, .02) - .12); g.scale.set(1, 1.08, .92); h.add(g);
        const w = new T.Mesh(ball(E, 28, 22), mat("#fffdf8", { roughness: .22 })); g.add(w);
        const b = new T.Group(); g.add(b); const disc = (r, th, c) => { const me = new T.Mesh(xf(new T.SphereGeometry(r, 28, 10, 0, 2 * PI, 0, th), 0, 0, 0, PI / 2, 0, 0), c); b.add(me); return me; };
        disc(E * 1.008, .62, iris); this.pup = disc(E * 1.016, .4, mat("#17100f", { roughness: .15 }));
        const gl = new T.MeshBasicMaterial({ color: "#ffffff" }), g1 = new T.Mesh(ball(.036, 10, 8), gl), g2 = new T.Mesh(ball(.018, 8, 6), gl); g1.position.set(-.06, .085, E * .95); g2.position.set(.06, -.06, E * .97); g.add(g1, g2);
        const lid = new T.Mesh(new T.SphereGeometry(E * 1.07, 28, 14, 0, 2 * PI, 0, PI / 2), mat(new T.Color(d.s).multiplyScalar(.93).getStyle(), { side: T.DoubleSide })), low = lid.clone(); g.add(lid, low); low.rotation.x = PI + .55;
        return { g, b, lid, low, s };
      });
      const sc = d.sob || new T.Color(d.h).multiplyScalar(.7).getStyle();
      this.brows = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .33, .345, faceZ(s * .33, .345) + .02); const me = new T.Mesh(lock([[-.17, -.03, -.03], [-.05, .02, .02], [.07, .02, .02], [.18, -.045, -.05]].map(p => [p[0] * s, p[1], p[2]]), .042, .7, .3), mat(sc)); g.add(me); h.add(g); return { g, s, y: .345 }; });
      // bocas
      const mk = {}, my = ac.includes("bigode") ? -.5 : -.43, lip = mat("#8c3a34"), arc = (w, c, y = my, r = .021) => { const p = []; for (let i = 0; i <= 10; i++) { const x = (i / 10 - .5) * w; p.push(onFace(x, y + c * (Math.pow(2 * x / w, 2) - .5), .006)); } return tube(p, r, false, 20, 8); };
      const add = (n, ...parts) => { const g = new T.Group(); for (const [ge, ma] of parts) g.add(new T.Mesh(ge, ma)); h.add(g); mk[n] = g; };
      const open = (w, hh, up) => { const sh = new T.Shape(); if (up) { sh.moveTo(-w, 0); sh.quadraticCurveTo(0, .04, w, 0); sh.bezierCurveTo(w * .95, -hh * 1.25, -w * .95, -hh * 1.25, -w, 0); } else sh.absellipse(0, 0, w, hh, 0, 2 * PI); const g = new T.ShapeGeometry(sh, 20), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + my + (up ? .06 : 0); p.setXYZ(i, x, y, faceZ(x, y) + .014); } g.computeVertexNormals(); return g; };
      const dk = mat("#5d1a1c", { side: T.DoubleSide }), tg = mat("#ef7d74");
      add("sorriso", [arc(.34, .07), lip]); add("triste", [arc(.28, -.07, my - .01), lip]); add("reto", [arc(.24, 0), lip]);
      const tz = faceZ(0, my - .06) + .012; add("feliz", [open(.2, .2, 1), dk], [xf(ball(.09, 14, 8), 0, my - .055, tz, 0, 0, 0, 1.1, .5, .14), tg], [xf(new T.BoxGeometry(.26, .045, .02), 0, my + .05, faceZ(0, my + .05) + .016), mat("#fffdf8")]);
      add("oh", [open(.09, .115), dk]); add("fala", [open(.12, .065), dk]);
      const zz = []; for (let i = 0; i <= 8; i++) { zz.push(onFace((i / 8 - .5) * .32, my + (i % 2 ? .025 : -.025), .008)); } add("nervoso", [tube(zz, .019, false, 40, 6), lip]);
      { const p = []; for (let i = 0; i <= 10; i++) { const x = (i / 10 - .5) * .36; p.push(onFace(x, my + .07 * (Math.pow(x / .18, 2) - .5) + x * .16, .006)); } add("malvado", [tube(p, .023, false, 20, 8), lip]); }
      this.mouths = mk;
      // extras de cena
      const x = this.horns = new T.Group(), kh = new Kit(x), red = mat("#e02f2f", { roughness: .35 }); for (const s of [-1, 1]) kh.add(red, lock([[s * .42, .7, .15], [s * .58, .98, .17], [s * .56, 1.28, .2]], .15, 1, .05, 1)); kh.end(); x.visible = false; h.add(x);
      const cw = this.crown = new T.Group(), gold = mat("#f7c22f", { roughness: .22, metalness: .35 }), kc = new Kit(cw); kc.add(gold, xf(new T.TorusGeometry(.42, .06, 10, 32), 0, 0, 0, PI / 2, 0, 0)); for (let i = 0; i < 7; i++) { const a = i / 7 * 2 * PI; kc.add(gold, xf(new T.ConeGeometry(.13, .34, 12), Math.sin(a) * .42, .16, Math.cos(a) * .42)); kc.add(red, xf(ball(.05, 10, 8), Math.sin(a) * .42, .35, Math.cos(a) * .42)); } kc.end(); cw.position.set(0, d.hs === "chef" ? 1.75 : 1.12, 0); cw.rotation.z = -.1; cw.visible = false; h.add(cw);
      const mask = this.mask = new T.Group(); { const g = new T.SphereGeometry(1, 60, 20, PI * .14, PI * .72, 1.28, .5), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = headP(V(p.getX(i), p.getY(i) * 1.05, p.getZ(i))).multiplyScalar(1.045); p.setXYZ(i, q.x, q.y, q.z); } g.computeVertexNormals(); mask.add(new T.Mesh(g, mat("#1d1518", { roughness: .4, side: T.DoubleSide }))); } mask.visible = false; h.add(mask);
      const tear = mat("#8fd6ff", { transparent: true, opacity: .85, roughness: .1 }); this.tears = [-1, 1].map(s => { const t = new T.Mesh(ball(.055, 12, 10), tear); t.visible = false; h.add(t); t.userData.s = s; return t; });
    }
    ghost() { this.root.traverse(o => { if (o.isMesh) { const m = o.material.clone(); if (m.color) m.color.lerp(new T.Color("#dff3ff"), .55); m.transparent = true; m.opacity = Math.min(m.opacity, .78); if (m.emissive) m.emissive.set("#9fd8ff"), m.emissiveIntensity = .22; o.material = m; o.castShadow = false; } }); const g = mat("#ffd84a", { emissive: "#ffc21a", emissiveIntensity: .7 }), h = new T.Mesh(new T.TorusGeometry(.42, .055, 12, 36), g); h.position.set(0, ({ chef: 1.95, careca: 1.12, bone: 1.25, curto: 1.3, tigela: 1.3, franja: 1.25, longo: 1.25, marias: 1.25 })[this.d.hs] || 1.42, 0); h.rotation.x = PI / 2 - .25; this.hd.add(h); this.wings = [-1, 1].map(s => { const w = new T.Group(); w.position.set(s * .12, .45, -.28); const k = new Kit(w), wm = mat("#ffffff", { emissive: "#cfeaff", emissiveIntensity: .35 }); for (let i = 0; i < 4; i++) k.add(wm, lock([[0, 0, 0], [s * (.3 + i * .02), .28 - i * .13, -.05], [s * (.85 - i * .13), .42 - i * .24, -.05]], .13, .5)); k.end(); this.hip.add(w); return w; }); }
    play(a, t) { if (this.anim !== a) { this.anim = a; this.t0 = t ?? this.lastT; } }
    // calcula a pose do instante t (segundos)
    pose(t, dt = .016) {
      const T0 = t - this.t0, s = this.seed, g = { ...JOINTS }, S = Math.sin, br = S(t * 2 + s); let mood = "sorriso", tears = 0, wing = 0;
      g.sq = br * .012; g.lo = g.ro = .24 + br * .02; g.hz = S(t * .9 + s) * .05; g.hy = S(t * .53 + s * 2) * .16; g.hx = S(t * .7 + s) * .03; g.gx = S(Math.floor(t * .6 + s) * 5.3) * .3; g.gy = S(Math.floor(t * .5 + s) * 3.1) * .14;
      const A = {
        parado() { if ((t + s * 3) % 9 < 1.4) { g.rf = .2; g.ro = 2.3; g.re = .5 + S(t * 12) * .35; mood = "feliz"; } },
        acenar() { g.ro = 2.45; g.rf = .25; g.re = .45 + S(t * 11) * .4; g.hz = .12; g.rz = -.05; mood = "feliz"; g.br = .04; },
        entrar() { const u = clamp(T0 / .7); g.y = Math.abs(S(u * PI)) * .55 + (T0 > .7 && T0 < 1.1 ? S((T0 - .7) / .4 * PI) * .16 : 0); g.lo = g.ro = 2.3 - u * .4; g.ry = (1 - u) * 3; mood = "feliz"; if (T0 > 1.4) this.play("parado", t); },
        falar() { g.rf = .7 + S(t * 3.1) * .25; g.re = 1.2 + S(t * 4) * .3; g.lf = .35 + S(t * 2.3 + 1) * .25; g.le = 1 + S(t * 3.3) * .25; g.hx = S(t * 6) * .05; g.hz = S(t * 2.2) * .09; g.br = .05 + S(t * 3) * .03; mood = S(t * 13) + S(t * 7.7) > .1 ? "fala" : S(t * 5) > .7 ? "oh" : "sorriso"; },
        pensar() { g.rf = 1.25; g.ro = -.15; g.re = 2.05; g.lf = .5; g.lo = -.25; g.le = 1.5; g.hz = .13; g.hx = -.06; g.gx = .35; g.gy = .3; g.br = .03; g.bt = S(t) * .1; mood = "reto"; },
        nervoso() { g.x = S(t * 34) * .014; g.lf = g.rf = 1.15; g.lo = g.ro = -.32; g.le = g.re = 1.7; g.gx = S(t * 5) > 0 ? .5 : -.5; g.hy = S(t * 2.5) * .28; g.bt = -.25; g.br = .06; g.kl = g.kr = .2 + S(t * 20) * .05; g.y = -.03; mood = "nervoso"; },
        comemorar() { const j = (t * 1.7 + s) % 1; g.y = S(j * PI) * .42; g.sq = j < .12 || j > .9 ? -.09 : .04; g.lo = g.ro = 2.55 + S(t * 14) * .2; g.le = g.re = .3; g.ll = j * .4; g.lr = -j * .4; g.kl = g.kr = S(j * PI) * .8; g.hz = S(t * 5) * .1; g.br = .07; mood = "feliz"; },
        dancar() { const b = t * 5.2 + (s > 5 ? PI : 0); g.y = Math.abs(S(b)) * .1; g.rz = S(b) * .13; g.ry = S(b / 2) * .4; g.lf = .9 + S(b) * .8; g.rf = .9 - S(b) * .8; g.le = g.re = 1.3; g.lo = g.ro = .5; g.hz = -S(b) * .17; g.ll = S(b) * .3; g.lr = -S(b) * .3; g.kl = Math.max(0, S(b)) * .6; g.kr = Math.max(0, -S(b)) * .6; mood = "feliz"; g.br = .05; },
        choque() { g.lo = g.ro = 1.15; g.lf = g.rf = .5; g.le = g.re = 2; g.br = .13; g.sq = .05; g.hx = -.1; g.gx = g.gy = 0; g.hy = 0; mood = "oh"; g.lid = -.25; },
        negar() { g.hy = S(t * 8.5) * .5; g.lf = g.rf = .85 + S(t * 9) * .1; g.lo = g.ro = .25; g.le = g.re = .9; g.bt = -.28; g.br = .06; mood = S(t * 10) > 0 ? "fala" : "triste"; },
        triste() { g.hx = .24; g.hy = S(t * 1.2) * .1; g.lo = g.ro = .12; g.bt = -.32; g.br = .02; g.gy = -.3; g.lid = .3; g.sq = -.02 + br * .015; mood = "triste"; },
        chorar() { g.hx = .15 + S(t * 13) * .03; g.lf = g.rf = 1.5; g.lo = g.ro = -.32; g.le = g.re = 1.85; g.bt = -.35; g.br = .04; g.y = S(t * 13) * .012; mood = "triste"; g.lid = .45; tears = 1; },
        rir() { const q = S(t * 17); g.hx = -.24 + q * .05; g.y = Math.abs(q) * .035; g.lo = g.ro = .95; g.le = g.re = 1.7; g.lf = g.rf = -.35; g.bt = .32; g.lid = .22; g.br = -.02; mood = "feliz"; },
        malvado() { g.lf = g.rf = 1.0; g.lo = g.ro = -.36; g.le = g.re = 1.5 + S(t * 7) * .15; g.hx = .13; g.bt = .4; g.br = -.03; g.lid = .3; g.gx = S(t * 1.5) * .4; g.hy = S(t * 1.5) * .22; g.rz = S(t * 2) * .03; mood = "malvado"; },
        espiar() { g.hy = S(t * 1.1) * .5; g.gx = S(t * 1.1) * .5; g.bt = .3; g.lid = .25; g.lf = g.rf = 1; g.lo = g.ro = -.3; g.le = g.re = 1.6; g.y = -.05; g.kl = g.kr = .3; mood = "malvado"; },
        correrNoAr() { const b = t * 24; g.ll = S(b) * 1.1; g.lr = -S(b) * 1.1; g.kl = .6 + S(b + 1) * .5; g.kr = .6 - S(b + 1) * .5; g.lo = g.ro = 1.6 + S(t * 22) * .5; g.lf = 0; g.gy = -.45; g.hx = .22; g.br = .12; g.bt = -.2; mood = "oh"; g.lid = -.2; },
        cair() { g.lo = g.ro = 2.85; g.ll = .3; g.lr = -.3; g.br = .14; g.sq = .1; g.hx = -.3; g.gy = .5; mood = "oh"; g.lid = -.3; },
        anjo() { g.y = S(t * 2) * .07; g.lf = g.rf = 1.25; g.lo = g.ro = -.33; g.le = g.re = 1.75; g.ll = .2; g.lr = -.1; g.kl = .3; g.kr = .5; g.hz = S(t * 1.6) * .1; g.lid = .15; wing = S(t * 7) * .45; if (T0 > 2) { g.ro = 2.4; g.rf = .2; g.re = .4 + S(t * 11) * .4; } },
        preso() { g.lf = g.rf = 1.3; g.lo = g.ro = .1; g.le = g.re = .55; g.hz = .1; g.hx = .12 + S(t * 1.3) * .05; g.bt = -.3; g.gy = -.15; g.x = S(t * 23) * (S(t * 1.4) > .6 ? .025 : 0); g.lid = .15; mood = "triste"; },
        empate() { g.rf = 1.1; g.ro = .55; g.re = 2.35 + S(t * 4) * .12; g.lo = .3; g.hx = -.06; g.br = .05; g.bt = -.18; mood = "oh"; g.lid = .15; },
        suspense() { g.lo = g.ro = .1; g.hy = S(t * 1.5) * .12; g.gx = S(t * 6) > 0 ? .3 : -.3; g.bt = -.15; g.br = .04; g.x = S(t * 30) * .006; mood = "nervoso"; }
      };
      (A[this.anim] || A.parado)();
      const c = this.p, f = dt >= 1 ? 1 : 1 - Math.exp(-dt * 13); for (const k in JOINTS) c[k] += (g[k] - c[k]) * f; this.lastT = t;
      const b = this.body; b.position.set(c.x, c.y, c.z); b.rotation.set(c.rx, c.ry, c.rz); b.scale.set(1 - c.sq * .5, 1 + c.sq, 1 - c.sq * .5);
      this.head.rotation.set(c.hx, c.hy, c.hz);
      [[c.lf, c.lo, c.le], [c.rf, c.ro, c.re]].forEach(([ff, o, e], i) => { const [a, el] = this.arms[i]; a.rotation.set(-ff, 0, (i ? 1 : -1) * o); el.rotation.x = -e; });
      this.legs[0][0].rotation.x = -c.ll; this.legs[1][0].rotation.x = -c.lr; this.legs[0][1].rotation.x = c.kl; this.legs[1][1].rotation.x = c.kr;
      const bl = (t * .31 + s) % 1, blink = bl < .045 ? S(bl / .045 * PI) : 0;
      for (const e of this.eyes) { e.b.rotation.set(-c.gy, c.gx, 0); const l = clamp(Math.max(blink, .18 + c.lid * .8), 0, 1); e.lid.rotation.x = mix(-1.35, .62, l); e.low.rotation.x = PI + mix(.95, .55, clamp(c.lid + blink * .6)); }
      for (const w of this.brows) { w.g.position.y = w.y + c.br; w.g.rotation.z = w.s * c.bt; }
      for (const n in this.mouths) this.mouths[n].visible = n === mood;
      this.tears.forEach((e, i) => { e.visible = !!tears; const q = (t * 1.5 + i * .5) % 1; e.position.set(e.userData.s * (.36 + q * .18), -.18 - q * .6, .8 - q * .14); });
      if (this.wings) this.wings.forEach((w, i) => w.rotation.y = (i ? -1 : 1) * wing);
    }
  }

  // ---------- desenhista: um só WebGL para todos os quadros ----------
  let R, env; try { R = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return null; }
  R.setPixelRatio(1); R.setClearColor(0, 0); R.shadowMap.enabled = true; R.shadowMap.type = T.PCFSoftShadowMap;
  { // luz de estúdio suave
    const s = new T.Scene(), box = (c, i, x, y, z, w, h) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
    s.background = new T.Color("#b89a90"); box("#fff4e4", 5, -4, 5, 5, 5, 5); box("#ffd9c4", 2.2, 6, 1, 2, 4, 6); box("#bfe4ff", 2.5, 2, 3, -6, 8, 4);
    env = new T.PMREMGenerator(R).fromScene(s, .035).texture;
  }
  function lights(sc, k = 1) { sc.environment = env; const a = new T.DirectionalLight("#fff1e0", 1.9 * k); a.position.set(-2.5, 4.5, 5); const b = new T.DirectionalLight("#ffd0b0", .8 * k); b.position.set(4, 2, -3); sc.add(a, b); return a; }
  for (const m of mats.values()) m.envMapIntensity = .6;
  const thumb = new T.Scene(); lights(thumb); const tc = new T.PerspectiveCamera(24, 1, .1, 50);
  const cache = new Map(), get = (key, av, cor) => { const k = key + "|" + av + "|" + cor; if (!cache.has(k)) { if (cache.size > 60) { const o = cache.keys().next().value; const c = cache.get(o); c.root.parent?.remove(c.root); cache.delete(o); } cache.set(k, new Char(av, cor)); } return cache.get(k); };
  let bw = 0, bh = 0;
  function blit(cv, sc, cam, shadows) {
    const w = cv.width, h = cv.height; if (w > bw || h > bh) { bw = Math.max(bw, w); bh = Math.max(bh, h); R.setSize(bw, bh, false); }
    R.setViewport(0, bh - h, w, h); R.setScissor(0, bh - h, w, h); R.setScissorTest(true); R.shadowMap.autoUpdate = !!shadows; R.clear(); R.render(sc, cam);
    const x = cv.getContext("2d"); x.clearRect(0, 0, w, h); x.drawImage(R.domElement, 0, 0, w, h, 0, 0, w, h);
  }
  // miniatura: enquadramento "rosto" ou "corpo"
  function avatar(cv, ch, t, dt, full) {
    ch.pose(t, dt); ch.root.position.set(0, 0, 0); ch.root.rotation.set(0, 0, 0); thumb.add(ch.root); tc.aspect = cv.width / cv.height;
    if (full) { tc.position.set(0, 1.95, 10.6); tc.lookAt(0, 1.8, 0); } else { tc.position.set(.55, 2.3, 7.1); tc.lookAt(0, 2.16, 0); }
    tc.updateProjectionMatrix(); blit(cv, thumb, tc); thumb.remove(ch.root);
  }
  return { T, V, Char, Kit, mat, lock, tube, ball, xf, lights, env, blit, avatar, get, clamp, mix, sst, R };
})();
