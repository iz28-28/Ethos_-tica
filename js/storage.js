/* =========================================================
   Ethos · Persistencia sin backend
   - Autoguardado en localStorage (varios proyectos por navegador)
   - Enlace para continuar en otro dispositivo (proyecto comprimido en la URL)
   - Exportar / importar archivo .json
   ========================================================= */

window.EthosStore = (() => {
  const KEY = 'ethos.projects.v1';
  const CURRENT = 'ethos.current.v1';
  let memory = {}; // respaldo si localStorage no está disponible (modo privado estricto)
  let available = true;

  function readAll() {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      available = false;
      return memory;
    }
  }

  function writeAll(all) {
    memory = all;
    try {
      localStorage.setItem(KEY, JSON.stringify(all));
      return true;
    } catch (e) {
      available = false;
      return false;
    }
  }

  function list() {
    return Object.values(readAll()).sort((a, b) => b.updatedAt - a.updatedAt);
  }

  function get(id) {
    return readAll()[id] || null;
  }

  function put(project) {
    const all = readAll();
    all[project.id] = project;
    return writeAll(all);
  }

  function remove(id) {
    const all = readAll();
    delete all[id];
    writeAll(all);
    if (getCurrentId() === id) setCurrentId(null);
  }

  function getCurrentId() {
    try { return localStorage.getItem(CURRENT); } catch (e) { return memory.__current || null; }
  }

  function setCurrentId(id) {
    try {
      if (id) localStorage.setItem(CURRENT, id); else localStorage.removeItem(CURRENT);
    } catch (e) { memory.__current = id; }
  }

  /* ---------- Codificación para enlaces ---------- */
  function toB64Url(bytes) {
    let bin = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      bin += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  }

  function fromB64Url(str) {
    const b64 = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
    const bin = atob(b64);
    const out = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* ---------- Formato compacto para enlaces (versión 5; se siguen abriendo los de la versión 4) ----------
     En vez de guardar el proyecto completo, se guardan las elecciones como
     índices sobre js/data.js (pilares, mecánicas, consecuencias, situaciones…)
     y los textos que escribió el equipo. IMPORTANTE: en data.js solo agregar
     elementos al final de cada lista; reordenar o borrar rompería los enlaces ya compartidos. */
  const OLD = 'Este enlace o archivo es de una versión anterior del kit y ya no se puede abrir.';

  function trim(arr) {
    while (arr.length && (arr[arr.length - 1] === '' || arr[arr.length - 1] === 0 || arr[arr.length - 1] == null)) arr.pop();
    return arr;
  }
  const L = (a) => (a && a.length ? a : 0);
  const idx = (list, all) => L((list || []).map((x) => all.indexOf(x)).filter((i) => i >= 0));
  const unidx = (l, all) => (l || []).map((i) => all[i]).filter((x) => x != null);

  function refs() {
    const D = window.ETHOS_DATA;
    return {
      pillars: D.pillars.map((p) => p.id),
      mechs: D.pillars.flatMap((p) => p.mechanics),
      cons: D.pillars.flatMap((p) => p.consequences.map((_, i) => `${p.id}-${i}`)),
      levels: D.intentionality.map((l) => l.id),
      sits: D.situations.map((s) => s.id),
      aq: D.analysisQuestions.map((q) => q.id).concat('vulnerability'),
      sf: D.strategyFields.map((f) => f.id).concat('owner')
    };
  }

  // Respuesta del cuestionario de contexto → número (0 = sin responder)
  const EXP = ['', '1', '2', '3', 'na', 'unknown'];

  function pack(p) {
    const R = refs();
    const { s1, s2, s3, s4 } = p;
    const actors = (s2.crosses || []).map((key) => {
      const [sid, mech] = key.split('::');
      const an = s2.analyses[key] || {};
      const r = s3.risks[key];
      const st = s4.strategies[key] || {};
      return trim([
        R.sits.indexOf(sid), R.mechs.indexOf(mech),
        ...R.aq.map((k) => an[k] || ''),
        r ? r.probability : 0, r ? r.severity : 0,
        ...R.sf.map((k) => st[k] || '')
      ]);
    }).filter((a) => a[0] >= 0 && a[1] >= 0);
    const research = s4.research || {};
    return trim([
      5, p.id, p.name || '',
      Math.round(p.createdAt / 1000).toString(36), Math.round(p.updatedAt / 1000).toString(36),
      idx(s1.values, R.pillars), idx(s1.monetization, R.pillars), idx(s1.mechanics, R.mechs), idx(s1.revealed, R.cons),
      L(trim(R.cons.map((c) => R.levels.indexOf(s1.intent[c]) + 1))),
      s2.idealPlayer || '', s2.motivation || '',
      L(trim(R.sits.map((id) => Math.max(0, EXP.indexOf((s2.exposure || {})[id] || ''))))),
      L(actors),
      s4.contactEmail || '', L((s4.evidence || []).map((f) => f.name)), s4.reference || '',
      s2.crossInit ? 1 : 0,
      L(trim(R.sits.map((id) => research[id] || '')))
    ]);
  }

  function unpack(x) {
    if (Array.isArray(x) && (x[0] === 2 || x[0] === 3)) throw new Error(OLD);
    if (!Array.isArray(x) || (x[0] !== 4 && x[0] !== 5)) throw new Error('Enlace no reconocido.');
    const v4 = x[0] === 4;
    const R = refs();
    const [, id, name = '', c36 = '0', u36 = '0', vals = 0, mon = 0, mech = 0, rev = 0, intent = 0, ideal = '', motiv = '', EX = 0, A = 0, email = '', ev = 0, ref = '', init = 0, RS = 0] = x;
    const p = {
      id, app: 'ethos', schema: 2, name,
      createdAt: parseInt(c36, 36) * 1000, updatedAt: parseInt(u36, 36) * 1000,
      s1: {
        values: unidx(vals, R.pillars), monetization: unidx(mon, R.pillars), mechanics: unidx(mech, R.mechs),
        revealed: unidx(rev, R.cons), intent: {}
      },
      s2: { idealPlayer: ideal, motivation: motiv, exposure: {}, crosses: [], crossInit: !!init, analyses: {} },
      s3: { risks: {} },
      s4: { strategies: {}, contactEmail: email, evidence: (ev || []).map((n) => ({ name: n })), reference: ref, research: {} }
    };
    (intent || []).forEach((lv, i) => { if (lv && R.cons[i] && R.levels[lv - 1]) p.s1.intent[R.cons[i]] = R.levels[lv - 1]; });
    if (v4) {
      // Versión 4: radar marcado a mano [[situación, nivel]] → respuestas del cuestionario
      (EX || []).forEach(([si, lv]) => { const sid = R.sits[si]; if (sid) p.s2.exposure[sid] = String(Math.min(3, Math.max(1, lv || 1))); });
    } else {
      (EX || []).forEach((e, i) => { if (e && EXP[e] && R.sits[i]) p.s2.exposure[R.sits[i]] = EXP[e]; });
      (RS || []).forEach((t, i) => { if (t && R.sits[i]) p.s4.research[R.sits[i]] = t; });
    }
    (A || []).forEach((a) => {
      const sid = R.sits[a[0]];
      const m = R.mechs[a[1]];
      if (!sid || !m) return;
      const key = sid + '::' + m;
      let k = 2;
      if (v4) { k = 3; if (a[2]) return; } // v4: las cartas descartadas no pasan al cruce
      if (!p.s2.crosses.includes(key)) p.s2.crosses.push(key);
      const an = {};
      R.aq.forEach((q) => { if (a[k]) an[q] = a[k]; k++; });
      if (Object.keys(an).length) p.s2.analyses[key] = an;
      const prob = a[k++], sev = a[k++];
      if (prob && sev) p.s3.risks[key] = { probability: prob, severity: sev };
      const st = {};
      R.sf.forEach((f) => { if (a[k]) st[f] = a[k]; k++; });
      if (Object.keys(st).length) p.s4.strategies[key] = st;
    });
    if (v4 && p.s2.crosses.length) p.s2.crossInit = true;
    return p;
  }

  async function deflate(bytes) {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function inflate(bytes) {
    if (typeof DecompressionStream !== 'function') throw new Error('Este navegador no puede abrir enlaces comprimidos.');
    const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
    return new Response(stream).text();
  }

  async function encode(project) {
    const bytes = new TextEncoder().encode(JSON.stringify(pack(project)));
    if (typeof CompressionStream === 'function') {
      const z = await deflate(bytes);
      if (z.length < bytes.length) return 'c' + toB64Url(z);
    }
    return 'k' + toB64Url(bytes);
  }

  async function decode(code) {
    const kind = code[0];
    const bytes = fromB64Url(code.slice(1));
    switch (kind) {
      case 'c': return validate(unpack(JSON.parse(await inflate(bytes))));
      case 'k': return validate(unpack(JSON.parse(new TextDecoder().decode(bytes))));
      // Formatos antiguos (proyecto completo), se mantienen para que los enlaces ya enviados sigan funcionando
      case 'z': return validate(JSON.parse(await inflate(bytes)));
      case 'j': return validate(JSON.parse(new TextDecoder().decode(bytes)));
      default: throw new Error('Enlace no reconocido.');
    }
  }

  function validate(p) {
    if (p && p.phase1) throw new Error(OLD);
    if (!p || typeof p !== 'object' || !p.id || p.schema !== 2 || !p.s1 || !p.s2 || !p.s3 || !p.s4) {
      throw new Error('El archivo o enlace no corresponde a un proyecto de Ethos.');
    }
    return p;
  }

  async function shareUrl(project) {
    const code = await encode(project);
    return location.origin + location.pathname + '#/a/' + code;
  }

  function exportFile(project) {
    const blob = new Blob([JSON.stringify(project, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    const safe = (project.name || 'proyecto').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'proyecto';
    a.href = URL.createObjectURL(blob);
    a.download = 'ethos-' + safe + '.json';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500);
  }

  function readFile(file) {
    return new Promise((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => {
        try { resolve(validate(JSON.parse(r.result))); } catch (e) { reject(e); }
      };
      r.onerror = () => reject(new Error('No se pudo leer el archivo.'));
      r.readAsText(file);
    });
  }

  return {
    list, get, put, remove, getCurrentId, setCurrentId,
    encode, decode, shareUrl, exportFile, readFile,
    isAvailable: () => { readAll(); return available; }
  };
})();
