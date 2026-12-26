// Lo que comparten las pantallas: los datos, los formatos y las cuentas para dibujar.

// la demo web no tiene Python detrás: enseña lo ya calculado y esconde lo que guarda o lee archivos
export const DEMO = document.documentElement.hasAttribute('data-demo');
export const app = { d: null, sim: null, error: null, sel: null, recargar: () => {} };

// ---------- textos ----------
const NB = '\u00a0';
const nf = (v, d) => Math.abs(v).toLocaleString('es-ES', { minimumFractionDigits: d, maximumFractionDigits: d, useGrouping: 'always' });
const cero = (v, d) => +Math.abs(v).toFixed(d) === 0;
export const num = (v, d = 0) => (v < 0 && !cero(v, d) ? '−' : '') + nf(v, d);
export const sg = (v, d = 0) => (cero(v, d) ? '' : v > 0 ? '+' : '−') + nf(v, d);
export const usd = (v, d = 0) => num(v, d) + NB + '$';
export const susd = (v, d = 0) => sg(v, d) + NB + '$';
export const pc = (v, d = 0) => num(v, d) + NB + '%';
// una probabilidad: cerca de 0 o de 100 enseña un decimal, para no prometer un 100 % que no es
export const prob = v => pc(v, (v > 0 && v < 1) || (v > 99 && v < 100) ? 1 : 0);
export const colv = v => Math.abs(v) < .005 ? 'var(--ink)' : v > 0 ? 'var(--pos)' : 'var(--neg)';
const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const DIA = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
// las fechas vienen en hora del servidor de MT5 y se escriben tal cual, sin pasarlas a la hora de este PC
export const fd = iso => +iso.slice(8, 10) + ' ' + MES[+iso.slice(5, 7) - 1];
export const hh = iso => iso.slice(11, 16);
export const fh = iso => fd(iso) + (iso.length > 10 ? ', ' + hh(iso) : '');
export const semana = iso => new Date(iso.slice(0, 10) + 'T12:00:00').getDay();
export const fecha = iso => { const s = DIA[semana(iso)]; return s[0].toUpperCase() + s.slice(1) + ' ' + +iso.slice(8, 10) + ' de ' + MESES[+iso.slice(5, 7) - 1]; };
export const hace = min => min < 1 ? 'ahora mismo' : min < 60 ? `hace ${min} min` : min < 2880 ? `hace ${Math.round(min / 60)} h` : `hace ${Math.round(min / 1440)} días`;

// ---------- cuentas ----------
export const suma = a => a.reduce((x, y) => x + y, 0);
export const acum = (a, z = 0) => { let s = z; return a.map(x => s += x); };
export const pct = (v, a, b) => Math.max(0, Math.min(100, (v - a) / (b - a) * 100));

// ---------- gráficos ----------
export const linea = (v, lo, hi, i0 = 0, tot = v.length - 1) => v.map((y, i) => (i ? 'L' : 'M') + ((i0 + i) / (tot || 1) * 100).toFixed(2) + ' ' + (100 - (y - lo) / (hi - lo) * 100).toFixed(2)).join('');
export const zona = (a, b, lo, hi, i0 = 0, tot = a.length - 1) => linea(a, lo, hi, i0, tot) + b.map((y, i) => [i, y]).reverse().map(([i, y]) => 'L' + ((i0 + i) / (tot || 1) * 100).toFixed(2) + ' ' + (100 - (y - lo) / (hi - lo) * 100).toFixed(2)).join('') + 'Z';
const marcasEje = (lo, hi, n) => {
  const r = (hi - lo) / n, m = 10 ** Math.floor(Math.log10(r)), s = [1, 2, 2.5, 5, 10].map(k => k * m).find(k => k >= r), t = [];
  for (let v = Math.ceil(lo / s) * s; v <= hi + 1e-9; v += s) t.push(Math.abs(v) < 1e-9 ? 0 : v);
  return t;
};
export const ejeY = (lo, hi, f, n = 4) => marcasEje(lo, hi, n).map(v => ({ y: 100 - (v - lo) / (hi - lo) * 100 + '%', t: f(v) }));
export const ejeX = (textos, n) => {
  const k = Math.min(n, textos.length);
  if (k < 2) return textos.map(t => ({ x: '0%', t, tr: 'none' }));
  return Array.from({ length: k }, (_, j) => { const i = Math.round(j * (textos.length - 1) / (k - 1)); return { x: i / (textos.length - 1) * 100 + '%', t: textos[i], tr: j === 0 ? 'none' : j === k - 1 ? 'translateX(-100%)' : 'translateX(-50%)' }; });
};
export const chispa = v => { const lo = Math.min(...v), hi = Math.max(...v); return linea(v, lo, hi === lo ? lo + 1 : hi); };
export const regla = (v, lo, hi, ini, a, b) => {
  const x = pct(v, lo, hi), i = pct(ini, lo, hi);
  return { x: x + '%', ini: i + '%', fx: Math.min(x, i) + '%', fw: Math.abs(x - i) + '%', c: v >= ini ? 'var(--pos)' : 'var(--neg)', zona: i * .25 + '%', a, b, alt: `${a}, ${b}. Ahora ${num(v)}` };
};
export const consumo = (u, max, a, b) => { const x = pct(u, 0, max); return { x: x + '%', ini: '0%', fx: '0%', fw: x + '%', c: x > 99.9 ? 'var(--neg)' : x > 75 ? 'var(--av)' : 'var(--ac)', zona: '0%', a, b, alt: `${a}, ${b}` }; };

// ---------- estados y piezas de plantilla ----------
export const IC = { ok: 'M3.5 8.5l3 3 6-7', av: 'M8 3v6M8 12.2v.3', no: 'M4 4l8 8M12 4l-8 8', na: 'M4 8h8' };
export const marca = (t, ic, c, f, orden) => ({ t, ic: IC[ic], c: `var(--${c})`, f: `var(--${f})`, orden });
export const EST = {
  no: marca('No opera', 'no', 'neg', 'negf', 0), faltan: marca('Faltan entradas', 'no', 'neg', 'negf', 1), muy_mala: marca('Racha muy mala', 'no', 'neg', 'negf', 2),
  mala: marca('Racha mala', 'av', 'av', 'avf', 3), ok: marca('Normal', 'ok', 'pos', 'posf', 4), pocas: marca('Pocas ops.', 'na', 'mut', 'line', 5),
  pendiente: marca('Pendiente de activar', 'av', 'av', 'avf', 8),
  sin: marca('Sin backtest', 'na', 'mut', 'line', 6), fuera: marca('Apagada', 'na', 'mut', 'line', 7),
};
// veredictos del Laboratorio
export const VER = { entra: marca('Entra', 'ok', 'pos', 'posf'), duda: marca('En duda', 'av', 'av', 'avf'), fuera: marca('Fuera', 'no', 'neg', 'negf'), medir: marca('Por medir', 'na', 'mut', 'line') };
export const seg = (ops, act, set) => ops.map(([id, t]) => ({ t, on: id === act ? 'true' : 'false', bg: id === act ? 'var(--son)' : 'transparent', co: id === act ? 'var(--sonink)' : 'var(--mut)', go: () => set(id) }));

export const tH = (titulo, extra = '') => `<div class="hh"><h2>${titulo}</h2>${extra}</div>`;
export const tBar = (titulo, sub = '', control = '') => `<section class="p cab"><h1>${titulo}</h1>${sub && `<span class="m">${sub}</span>`}${control}</section>`;
export const tSeg = (lista, nombre, varias = false) => `<div role="group" aria-label="${nombre}" class="sx" style="display:inline-flex;gap:2px;max-width:100%${varias ? ';flex-wrap:wrap' : ''}"><cada en="{{${lista}}}" como="s"><button class="sb" onClick="{{s.go}}" aria-pressed="{{s.on}}" style="background:{{s.bg}};color:{{s.co}}">{{s.t}}</button></cada></div>`;
export const tIcono = (d, lado = 14) => `<svg width="${lado}" height="${lado}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="{{${d}}}"></path></svg>`;
export const tChip = v => `<span class="b" style="display:inline-flex;align-items:center;gap:6px;padding:4px 9px;white-space:nowrap;background:{{${v}.f}};color:{{${v}.c}}">${tIcono(v + '.ic')}{{${v}.t}}</span>`;
// leyenda de un gráfico: [color, texto], o ['banda', texto] para una zona
export const tLey = (...l) => `<span class="m" style="display:flex;flex-wrap:wrap;gap:4px 16px">${l.map(([c, t]) => `<span class="ic"><span style="width:14px;height:${c === 'banda' ? 9 : 2}px;background:${c === 'banda' ? 'color-mix(in srgb,var(--ac) 25%,var(--pan))' : `var(${c})`}"></span>${t}</span>`).join('')}</span>`;
// barra partida con sus porcentajes debajo; usa los valores 'part' y 'alt'
export const tPartes = `<div role="img" aria-label="{{alt}}" style="display:flex;gap:2px;height:18px;margin-top:14px"><cada en="{{part}}" como="p"><span style="width:{{p.w}};background:{{p.c}}"></span></cada></div><div style="display:grid;gap:3px;margin-top:10px"><cada en="{{part}}" como="p"><span class="nu" style="display:flex;align-items:center;gap:8px"><span style="width:9px;height:9px;background:{{p.c}}"></span>{{p.n}}<b style="font-weight:600;margin-left:auto">{{p.v}}</b></span></cada></div>`;
export const tDeslizador = (id, nombre, valor, min, max, paso, evento) => `<label for="${id}" class="ln b"><span>${nombre}</span><span class="nu md">${valor}</span></label><input id="${id}" type="range" min="${min}" max="${max}" step="${paso}" value="{{rv}}" onInput="{{${evento}}}">`;
// lista de estrategias de Resumen (enlaces) y de Estrategias (botones)
export const tLista = enlace => {
  const [a, z] = enlace ? ['<a href="#Estrategias" onClick="{{e.go}}" class="f"', '</a>'] : ['<button onClick="{{e.go}}" aria-pressed="{{e.on}}" class="f"', '</button>'];
  return `<cada en="{{lista}}" como="e">${a} style="display:grid;grid-template-columns:18px minmax(0,1fr) 64px 44px;gap:8px;align-items:center;width:calc(100% + 16px);min-height:46px;margin:0 -8px;padding:0 8px;box-sizing:border-box;border:0;border-top:1px solid var(--line);font:inherit;color:inherit;text-align:left;cursor:pointer;background:{{e.bg}}"><span title="{{e.E.t}}" style="color:{{e.E.c}};display:grid">${tIcono('e.E.ic')}</span><span style="min-width:0"><span class="b" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{e.nombre}}</span><span class="m" style="display:block;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{e.mercado}}, {{e.que}}</span></span><svg class="sp" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="display:block;width:100%;height:24px;overflow:visible"><path d="{{e.ch}}" fill="none" stroke="{{e.E.c}}" stroke-width="1.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"></path></svg><span class="n b" style="color:{{e.uc}}">{{e.ut}}</span>${z}</cada>`;
};

// ---------- la cartera ----------
export const nombreDe = o => app.d.estrategias.find(e => e.id === o[1])?.nombre ?? 'EAs antiguos';
export const hoyPesos = () => Object.fromEntries(app.sim.series.map(s => [s.id, s.activa ? 1 : 0]));
export const UNIDAD = { r: 'R', pct: '%', cuenta: '%' };

// las estrategias con su estado, primero las que hay que mirar
export const vivas = () => app.d.estrategias.filter(e => e.activa).map(e => ({ ...e, E: EST[e.estado] })).sort((a, b) => a.E.orden - b.E.orden || b.neto - a.neto);
export const filaDe = (e, sel, go) => ({
  ...e, on: e.id === sel ? 'true' : 'false', bg: e.id === sel ? 'var(--acf)' : 'transparent', que: e.E.t.toLowerCase(), ut: sg(e.neto) || '0', uc: colv(e.neto),
  ch: e.real.length ? chispa([0, ...acum(e.real.map(x => x[1]))]) : '', go,
});

// curva del resultado cerrado, día a día, empezando en 0; el último punto es el balance de verdad
export function curva(d) {
  const v = [0, ...acum(d.dias.map(x => x[1]))];
  v[v.length - 1] += d.cuenta.pendiente;
  return v;
}
export const marcasDe = (d, de = 0) => {
  const n = d.dias.length - de, sitios = {};
  d.cambios.forEach(e => { const i = d.dias.findIndex(x => x[0] === e.fecha.slice(0, 10)); if (i >= de) (sitios[i] ??= []).push(e); });
  // los cambios del mismo día o de días casi pegados comparten número, para que no se tapen
  const M = [], color = L => L.some(e => e.falta) ? 'var(--av)' : 'var(--ac)';
  for (const [k, L] of Object.entries(sitios)) {
    const x = (k - de + 1) / n * 100, junto = M.length && x - M[M.length - 1].px < 5 ? M[M.length - 1] : null;
    if (junto) junto.todos.push(...L);
    M.push({ i: +k, x: x + '%', px: junto ? junto.px : x, L, c: color(L), todos: junto ? junto.todos : [...L], oculta: !!junto });
  }
  return M.map(m => { const t = m.todos; return { ...m, n: m.oculta ? '' : t.length > 1 ? t[0].n + '–' + t[t.length - 1].n : t[0].n, cn: color(t) }; });
};
export const pedir = sitio => fetch(DEMO ? `datos/${sitio}.json` : '/api/' + sitio);
export async function enviar(sitio, orden) {
  if (DEMO) throw Error('En la demo no se guarda nada.');
  const r = await fetch('/api/' + sitio, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(orden) }), j = await r.json();
  if (!r.ok) throw Error(j.error);
  return j;
}
export async function mandar(orden, sitio = 'diario') { await enviar(sitio, orden); await app.recargar(); }
