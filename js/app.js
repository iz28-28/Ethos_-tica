/* =========================================================
   Ethos · Kit Ético para Videojuegos — lógica de la app
   SPA estática: rutas por hash, render por plantillas, sin dependencias.
   Etapas: 01 Intencionalidad · 02 Situaciones · 03 Prioridad · 04 Estrategia
   ========================================================= */

(() => {
  'use strict';

  const D = window.ETHOS_DATA;
  const CFG = window.ETHOS_CONFIG || {};
  const S = window.EthosStore;
  const app = document.getElementById('app');
  const modalRoot = document.getElementById('modal-root');
  const toastEl = document.getElementById('toast');

  let project = null;
  const ui = { route: 'landing', phase: 1, selectedVuln: null, modal: null, flip: null, qIndex: null, qProject: null };

  /* ---------- Utilidades ---------- */
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4);
  const pad = (n) => String(n).padStart(2, '0');
  const fmtDate = (t) => new Date(t).toLocaleString('es-CL', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
  const filled = (s) => !!(s && String(s).trim());
  const toggle = (arr, x) => (arr.includes(x) ? arr.filter((y) => y !== x) : [...arr, x]);

  const I = {
    arrow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12l5 5 9-10"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
    x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    chev: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>',
    shuffle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>',
    share: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
    folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    upload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3M7 8l5-5 5 5M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/></svg>',
    print: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M7 9V3h10v6M7 17H4v-7h16v7h-3"/><rect x="7" y="14" width="10" height="7"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>',
    file: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10.5 22H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8l6 6v6"/><path d="M14 2v6h6M14 20l2 2 4-4"/></svg>',
    device: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="3" y="4" width="13" height="10" rx="1.5"/><rect x="15" y="9" width="6" height="11" rx="1.5"/><path d="M7 18h6"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8M8 21v-7h8v7"/></svg>',
    alert: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/></svg>',
    target: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M16 3.13a4 4 0 0 1 0 7.75M22 21v-2a4 4 0 0 0-3-3.87"/></svg>',
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="18" height="18"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg>',
    sparkle: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11.02 2.81a1 1 0 0 1 1.96 0l1.05 5.56a2 2 0 0 0 1.6 1.6l5.55 1.05a1 1 0 0 1 0 1.96l-5.55 1.05a2 2 0 0 0-1.6 1.6l-1.05 5.55a1 1 0 0 1-1.96 0l-1.05-5.55a2 2 0 0 0-1.6-1.6l-5.55-1.05a1 1 0 0 1 0-1.96l5.55-1.05a2 2 0 0 0 1.6-1.6z"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>'
  };
  const phaseIcons = [I.target, I.users, I.grid, I.shield];

  /* ---------- Modelo ---------- */
  function blankProject() {
    const t = Date.now();
    return {
      id: uid(), app: 'ethos', schema: 2, name: '', createdAt: t, updatedAt: t,
      s1: { values: [], monetization: [], mechanics: [], revealed: [], intent: {} },
      // exposure: respuesta por contexto ('na' | '1' | '2' | '3' | 'unknown')
      // crosses: claves "contexto::mecánica" elegidas en el cruce (cada una es una carta de situación)
      s2: { idealPlayer: '', motivation: '', exposure: {}, crosses: [], crossInit: false, analyses: {} },
      s3: { risks: {} },
      s4: { strategies: {}, contactEmail: '', evidence: [], reference: '', research: {} }
    };
  }

  const EXPOSURE_IDS = D.exposureOptions.map((o) => o.id);
  function normalize(p) {
    if (!p || p.schema !== 2) return null;
    const b = blankProject();
    for (const k of ['s1', 's2', 's3', 's4']) p[k] = Object.assign(b[k], p[k] || {});
    p.name = p.name || '';
    const known = (k) => D.situations.some((t) => t.id === k.split('::')[0]);
    const s = p.s2;
    // Proyectos del radar anterior (marcado a mano + cartas tomadas): migrar al cuestionario y al cruce
    if (Array.isArray(s.radar)) {
      if (!Object.keys(s.exposure).length) s.radar.filter(known).forEach((id) => { s.exposure[id] = String(Math.min(3, Math.max(1, (s.radarLevel || {})[id] || 1))); });
      if (!s.crosses.length && Array.isArray(s.drawn)) { s.crosses = s.drawn.filter((k) => !(s.discarded || []).includes(k)); s.crossInit = s.crosses.length > 0; }
    }
    delete s.radar; delete s.radarLevel; delete s.drawn; delete s.discarded;
    for (const id of Object.keys(s.exposure)) if (!known(id) || !EXPOSURE_IDS.includes(s.exposure[id])) delete s.exposure[id];
    s.crosses = [...new Set(s.crosses.filter(known))];
    return p;
  }

  /* ---------- Derivados (misma lógica que el prototipo de Figma) ---------- */
  const s1 = () => project.s1;
  const s2 = () => project.s2;
  const pillarsOf = (type) => D.pillars.filter((p) => p.type === type);
  const selectedPillars = () => D.pillars.filter((p) => s1().values.includes(p.id) || s1().monetization.includes(p.id));
  const availableMechanics = () => [...new Set(selectedPillars().flatMap((p) => p.mechanics))];
  const consequences = () => selectedPillars().flatMap((p) => p.consequences.map((text, i) => ({
    id: `${p.id}-${i}`, source: p.label, mechanic: p.mechanics[i % p.mechanics.length], text
  })));
  const activeConsequences = () => consequences().filter((c) => s1().mechanics.includes(c.mechanic));
  const levelLabel = (id) => D.intentionality.find((l) => l.id === id)?.label || '';

  function levelMechanics() {
    const cs = activeConsequences();
    return D.intentionality.map((l) => ({
      level: l.id,
      mechanics: [...new Set(cs.filter((c) => s1().intent[c.id] === l.id).map((c) => c.mechanic))]
    }));
  }

  /* Contexto del jugador ideal: cada respuesta del cuestionario define un eje del radar de exposición.
     El radar es un resultado: se construye solo a medida que el equipo responde. */
  const situationById = (id) => D.situations.find((t) => t.id === id);
  const answer = (id) => s2().exposure[id] || '';
  const expLevel = (id) => (/^[123]$/.test(answer(id)) ? +answer(id) : 0);
  const expLabel = (id) => D.exposureOptions.find((o) => o.id === answer(id))?.label || 'Sin responder';
  const answeredCount = () => D.situations.filter((t) => answer(t.id)).length;
  const allAnswered = () => answeredCount() === D.situations.length;
  const knowledgeGaps = () => D.situations.filter((t) => answer(t.id) === 'unknown');
  // Contextos expuestos (columnas del cruce), de mayor a menor exposición
  const exposedContexts = () => D.situations.filter((t) => expLevel(t.id) > 0).sort((a, b) => expLevel(b.id) - expLevel(a.id));
  // Mecánicas de la etapa 01 con consecuencias clasificadas (filas del cruce), primero las centrales
  const crossMechanics = () => [...new Set(levelMechanics().flatMap((x) => x.mechanics))];
  // Consecuencia de la etapa 01 asociada a una mecánica (la más intencionada primero)
  function consequenceOf(m) {
    const order = D.intentionality.map((l) => l.id);
    return activeConsequences().filter((c) => c.mechanic === m && s1().intent[c.id])
      .sort((a, b) => order.indexOf(s1().intent[a.id]) - order.indexOf(s1().intent[b.id]))[0] || null;
  }
  // Sugerencia inicial del cruce: cada contexto expuesto con una mecánica, en orden
  function suggestedCrosses() {
    const M = crossMechanics();
    return M.length ? exposedContexts().map((t, i) => `${t.id}::${M[i % M.length]}`) : [];
  }
  // Cartas de situación = cruces vigentes (contexto aún expuesto y mecánica aún presente)
  function situationCards() {
    const C = exposedContexts().map((t) => t.id);
    const M = crossMechanics();
    return s2().crosses
      .map((key) => { const [sid, m] = key.split('::'); return { key, sid, m }; })
      .filter((x) => C.includes(x.sid) && M.includes(x.m))
      .sort((a, b) => C.indexOf(a.sid) - C.indexOf(b.sid) || M.indexOf(a.m) - M.indexOf(b.m))
      .map((x, i) => {
        const cons = consequenceOf(x.m);
        return { ...situationById(x.sid), id: x.key, key: x.key, sid: x.sid, mechanic: x.m, level: expLevel(x.sid),
          consequence: cons ? cons.text : '', intent: cons ? levelLabel(s1().intent[cons.id]) : '', n: i + 1 };
      });
  }
  const activeActors = situationCards;
  const analysis = (key) => s2().analyses[key] || {};
  const vulnerabilities = () => activeActors().filter((a) => filled(analysis(a.id).vulnerability))
    .map((a) => ({ id: a.id, sid: a.sid, actor: a.actor, context: a.short, level: a.level, mechanic: a.mechanic,
      consequence: a.consequence, phrase: analysis(a.id).vulnerability.trim() }));
  const risk = (id) => project.s3.risks[id];
  const riskScore = (id) => (risk(id) ? risk(id).probability + risk(id).severity * 2 : 0);
  const prioritized = () => vulnerabilities().slice().sort((a, b) => riskScore(b.id) - riskScore(a.id));
  const strategy = (id) => project.s4.strategies[id] || {};
  const strategyDone = (id) => [...D.strategyFields.map((f) => f.id), 'owner'].every((k) => filled(strategy(id)[k]));

  /* ---------- Requisitos de cada etapa ---------- */
  function checks(n) {
    if (n === 1) {
      const act = activeConsequences();
      return [
        { ok: filled(project.name), label: 'Nombre del proyecto' },
        { ok: s1().values.length > 0, label: 'Al menos un pilar del diseño' },
        { ok: s1().monetization.length > 0, label: 'Al menos un método de monetización' },
        { ok: s1().mechanics.length > 0, label: 'Al menos una mecánica' },
        { ok: act.length > 0 && act.every((c) => s1().intent[c.id]), label: 'Todas las consecuencias reveladas y clasificadas' },
        { ok: D.intentionality.every((l) => act.some((c) => s1().intent[c.id] === l.id)), label: 'Usar los tres niveles de intencionalidad' }
      ];
    }
    if (n === 2) {
      const A = activeActors();
      return [
        { ok: filled(s2().idealPlayer) && filled(s2().motivation), label: 'Ficha del jugador ideal' },
        { ok: allAnswered(), label: `Contexto del jugador ideal: ${answeredCount()}/${D.situations.length} preguntas respondidas` },
        { ok: A.length > 0, label: 'Al menos un cruce de mecánica y contexto' },
        { ok: A.length > 0 && A.every((a) => [...D.analysisQuestions.map((q) => q.id), 'vulnerability'].every((k) => filled(analysis(a.id)[k]))), label: 'Análisis completo de cada carta de situación' }
      ];
    }
    if (n === 3) {
      const V = vulnerabilities();
      return [{ ok: V.length > 0 && V.every((v) => risk(v.id)), label: 'Todas las vulnerabilidades ubicadas en la matriz' }];
    }
    const V = vulnerabilities();
    return [{ ok: V.length > 0 && V.every((v) => strategyDone(v.id)), label: 'Ficha de estrategia completa para cada vulnerabilidad' }];
  }
  const stageDone = (n) => checks(n).every((c) => c.ok);
  const canEnter = (n) => { for (let i = 1; i < n; i++) if (!stageDone(i)) return false; return true; };
  function maxPhase() { let n = 1; while (n < 4 && canEnter(n + 1)) n++; return n; }
  const progress = () => 25 * [1, 2, 3, 4].filter(stageDone).length;

  /* ---------- Guardado ---------- */
  let saveTimer = null;
  function persist() {
    clearTimeout(saveTimer);
    saveTimer = null;
    if (!project) return;
    project.updatedAt = Date.now();
    const ok = S.put(project);
    S.setCurrentId(project.id);
    setSaveState(ok ? 'saved' : 'error');
  }
  function persistSoon() { setSaveState('saving'); clearTimeout(saveTimer); saveTimer = setTimeout(persist, 400); }
  function commit() { persist(); rerender(); }
  function rerender() { const y = window.scrollY; render(); window.scrollTo({ top: y, behavior: 'instant' }); }
  function setSaveState(s) {
    document.querySelectorAll('[data-save-state]').forEach((el) => {
      el.classList.toggle('saving', s === 'saving');
      el.querySelector('span').textContent = s === 'saving' ? 'Guardando…' : s === 'error' ? 'Sin almacenamiento' : 'Progreso guardado';
    });
  }
  window.addEventListener('beforeunload', () => { if (saveTimer) persist(); });

  function ensureProject() { if (!project) { project = blankProject(); persist(); } }
  function loadCurrent() {
    const id = S.getCurrentId();
    project = id ? normalize(S.get(id)) : null;
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
  }

  /* ---------- Router ---------- */
  function parseRoute() {
    const h = location.hash.replace(/^#/, '');
    const share = h.match(/^\/(?:a|abrir)\/([A-Za-z0-9_-]+)/);
    if (share) return { name: 'open', code: share[1] };
    const m = h.match(/^\/(?:etapa|fase)\/([1-4])$/);
    if (m) return { name: 'phase', n: +m[1] };
    if (h === '/resultado') return { name: 'result' };
    if (h === '/proyectos') return { name: 'projects' };
    return { name: 'landing', anchor: h && !h.startsWith('/') ? h : null };
  }
  function go(hash) { if (location.hash === hash) route(); else location.hash = hash; }

  function route() {
    const r = parseRoute();
    if (ui.modal && r.name !== 'projects') closeModal();
    if (r.name === 'open') { openShared(r.code); return; }
    if (r.name === 'phase') {
      ensureProject();
      if (!canEnter(r.n)) {
        const allowed = maxPhase();
        toast('Completa la etapa ' + pad(allowed) + ' para desbloquear la siguiente.');
        history.replaceState(null, '', '#/etapa/' + allowed);
        ui.phase = allowed;
      } else ui.phase = r.n;
      ui.route = 'phase';
    } else if (r.name === 'result') {
      ensureProject();
      ui.route = 'result';
    } else if (r.name === 'projects') {
      ui.route = 'landing';
      render();
      openProjectsModal();
      return;
    } else ui.route = 'landing';
    render();
    if (r.anchor) document.getElementById(r.anchor)?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: 'instant' });
  }

  /* =========================================================
     VISTAS
     ========================================================= */
  function render() {
    if (ui.route === 'landing') {
      app.innerHTML = landingView();
      document.title = 'Ethos · Kit ético para videojuegos';
      onScrollNav();
      return;
    }
    const body = ui.route === 'result' ? resultView() : [null, stage1View, stage2View, stage3View, stage4View][ui.phase]();
    app.innerHTML = shellView(body);
    document.title = (project.name ? project.name + ' · ' : '') + 'Ethos';
    if (ui.flip) { document.querySelector(`[data-flip="${ui.flip}"]`)?.classList.add('flip'); ui.flip = null; }
    // En móvil la barra de etapas es horizontal: centrar la etapa activa
    const sb = document.querySelector('.sidebar');
    const act = sb && sb.querySelector('.step.active');
    if (act && sb.scrollWidth > sb.clientWidth) sb.scrollLeft = act.offsetLeft - (sb.clientWidth - act.offsetWidth) / 2;
  }

  /* ---------- Landing ---------- */
  function landingView() {
    const hasProject = project && (filled(project.name) || s1().values.length);
    return `
    <header class="topnav" id="topnav">
      <a class="logo" href="#/" aria-label="Ethos, inicio">Ethos<span>.</span></a>
      <nav aria-label="Principal">
        <a class="link" href="#que-es">Metodología</a>
        <a class="link" href="#fases">Etapas</a>
        <a class="link" href="#/proyectos">Mis proyectos</a>
        <button class="btn btn-primary btn-sm" data-act="start">${hasProject ? 'Continuar' : 'Comenzar'}</button>
      </nav>
    </header>

    <section class="hero" aria-labelledby="hero-title">
      <div class="hero-art">
        <img src="assets/hero.jpg" alt="Escena wireframe de ruinas con un arco de luz azul y un personaje de espaldas" fetchpriority="high">
        <h1 id="hero-title" class="sr-only">Diseñar también es anticipar.</h1>
        <p class="sr-only">Una herramienta para evaluar riesgos éticos y orientar el diseño responsable de videojuegos.</p>
        <div class="hero-cta">${heroButtons(hasProject)}</div>
      </div>
      <div class="hero-mobile">
        <p>Una herramienta para evaluar riesgos éticos y orientar el diseño responsable de videojuegos.</p>
        <div class="hero-buttons">${heroButtons(hasProject)}</div>
      </div>
    </section>

    <section class="section principle">
      <div class="container principle-grid">
        <span class="kicker">Principio / 00</span>
        <p class="display">No buscamos decidir si un juego es <span class="hl">“bueno” o “malo”</span>. Buscamos hacer visibles sus efectos.</p>
        <p class="foot">El resultado es un mapa para tomar mejores decisiones.</p>
      </div>
    </section>

    <section class="section mesh-bg" id="que-es">
      <div class="container about-grid">
        <div>
          <span class="kicker">Una pausa crítica antes de seguir creando</span>
          <h2 class="display">Kit ético para videojuegos</h2>
          <p class="about-quote">Un recorrido colaborativo para reconocer consecuencias, comprender a quiénes afectan y convertir riesgos éticos en decisiones concretas de diseño.</p>
          <p class="meta-line">04 talleres conectados<br>01 candidatura informada</p>
        </div>
        <div>
          <p>Una metodología de reflexión para que equipos de desarrollo identifiquen los impactos éticos que pueden surgir de sus decisiones de diseño. No determina si un juego es “bueno” o “malo”: ayuda a entender cómo ciertas mecánicas, sistemas de recompensa, dinámicas sociales o estrategias de monetización influyen en distintos tipos de jugadores.</p>
          <p>Se inspira en la empatía en diseño: las consecuencias de una experiencia no dependen solo de la intención de quien diseña, sino de quién la vive, desde qué contexto y en qué circunstancias.</p>
          <p>Al final del recorrido, el equipo puede preparar una candidatura al ${esc(CFG.sealName || 'sello')} con las pruebas de los cambios que implementó.</p>
        </div>
      </div>
    </section>

    <section class="section" id="fases">
      <div class="container">
        <div class="phases-head">
          <div>
            <span class="kicker">Recorrido / 04 etapas</span>
            <h2 class="display">Un proceso de evaluación continua</h2>
          </div>
          <p class="muted" style="max-width:38ch;margin:0">Cada etapa usa las respuestas de la anterior. Nada se analiza de forma aislada.</p>
        </div>
        <div class="phase-grid">
          ${D.phases.map((p, i) => `
            <article class="phase-card phase-${p.n}">
              <div class="lvl"><span>ETAPA ${pad(p.n)}</span>${phaseIcons[i]}</div>
              <div class="tag">${esc(p.tag)}</div>
              <h3>${esc(p.name)}</h3>
              <p>${esc(p.desc)}</p>
              <div class="tool">${esc(p.tool)}</div>
            </article>`).join('')}
        </div>
        <div class="save-grid" aria-label="Cómo se guarda tu trabajo">
          <div class="save-item">${I.save}<h3>Autoguardado</h3><p>Cada respuesta se guarda al instante en este navegador. Puedes cerrar la pestaña y volver cuando quieras.</p></div>
          <div class="save-item">${I.device}<h3>Enlace para otro dispositivo</h3><p>Genera un enlace con todo el proyecto y ábrelo en otro computador o celular. Sin cuentas ni servidores.</p></div>
          <div class="save-item">${I.download}<h3>Archivo de respaldo</h3><p>Descarga tu proyecto como archivo y vuelve a cargarlo cuando lo necesites, o compártelo con tu equipo.</p></div>
        </div>
      </div>
    </section>

    <section class="section flow-section" id="conexion">
      <div class="container">
        <div class="phases-head">
          <div>
            <span class="kicker">Conexión metodológica</span>
            <h2 class="display">Cada herramienta responde una pregunta</h2>
          </div>
          <p class="muted" style="max-width:40ch;margin:0">Lo que produce una herramienta es la materia prima de la siguiente. El radar conecta las decisiones de diseño con las personas a las que podrían afectar.</p>
        </div>
        <ol class="flow">${D.methodFlow.map((s) => `
          <li class="flow-step phase-${s.phase} ${s.highlight ? 'hl' : ''}">
            <span class="flow-tag">${esc(s.tag)}</span>
            <p class="flow-q">${esc(s.q)}</p>
            <span class="flow-out"><small>Produce</small>${esc(s.out)}</span>
          </li>`).join('')}
          <li class="flow-step flow-seal">
            <span class="flow-tag">${I.shield} Cierre</span>
            <p class="flow-q">Candidatura al ${esc(CFG.sealName || 'sello')}</p>
            <span class="flow-out"><small>Con</small>Pruebas de los cambios implementados</span>
          </li>
        </ol>
      </div>
    </section>

    <section class="section final-cta">
      <div class="floor" aria-hidden="true"></div>
      <div class="arc" aria-hidden="true"></div>
      <div class="container">
        <span class="kicker">Observar antes de decidir</span>
        <h2 class="display">¿Qué experiencia estás poniendo en el mundo?</h2>
        <p>Reúne a tu equipo, abre el espacio de trabajo y recorran juntos las cuatro etapas.</p>
        <button class="btn btn-primary" data-act="start">${hasProject ? 'Continuar checkpoint' : 'Iniciar checkpoint'} ${I.arrow}</button>
      </div>
    </section>

    <footer class="site-footer">
      <span>Ethos. — Kit ético para videojuegos</span>
      <span>Tus datos se quedan en tu navegador.</span>
    </footer>`;
  }

  function heroButtons(hasProject) {
    return `
      <button class="btn btn-primary" data-act="start">${hasProject ? 'Continuar checkpoint' : 'Iniciar checkpoint'} ${I.arrow}</button>
      <button class="btn btn-ghost" data-act="resume">${I.folder} Retomar un proyecto</button>`;
  }

  function onScrollNav() {
    const nav = document.getElementById('topnav');
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScrollNav, { passive: true });

  /* ---------- Shell ---------- */
  function shellView(body) {
    const pct = progress();
    const phaseCls = ui.route === 'result' ? 'phase-1' : 'phase-' + ui.phase;
    return `
    <div class="app-shell ${phaseCls}">
      <header class="app-header">
        <a class="logo" href="#/" aria-label="Ethos, volver al inicio">Ethos<span>.</span></a>
        <div class="project-pill">
          <small>Proyecto</small>
          <strong data-live="name">${esc(project.name || 'Sin nombre')}</strong>
        </div>
        <div class="spacer"></div>
        <div class="save-state" data-save-state><i></i><span>Progreso guardado</span></div>
        <div class="header-actions">
          <button class="btn btn-ghost btn-sm" data-act="projects" title="Mis proyectos">${I.folder}<span class="btn-label">Proyectos</span></button>
          <button class="btn btn-primary btn-sm" data-act="share" title="Guardar o compartir">${I.share}<span class="btn-label">Compartir</span></button>
        </div>
      </header>

      <aside class="sidebar" aria-label="Etapas">
        <span class="kicker plain">Recorrido / 04 etapas</span>
        ${D.phases.map((p) => {
          const locked = !canEnter(p.n);
          const active = ui.route === 'phase' && ui.phase === p.n;
          const done = stageDone(p.n);
          return `<button class="step phase-${p.n} ${active ? 'active' : ''} ${locked ? 'locked' : ''} ${done ? 'done' : ''}" data-act="goto" data-n="${p.n}" ${active ? 'aria-current="step"' : ''}>
            <span class="num">${done ? I.check : pad(p.n)}</span>
            <span class="lbl"><span>${esc(p.tag)}</span><small>${esc(p.name)}</small></span>
            ${locked ? I.lock : I.chev}
          </button>`;
        }).join('')}
        <div class="result-link">
          <button class="step ${ui.route === 'result' ? 'active' : ''}" data-act="result">
            <span class="num">→</span>
            <span class="lbl"><span>Resultado</span><small>Síntesis del recorrido</small></span>
            ${I.chev}
          </button>
        </div>
        <div class="progress-box">
          <div class="row"><span>Progreso</span><b>${pct}%</b></div>
          <div class="bar"><i style="width:${pct}%"></i></div>
          <p>Se guarda solo en este navegador. Usa <b>Compartir</b> para abrirlo en otro dispositivo.</p>
        </div>
      </aside>

      <main class="main" id="main">
        <div class="main-inner">${body}</div>
      </main>
    </div>`;
  }

  function stageHead(n) {
    const p = D.phases[n - 1];
    return `
      <header class="stage-head">
        <div class="stage-num"><small>Etapa</small><strong>${pad(n)}</strong></div>
        <div>
          <span class="kicker">${esc(p.tag)}</span>
          <h1 class="display">${esc(p.name)}</h1>
        </div>
        <span class="stage-icon" aria-hidden="true">${phaseIcons[n - 1]}</span>
      </header>`;
  }

  function block(num, title, note, inner, extra = '') {
    return `
      <section class="block" ${extra}>
        <header class="block-head">
          <span class="block-num">${esc(num)}</span>
          <h2>${esc(title)}</h2>
          ${note ? `<small>${esc(note)}</small>` : ''}
        </header>
        <div class="block-body">${inner}</div>
      </section>`;
  }

  function textArea(label, bind, value, opts = {}) {
    const id = 'f-' + bind.replace(/[^a-z0-9]/gi, '') + (opts.id ? '-' + opts.id.replace(/[^a-z0-9]/gi, '') : '');
    return `<label class="field" for="${id}"><span class="label">${esc(label)}</span>
      <textarea id="${id}" class="textarea" data-bind="${bind}" ${opts.id ? `data-id="${esc(opts.id)}"` : ''} ${opts.k ? `data-k="${opts.k}"` : ''} placeholder="${esc(opts.placeholder || '')}">${esc(value || '')}</textarea></label>`;
  }

  function stageNav(n) {
    const done = stageDone(n);
    const pending = checks(n).filter((c) => !c.ok);
    return `
      ${pending.length ? `<div class="reqs" aria-label="Pendiente para continuar">
        <span class="label">Para continuar falta</span>
        <ul>${pending.map((c) => `<li>${I.alert}${esc(c.label)}</li>`).join('')}</ul></div>` : ''}
      <nav class="phase-nav" aria-label="Navegación de etapas">
        <button class="btn btn-text" data-act="${n === 1 ? 'home' : 'goto'}" data-n="${n - 1}">${I.back} ${n === 1 ? 'Introducción' : 'Etapa anterior'}</button>
        ${n < 4 ? `<button class="btn btn-phase ${done ? '' : 'is-disabled'}" data-act="goto" data-n="${n + 1}" ${done ? '' : 'aria-disabled="true"'}>Continuar a etapa ${pad(n + 1)} ${I.arrow}</button>`
          : `<button class="btn btn-phase" data-act="result">Ver resultado ${I.arrow}</button>`}
      </nav>`;
  }

  /* ---------- ETAPA 01 · Intencionalidad ---------- */
  function pickGrid(type, selected) {
    return `<div class="pick-grid">${pillarsOf(type).map((p) => {
      const on = selected.includes(p.id);
      return `<button class="pick ${on ? 'on' : ''}" data-act="pillar" data-type="${type}" data-id="${p.id}" aria-pressed="${on}">
        <span><small>${esc(D.typeLabels[type])}</small><strong>${esc(p.label)}</strong></span>
        <span class="box">${on ? I.check : I.plus}</span></button>`;
    }).join('')}</div>`;
  }

  function stage1View() {
    const mechs = availableMechanics();
    const act = activeConsequences();
    return `
      ${stageHead(1)}
      ${block('01', 'Pilares del diseño', 'Seleccionen lo que guía el juego', `
        <label class="field project-field" for="f-name"><span class="label">Proyecto</span>
          <input id="f-name" class="input line" data-bind="name" value="${esc(project.name)}" placeholder="Nombre del videojuego" autocomplete="off"></label>
        ${pickGrid('value', s1().values)}`)}
      ${block('02', 'Métodos de monetización', 'Al menos uno', pickGrid('monetization', s1().monetization))}
      ${block('03', 'Mecánicas presentes', `${s1().mechanics.filter((m) => mechs.includes(m)).length} seleccionadas`,
        mechs.length ? `<div class="mech-grid">${mechs.map((m) => {
          const on = s1().mechanics.includes(m);
          return `<button class="mech ${on ? 'on' : ''}" data-act="mechanic" data-id="${esc(m)}" aria-pressed="${on}">${esc(m)}<span class="box">${on ? I.check : '+'}</span></button>`;
        }).join('')}</div>` : '<div class="empty">Seleccionen pilares o métodos de monetización para ver sus mecánicas.</div>')}
      ${block('04', 'Revelar consecuencias', 'Una a una', act.length ? `
        <p class="hint">Revelen cada riesgo y decidan en equipo cuán intencionado es: ¿es parte central del diseño, un efecto buscado pero secundario, o algo que no se previó?</p>
        <div class="cons-grid">${act.map(consCard).join('')}</div>` : '<div class="empty">Seleccionen mecánicas para revelar sus consecuencias.</div>')}
      ${intentBoard(act)}
      ${stageNav(1)}`;
  }

  function consCard(c) {
    const revealed = s1().revealed.includes(c.id);
    if (!revealed) {
      return `<button class="cons hidden-card" data-act="reveal" data-id="${c.id}" data-flip="${c.id}">
        ${I.alert}<strong>Revelar riesgo</strong><small>${esc(c.mechanic)}</small></button>`;
    }
    const cur = s1().intent[c.id];
    return `<article class="cons revealed ${cur ? 'placed' : ''}" data-flip="${c.id}">
      <small>${esc(c.source)} / ${esc(c.mechanic)}</small>
      <strong>${esc(c.text)}</strong>
      <div class="levels" role="group" aria-label="Intencionalidad">
        ${D.intentionality.map((l) => `<button class="level ${cur === l.id ? 'on' : ''}" data-act="intent" data-id="${c.id}" data-level="${l.id}" aria-pressed="${cur === l.id}">${esc(l.label)}</button>`).join('')}
      </div></article>`;
  }

  function intentBoard(act) {
    return `<section class="board" aria-label="Clasificación por intencionalidad">
      ${D.intentionality.map((l) => {
        const list = act.filter((c) => s1().intent[c.id] === l.id);
        return `<div class="board-col"><span class="label phase-color">${esc(l.label)}</span>
          <div class="board-items">${list.map((c) => `<span>${esc(c.text)}</span>`).join('') || '<em>—</em>'}</div></div>`;
      }).join('')}</section>`;
  }

  /* ---------- ETAPA 02 · Situaciones ---------- */
  function stage2View() {
    const lm = levelMechanics();
    const A = activeActors();
    return `
      ${stageHead(2)}
      ${block('01', 'Mecánicas a observar', 'Una de cada nivel', `<div class="obs-grid">${lm.map((x) => `
        <article class="obs"><span class="label phase-color">${esc(levelLabel(x.level))}</span>
        <strong>${esc(x.mechanics[0] || 'Sin mecánica asignada')}</strong></article>`).join('')}</div>`)}
      ${block('02', 'Ficha del jugador ideal', 'Punto de comparación', `<div class="two">
        ${textArea('¿Qué jugador es ideal para esta experiencia?', 'idealPlayer', s2().idealPlayer)}
        ${textArea('¿Qué lo motiva a jugar?', 'motivation', s2().motivation)}</div>`)}
      ${contextBlock()}
      ${crossBlock()}
      ${A.map((a, i) => analysisBlock(a, i)).join('')}
      ${stageNav(2)}`;
  }

  /* Pregunta activa del cuestionario (N = resumen final) */
  function currentQ() {
    const N = D.situations.length;
    if (ui.qIndex == null || ui.qProject !== project.id) {
      ui.qProject = project.id;
      const i = D.situations.findIndex((t) => !answer(t.id));
      ui.qIndex = i < 0 ? N : i;
    }
    return Math.max(0, Math.min(ui.qIndex, N));
  }

  const researchTip = (t) => 'Investiguen ' + t.question.replace(/^¿\s*/, '').replace(/\?\s*$/, '').replace(/^./, (c) => c.toLowerCase())
    + ' (entrevistas o encuestas a jugadores, datos de uso, estudios existentes).';

  function contextBlock() {
    const ready = filled(s2().idealPlayer) && filled(s2().motivation);
    const N = D.situations.length;
    const qi = currentQ();
    const done = answeredCount();
    const gaps = knowledgeGaps();
    let left;
    if (!ready) {
      left = `<div class="q-card is-locked">${I.lock}<p>Completen la ficha del jugador ideal para responder las preguntas de contexto.</p></div>`;
    } else if (qi >= N) {
      left = `<div class="q-card is-done">
        <div class="q-progress" aria-hidden="true"><i style="width:${(done / N) * 100}%"></i></div>
        <span class="label phase-color">Contexto completo · ${done} de ${N}</span>
        <h3 class="q-title">Así se expone su jugador ideal</h3>
        <div class="q-summary">${D.situations.map((t, i) => `
          <button class="q-chip a-${answer(t.id) || 'none'}" data-act="q-go" data-n="${i}" aria-label="Revisar ${esc(t.short)}: ${esc(expLabel(t.id))}">
            <small>${esc(t.short)}</small><b>${esc(expLabel(t.id))}</b></button>`).join('')}</div>
        <p class="hint">Toquen un contexto para cambiar su respuesta. El radar y las cartas se actualizan solos.</p>
      </div>`;
    } else {
      const t = D.situations[qi];
      const cur = answer(t.id);
      left = `<div class="q-card">
        <div class="q-progress" aria-hidden="true"><i style="width:${(done / N) * 100}%"></i></div>
        <span class="label phase-color">Pregunta ${qi + 1} de ${N} · ${esc(t.short)}</span>
        <h3 class="q-title" id="q-title">${esc(t.question)}</h3>
        <p class="q-ideal">Pensando en: <b>${esc(s2().idealPlayer)}</b></p>
        <div class="q-options" role="radiogroup" aria-labelledby="q-title">${D.exposureOptions.map((o) => `
          <button class="q-opt ${cur === o.id ? 'on' : ''} ${o.id === 'unknown' ? 'is-unknown' : ''}" role="radio" aria-checked="${cur === o.id}" data-act="expose" data-id="${t.id}" data-v="${o.id}">
            <span class="q-radio" aria-hidden="true"></span><span><strong>${esc(o.label)}</strong><small>${esc(o.hint)}</small></span></button>`).join('')}</div>
        <div class="q-nav">
          <button class="btn btn-text btn-sm ${qi === 0 ? 'is-disabled' : ''}" data-act="q-go" data-n="${qi - 1}" ${qi === 0 ? 'aria-disabled="true"' : ''}>${I.back} Anterior</button>
          <button class="btn btn-phase btn-sm ${cur ? '' : 'is-disabled'}" data-act="q-next" ${cur ? '' : 'aria-disabled="true"'}>${qi === N - 1 ? 'Ver resumen' : 'Siguiente'} ${I.arrow}</button>
        </div>
      </div>`;
    }
    return block('02B', 'Contexto del jugador ideal', `${done}/${N} respondidas`, `
      <div class="radar-grid">
        <div class="q-col">
          <p class="hint">Preguntas breves sobre el entorno real de su jugador ideal. No hay respuestas correctas: describan lo que creen que ocurre y reconozcan lo que no saben.</p>
          ${left}
        </div>
        <div class="radar-col">
          <span class="kicker">Radar de exposición</span>
          <div class="radar-wrap ${ready ? '' : 'locked'}">${radarSvg(ready && qi < N ? qi : -1, ready)}</div>
          <p class="radar-caption">El radar se construye automáticamente a medida que responden.</p>
          <div class="radar-legend">${D.radarLevels.map((l, i) => `<span><b>${i + 1}</b>${esc(l)}</span>`).join('')}<span><b class="q">?</b>Sin información</span></div>
        </div>
      </div>
      ${gaps.length ? gapsPanel(gaps) : ''}`);
  }

  function gapsPanel(gaps) {
    return `<div class="gaps" role="note">
      <div class="gaps-head">${I.alert}<div><span class="label">Vacíos de conocimiento · ${gaps.length}</span>
        <p>El equipo no cuenta con información suficiente sobre ${gaps.length === 1 ? 'este contexto' : 'estos contextos'}. No aparecen en el radar ni generan cartas: recomendamos investigarlos antes de dar por cerrada la evaluación.</p></div></div>
      <ul>${gaps.map((t) => `<li><strong>${esc(t.short)}</strong><span>${esc(researchTip(t))}</span></li>`).join('')}</ul>
    </div>`;
  }

  /* Radar de exposición: un eje por contexto. Es un resultado, no un control:
     solo los nombres de los ejes llevan a su pregunta. */
  function radarSvg(cur = -1, interactive = false) {
    const T = D.situations;
    const N = T.length;
    const R0 = 36, R = 170;
    const rad = (k) => R0 + ((R - R0) * k) / 3;
    const ang = (i) => ((-90 + (360 / N) * i) * Math.PI) / 180;
    const pt = (i, r) => [Math.cos(ang(i)) * r, Math.sin(ang(i)) * r];
    const f = (n) => n.toFixed(1);
    const rings = [1, 2, 3].map((k) => `<polygon class="ring" points="${T.map((_, i) => pt(i, rad(k)).map(f).join(',')).join(' ')}"/>`).join('');
    const spokes = T.map((t, i) => { const [x, y] = pt(i, rad(3)); return `<line class="spoke ${i === cur ? 'cur' : ''} ${answer(t.id) === 'unknown' ? 'unknown' : ''}" x1="0" y1="0" x2="${f(x)}" y2="${f(y)}"/>`; }).join('');
    const any = T.some((t) => expLevel(t.id));
    const shape = T.map((t, i) => pt(i, expLevel(t.id) ? rad(expLevel(t.id)) : R0).map(f).join(',')).join(' ');
    const marks = T.map((t, i) => {
      const lv = expLevel(t.id);
      if (lv) { const [x, y] = pt(i, rad(lv)); return `<circle class="rdot-on" cx="${f(x)}" cy="${f(y)}" r="7"/>`; }
      if (answer(t.id) === 'unknown') {
        const [x, y] = pt(i, rad(1.5));
        return `<g class="runknown"><circle cx="${f(x)}" cy="${f(y)}" r="11"/><text x="${f(x)}" y="${f(y + 4.5)}" text-anchor="middle">?</text></g>`;
      }
      return '';
    }).join('');
    const labels = T.map((t, i) => {
      const [x, y] = pt(i, R + 22);
      const c = Math.cos(ang(i));
      const anchor = c > 0.3 ? 'start' : c < -0.3 ? 'end' : 'middle';
      const lines = [];
      t.short.split(' ').forEach((w) => { const l = lines[lines.length - 1]; if (l && (l + ' ' + w).length <= 15) lines[lines.length - 1] = l + ' ' + w; else lines.push(w); });
      const a = answer(t.id);
      const val = a ? (a === 'unknown' ? 'Sin información' : a === 'na' ? 'No aplica' : D.radarLevels[+a - 1]) : '';
      const n = lines.length + (val ? 1 : 0);
      const dy0 = y < -R * 0.6 ? -(n - 1) * 17 : y > R * 0.6 ? 8 : -((n - 1) * 17) / 2 + 5;
      const attrs = interactive ? `data-act="q-go" data-n="${i}" role="button" tabindex="0" aria-label="Pregunta ${i + 1}: ${esc(t.short)}${val ? ', ' + esc(val) : ''}"` : '';
      return `<text class="rlabel ${i === cur ? 'cur' : ''} ${a ? 'a-' + a : ''}" x="${f(x)}" y="${f(y + dy0)}" text-anchor="${anchor}" ${attrs}>${lines.map((l, j) => `<tspan x="${f(x)}" dy="${j ? '1.15em' : 0}">${esc(l)}</tspan>`).join('')}${val ? `<tspan class="rval" x="${f(x)}" dy="1.25em">${esc(val)}</tspan>` : ''}</text>`;
    }).join('');
    return `<svg class="radar" viewBox="-320 -262 640 540" role="img" aria-label="Radar de exposición del jugador ideal: ${T.map((t) => `${esc(t.short)} ${esc(expLabel(t.id)).toLowerCase()}`).join('; ')}">
      ${rings}${spokes}${any ? `<polygon class="shape" points="${shape}"/>` : ''}
      <circle class="core" r="${R0 - 4}"/><text class="core-text" y="-2" text-anchor="middle"><tspan x="0">Jugador</tspan><tspan x="0" dy="13">ideal</tspan></text>
      ${marks}${labels}</svg>`;
  }

  /* Cruce: filas = mecánicas de la etapa 01, columnas = contextos expuestos en el radar */
  const mechanicLevel = (m) => levelLabel((levelMechanics().find((x) => x.mechanics.includes(m)) || {}).level);
  function crossBlock() {
    const C = exposedContexts();
    const M = crossMechanics();
    const cards = situationCards();
    let inner;
    if (!allAnswered()) inner = '<div class="empty">Respondan las preguntas de contexto: los contextos expuestos se cruzarán con las mecánicas de la etapa 01.</div>';
    else if (!C.length) inner = '<div class="empty">Ningún contexto quedó expuesto (todos “No aplica” o sin información suficiente). Revisen las respuestas o investiguen los vacíos de conocimiento.</div>';
    else if (!M.length) inner = '<div class="empty">Clasifiquen las consecuencias en la etapa 01 para tener mecánicas que cruzar.</div>';
    else inner = `
      <p class="cross-q">¿Qué sucede cuando una decisión de diseño se enfrenta a una situación no contemplada?</p>
      <p class="hint">Cada fila es una mecánica de la etapa 01 y cada columna un contexto expuesto en el radar, de mayor a menor exposición. Marquen los cruces que quieren analizar: cada uno genera una carta de situación. Para empezar, proponemos un cruce por contexto.</p>
      <div class="table-wrap cross-wrap"><table class="cross">
        <thead><tr><th scope="col"><span class="label">Mecánica / Contexto</span></th>${C.map((t) => `
          <th scope="col"><span>${esc(t.short)}</span><small class="lv lv-${expLevel(t.id)}">${esc(D.radarLevels[expLevel(t.id) - 1])}</small></th>`).join('')}</tr></thead>
        <tbody>${M.map((m) => `<tr><th scope="row"><span>${esc(m)}</span><small>${esc(mechanicLevel(m))}</small></th>${C.map((t) => {
          const key = `${t.id}::${m}`;
          const on = s2().crosses.includes(key);
          return `<td><button class="xcell ${on ? 'on' : ''}" data-act="cross" data-id="${esc(key)}" aria-pressed="${on}" aria-label="${esc(m)} con ${esc(t.short)}">${on ? I.check : I.plus}</button></td>`;
        }).join('')}</tr>`).join('')}</tbody>
      </table></div>
      <div class="block-tools"><span class="counter"><b>${cards.length}</b> ${cards.length === 1 ? 'carta de situación' : 'cartas de situación'}</span></div>
      ${cards.length ? `<div class="sit-grid">${cards.map(sitCard).join('')}</div>` : '<div class="empty">Marquen al menos un cruce para generar una carta.</div>'}`;
    return block('03', 'Cruce de mecánicas y contextos', 'Cartas de situación', inner);
  }

  function sitCard(c) {
    const v = analysis(c.id).vulnerability;
    return `<article class="sit drawn">
      <header class="sit-top"><span class="label phase-color">Carta de situación / ${pad(c.n)}</span><i aria-hidden="true"></i></header>
      <div class="sit-chips"><span class="chip mech">${esc(c.mechanic)}</span><span class="chip ctx">${esc(c.short)} · ${esc(D.radarLevels[c.level - 1])}</span></div>
      <div class="sit-who"><span class="sit-icon">${I.users}</span>
        <span><small class="label">Perfil expuesto</small><strong>${esc(c.actor)}</strong></span></div>
      <div class="sit-scene"><small class="label phase-color">Escenario</small><p>${esc(c.situation)}</p></div>
      ${c.consequence ? `<div class="sit-cons"><small class="label">Consecuencia · etapa 01</small><p>${esc(c.consequence)}</p></div>` : ''}
      <div class="sit-vuln ${filled(v) ? '' : 'pending'}"><small class="label phase-color">Vulnerabilidad identificada</small>
        <p>${filled(v) ? esc(v) : `Se completa en el análisis A${c.n}.`}</p></div>
    </article>`;
  }

  function analysisBlock(a, i) {
    const an = analysis(a.id);
    return block('A' + (i + 1), 'Análisis · ' + a.actor, `${a.mechanic} × ${a.short}`, `
      <div class="two">${D.analysisQuestions.map((q) => textArea(q.q, 'an', an[q.id], { id: a.id, k: q.id })).join('')}</div>
      <label class="vuln-box" for="vuln-${i}">
        <span class="label phase-color">Vulnerabilidad en una frase · incluye al usuario afectado</span>
        <textarea id="vuln-${i}" data-bind="an" data-id="${esc(a.id)}" data-k="vulnerability" placeholder="Nuestro juego permite que…">${esc(an.vulnerability || '')}</textarea>
      </label>`);
  }

  /* ---------- ETAPA 03 · Prioridad ---------- */
  function stage3View() {
    const V = vulnerabilities();
    if (!ui.selectedVuln || !V.some((v) => v.id === ui.selectedVuln)) ui.selectedVuln = (V.find((v) => !risk(v.id)) || V[0] || {}).id || null;
    const P = prioritized();
    const sel = V.find((v) => v.id === ui.selectedVuln);
    return `
      ${stageHead(3)}
      <section class="risk-layout">
        <div class="block side">
          <div class="block-body">
            <span class="kicker">Vulnerabilidades</span>
            <p class="hint">Selecciona una frase y posiciónala en la matriz.</p>
            <div class="vuln-list">${V.map((v, i) => `
              <button class="vuln ${ui.selectedVuln === v.id ? 'on' : ''} ${risk(v.id) ? 'placed' : ''}" data-act="select-vuln" data-id="${esc(v.id)}" aria-pressed="${ui.selectedVuln === v.id}">
                <small class="phase-color">V-${pad(i + 1)}${risk(v.id) ? ` · P${risk(v.id).probability} G${risk(v.id).severity}` : ''}</small><strong>${esc(v.phrase)}</strong>
                <span class="exp-chip">${esc(v.context)} · ${esc(D.radarLevels[v.level - 1])}</span></button>`).join('')}</div>
          </div>
        </div>
        <div class="block matrix-box">
          <div class="block-body">
            <div class="axis top"><span>Gravedad alta</span><span>Prioridad crítica</span></div>
            <div class="risk-matrix">${[3, 2, 1].map((sev) => [1, 2, 3].map((prob) => {
              const here = V.filter((v) => risk(v.id)?.probability === prob && risk(v.id)?.severity === sev);
              return `<button class="cell ${sel && sel.level === prob ? 'ref' : ''}" data-heat="${prob + sev}" data-act="place" data-p="${prob}" data-s="${sev}" aria-label="Probabilidad ${prob}, gravedad ${sev}">
                <small>P${prob} · G${sev}</small>${here.map((v) => `<span class="tok">${esc(v.context)}</span>`).join('')}</button>`;
            }).join('')).join('')}</div>
            <div class="axis"><span>Probabilidad baja</span><span>Probabilidad alta</span></div>
            ${sel ? `<p class="ref-note"><i aria-hidden="true"></i><span>Referencia del radar: exposición <b>${esc(D.radarLevels[sel.level - 1].toLowerCase())}</b> en ${esc(sel.context.toLowerCase())}. Informa la probabilidad, no la determina.</span></p>` : ''}
          </div>
        </div>
        <div class="prompts">
          ${promptCard('Para definir gravedad', D.severityPrompts)}
          ${promptCard('Para definir probabilidad', D.probabilityPrompts)}
        </div>
      </section>
      ${originBlock(sel)}
      ${block('P', 'Orden de prioridad', 'Resultado de la matriz', `<div class="prio-list">${P.map((v, i) => `
        <div class="prio-row"><span class="phase-color">${pad(i + 1)}</span>
          <span><strong>${esc(v.phrase)}</strong><small>${esc(v.mechanic)} · ${esc(v.context)} (${esc(D.radarLevels[v.level - 1].toLowerCase())})</small></span>
          <b class="phase-color">${risk(v.id) ? `${risk(v.id).probability + risk(v.id).severity}/6` : '—'}</b></div>`).join('')}</div>`)}
      ${stageNav(3)}`;
  }

  /* Ficha de origen: de qué etapa viene cada dato de la vulnerabilidad seleccionada */
  function originBlock(v) {
    if (!v) return '';
    const r = risk(v.id);
    const rows = [
      ['Mecánica', v.mechanic, 'Etapa 01', 1],
      ['Consecuencia', v.consequence || '—', 'Etapa 01', 1],
      ['Contexto de exposición', `${v.context} · ${v.actor}`, 'Radar · Etapa 02', 2],
      ['Frecuencia de exposición', D.radarLevels[v.level - 1], 'Radar · Etapa 02', 2],
      ['Vulnerabilidad', v.phrase, 'Carta de situación', 2],
      ['Probabilidad y gravedad', r ? `Probabilidad ${r.probability} · Gravedad ${r.severity}` : 'Por definir en la matriz', 'Etapa 03', 3],
      ['Estrategia de mitigación', strategyDone(v.id) ? strategy(v.id).proposal : 'Se define en la etapa 04', 'Etapa 04', 4]
    ];
    return block('F', 'Ficha de origen', 'Vulnerabilidad seleccionada', `
      <div class="table-wrap"><table class="origin">
        <thead><tr><th scope="col">Información</th><th scope="col">Contenido</th><th scope="col">Origen</th></tr></thead>
        <tbody>${rows.map(([a, b, c, ph]) => `<tr class="${ph === 3 ? 'is-now' : ''}"><th scope="row">${a}</th><td>${esc(b)}</td><td><span class="origin-tag phase-${ph}">${c}</span></td></tr>`).join('')}</tbody>
      </table></div>
      <div class="note-line">${I.alert}<p><b>La exposición informa, no determina.</b> Una exposición frecuente no implica necesariamente una alta probabilidad de daño. Usen el radar como referencia para discutir la probabilidad: en la matriz, la columna punteada corresponde a la exposición de este contexto.</p></div>`);
  }

  function promptCard(title, prompts) {
    return `<article class="block prompt"><div class="block-body"><span class="label phase-color">${esc(title)}</span>
      <ul>${prompts.map((p) => `<li>${I.chev}${esc(p)}</li>`).join('')}</ul></div></article>`;
  }

  /* ---------- ETAPA 04 · Estrategia ---------- */
  function stage4View() {
    const V = prioritized();
    const s4 = project.s4;
    const ready = filled(s4.contactEmail) && /.+@.+\..+/.test(s4.contactEmail) && s4.evidence.length > 0;
    return `
      ${stageHead(4)}
      ${V.map((v, i) => {
        const st = strategy(v.id);
        const r = risk(v.id);
        return block('S' + (i + 1), 'Ficha de estrategia', `${v.mechanic} × ${v.context}`, `
          <div class="vuln-box static"><span class="label phase-color">Vulnerabilidad que aborda</span><strong>${esc(v.phrase)}</strong>
            <span class="trace"><span>Mecánica: <b>${esc(v.mechanic)}</b></span><span>Contexto: <b>${esc(v.context)} · ${esc(D.radarLevels[v.level - 1].toLowerCase())}</b></span>${r ? `<span>Riesgo: <b>P${r.probability} · G${r.severity}</b></span>` : ''}</span></div>
          <div class="two">
            ${D.strategyFields.map((f) => textArea(f.q, 'st', st[f.id], { id: v.id, k: f.id, placeholder: f.placeholder })).join('')}
            <label class="field" for="owner-${i}"><span class="label">Responsable de implementar</span>
              <input id="owner-${i}" class="input" data-bind="st" data-id="${esc(v.id)}" data-k="owner" value="${esc(st.owner || '')}" placeholder="Nombre, rol o equipo"></label>
          </div>`);
      }).join('')}
      ${knowledgeGaps().length ? block('I', 'Investigación pendiente', 'Vacíos de conocimiento', `
        <p class="hint">En la etapa 02 el equipo indicó que no cuenta con información suficiente sobre ${knowledgeGaps().length === 1 ? 'este contexto' : 'estos contextos'}. Registren cómo lo investigarán: también es evidencia de mejora para la candidatura.</p>
        <div class="two">${knowledgeGaps().map((t) => textArea(`${t.short} · ¿Cómo lo van a investigar?`, 'research', s4.research[t.id], { id: t.id, placeholder: researchTip(t) })).join('')}</div>`) : ''}

      <section class="seal">
        <div class="seal-grid">
          <div>
            <span class="kicker">Candidatura al ${esc(CFG.sealName || 'sello')}</span>
            <h2 class="display">Prueba los cambios realizados</h2>
            <p>Reúnan capturas, documentos o prototipos que demuestren cómo se implementaron las estrategias. Esta página no sube archivos: prepara la candidatura con un código de referencia para que la envíen por correo con las pruebas adjuntas.</p>
          </div>
          <div class="seal-form">
            <label class="field" for="f-email"><span class="label">Correo de contacto</span>
              <input id="f-email" type="email" class="input" data-bind="contactEmail" value="${esc(s4.contactEmail)}" placeholder="equipo@estudio.com" autocomplete="email"></label>
            <label class="drop">
              ${I.upload}<strong>Seleccionar pruebas</strong><small>JPG, PNG, WEBP o PDF · máximo 5 archivos</small>
              <input type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" multiple class="sr-only" data-evidence>
            </label>
            ${s4.evidence.length ? `<div class="evidence">${s4.evidence.map((f) => `<span>${I.file}${esc(f.name)}</span>`).join('')}</div>` : ''}
          </div>
        </div>
        ${s4.reference ? `
          <div class="seal-done">
            <span><strong>Candidatura preparada</strong><small>Guarda esta referencia para el seguimiento y envíala junto a las pruebas.</small></span>
            <strong class="ref">${esc(s4.reference)}</strong>
          </div>
          <div class="seal-actions">
            <button class="btn btn-phase" data-act="seal-mail">${I.mail} Enviar por correo</button>
            <button class="btn btn-ghost" data-act="export">${I.download} Descargar expediente</button>
            <button class="btn btn-ghost" data-act="result">${I.print} Ver resultado / PDF</button>
          </div>` : `
          <button class="btn btn-phase wide ${ready ? '' : 'is-disabled'}" data-act="seal-prepare" ${ready ? '' : 'aria-disabled="true"'}>${I.shield} Preparar candidatura al sello</button>
          ${ready ? '' : '<p class="hint center">Ingresa un correo de contacto y selecciona al menos un archivo de prueba.</p>'}`}
      </section>
      ${stageNav(4)}`;
  }

  /* ---------- RESULTADO ---------- */
  function resultView() {
    const act = activeConsequences();
    const P = prioritized();
    const V = vulnerabilities();
    const doneStrategies = V.filter((v) => strategyDone(v.id)).length;
    const pills = (ids) => ids.map((id) => `<span class="pill">${esc(D.pillars.find((p) => p.id === id)?.label || id)}</span>`).join('') || '<span class="faint">—</span>';
    return `
      <section class="result-hero">
        <span class="kicker">Resultado del checkpoint</span>
        <h1 class="display">${esc(project.name || 'Proyecto sin nombre')}</h1>
        <div class="meta">
          <span>Progreso: <b>${progress()}%</b></span>
          <span>Actualizado: <b>${fmtDate(project.updatedAt)}</b></span>
          ${project.s4.reference ? `<span>Candidatura: <b>${esc(project.s4.reference)}</b></span>` : ''}
        </div>
        <div class="result-actions">
          <button class="btn btn-primary" data-act="share">${I.share} Copiar enlace</button>
          <button class="btn btn-ghost" data-act="export">${I.download} Descargar archivo</button>
          <button class="btn btn-ghost" data-act="print">${I.print} Imprimir / PDF</button>
        </div>
      </section>

      <div class="stats">
        <div class="stat phase-1"><b>${s1().values.length + s1().monetization.length}</b><span>Pilares y monetización</span></div>
        <div class="stat phase-2"><b>${act.filter((c) => s1().intent[c.id]).length}</b><span>Consecuencias clasificadas</span></div>
        <div class="stat phase-3"><b>${V.length}</b><span>Vulnerabilidades</span></div>
        <div class="stat phase-4"><b>${doneStrategies}</b><span>Estrategias completas</span></div>
      </div>

      <div class="phase-1">${block('01', 'Intencionalidad', 'Valores, monetización y consecuencias', `
        <div class="label">Pilares del diseño</div><div class="pills">${pills(s1().values)}</div>
        <div class="label" style="margin-top:16px">Monetización</div><div class="pills">${pills(s1().monetization)}</div>
        <div class="label" style="margin-top:16px">Mecánicas presentes</div><div class="pills">${s1().mechanics.map((m) => `<span class="pill">${esc(m)}</span>`).join('') || '<span class="faint">—</span>'}</div>
        <div style="margin-top:20px">${intentBoard(act)}</div>`)}</div>

      <div class="phase-2">${block('02', 'Situaciones', 'Contextos, exposición y vulnerabilidades', `
        <div class="two">
          <div><div class="label">Jugador ideal</div><p>${esc(s2().idealPlayer) || '<span class="faint">—</span>'}</p></div>
          <div><div class="label">Qué lo motiva</div><p>${esc(s2().motivation) || '<span class="faint">—</span>'}</p></div>
        </div>
        ${answeredCount() ? `<div class="radar-result-grid">
          <div class="radar-result">${radarSvg(-1, false)}</div>
          <div><div class="label">Radar de exposición</div><div class="q-summary static">${D.situations.map((t) => `
            <span class="q-chip a-${answer(t.id) || 'none'}"><small>${esc(t.short)}</small><b>${esc(expLabel(t.id))}</b></span>`).join('')}</div>
            ${knowledgeGaps().length ? `<div class="label" style="margin-top:16px">Vacíos de conocimiento · investigación recomendada</div>
              <ul class="gap-list">${knowledgeGaps().map((t) => `<li><b>${esc(t.short)}</b>${filled(project.s4.research[t.id]) ? esc(project.s4.research[t.id]) : esc(researchTip(t))}</li>`).join('')}</ul>` : ''}
          </div></div>` : ''}
        ${activeActors().length ? `<div class="table-wrap"><table class="matrix-table">
          <thead><tr><th>Mecánica</th><th>Contexto</th><th>Exposición</th><th>Vulnerabilidad</th></tr></thead>
          <tbody>${activeActors().map((a) => `<tr><td><b>${esc(a.mechanic)}</b></td><td class="dim-cell">${esc(a.short)} · ${esc(a.actor)}</td><td class="dim-cell">${esc(D.radarLevels[a.level - 1])}</td><td>${esc(analysis(a.id).vulnerability) || '<span class="faint">—</span>'}</td></tr>`).join('')}</tbody>
        </table></div>` : '<div class="empty">Sin cartas de situación todavía.</div>'}`)}</div>

      <div class="phase-3">${block('03', 'Prioridad', 'Probabilidad y gravedad', P.length ? `<div class="prio-list">${P.map((v, i) => `
        <div class="prio-row"><span class="phase-color">${pad(i + 1)}</span>
          <span><strong>${esc(v.phrase)}</strong><small>${esc(v.mechanic)} · ${esc(v.context)} (${esc(D.radarLevels[v.level - 1].toLowerCase())})${risk(v.id) ? ` · P${risk(v.id).probability} G${risk(v.id).severity}` : ''}</small></span>
          <b class="phase-color">${risk(v.id) ? `${risk(v.id).probability + risk(v.id).severity}/6` : '—'}</b></div>`).join('')}</div>` : '<div class="empty">Sin vulnerabilidades priorizadas.</div>')}</div>

      <div class="phase-4">${block('04', 'Estrategia', 'Cambios y responsables', P.length ? `<div class="table-wrap"><table class="matrix-table">
        <thead><tr><th>Vulnerabilidad</th><th>Cómo reducir el riesgo</th><th>Consideraciones</th><th>Efectos comerciales</th><th>Responsable</th></tr></thead>
        <tbody>${P.map((v) => { const st = strategy(v.id); return `<tr>
          <td><b>${esc(v.phrase)}</b></td><td>${esc(st.proposal) || '<span class="faint">—</span>'}</td><td>${esc(st.considerations) || '<span class="faint">—</span>'}</td>
          <td>${esc(st.commercialEffects) || '<span class="faint">—</span>'}</td><td>${esc(st.owner) || '<span class="faint">—</span>'}</td></tr>`; }).join('')}</tbody>
      </table></div>` : '<div class="empty">Sin estrategias todavía.</div>')}</div>

      <nav class="phase-nav"><button class="btn btn-text" data-act="goto" data-n="${maxPhase()}">${I.back} Volver al recorrido</button><span></span></nav>`;
  }

  /* =========================================================
     MODALES
     ========================================================= */
  function openModal(html, opts = {}) {
    ui.modal = opts;
    modalRoot.innerHTML = `<div class="modal-backdrop" data-backdrop><div class="modal ${opts.wide ? 'wide' : ''}" role="dialog" aria-modal="true" aria-labelledby="modal-title">${html}</div></div>`;
    modalRoot.querySelector('[autofocus], .modal button, .modal input')?.focus();
  }
  function closeModal() {
    ui.modal = null;
    modalRoot.innerHTML = '';
    if (location.hash === '#/proyectos') history.replaceState(null, '', '#/');
  }
  const modalHead = (kicker, title) => `<div class="modal-head"><div><span class="kicker">${kicker}</span><h2 id="modal-title">${title}</h2></div><button class="icon-btn" data-act="modal-close" aria-label="Cerrar">${I.x}</button></div>`;

  function confirmModal({ kicker = 'Confirmar', title, body, ok = 'Confirmar', danger = false, onOk }) {
    openModal(`${modalHead(kicker, esc(title))}<p>${body}</p>
      <div class="actions"><button class="btn btn-text" data-act="modal-close">Cancelar</button>
      <button class="btn ${danger ? 'btn-danger' : 'btn-primary'}" data-act="modal-ok">${esc(ok)}</button></div>`, { onOk });
  }

  function projectSummary(p) {
    if (!p || p.schema !== 2) return 'Versión anterior del kit';
    const nP = (p.s1?.values?.length || 0) + (p.s1?.monetization?.length || 0);
    const nA = (p.s2?.crosses || (p.s2?.drawn || []).filter((k) => !(p.s2?.discarded || []).includes(k))).length;
    return `${nP} pilares · ${nA} cartas ·${Object.keys(p.s3?.risks || {}).length} riesgos ubicados`;
  }

  function openProjectsModal() {
    const list = S.list();
    openModal(`
      ${modalHead('Este navegador', 'Mis proyectos')}
      <p>Los proyectos se guardan en este navegador. Para llevarlos a otro dispositivo usa el enlace o el archivo.</p>
      ${list.length ? `<div class="proj-list">${list.map((p) => `
        <div class="proj ${project && p.id === project.id ? 'current' : ''}">
          <div><strong>${esc(p.name || 'Sin nombre')}</strong><small>${projectSummary(p)} · ${fmtDate(p.updatedAt)}</small></div>
          <div class="acts">
            ${p.schema === 2 ? `<button class="btn btn-ghost btn-sm" data-act="proj-open" data-id="${p.id}">${project && p.id === project.id ? 'Abierto' : 'Abrir'}</button>` : ''}
            <button class="icon-btn" data-act="proj-del" data-id="${p.id}" aria-label="Eliminar ${esc(p.name || 'proyecto')}">${I.x}</button>
          </div>
        </div>`).join('')}</div>` : '<div class="empty">Todavía no hay proyectos en este navegador.</div>'}
      <div class="actions">
        <button class="btn btn-ghost" data-act="import-file">${I.upload} Cargar archivo</button>
        <button class="btn btn-primary" data-act="new-project">${I.plus} Nuevo proyecto</button>
      </div>`, { wide: true });
  }

  function openResumeModal() {
    const list = S.list().filter((p) => p.schema === 2);
    openModal(`
      ${modalHead('Retomar', 'Continúa donde lo dejaste')}
      ${list.length ? `<div class="label" style="margin-bottom:10px">En este navegador</div>
      <div class="proj-list">${list.slice(0, 4).map((p) => `
        <div class="proj"><div><strong>${esc(p.name || 'Sin nombre')}</strong><small>${projectSummary(p)} · ${fmtDate(p.updatedAt)}</small></div>
        <div class="acts"><button class="btn btn-ghost btn-sm" data-act="proj-open" data-id="${p.id}">Abrir</button></div></div>`).join('')}</div>
      <div class="divider"></div>` : ''}
      <form data-form="paste-link" class="field">
        <label for="paste-link" class="label">Pega un enlace de Ethos</label>
        <div class="add-row"><input id="paste-link" class="input" name="link" placeholder="https://…/#/a/…" autocomplete="off"><button class="btn btn-primary btn-sm" type="submit">Abrir</button></div>
      </form>
      <div class="divider"></div>
      <div class="actions" style="justify-content:space-between;margin-top:0">
        <button class="btn btn-ghost" data-act="import-file">${I.upload} Cargar archivo .json</button>
        <button class="btn btn-text" data-act="new-project">${I.plus} Empezar uno nuevo</button>
      </div>`);
  }

  async function openShareModal() {
    if (saveTimer) persist();
    openModal(`
      ${modalHead('Guardar y compartir', 'Lleva este proyecto a otro dispositivo')}
      <p>Este enlace contiene una copia completa del proyecto. Ábrelo en otro computador o celular para continuar desde ahí. Si sigues editando, genera un enlace nuevo.</p>
      <textarea class="textarea linkbox" id="share-link" readonly aria-label="Enlace del proyecto">Generando enlace…</textarea>
      <p class="faint" style="font-size:13px;margin-top:10px">Cualquier persona con el enlace podrá ver el contenido.</p>
      <div class="actions">
        <button class="btn btn-ghost" data-act="export">${I.download} Descargar archivo</button>
        <button class="btn btn-primary" data-act="copy-link">${I.share} Copiar enlace</button>
      </div>`);
    try {
      ui.shareUrl = await S.shareUrl(project);
      const box = document.getElementById('share-link');
      if (box) box.value = ui.shareUrl;
    } catch (e) {
      const box = document.getElementById('share-link');
      if (box) box.value = 'No se pudo generar el enlace. Usa “Descargar archivo”.';
    }
  }

  async function openShared(code) {
    let incoming;
    try {
      incoming = normalize(await S.decode(code));
      if (!incoming) throw new Error('Este enlace es de una versión anterior del kit y ya no se puede abrir.');
    } catch (e) {
      history.replaceState(null, '', '#/');
      ui.route = 'landing';
      render();
      toast(e.message || 'El enlace no es válido.');
      return;
    }
    ui.route = 'landing';
    render();
    offerImport(incoming, 'enlace');
  }

  function offerImport(incoming, source) {
    const local = S.get(incoming.id);
    const newer = local && local.updatedAt > incoming.updatedAt;
    ui.pendingImport = incoming;
    openModal(`
      ${modalHead('Abrir desde ' + source, esc(incoming.name || 'Proyecto sin nombre'))}
      <p>${projectSummary(incoming)}<br><span class="faint">Guardado el ${fmtDate(incoming.updatedAt)}</span></p>
      ${local ? `<p>Ya tienes este proyecto en este navegador${newer ? ' <b>con cambios más recientes</b>' : ''}. ¿Qué quieres hacer?</p>` : '<p>Se guardará en este navegador para que puedas seguir trabajando.</p>'}
      <div class="actions">
        ${local ? `<button class="btn btn-ghost" data-act="import-copy">Guardar como copia</button>
          <button class="btn ${newer ? 'btn-danger' : 'btn-primary'}" data-act="import-replace">Reemplazar mi versión</button>`
        : `<button class="btn btn-text" data-act="modal-close">Cancelar</button><button class="btn btn-primary" data-act="import-replace">Abrir proyecto</button>`}
      </div>`);
    history.replaceState(null, '', '#/');
  }

  function acceptImport(asCopy) {
    const p = ui.pendingImport;
    if (!p) return;
    if (asCopy) { p.id = uid(); p.name = (p.name || 'Proyecto') + ' (copia)'; }
    project = p;
    ui.qIndex = null;
    ui.pendingImport = null;
    S.put(project);
    S.setCurrentId(project.id);
    closeModal();
    toast('Proyecto abierto ✓');
    go('#/etapa/' + maxPhase());
  }

  function pickFile() {
    const inp = document.createElement('input');
    inp.type = 'file';
    inp.accept = '.json,application/json';
    inp.onchange = async () => {
      const f = inp.files[0];
      if (!f) return;
      try {
        const p = normalize(await S.readFile(f));
        if (!p) throw new Error('Este archivo es de una versión anterior del kit.');
        offerImport(p, 'archivo');
      } catch (e) { toast(e.message || 'Archivo no válido.'); }
    };
    inp.click();
  }

  async function copyText(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch (e) {
      const box = document.getElementById('share-link');
      if (box) { box.focus(); box.select(); }
      try { return document.execCommand('copy'); } catch (_) { return false; }
    }
  }

  async function sealMail() {
    if (saveTimer) persist();
    let link = '';
    try { link = await S.shareUrl(project); } catch (e) { /* sin enlace */ }
    const s4 = project.s4;
    const subject = `Candidatura ${CFG.sealName || 'sello'} · ${project.name || 'Proyecto'} · ${s4.reference}`;
    const body = [
      `Proyecto: ${project.name}`,
      `Referencia: ${s4.reference}`,
      `Contacto: ${s4.contactEmail}`,
      '',
      'Pruebas adjuntas:',
      ...s4.evidence.map((f) => '- ' + f.name),
      ...(knowledgeGaps().length ? ['', 'Investigación pendiente (vacíos de conocimiento):',
        ...knowledgeGaps().map((t) => `- ${t.short}: ${filled(s4.research[t.id]) ? s4.research[t.id].trim() : 'por definir'}`)] : []),
      '',
      'Recorrido completo del checkpoint:',
      link || '(adjuntamos el expediente .json)',
      '',
      '— Recuerda adjuntar los archivos de prueba a este correo.'
    ].join('\n');
    location.href = `mailto:${encodeURIComponent(CFG.sealEmail || '')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  /* =========================================================
     ACCIONES
     ========================================================= */
  function startOrContinue() {
    ensureProject();
    go('#/etapa/' + maxPhase());
  }

  const actions = {
    start: startOrContinue,
    home: () => go('#/'),
    resume: openResumeModal,
    projects: openProjectsModal,
    share: openShareModal,
    result: () => go('#/resultado'),
    goto: (el) => {
      const n = +el.dataset.n;
      if (n < 1) { go('#/'); return; }
      if (!canEnter(n)) { toast('Completa la etapa ' + pad(maxPhase()) + ' para desbloquear la siguiente.'); return; }
      go('#/etapa/' + n);
    },
    'modal-close': closeModal,
    'modal-ok': () => { const fn = ui.modal?.onOk; closeModal(); fn && fn(); },
    'new-project': () => {
      if (saveTimer) persist();
      project = blankProject();
      persist();
      closeModal();
      go('#/etapa/1');
    },
    'proj-open': (el) => {
      if (saveTimer) persist();
      const p = normalize(S.get(el.dataset.id));
      if (!p) return;
      project = p;
      S.setCurrentId(project.id);
      closeModal();
      go('#/etapa/' + maxPhase());
    },
    'proj-del': (el) => {
      const p = S.get(el.dataset.id);
      if (!p) return;
      confirmModal({
        kicker: 'Eliminar', title: '¿Eliminar “' + (p.name || 'Sin nombre') + '”?', ok: 'Eliminar', danger: true,
        body: 'Se borrará de este navegador y no se puede deshacer. Si quieres conservarlo, descárgalo antes como archivo.',
        onOk: () => {
          S.remove(p.id);
          if (project && project.id === p.id) { project = null; ui.route = 'landing'; history.replaceState(null, '', '#/'); render(); }
          openProjectsModal();
          toast('Proyecto eliminado');
        }
      });
    },
    'import-file': pickFile,
    'import-copy': () => acceptImport(true),
    'import-replace': () => acceptImport(false),
    'copy-link': async () => {
      if (!ui.shareUrl) return;
      toast((await copyText(ui.shareUrl)) ? 'Enlace copiado ✓' : 'Selecciona el enlace y cópialo manualmente');
    },
    export: () => { if (saveTimer) persist(); S.exportFile(project); toast('Archivo descargado'); },
    print: () => window.print(),

    /* Etapa 01 */
    pillar: (el) => {
      const key = el.dataset.type === 'value' ? 'values' : 'monetization';
      s1()[key] = toggle(s1()[key], el.dataset.id);
      commit();
    },
    mechanic: (el) => { s1().mechanics = toggle(s1().mechanics, el.dataset.id); commit(); },
    reveal: (el) => {
      if (!s1().revealed.includes(el.dataset.id)) s1().revealed.push(el.dataset.id);
      ui.flip = el.dataset.id;
      commit();
    },
    intent: (el) => { s1().intent[el.dataset.id] = el.dataset.level; commit(); },

    /* Etapa 02 */
    expose: (el) => {
      const { id, v } = el.dataset;
      s2().exposure[id] = v;
      // Al completar el cuestionario por primera vez, proponer un cruce por contexto expuesto
      if (!s2().crossInit && allAnswered()) {
        const sug = suggestedCrosses();
        if (sug.length) { s2().crosses = [...new Set([...s2().crosses, ...sug])]; s2().crossInit = true; }
      }
      commit();
      document.querySelector(`.q-opt[data-v="${v}"]`)?.focus({ preventScroll: true });
    },
    'q-go': (el) => {
      if (el.getAttribute('aria-disabled') === 'true') return;
      ui.qIndex = Math.max(0, Math.min(+el.dataset.n, D.situations.length));
      rerender();
      document.querySelector('.q-opt.on, .q-opt')?.focus({ preventScroll: true });
    },
    'q-next': () => {
      const N = D.situations.length;
      const qi = currentQ();
      if (qi < N && !answer(D.situations[qi].id)) { toast('Elijan una respuesta para continuar.'); return; }
      let next = qi + 1;
      if (next >= N) {
        const miss = D.situations.findIndex((t) => !answer(t.id));
        if (miss >= 0) { next = miss; toast('Falta responder: ' + D.situations[miss].short); }
      }
      ui.qIndex = next;
      rerender();
      document.querySelector('.q-opt.on, .q-opt, .q-chip')?.focus({ preventScroll: true });
    },
    cross: (el) => { s2().crosses = toggle(s2().crosses, el.dataset.id); commit(); },

    /* Etapa 03 */
    'select-vuln': (el) => { ui.selectedVuln = el.dataset.id; rerender(); },
    place: (el) => {
      const id = ui.selectedVuln;
      if (!id) { toast('Primero selecciona una vulnerabilidad.'); return; }
      project.s3.risks[id] = { probability: +el.dataset.p, severity: +el.dataset.s };
      const next = vulnerabilities().find((v) => !risk(v.id) && v.id !== id);
      if (next) ui.selectedVuln = next.id;
      commit();
    },

    /* Etapa 04 */
    'seal-prepare': () => {
      const s4 = project.s4;
      if (!/.+@.+\..+/.test(s4.contactEmail) || !s4.evidence.length) return;
      s4.reference = 'ETH-' + Date.now().toString(36).slice(-4).toUpperCase() + Math.random().toString(36).slice(2, 5).toUpperCase();
      commit();
      toast('Candidatura preparada ✓');
    },
    'seal-mail': sealMail
  };

  /* ---------- Eventos delegados ---------- */
  document.addEventListener('click', (e) => {
    if (e.target.matches('[data-backdrop]')) { closeModal(); return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const fn = actions[el.dataset.act];
    if (!fn) return;
    if (el.tagName === 'A') e.preventDefault();
    fn(el, e);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.modal) closeModal();
    // Elementos SVG con role="button" (radar): activar con teclado
    if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('[role="button"][data-act]:not(button)')) {
      e.preventDefault();
      e.target.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    }
  });

  document.addEventListener('submit', (e) => {
    const form = e.target.closest('[data-form]');
    if (!form) return;
    e.preventDefault();
    if (form.dataset.form === 'paste-link') {
      const val = (form.elements.link?.value || '').trim();
      const m = val.match(/#\/(?:a|abrir)\/([A-Za-z0-9_-]+)/);
      if (!m) { toast('Ese enlace no parece de Ethos.'); return; }
      closeModal();
      openShared(m[1]);
    }
  });

  const binds = {
    name: (v) => { project.name = v; document.querySelectorAll('[data-live="name"]').forEach((n) => (n.textContent = v || 'Sin nombre')); },
    idealPlayer: (v) => { s2().idealPlayer = v; },
    motivation: (v) => { s2().motivation = v; },
    an: (v, id, k) => { const a = s2().analyses[id] = s2().analyses[id] || {}; a[k] = v; },
    st: (v, id, k) => { const s = project.s4.strategies[id] = project.s4.strategies[id] || {}; s[k] = v; },
    contactEmail: (v) => { project.s4.contactEmail = v.trim(); },
    research: (v, id) => { project.s4.research[id] = v; }
  };

  // Campos que, al cambiar, alteran otras partes de la vista (requisitos, desbloqueos, listas).
  const structural = new Set(['name', 'idealPlayer', 'motivation', 'an', 'st', 'contactEmail']);

  document.addEventListener('input', (e) => {
    const el = e.target.closest('[data-bind]');
    if (!el || !project) return;
    const fn = binds[el.dataset.bind];
    if (!fn) return;
    fn(el.value, el.dataset.id, el.dataset.k);
    persistSoon();
  });

  // Al salir de un campo, refrescar la vista (requisitos y bloques dependientes) sin interrumpir la escritura.
  document.addEventListener('focusout', (e) => {
    const b = e.target.dataset?.bind;
    if (!b || !structural.has(b) || ui.route === 'landing') return;
    setTimeout(() => {
      const ae = document.activeElement;
      if (ae && ae.matches && ae.matches('input, textarea, select')) return;
      if (saveTimer) persist();
      rerender();
    }, 150);
  });

  document.addEventListener('change', (e) => {
    if (!e.target.matches('[data-evidence]')) return;
    const files = Array.from(e.target.files || []).slice(0, 5);
    if (!files.length) return;
    project.s4.evidence = files.map((f) => ({ name: f.name, size: f.size }));
    commit();
  });

  /* ---------- Inicio ---------- */
  loadCurrent();
  window.addEventListener('hashchange', route);
  route();
  if (!S.isAvailable()) toast('Tu navegador bloquea el almacenamiento: usa “Descargar archivo” para no perder tu avance.');
})();
