// Regras, telas, som e modo online do Jogo do Impostor
const $ = s => document.querySelector(s), esc = s => String(s ?? "").replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const rnd = n => Math.floor(Math.random() * n), mistura = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const guarda = { ler(k, d) { try { return JSON.parse(localStorage.getItem("ji-" + k)) ?? d; } catch { return d; } }, por(k, v) { try { v === null ? localStorage.removeItem("ji-" + k) : localStorage.setItem("ji-" + k, JSON.stringify(v)); } catch { } } };
const MINJ = 4, MAXJ = 15, maxImp = n => Math.max(1, Math.min(4, Math.ceil((n - 1) / 2) - 1));

// ================= REGRAS (só quem manda na sala executa) =================
const R = {
  novo: () => ({ g: 0, fase: "lobby", rod: 0, pl: [], cfg: { temas: ["Objetos", "Animais", "Frutas", "Comidas"], imp: 1, tempo: 0, proprios: guarda.ler("proprios", []) }, usadas: [], prox: 1 }),
  vivos: S => S.pl.filter(p => p.vivo && !p.espera), jog: S => S.pl.filter(p => !p.espera), por: (S, id) => S.pl.find(p => p.id === id),
  corLivre(S, av, cor, id) { const usa = c => S.pl.some(p => p.id !== id && p.av === av && p.cor === c); for (let i = 0; i < CORES.length; i++) { const c = (cor + i) % CORES.length; if (!usa(c)) return c; } return cor; },
  entra(S, { nome, av, cor, chave }) { if (S.pl.length >= MAXJ) return null; const id = "p" + S.prox++, p = { id, chave, nome: String(nome || "Jogador").trim().slice(0, 14) || "Jogador", av: Math.abs(av | 0) % AVATARES.length, cor: 0, pts: 0, vivo: false, espera: S.fase !== "lobby", on: true }; p.cor = R.corLivre(S, p.av, Math.abs(cor | 0) % CORES.length, id); S.pl.push(p); return p; },
  muda(S, id, { nome, av, cor }) { const p = R.por(S, id); if (!p) return; p.nome = String(nome || "").trim().slice(0, 14) || p.nome; p.av = Math.abs(av | 0) % AVATARES.length; p.cor = R.corLivre(S, p.av, Math.abs(cor | 0) % CORES.length, id); },
  banco(S) { const l = []; for (const t of S.cfg.temas) { const pr = S.cfg.proprios.find(x => "*" + x.n === t), w = pr ? pr.w : TEMAS[t]; if (w) for (const [p, d] of w) l.push({ t: pr ? pr.n : t, p, d }); } return l; },
  comeca(S) {
    const n = S.pl.length, b = R.banco(S); if (n < MINJ) return "Precisa de pelo menos " + MINJ + " jogadores."; if (!b.length) return "Escolha pelo menos um tema.";
    const nova = b.filter(x => !S.usadas.includes(x.t + x.p)), l = nova.length ? nova : b; if (!nova.length) S.usadas = [];
    // sorteia primeiro o tema, para temas grandes e pequenos terem a mesma chance
    const ts = [...new Set(l.map(x => x.t))], t = ts[rnd(ts.length)], c = l.filter(x => x.t === t), w = c[rnd(c.length)]; S.usadas.push(w.t + w.p);
    S.cfg.imp = Math.min(S.cfg.imp, maxImp(n)); S.pl.forEach(p => { p.vivo = true; p.espera = false; });
    S.g++; S.rod = 1; S.w = w; S.imps = mistura(S.pl.map(p => p.id)).slice(0, S.cfg.imp); S.ordem = mistura(S.pl.map(p => p.id)); S.fim = S.res = null; R.fase(S, "papel");
  },
  fase(S, f) { S.fase = f; S.ok = {}; S.emp = false; S.vez = 0; S.ate = f === "decide" && S.cfg.tempo ? Date.now() + S.cfg.tempo * 60000 : 0; },
  fila: S => S.ordem.filter(id => R.por(S, id)?.vivo),
  todos: S => R.vivos(S).every(p => S.ok[p.id] !== undefined),
  rodada(S) { S.rod++; const f = R.fila(S); S.ordem = [...f.slice(1), f[0]]; R.fase(S, "fala"); },
  decide(S, v) { v === "voto" ? R.fase(S, "voto") : R.rodada(S); },
  conta(S) { // apura a decisão
    const v = Object.values(S.ok), a = v.filter(x => x === "voto").length, b = v.length - a; if (a === b) S.emp = true; else R.decide(S, a > b ? "voto" : "mais");
  },
  apura(S) {
    const c = {}; for (const v of Object.values(S.ok)) c[v] = (c[v] || 0) + 1; const l = Object.entries(c).sort((a, b) => b[1] - a[1]), mx = l[0]?.[1] || 0, top = l.filter(x => x[1] === mx).map(x => x[0]);
    S.res = { votos: l, fora: null, imp: false, emp: top }; if (top.length === 1) { const p = R.por(S, top[0]); p.vivo = false; S.res.fora = p.id; S.res.imp = S.imps.includes(p.id); }
    const vi = R.vivos(S), im = vi.filter(p => S.imps.includes(p.id)).length, ci = vi.length - im; S.res.faltam = im;
    S.res.fim = im === 0 ? "civis" : ci <= im + 1 ? "impostor" : null; R.fase(S, "resultado");
  },
  acaba(S) { S.fim = S.res.fim; for (const p of R.jog(S)) { const i = S.imps.includes(p.id); if (S.fim === "civis" && !i) p.pts++; if (S.fim === "impostor" && i) p.pts += 2; } R.fase(S, "fim"); },
  // ação de um jogador; dono = quem manda na sala
  age(S, id, a, v, dono) {
    const p = R.por(S, id), vivo = p && p.vivo && !p.espera;
    if (a === "ok" && S.fase === "papel" && vivo) { S.ok[id] = 1; if (R.todos(S)) R.fase(S, "fala"); }
    else if (a === "falei" && S.fase === "fala" && (dono || R.fila(S)[S.vez] === id)) { if (v !== S.vez) return; if (++S.vez >= R.fila(S).length) R.fase(S, "decide"); }
    else if (a === "decide" && S.fase === "decide" && !S.emp && vivo && ["voto", "mais"].includes(v)) { S.ok[id] = v; if (R.todos(S)) R.conta(S); }
    else if (a === "voto" && S.fase === "voto" && vivo && v !== id && R.por(S, v)?.vivo) { S.ok[id] = v; if (R.todos(S)) R.apura(S); }
    else if (!dono) return;
    else if (a === "resolve" && S.fase === "decide") R.decide(S, v);
    else if (a === "seguir") { if (S.fase === "papel") R.fase(S, "fala"); else if (S.fase === "decide") R.conta(S); else if (S.fase === "voto") R.apura(S); else if (S.fase === "resultado") S.res.fim ? R.acaba(S) : R.rodada(S); }
    else if (a === "comecar" && ["lobby", "fim"].includes(S.fase)) return R.comeca(S);
    else if (a === "lobby") { R.fase(S, "lobby"); S.pl.forEach(q => { q.espera = false; q.vivo = false; }); S.pl = S.pl.filter(q => q.on !== false); }
    else if (a === "tirar" && S.fase === "lobby") S.pl = S.pl.filter(q => q.id !== v);
    else if (a === "cfg") Object.assign(S.cfg, v);
  },
  // o que cada celular pode saber (sem segredos dos outros)
  visao(S, id) {
    const eu = R.por(S, id), fim = S.fase === "fim", i = S.imps?.includes(id), f = S.fase !== "lobby" ? R.fila(S) : [];
    return { g: S.g, fase: S.fase, rod: S.rod, emp: S.emp, vez: S.vez, vezId: f[S.vez], fila: f, resta: S.ate ? S.ate - Date.now() : 0, tempo: S.cfg.tempo, temas: S.cfg.temas, nimp: S.cfg.imp, res: S.fase === "resultado" ? S.res : null, fim: fim ? { q: S.fim, w: S.w, imps: S.imps } : null, eu: id, meu: S.ok?.[id], papel: eu && !eu.espera && S.w && !["lobby", "fim"].includes(S.fase) ? (i ? { imp: 1, txt: S.w.d } : { imp: 0, txt: S.w.p, tema: S.w.t }) : null, pl: S.pl.map(p => ({ id: p.id, nome: p.nome, av: p.av, cor: p.cor, pts: p.pts, vivo: p.vivo, espera: p.espera, on: p.on, ok: S.ok?.[p.id] !== undefined })) };
  }
};

// ================= SOM =================
let mudo = guarda.ler("mudo", false), ac;
const som = (() => {
  const A = () => { ac ||= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); return ac; };
  const n = (f, d, t = 0, tp = "triangle", v = .16, f2) => { const c = A(), o = c.createOscillator(), g = c.createGain(), s = c.currentTime + t; o.type = tp; o.frequency.setValueAtTime(f, s); if (f2) o.frequency.exponentialRampToValueAtTime(f2, s + d); g.gain.setValueAtTime(.0001, s); g.gain.exponentialRampToValueAtTime(v, s + .012); g.gain.exponentialRampToValueAtTime(.0001, s + d); o.connect(g).connect(c.destination); o.start(s); o.stop(s + d + .03); };
  const r = (d, t = 0, v = .15, hz = 900, q = .7) => { const c = A(), b = c.createBuffer(1, c.sampleRate * d, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / x.length); const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); f.type = "bandpass"; f.frequency.value = hz; f.Q.value = q; g.gain.value = v; s.buffer = b; s.connect(f).connect(g).connect(c.destination); s.start(c.currentTime + t); };
  const M = {
    clique() { n(520, .07, 0, "triangle", .1, 760); }, vira() { r(.16, 0, .16, 2200); }, passa() { n(440, .1); n(660, .14, .09); }, ponto() { n(330, .1, 0, "square", .06, 520); }, entrou() { n(523, .1); n(784, .16, .1); }, fimtempo() { for (let i = 0; i < 3; i++) n(880, .16, i * .24, "square", .08); },
    rufar() { for (let i = 0; i < 46; i++) r(.06, i * .055, .05 + i * .0035, 240, 1); },
    inocente() { r(.5, 0, .3, 2500, .3); [392, 370, 349, 311].forEach((f, i) => n(f, i === 3 ? .9 : .28, .15 + i * .3, "sawtooth", .07)); }, abre() { n(160, .25, 0, "square", .1, 70); r(.2, 0, .2, 500); }, cai() { n(1250, .95, 0, "sine", .13, 130); }, puf() { r(.4, 0, .3, 500, .4); [784, 988, 1175, 1568].forEach((f, i) => n(f, .5, .15 + i * .1, "sine", .08)); },
    impostor() { r(.5, 0, .32, 3000, .3); for (let i = 0; i < 5; i++) { n(740, .26, i * .52, "square", .06, 720); n(560, .26, .26 + i * .52, "square", .06, 550); } }, chifres() { n(180, .3, 0, "sawtooth", .1, 500); for (let i = 0; i < 6; i++) n(300 - i * 18, .11, .35 + i * .16, "sawtooth", .08, 230 - i * 15); }, jaula() { r(.5, 0, .5, 300, .5); [220, 331, 587, 905].forEach(f => n(f, .9, 0, "square", .05)); },
    vitoria() { [[523, 0], [523, .14], [523, .28], [698, .42], [587, .72], [698, .88], [880, 1.04]].forEach(([f, t], i) => { n(f, i === 6 ? 1 : .22, t, "square", .07); n(f / 2, .25, t, "triangle", .13); }); }, maldade() { [[196, 0], [185, .3], [175, .6], [131, .9]].forEach(([f, t], i) => { n(f, i === 3 ? 1.5 : .3, t, "sawtooth", .1); n(f * 1.19, i === 3 ? 1.5 : .3, t, "sawtooth", .06); }); for (let i = 0; i < 7; i++) n(330 - i * 16, .12, 1.7 + i * .15, "sawtooth", .07, 250 - i * 12); }, empate() { n(392, .2); n(392, .2, .25); n(330, .6, .5, "triangle", .16, 300); }
  };
  return k => { if (mudo) return; try { M[k]?.(); } catch { } };
})();
const treme = p => { try { !mudo && navigator.vibrate?.(p); } catch { } };
const TREME = { inocente: 180, impostor: [90, 60, 90, 60, 90], jaula: 260, abre: 90 };

// ================= ONLINE (mensagens por MQTT) =================
const NET = (() => {
  const SV = window.JI_BROKERS || ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt"], L = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  let c, base, hb = [];
  const lib = (src, ok) => ok() ? Promise.resolve() : new Promise((r, x) => { const s = document.createElement("script"); s.src = src; s.onload = r; s.onerror = () => x(Error("lib")); document.head.append(s); });
  const liga = async i => { await lib("https://cdn.jsdelivr.net/npm/mqtt@5.10.1/dist/mqtt.min.js", () => window.mqtt); return new Promise((r, x) => { const k = mqtt.connect(SV[i], { clientId: "ji" + Math.random().toString(36).slice(2, 12), clean: true, reconnectPeriod: 2500, connectTimeout: 8000, keepalive: 25 }); const t = setTimeout(() => { k.end(true); x(Error("tempo")); }, 9000); k.once("connect", () => { clearTimeout(t); r(k); }); k.on("error", () => { }); }); };
  const ouve = (tp, fn) => { c.subscribe(tp, { qos: 1 }); c.on("message", (t, m) => { if (t !== tp) return; let d; try { d = JSON.parse(m.toString()); } catch { return; } if (d && typeof d === "object") fn(d); }); };
  const manda = (t, d) => { if (c?.connected) c.publish(base + t, JSON.stringify(d), { qos: 1 }); };
  const fecha = () => { hb.forEach(clearInterval); hb = []; const k = c; c = null; if (k) setTimeout(() => k.end(true), 400); };
  return {
    manda, fecha, get vivo() { return !!c?.connected; }, bate: (f, ms) => hb.push(setInterval(f, ms)), lib,
    servidor: cod => L.indexOf(cod[0]) % SV.length,
    async abre(cod, fn) { fecha(); if (cod) c = await liga(NET.servidor(cod)); else { let i = 0; for (; ; i++) { if (i >= SV.length) throw Error("sem servidor"); try { c = await liga(i); break; } catch { } } const p = [...L].filter((_, j) => j % SV.length === i); cod = p[rnd(p.length)] + [1, 2, 3].map(() => L[rnd(L.length)]).join(""); } base = "jogo-impostor-br/" + cod + "/"; ouve(base + "dono", fn); return cod; },
    async entra(cod, chave, fn) { fecha(); c = await liga(NET.servidor(cod)); base = "jogo-impostor-br/" + cod + "/"; ouve(base + "j/" + chave, fn); }
  };
})();

// ================= ESTADO DA TELA =================
let modo = null, S = null, V_ = null, ui = { tela: "home" }, dono = false, cod = "", visto = 0, fechaAv, relogio = 0, cena = null, ultFase = "";
const chave = guarda.ler("chave", 0) || (() => { const k = [...crypto.getRandomValues(new Uint8Array(12))].map(x => x.toString(16).padStart(2, "0")).join(""); guarda.por("chave", k); return k; })();
let perfil = guarda.ler("perfil", null) || { nome: "", av: rnd(AVATARES.length), cor: rnd(8) };
const noClaude = /claude|anthropic/i.test(location.hostname);
const avisa = m => { $("#av").textContent = m; clearTimeout(fechaAv); fechaAv = setTimeout(() => $("#av").textContent = "", 3800); };
const cv = (p, anim = "parado", full) => `<canvas data-id="${esc(p.id || "x")}" data-av="${+p.av}" data-cor="${+p.cor}" data-anim="${anim}" ${full ? "data-full" : ""} aria-hidden="true"></canvas>`;
const IC = { volta: '<path d="M15 5l-7 7 7 7"/>', som: '<path d="M4 9v6h4l5 4V5L8 9zM17 9c1.5 2 1.5 4 0 6"/>', mudo: '<path d="M4 9v6h4l5 4V5L8 9zM17 9l5 6M22 9l-5 6"/>', ajuda: '<path d="M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18v.1"/>', sair: '<path d="M6 6l12 12M18 6L6 18"/>' };
const ic = (n, a, l) => `<button class="i" data-a="${a}" aria-label="${l}"><svg viewBox="0 0 24 24">${IC[n]}</svg></button>`;
const topo = (t, a = "home") => `<div class="topo">${a ? ic("volta", a, "Voltar") : ""}<h2>${t}</h2>${ic(mudo ? "mudo" : "som", "mudo", mudo ? "Ligar som" : "Desligar som")}${a ? "" : ic("sair", "sair", "Sair da partida")}</div>`;
const tela = (k, h) => ({ k, h: `<main class="tela">${h}</main>` }), palco = (k, tp, d, h) => ({ k, h, cena: [tp, d] });
const pl = id => V_.pl.find(p => p.id === id), eu = () => pl(V_.eu), nm = p => esc(p?.nome || "?");
const cartao = (p, o = {}) => `<${o.a ? "button" : "div"} class="pj ${o.c || ""}" ${o.a ? `data-a="${o.a}" data-v="${p.id}"` : ""}>${cv(p, o.an)}<b>${nm(p)}</b>${o.s ? `<small>${o.s}</small>` : ""}${o.x || ""}</${o.a ? "button" : "div"}>`;

const TELAS = {
  home() {
    const s = guarda.ler("sessao", null), ok = s && Date.now() - s.t < 4 * 3600e3;
    return palco("home", "home", {}, `<div class="topo">${ic("ajuda", "ajuda", "Como jogar")}${ic(mudo ? "mudo" : "som", "mudo", "Som")}</div><div class="sobre" style="padding-top:62px"><h1 class="sombra">Jogo do Impostor</h1></div><div class="baixo sobre">${ok ? `<button class="b v" data-a="retoma">Continuar ${s.modo === "local" ? "a partida" : "na sala " + esc(s.cod)}</button>` : ""}<div class="par"><button class="b" data-a="local">Um celular só<small>Vai passando de mão em mão</small></button><button class="b c" data-a="online">Cada um no seu<small>Entra com o código da sala</small></button></div></div>`);
  },
  jogadores() {
    const n = S.pl.length;
    return tela("jogadores", topo("Quem vai jogar?") + `<p>Toque em um personagem para trocar o nome, o visual e a cor.</p><div class="grade">${S.pl.map(p => cartao(p, { a: "edita", s: p.pts ? p.pts + (p.pts === 1 ? " ponto" : " pontos") : "", })).map((h, i) => n > MINJ ? `<div style="position:relative" class="pj" data-w>${h.replace('class="pj', 'style="background:none;padding:0" class="')}<button class="x" data-a="tira" data-v="${S.pl[i].id}" aria-label="Tirar ${nm(S.pl[i])}">×</button></div>` : h).join("")}${n < MAXJ ? `<button class="mais" data-a="mais">+ Jogador</button>` : ""}</div><div class="fim"><button class="b" data-a="ir" data-v="config">Escolher temas (${n} jogadores)</button></div>`);
  },
  editor() {
    const e = ui.ed, us = c => (S?.pl || V_?.pl || []).some(p => p.id !== e.id && p.av === e.av && p.cor === c);
    return tela("editor", topo(e.novo ? "Seu personagem" : "Personagem", "edvolta") + `<div class="cx" style="background:#ffd3be;justify-items:center;padding:6px 14px 16px"><div style="width:min(62vw,250px)"><canvas style="width:100%;aspect-ratio:1/1.12" data-id="ed" data-av="${e.av}" data-cor="${e.cor}" data-anim="${ui.troca && Date.now() - ui.troca < 1500 ? "entrar" : "acenar"}" data-full></canvas></div><b class="t" style="font-size:24px">${AVATARES[e.av].n}</b><div class="pontos">${CORES.map((c, i) => `<button class="pt ${i === e.cor ? "s" : ""}" style="background:${c}" data-a="cor" data-v="${i}" aria-label="Cor ${NOMES_COR[i]}" ${us(i) ? "disabled" : ""}></button>`).join("")}</div></div><label for="nome">Nome<input id="nome" data-c="nome" maxlength="14" autocomplete="off" placeholder="Digite o nome" value="${esc(e.nome)}"></label><div class="avs">${AVATARES.map((a, i) => `<button class="${i === e.av ? "s" : ""}" data-a="avatar" data-v="${i}" aria-label="${a.n}">${cv({ id: "g" + i, av: i, cor: i === e.av ? e.cor : a.c })}</button>`).join("")}</div><div class="fim"><button class="b" data-a="edok">${e.novo || "Pronto"}</button></div>`);
  },
  config() {
    const c = S.cfg, n = S.pl.length, m = maxImp(Math.max(n, MINJ)), q = R.banco(S).length, ts = Object.keys(TEMAS), tudo = ts.every(t => c.temas.includes(t));
    return tela("config", topo("Temas e regras", "cfvolta") + `<div class="cx"><div class="linha"><h3>Temas</h3><button class="chip" data-a="todos">${tudo ? "Limpar" : "Todos"}</button></div><div class="chips">${ts.map(t => `<button class="chip ${c.temas.includes(t) ? "s" : ""}" data-a="tema" data-v="${t}" aria-pressed="${c.temas.includes(t)}">${t}</button>`).join("")}${c.proprios.map(t => `<button class="chip ${c.temas.includes("*" + t.n) ? "s" : ""}" data-a="tema" data-v="*${esc(t.n)}">${esc(t.n)}</button>`).join("")}<button class="chip" data-a="novotema" style="background:none;border:3px dashed #b5604a">+ Criar tema</button></div><p class="fraco">${q ? q + " palavras no sorteio" : "Escolha pelo menos um tema"}</p></div><div class="cx"><h3>Impostores</h3><div class="seg">${[1, 2, 3, 4].map(i => `<button class="chip ${Math.min(c.imp, m) === i ? "s" : ""}" data-a="imp" data-v="${i}" ${i > m ? "disabled style='opacity:.35'" : ""}>${i}</button>`).join("")}</div>${m < 2 ? '<p class="fraco">Com 6 jogadores ou mais, dá para ter 2 impostores.</p>' : ""}<h3>Tempo de discussão</h3><div class="seg">${[0, 1, 2, 3, 5].map(i => `<button class="chip ${c.tempo === i ? "s" : ""}" data-a="tempo" data-v="${i}">${i ? i + " min" : "Livre"}</button>`).join("")}</div></div><div class="fim">${modo === "local" ? `<button class="b v" data-a="comecar" ${q ? "" : "disabled"}>Começar</button>` : `<button class="b" data-a="cfvolta">Salvar e voltar à sala</button>`}</div>`);
  },
  temanovo() { return tela("temanovo", topo("Criar tema", "ir-config") + `<div class="cx"><label for="tn">Nome do tema<input id="tn" maxlength="20" placeholder="Ex.: Nossa turma"></label><label for="tw">Palavras e dicas, uma por linha<textarea id="tw" placeholder="Violão = Anima o churrasco&#10;Praia = Tem que levar várias coisas"></textarea></label><p class="fraco">Escreva assim: palavra = dica do impostor. Mínimo de 3 linhas.</p></div>${S.cfg.proprios.length ? `<div class="cx"><h3>Seus temas</h3>${S.cfg.proprios.map(t => `<div class="linha"><b>${esc(t.n)} (${t.w.length})</b><button class="chip" data-a="apagatema" data-v="${esc(t.n)}">Apagar</button></div>`).join("")}</div>` : ""}<div class="fim"><button class="b" data-a="salvatema">Salvar tema</button></div>`); },
  online() {
    if (noClaude) return tela("semnet", topo("Cada um no seu") + `<div class="cx"><h3>Este modo precisa do site publicado</h3><p>A página do Claude bloqueia a conexão entre celulares. Use a versão em arquivo do jogo, coloque num site gratuito e mande o link para os amigos.</p><p>Aqui você já pode jogar no modo de um celular só.</p></div><div class="fim"><button class="b" data-a="local">Jogar em um celular só</button></div>`);
    return tela("online", topo("Cada um no seu") + `<div class="cx"><h3>Entrar em uma sala</h3><label for="cod">Código<input id="cod" data-c="cod" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD" style="text-transform:uppercase;text-align:center;font-size:30px;letter-spacing:.2em" value="${esc(ui.cod || "")}"></label><button class="b" data-a="entrar" ${(ui.cod || "").length === 4 ? "" : "disabled"}>Entrar</button></div><div class="cx"><h3>Ou crie a sua</h3><p>Você escolhe os temas e chama a turma com um código.</p><button class="b v" data-a="criar">Criar sala</button></div><p class="cen">Use só apelidos: as mensagens da sala passam por um servidor público.</p>`);
  },
  ligando() { return tela("ligando", topo(ui.erro ? "Não conectou" : "Conectando…", "sair") + `<div class="cx cen"><div style="width:190px;margin:auto"><canvas style="width:100%;aspect-ratio:1/1.1" data-id="lg" data-av="${perfil.av}" data-cor="${perfil.cor}" data-anim="${ui.erro ? "triste" : "pensar"}" data-full></canvas></div><p>${esc(ui.erro || (cod ? "Procurando a sala " + cod : "Abrindo a sala"))}</p></div>${ui.erro ? `<div class="fim"><button class="b" data-a="denovo">Tentar de novo</button></div>` : ""}`); },
  sala() {
    const n = V_.pl.length, falta = MINJ - n, url = location.origin + location.pathname + "#sala-" + cod.toLowerCase();
    return tela("sala", topo("Sala de espera", "sair") + `<div class="cx sala"><div><p class="cen">Código da sala</p><div class="cod">${esc(cod)}</div><button class="b c" style="background:#ffdcca;margin-top:12px" data-a="convida" data-v="${esc(url)}">Convidar</button></div><div class="qr" data-qr="${esc(url)}">${ui.qr || ""}</div></div><div class="grade">${V_.pl.map(p => cartao(p, { an: "entrar", s: p.on === false ? "sem conexão" : p.id === "p1" ? "anfitrião" : p.pts ? p.pts + " pts" : "", c: p.on === false ? "off" : "", x: dono && p.id !== V_.eu ? `<button class="x" data-a="tira" data-v="${p.id}" aria-label="Tirar ${nm(p)}">×</button>` : "" })).join("")}</div><p class="cen">${V_.temas.length ? "Temas: " + V_.temas.map(t => esc(t.replace("*", ""))).join(", ") : "Nenhum tema escolhido"}<br>${V_.nimp} impostor${V_.nimp > 1 ? "es" : ""}, ${V_.tempo ? V_.tempo + " min de discussão" : "discussão livre"}</p><div class="fim"><button class="b c" data-a="editaeu">Mudar meu personagem</button>${dono ? `<button class="b c" data-a="ir" data-v="config">Temas e regras</button><button class="b v" data-a="comecar" ${falta > 0 || !V_.temas.length ? "disabled" : ""}>${falta > 0 ? `Falta${falta > 1 ? "m" : ""} ${falta} jogador${falta > 1 ? "es" : ""}` : "Começar"}</button>` : `<p class="cen"><b>Esperando o anfitrião começar</b></p>`}</div>`);
  },
  passe(p, sub) { return tela("passe" + p.id + V_.fase + V_.rod, topo("", "")+`<div class="vez" style="margin:auto"><h2 class="cen">Passe o celular para ${nm(p)}</h2>${cv(p, "acenar", 1)}<p class="cen">${sub}</p></div><div class="fim"><button class="b" data-a="soueu">Sou ${nm(p)}</button></div>`); },
  carta(p, pap) {
    const on = ui.espia;
    return tela("carta" + V_.g + p.id, topo("", "") + `<h2 class="cen">${nm(p)}, veja seu papel</h2><div class="carta ${on ? "on" : ""}" tabindex="0" role="button" aria-label="Segure para ver seu papel"><div><div class="face frente"><span class="t" style="font-size:30px">Segure para ver</span><span>Solte para esconder</span></div><div class="face verso">${on ? `<b>${pap.imp ? "Você é o impostor" : "Você é um civil"}</b><span class="t">${esc(pap.txt)}</span><p>${pap.imp ? "Esta é só a dica. Disfarce!" : "Esta é a palavra. Não entregue!"}</p>` : ""}</div></div></div><div class="fim"><button class="b" data-a="visto" data-v="${p.id}" ${ui.viu ? "" : "disabled"}>${modo === "local" ? "Já vi, próximo" : "Já vi"}</button></div>`);
  },
  espera(t, an) { const f = V_.pl.filter(p => p.vivo && !p.espera && !p.ok); return tela("espera" + V_.fase + V_.rod, topo(t, "") + `<p>${f.length ? "Faltam: " + f.map(nm).join(", ") : "Quase lá"}</p><div class="grade">${V_.pl.filter(p => p.vivo && !p.espera).map(p => cartao(p, { an: p.ok ? "parado" : an, x: p.ok ? '<span class="ok">pronto</span>' : "", s: p.on === false ? "sem conexão" : "" })).join("")}</div><div class="fim">${lembra()}${dono ? `<button class="b c" data-a="seguir">Seguir sem esperar</button>` : ""}</div>`); },
  fala() {
    const p = pl(V_.vezId), minha = p.id === V_.eu, pode = modo === "local" || minha || dono, ult = V_.vez === V_.fila.length - 1;
    return tela("fala" + V_.g + V_.rod, topo("Rodada " + V_.rod, "") + `<div class="ordem">${V_.fila.map((id, i) => cartao(pl(id), { c: i === V_.vez ? "sel" : i < V_.vez ? "off" : "", an: i === V_.vez ? "falar" : "parado" })).join("")}</div><div class="vez" style="margin:auto"><h2 class="cen">${minha ? "Sua vez!" : "Vez de " + nm(p)}</h2>${cv(p, "falar", 1)}<p class="cen">Diga em voz alta uma palavra ou frase curta ligada à palavra secreta.</p></div><div class="fim">${lembra()}${pode ? `<button class="b" data-a="falei" data-v="${V_.vez}">${minha ? "Já falei" : ult ? "Terminar rodada" : "Próximo jogador"}</button>` : ""}</div>`);
  },
  decide() {
    const vivo = modo === "local" || eu()?.vivo, f = V_.pl.filter(p => p.vivo && !p.espera), ok = f.filter(p => p.ok).length, d = V_.emp && dono, esc_ = V_.meu;
    const bt = (a, sel) => `<div class="par"><button class="b v" data-a="${a}" data-v="voto" ${sel === "voto" ? "disabled" : ""}>Votar agora<small>Alguém vai ser eliminado</small></button><button class="b" data-a="${a}" data-v="mais" ${sel === "mais" ? "disabled" : ""}>Mais uma rodada<small>Sem votação</small></button></div>`;
    return tela("decide" + V_.g + V_.rod, topo("Hora de discutir", "") + (V_.tempo ? `<div class="tempo" id="tempo"></div>` : "") + `<p>Quem está estranho? Conversem e decidam: votar ou ouvir todo mundo de novo.</p><div class="grade">${f.map((p, i) => cartao(p, { an: ["falar", "pensar", "nervoso", "parado"][(i + V_.rod) % 4], x: modo !== "local" && p.ok ? '<span class="ok">escolheu</span>' : "" })).join("")}</div><div class="fim">${lembra()}${modo === "local" ? bt("resolve") : V_.emp ? (d ? `<p class="cen"><b>Deu empate. Você decide!</b></p>${bt("resolve")}` : `<p class="cen"><b>Deu empate. O anfitrião decide.</b></p>`) : (vivo ? bt("decide", esc_) : `<p class="cen">Você foi eliminado. Só assista!</p>`) + `<p class="cen">${ok} de ${f.length} escolheram</p>${dono && ok ? `<button class="b c" data-a="seguir">Contar sem esperar</button>` : ""}`}</div>`);
  },
  voto(p) { const l = V_.pl.filter(q => q.vivo && !q.espera && q.id !== p.id); return tela("voto" + p.id + V_.rod, topo("", "") + `<h2>${modo === "local" ? nm(p) + ", quem" : "Quem"} é o impostor?</h2><p>Seu voto é secreto.</p><div class="grade">${l.map(q => cartao(q, { a: "sel", c: ui.sel === q.id ? "sel" : "", an: ui.sel === q.id ? "choque" : "nervoso" })).join("")}</div><div class="fim">${lembra()}<button class="b v" data-a="votar" data-v="${p.id}" ${ui.sel ? "" : "disabled"}>${ui.sel ? "Votar em " + nm(pl(ui.sel)) : "Escolha alguém"}</button></div>`); },
  resultado() {
    const r = V_.res, k = "res" + V_.g + V_.rod, dt = (performance.now() - relogio) / 1000, soma = r.votos.reduce((a, v) => a + v[1], 0), tv = Math.min(5, soma * .4) + 1.6;
    if (dt < tv) { let q = Math.floor(dt / Math.max(.18, (tv - 1.6) / Math.max(1, soma))), l = r.votos.map(v => [v[0], 0]); for (let i = 0, g = 0; q > 0 && g < 200; g++, i = (i + 1) % l.length) if (l[i][1] < r.votos[i][1]) { l[i][1]++; q--; } else if (l.every((x, j) => x[1] >= r.votos[j][1])) break; const s = l.reduce((a, x) => a + x[1], 0); if (s !== ui.som) { ui.som = s; if (s) som("ponto"); } return { k: k + "v", h: `<main class="palco"><div class="sobre" style="margin:auto;display:grid;gap:18px"><h2 class="cen">Apurando os votos</h2><div class="votos">${l.map(([id, n]) => `<div>${cv(pl(id), "suspense")}<span>${nm(pl(id))}</span><span class="t">${n}</span></div>`).join("") || '<p class="cen">Ninguém votou</p>'}</div></div></main>` }; }
    const c = dt - tv, pr = c > (r.fora ? 7.6 : 2), f = pl(r.fora), rev = c > 2.6, bot = pr ? (modo === "local" || dono ? `<button class="b" data-a="seguir">${r.fim ? "Ver o resultado final" : "Próxima rodada"}</button>` : `<p class="cen">Esperando o anfitrião continuar</p>`) : `<div style="height:56px"></div>`;
    if (!f) return palco(k + "e", "empate", { pl: r.emp.map(pl).filter(Boolean).length ? r.emp.map(pl) : V_.pl.filter(p => p.vivo).slice(0, 2) }, `<div class="sobre"><h2 class="cen sombra bate">${r.votos.length ? "Deu empate!" : "Sem votos!"}</h2></div><div class="baixo sobre"><p class="cen">Ninguém sai. Vamos para mais uma rodada.</p>${bot}</div>`);
    return palco(k + "c", "eliminado", { p: f, imp: r.imp }, `<div class="foco" style="opacity:${rev ? 0 : 1}"></div><div class="sobre"><h2 class="cen sombra">${nm(f)} ${rev ? "" : "era…"}</h2>${rev ? `<h1 class="cen sombra bate" style="color:${r.imp ? "#ffd23f" : "#ffe3d0"};font-size:clamp(38px,11vw,64px)">${r.imp ? "era o impostor!" : "era inocente!"}</h1>` : ""}</div><div class="baixo sobre">${pr ? `<p class="cen">${r.fim ? "A partida acabou." : `Ainda ${r.faltam > 1 ? `há ${r.faltam} impostores` : "há 1 impostor"} entre vocês. A palavra continua a mesma.`}</p>` : ""}${bot}</div>`);
  },
  fim() {
    const f = V_.fim, im = f.imps.map(pl).filter(Boolean), ci = V_.pl.filter(p => !p.espera && !f.imps.includes(p.id)), r = [...V_.pl].sort((a, b) => b.pts - a.pts), v = f.q === "civis";
    return palco("fim" + V_.g, v ? "civis" : "impostor", { imps: im, civis: ci }, `<div class="sobre"><h1 class="cen sombra bate" style="color:var(--ouro);font-size:clamp(36px,10vw,64px)">${v ? "Os civis venceram!" : im.length > 1 ? "Os impostores venceram!" : "O impostor venceu!"}</h1></div><div class="baixo sobre"><div class="cx" style="color:var(--tinta);gap:7px;padding:14px 18px"><div class="linha"><span>Palavra</span><b class="t" style="font-size:23px;text-align:right">${esc(f.w.p)}</b></div><div class="linha"><span>Dica</span><b style="text-align:right">${esc(f.w.d)}</b></div><div class="linha"><span>Impostor${im.length > 1 ? "es" : ""}</span><b style="text-align:right">${im.map(nm).join(", ")}</b></div></div><div class="ordem" style="color:var(--tinta)">${r.map(p => cartao(p, { an: (v !== f.imps.includes(p.id)) ? "comemorar" : "triste", s: p.pts + " pts" })).join("")}</div>${modo === "local" || dono ? `<div class="dois"><button class="b c" data-a="lobby">Mudar temas</button><button class="b" data-a="comecar">Jogar de novo</button></div>` : `<p class="cen">Esperando o anfitrião</p>`}</div>`);
  },
  sorteio() { return palco("sorteio" + V_.g, "sorteio", { pl: V_.pl.filter(p => !p.espera) }, `<div class="foco" id="foco"></div><div class="sobre"><h2 class="cen sombra">Quem será o impostor?</h2></div><div class="baixo sobre"><p class="cen">Sorteando a palavra e os papéis</p></div>`); }
};
const lembra = () => modo !== "local" && V_.papel && eu()?.vivo ? `<button class="b c" data-a="lembra">Ver meu papel de novo</button>` : "";

function escolhe() {
  if (ui.tela !== "jogo") return TELAS[ui.tela]();
  const f = V_.fase, local = modo === "local"; if (f === "lobby") return local ? TELAS.jogadores() : TELAS.sala();
  if (eu()?.espera && !local) return tela("aguarda", topo("Partida em andamento", "") + `<div class="cx cen"><p>Você entra na próxima partida. Aguarde aqui.</p></div>`);
  if (f === "papel" && V_.g !== ui.sorteado) { if (performance.now() - relogio < 3400) return TELAS.sorteio(); ui.sorteado = V_.g; }
  if (local && (f === "papel" || f === "voto")) { const p = pl(V_.fila.find(id => !pl(id).ok)); if (p) { if (ui.mao !== p.id + f + V_.rod) return TELAS.passe(p, f === "papel" ? "Só esta pessoa pode olhar a tela." : "Hora do voto secreto."); return f === "papel" ? TELAS.carta(p, R.visao(S, p.id).papel) : TELAS.voto(p); } }
  if (f === "papel") return V_.meu || !eu()?.vivo ? TELAS.espera("Vendo os papéis", "suspense") : TELAS.carta(eu(), V_.papel);
  if (f === "voto") return V_.meu || !eu()?.vivo ? TELAS.espera("Votação secreta", "nervoso") : TELAS.voto(eu());
  return TELAS[f]();
}

// atualiza só o que mudou no DOM, para as animações não reiniciarem
function molda(a, b) {
  if (a.nodeType !== b.nodeType || a.nodeName !== b.nodeName) return a.replaceWith(b);
  if (a.nodeType === 3) { if (a.data !== b.data) a.data = b.data; return; } if (a.nodeType !== 1) return;
  for (const x of [...a.attributes]) if (!b.hasAttribute(x.name) && !(a.nodeName === "CANVAS" && /width|height/.test(x.name))) a.removeAttribute(x.name); for (const x of b.attributes) if (a.getAttribute(x.name) !== x.value) a.setAttribute(x.name, x.value);
  if (a.id === "tempo") return; const A = [...a.childNodes], B = [...b.childNodes]; B.forEach((n, i) => A[i] ? molda(A[i], n) : a.append(n)); A.slice(B.length).forEach(n => n.remove());
}
let atual = "";
function pinta() {
  if (ui.tela === "jogo" && V_) { const k = V_.g + V_.fase + V_.rod; if (k !== ultFase) { ultFase = k; relogio = performance.now(); ui.sel = null; ui.viu = ui.espia = false; ui.som = 0; ui.bip = false; } }
  const x = escolhe(), app = $("#app"); let h = x.h; if (x.cena) h = `<main class="palco ${x.k === "home" ? "home" : x.k.startsWith("fim") ? "final" : ""}"><canvas id="palco" aria-hidden="true"></canvas>${h}</main>`;
  if (x.k !== atual) { atual = x.k; app.innerHTML = h; scrollTo(0, 0); if (x.cena && PALCO) { const c = $("#palco"); PALCO.set(...x.cena, n => { som(n); if (TREME[n]) treme(TREME[n]); }, c.clientWidth / c.clientHeight); cena = c; } else cena = null; if (!x.cena && ui.tela === "jogo") som("vira"); }
  else { const t = document.createElement("template"); t.innerHTML = h; molda(app.firstElementChild, t.content.firstElementChild); if (x.cena) cena = $("#palco"); }
  const q = $("[data-qr]"); if (q && !q.firstChild) desenhaQR(q);
}
const desenhaQR = async q => { try { await NET.lib("https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js", () => window.qrcode); const c = qrcode(0, "M"); c.addData(q.dataset.qr); c.make(); ui.qr = c.createSvgTag({ cellSize: 4, margin: 0, scalable: true }).replace("<svg", '<svg aria-label="QR Code da sala"'); pinta(); } catch { q.style.display = "none"; } };

// ================= LIGAÇÃO ENTRE TELA E REGRAS =================
function mudou() { // depois de mexer em S
  V_ = R.visao(S, modo === "local" ? null : "p1"); V_.chegou = performance.now(); if (modo === "dono") espalha(); salva(); pinta();
}
const salva = () => guarda.por("sessao", modo === "local" || modo === "dono" ? { t: Date.now(), modo, cod, S } : { t: Date.now(), modo, cod });
const espalha = () => S.pl.forEach(p => p.chave && p.id !== "p1" && NET.manda("j/" + p.chave, { v: R.visao(S, p.id) }));
function faz(id, a, v) {
  if (modo === "cliente") return NET.manda("dono", { t: "age", chave, a, v, k: V_.g + V_.fase + V_.rod });
  const e = R.age(S, id, a, v, true); if (e) avisa(e); mudou();
}
function dizDono(m) {
  if (!S || typeof m.chave !== "string" || !/^[0-9a-f]{24}$/.test(m.chave)) return; let p = S.pl.find(q => q.chave === m.chave);
  if (m.t === "oi") { if (!p) { p = R.entra(S, { ...m.p, chave: m.chave }); if (!p) return NET.manda("j/" + m.chave, { erro: "A sala está cheia (máximo de 15)." }); p.rev = m.rev; som("entrou"); p.ult = Date.now(); return mudou(); } const volta = p.on === false; p.on = true; p.ult = Date.now(); if (m.rev !== p.rev && S.fase === "lobby") { p.rev = m.rev; R.muda(S, p.id, m.p || {}); return mudou(); } if (volta) return mudou(); NET.manda("j/" + m.chave, { v: R.visao(S, p.id) }); }
  else if (m.t === "tchau" && p) { if (S.fase === "lobby") S.pl = S.pl.filter(q => q !== p); else { p.on = false; p.ult = 0; } mudou(); }
  else if (m.t === "age" && p && m.k === S.g + S.fase + S.rod) { p.ult = Date.now(); R.age(S, p.id, m.a, m.v, false); mudou(); }
}
async function abreSala(volta) {
  modo = "dono"; dono = true; ui = { tela: "ligando" }; cod = volta?.cod || ""; pinta();
  try { cod = await NET.abre(cod, dizDono); if (modo !== "dono") return NET.fecha(); if (volta) S = volta.S; else { S = R.novo(); S.pl = []; R.entra(S, { ...perfil, chave }); } S.pl[0].on = true; S.pl.forEach(p => p.ult = Date.now()); NET.bate(() => { let m = false; S.pl.forEach(p => { if (p.id !== "p1") { const o = Date.now() - p.ult < 14000; if (o !== p.on) { p.on = o; m = true; } } }); m ? mudou() : espalha(); }, 4000); ui.tela = "jogo"; acorda(); mudou(); }
  catch { ui.erro = "Não foi possível abrir a sala. Confira a internet e tente de novo."; ui.tentar = () => abreSala(volta); pinta(); }
}
// o que chega de fora nunca vira código na página
const limpo = x => typeof x === "string" ? x.replace(/[<>"]/g, "").slice(0, 80) : Array.isArray(x) ? x.map(limpo) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k.replace(/[<>"]/g, ""), limpo(v)])) : x;
async function entraSala(c) {
  modo = "cliente"; dono = false; cod = c; V_ = null; ui = { tela: "ligando" }; let rev = perfil.rev ||= Date.now(); pinta(); const oi = () => NET.manda("dono", { t: "oi", chave, p: perfil, rev: perfil.rev });
  try {
    await NET.entra(c, chave, m => { if (modo !== "cliente") return; if (m.erro) { sai(); return avisa(String(m.erro)); } if (m.fora) { sai(); return avisa(m.fora === 2 ? "O anfitrião fechou a sala." : "Você saiu da sala."); } if (!m.v?.pl) return; visto = Date.now(); V_ = limpo(m.v); V_.chegou = performance.now(); if (ui.tela === "ligando") { ui.tela = "jogo"; acorda(); } salva(); if (ui.tela === "jogo") pinta(); });
    if (modo !== "cliente") return NET.fecha(); oi(); NET.bate(() => { oi(); if (V_ && Date.now() - visto > 13000) avisa("Reconectando com o anfitrião…"); }, 4000); ui.oi = oi; const u = ui; setTimeout(() => { if (ui === u && !V_) { ui.erro = "Não achei a sala " + c + ". Confira o código com o anfitrião."; ui.tentar = () => entraSala(c); pinta(); } }, 9000);
  } catch { ui.erro = "Sem conexão com o servidor. Confira a internet."; ui.tentar = () => entraSala(c); pinta(); }
}
function sai() { if (modo === "cliente") NET.manda("dono", { t: "tchau", chave }); if (modo === "dono" && S) S.pl.forEach(p => p.id !== "p1" && NET.manda("j/" + p.chave, { fora: 2 })); if (modo !== "local") NET.fecha(); guarda.por("sessao", null); modo = null; S = V_ = null; dono = false; cod = ""; ultFase = ""; ui = { tela: "home" }; $("#modal").innerHTML = ""; if (/^#sala-/.test(location.hash)) history.replaceState(null, "", location.pathname); pinta(); }
const acorda = async () => { try { await navigator.wakeLock?.request("screen"); } catch { } };
document.addEventListener("visibilitychange", () => { if (!document.hidden && modo) acorda(); });

function local() { modo = "local"; dono = true; S = R.novo(); S.cfg.temas = guarda.ler("temas", S.cfg.temas).filter(t => TEMAS[t] || S.cfg.proprios.some(p => "*" + p.n === t)); const a = mistura(AVATARES.map((_, i) => i)), nomes = guarda.ler("nomes", null); (nomes?.length >= MINJ ? nomes : [0, 1, 2, 3].map(i => ({ nome: "Jogador " + (i + 1), av: a[i], cor: AVATARES[a[i]].c }))).forEach(p => R.entra(S, p)); ui = { tela: "jogo" }; mudou(); }
const modal = h => $("#modal").innerHTML = h ? `<div class="cx" role="dialog" aria-modal="true">${h}</div>` : "";
const poeCfg = () => { guarda.por("temas", S.cfg.temas); mudou(); };

const ACOES = {
  home() { modo === "local" ? sai() : (ui = { tela: "home" }, pinta()); }, local() { ui = {}; local(); }, online() { ui = { tela: "online", cod: "" }; pinta(); },
  mudo() { mudo = !mudo; guarda.por("mudo", mudo); pinta(); },
  ajuda() { modal(`<h2>Como jogar</h2><ol><li>O jogo sorteia uma palavra. Os civis veem a palavra; o impostor vê só uma dica.</li><li>Na sua vez, diga em voz alta uma palavra ou frase curta ligada à palavra secreta. Seja claro para os civis, mas não entregue para o impostor.</li><li>No fim da rodada, o grupo discute e escolhe: votar agora ou fazer mais uma rodada sem votação.</li><li>O mais votado sai. Se der empate, ninguém sai.</li><li>Os civis vencem quando todos os impostores saem. O impostor vence quando sobram só ele e 2 civis.</li></ol><p class="fraco">Placar: cada civil ganha 1 ponto na vitória. Cada impostor ganha 2.</p><button class="b" data-a="fecha">Entendi</button>`); },
  fecha() { modal(""); }, retoma() { const s = guarda.ler("sessao", null); if (!s) return pinta(); if (s.modo === "local") { modo = "local"; dono = true; S = s.S; ui = { tela: "jogo", sorteado: S.g }; mudou(); } else if (s.modo === "dono") abreSala(s); else entraSala(s.cod); },
  sair() { if (!V_ || (V_.fase === "lobby" && modo !== "dono") || ui.tela === "ligando") return sai(); modal(`<h2>Sair da partida?</h2><p>${modo === "dono" ? "A sala fecha para todo mundo." : modo === "local" ? "O placar desta partida será apagado." : "Os outros continuam sem você."}</p><button class="b v" data-a="saimesmo">Sair</button><button class="b" data-a="fecha">Continuar jogando</button>`); }, saimesmo() { sai(); },
  ir(v) { ui.tela = v; pinta(); }, "ir-config"() { ui.tela = "config"; pinta(); }, cfvolta() { ui.tela = "jogo"; mudou(); },
  mais() { const us = S.pl.map(p => p.av), l = mistura(AVATARES.map((_, i) => i).filter(i => !us.includes(i))), av = l[0] ?? rnd(16); let i = S.pl.length + 1; while (S.pl.some(p => p.nome === "Jogador " + i)) i++; const p = R.entra(S, { nome: "Jogador " + i, av, cor: AVATARES[av].c }); mudou(); ACOES.edita(p.id); },
  tira(v) { const p = R.por(S, v); if (p?.chave) NET.manda("j/" + p.chave, { fora: 1 }); faz(null, "tirar", v); gravaNomes(); },
  edita(v) { const p = R.por(S, v); ui.ed = { id: v, nome: /^Jogador \d+$/.test(p.nome) ? "" : p.nome, av: p.av, cor: p.cor }; ui.tela = "editor"; pinta(); }, editaeu() { const p = eu(); ui.ed = { id: p.id, nome: p.nome, av: p.av, cor: p.cor }; ui.tela = "editor"; pinta(); },
  avatar(v) { ui.ed.av = +v; ui.troca = Date.now(); setTimeout(() => ui.tela === "editor" && pinta(), 1550); pinta(); }, cor(v) { ui.ed.cor = +v; pinta(); }, edvolta() { ui.tela = ui.ed.novo ? "online" : "jogo"; pinta(); },
  edok() { const e = ui.ed; if (!modo || modo !== "local") { if (!e.nome.trim()) { $("#nome").focus(); return avisa("Digite seu nome para entrar."); } perfil = { nome: e.nome.trim(), av: e.av, cor: e.cor, rev: Date.now() }; guarda.por("perfil", perfil); if (e.novo) return e.cod ? entraSala(e.cod) : abreSala(); ui.tela = "jogo"; if (modo === "dono") { R.muda(S, "p1", perfil); return mudou(); } ui.oi?.(); return pinta(); } R.muda(S, e.id, e); ui.tela = "jogo"; gravaNomes(); mudou(); },
  entrar() { const c = ui.cod.toUpperCase(); if (!/^[A-HJ-NP-Z]{4}$/.test(c)) return avisa("Código inválido. São 4 letras, sem I nem O."); ui.ed = { ...perfil, id: "novo", novo: "Entrar na sala " + c, cod: c }; ui.tela = "editor"; pinta(); }, criar() { ui.ed = { ...perfil, id: "novo", novo: "Criar sala" }; ui.tela = "editor"; pinta(); }, denovo() { ui.tentar(); },
  async convida(v) { const t = "Entra no Jogo do Impostor! Sala " + cod + ": " + v; try { if (navigator.share) await navigator.share({ text: t }); else { await navigator.clipboard.writeText(t); avisa("Convite copiado. Cole no WhatsApp."); } } catch (e) { if (e.name !== "AbortError") avisa("Mande este código: " + cod); } },
  tema(v) { const t = S.cfg.temas; S.cfg.temas = t.includes(v) ? t.filter(x => x !== v) : [...t, v]; poeCfg(); }, todos() { const l = Object.keys(TEMAS); S.cfg.temas = l.every(t => S.cfg.temas.includes(t)) ? [] : [...l, ...S.cfg.proprios.map(p => "*" + p.n)]; poeCfg(); }, imp(v) { S.cfg.imp = +v; mudou(); }, tempo(v) { S.cfg.tempo = +v; mudou(); },
  novotema() { ui.tela = "temanovo"; pinta(); }, salvatema() { const n = $("#tn").value.trim(), w = $("#tw").value.split("\n").map(l => l.split("=").map(x => x.trim().slice(0, 60))).filter(l => l[0] && l[1]).map(l => [l[0], l[1]]); if (!n) return avisa("Dê um nome ao tema."); if (w.length < 3) return avisa("Escreva pelo menos 3 linhas: palavra = dica."); S.cfg.proprios = [...S.cfg.proprios.filter(p => p.n !== n), { n, w }]; if (!S.cfg.temas.includes("*" + n)) S.cfg.temas.push("*" + n); guarda.por("proprios", S.cfg.proprios); ui.tela = "config"; poeCfg(); }, apagatema(v) { S.cfg.proprios = S.cfg.proprios.filter(p => p.n !== v); S.cfg.temas = S.cfg.temas.filter(t => t !== "*" + v); guarda.por("proprios", S.cfg.proprios); poeCfg(); },
  comecar() { ui.tela = "jogo"; ui.mao = null; faz(null, "comecar"); }, lobby() { faz(null, "lobby"); }, seguir() { faz(null, "seguir"); },
  soueu() { const id = V_.fila.find(i => !pl(i).ok); ui.mao = id + V_.fase + V_.rod; ui.viu = ui.espia = false; ui.sel = null; som("passa"); pinta(); }, visto(v) { ui.viu = false; faz(v, "ok"); }, falei(v) { faz(V_.eu, "falei", +v); }, resolve(v) { faz(null, "resolve", v); }, decide(v) { faz(V_.eu, "decide", v); }, sel(v) { ui.sel = v; pinta(); }, votar(v) { const s = ui.sel; ui.sel = null; treme(30); faz(v, "voto", s); },
  lembra() { const p = V_.papel; modal(`<div class="cen" style="display:grid;gap:12px"><b>${p.imp ? "Você é o impostor" : "Você é um civil"}</b><span class="t" style="font-size:33px;min-height:76px;display:grid;place-items:center">${esc(p.txt)}</span><p>${p.imp ? "Esta é só a dica. Disfarce!" : "Esta é a palavra. Não entregue!"}</p></div><button class="b" data-a="fecha">Esconder</button>`); }
};
const gravaNomes = () => modo === "local" && guarda.por("nomes", S.pl.map(({ nome, av, cor }) => ({ nome, av, cor })));
document.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (!b || b.disabled) return; if (b.dataset.a !== "mudo") som("clique"); ACOES[b.dataset.a]?.(b.dataset.v); });
document.addEventListener("input", e => { const c = e.target.dataset.c; if (c === "nome") ui.ed.nome = e.target.value; if (c === "cod") { ui.cod = e.target.value.toUpperCase().replace(/[^A-Z]/g, ""); e.target.value = ui.cod; pinta(); } });
document.addEventListener("keydown", e => { if (e.key === "Enter" && e.target.id === "nome") ACOES.edok(); if (e.key === "Enter" && e.target.id === "cod") ui.cod?.length === 4 && ACOES.entrar(); if (e.key === " " && e.target.classList?.contains("carta")) { e.preventDefault(); if (!e.repeat) espia(true); } if (e.key === "Escape") modal(""); });
const espia = v => { if (!!ui.espia === v) return; ui.espia = v; if (v) { ui.viu = true; som("vira"); } pinta(); };
document.addEventListener("pointerdown", e => { if (e.target.closest(".carta")) { e.preventDefault(); espia(true); } }); for (const x of ["pointerup", "pointercancel", "keyup", "blur"]) window.addEventListener(x, () => ui.espia && espia(false)); document.addEventListener("contextmenu", e => e.target.closest(".carta") && e.preventDefault());

// ================= ANIMAÇÃO =================
const calmo = matchMedia("(prefers-reduced-motion:reduce)").matches; if (PALCO) PALCO.calmo = calmo;
let ant = 0, giro = 0, q = 1, lento = 0, prox = 0;
function tam(c) { const d = Math.min(2, devicePixelRatio || 1) * q, w = Math.max(2, Math.round(c.clientWidth * d)), h = Math.max(2, Math.round(c.clientHeight * d)); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; return true; } }
function semWebgl(c) { if (!tam(c) && c.dataset.f === c.dataset.av + c.dataset.cor) return; c.dataset.f = c.dataset.av + c.dataset.cor; const x = c.getContext("2d"), w = c.width, h = c.height, a = AVATARES[c.dataset.av]; if (!a) return; x.clearRect(0, 0, w, h); x.fillStyle = CORES[c.dataset.cor]; x.beginPath(); x.arc(w / 2, h / 2, w * .36, 0, 7); x.fill(); x.fillStyle = "#2b0f16"; x.font = `900 ${w * .34}px Nunito,sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(a.n.replace(/^(Vô|Dona|Chef|Dra\.) /, "")[0], w / 2, h / 2); }
function quadro(ms) {
  if (!window.JI.parado) requestAnimationFrame(quadro); const real = Math.max(0, (ms - ant) / 1000) || .016, dt = Math.min(.1, real); ant = ms; const t = ms / 1000;
  if (dt > .042) { if (++lento > 45 && q > .5) { q *= .8; lento = 0; } } else lento = Math.max(0, lento - 1);
  if (V_ && ms > prox && ui.tela === "jogo") { // telas que mudam com o tempo
    prox = ms + 120; const f = V_.fase; if (f === "resultado" || (f === "papel" && ui.sorteado !== V_.g)) pinta();
    const r = $("#tempo"); if (r) { const s = Math.max(0, Math.ceil((V_.resta - (performance.now() - V_.chegou)) / 1000)), x = s ? Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0") : "Tempo esgotado!"; if (r.textContent !== x) r.textContent = x; if (!s && !ui.bip) { ui.bip = true; som("fimtempo"); treme(300); } }
  }
  const fo = $("#foco"); if (fo) { fo.style.setProperty("--fx", 50 + Math.sin(t * 2.3) * 34 + "%"); fo.style.setProperty("--fy", 58 + Math.sin(t * 3.7) * 12 + "%"); }
  if (!C3D) { document.querySelectorAll("canvas[data-av]").forEach(semWebgl); return; }
  if (cena?.isConnected) { tam(cena); PALCO.frame(cena, Math.min(.6, real)); }
  const l = [...document.querySelectorAll("canvas[data-av]")].filter(c => { const r = c.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && r.width; }), gr = l.filter(c => "full" in c.dataset), pq = l.filter(c => !("full" in c.dataset)), n = Math.ceil(pq.length / (cena ? 4 : 3));
  const desenha = c => { const d = c.dataset, ch = C3D.get(d.id, +d.av, +d.cor), novo = tam(c) || !c._t; if (calmo && !novo && c._a === d.anim) return; const x = Math.min(.12, t - (c._t || t - .016)); ch.play(d.anim, t); c._t = t; c._a = d.anim; C3D.avatar(c, ch, calmo ? ch.t0 + .8 : t, calmo ? 1 : x, "full" in d); };
  gr.forEach(desenha); pq.filter(c => !c._t).slice(0, 4).forEach(desenha); for (let i = 0; i < n; i++) desenha(pq[(giro + i) % pq.length]); giro += n;
}
window.JI = { get S() { return S; }, get V() { return V_; }, get ui() { return ui; }, R, quadro, pinta, parado: false };
// "entrar" termina sozinho em "parado": não reiniciar a cada quadro
if (C3D) { const pl0 = C3D.Char.prototype.play; C3D.Char.prototype.play = function (a, t) { if (a === "entrar" && this.jaEntrou === a) return; if (a === "entrar") this.jaEntrou = a; else if (a !== "parado") this.jaEntrou = 0; pl0.call(this, a, t); }; }
{ const m = location.hash.match(/^#sala-([a-z]{4})$/i); if (m && !noClaude) { const s = guarda.ler("sessao", null), c = m[1].toUpperCase(); if (s?.cod === c && Date.now() - s.t < 4 * 3600e3) ACOES.retoma(); else { ui = { tela: "online", cod: c }; ACOES.entrar(); } } else pinta(); }
requestAnimationFrame(quadro);
