import { Componente, registrar } from '../motor.js';
import { DEMO, app, susd, sg, num, pc, suma, fd, fh, linea, ejeY, ejeX, seg, curva, marcasDe, mandar, tSeg, tBar, tH } from '../base.js';

const TIPO = { alta: 'Pendiente de activar', off: 'Apagada', on: 'Encendida', lote: 'Cambio de lote', cierre: 'Cierre a mano', nota: 'Nota', det: 'Detectado por el panel' };
const PIDE = { bloque: 'Lo ha detectado el panel. ¿Las cerraste tú o fue un robot?', vuelve: 'Lo ha detectado el panel. ¿Fue decisión tuya o lo hizo el robot?', nueva: 'Lo ha detectado el panel. ¿Lo pusiste tú?' };

const DIA = 864e5, MAX_DIAS = 30, POCAS = 20;

// Las operaciones cerradas en los mismos días antes y después de un cambio: las de su estrategia o, si no tiene, las de toda la cuenta.
function comparar(d, e) {
  const t = x => new Date(x + (x.length === 10 ? 'T00:00:00' : '')).getTime(), corte = t(e.fecha), L = d.ops.filter(o => !e.estrategia || o[1] === e.estrategia);
  const dias = Math.min(MAX_DIAS, (t(d.cuenta.hora) - corte) / DIA, (corte - t(d.dias[0][0])) / DIA), nombre = d.estrategias.find(x => x.id === e.estrategia)?.nombre;
  if (dias < 1) return { t: 'Todavía no', f: [], nota: 'Hace falta al menos un día completo antes y después del cambio.' };
  // las que se cerraron en el mismo momento del cambio, como un cierre a mano, son parte del cambio y no cuentan
  const lado = s => { const a = L.filter(o => { const x = (t(o[7]) - corte) / DIA * s; return x > 1e-4 && x <= dias; }), r = a.filter(o => o[8] !== null), n = a.length; return { n, v: [num(n), n ? susd(suma(a.map(o => o[9])), 2) : '–', n ? susd(suma(a.map(o => o[9])) / n, 2) : '–', r.length ? sg(suma(r.map(o => o[8])) / r.length, 2) + ' R' : '–', n ? pc(a.filter(o => o[9] > 0).length / n * 100) : '–'] }; };
  const a = lado(-1), b = lado(1), nd = Math.round(dias);
  return {
    t: `${nombre ?? 'Toda la cuenta'}, ${nd} ${nd === 1 ? 'día' : 'días'} a cada lado`, f: ['Operaciones', 'Resultado', 'Media por operación', 'Media en R', 'Aciertos'].map((n, i) => ({ n, a: a.v[i], b: b.v[i] })),
    nota: Math.min(a.n, b.n) < POCAS ? `Con menos de ${POCAS} operaciones a cada lado, la diferencia puede ser suerte.` : 'Mira la media en R: no depende del lote. Aun así, el mercado también cambia de un periodo a otro.',
  };
}

registrar('Diario', `${tBar('{{tit}}', 'Aquí queda por qué cambiaste algo y cuándo.')}
<div class="fi" style="flex:1"><div class="co" style="flex:3 1 520px"><section class="p" aria-label="Resultado con los cambios marcados">${tH('Resultado y cambios')}<usa que="Grafico" g="{{g}}"></usa></section>
<section class="p" style="flex:1" aria-label="Cambios">${tH('Cambios', tSeg('fil', 'Tipo de cambio'))}<si v="{{vacio}}"><p class="m" style="margin:0">No hay ningún cambio de este tipo.</p></si>
<cada en="{{filas}}" como="e"><div class="li" style="display:grid;grid-template-columns:24px minmax(0,1fr);gap:0 12px;padding:11px 0"><span style="width:22px;height:22px;display:grid;place-items:center;font-weight:600;background:{{e.nf}};color:{{e.nc}}">{{e.n}}</span><div style="min-width:0"><div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 12px"><b style="font-weight:600;font-size:14px">{{e.titulo}}</b><span class="m">{{e.k}}</span><span class="m nu" style="margin-left:auto">{{e.f}}</span></div>
<si v="{{e.motivo}}"><p style="margin:3px 0 0;max-width:90ch;overflow-wrap:anywhere">{{e.motivo}}</p></si>
<si v="{{e.falta}}"><div style="margin-top:6px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;color:var(--av)"><span style="flex:1 1 220px">{{e.pide}}</span><si v="{{guarda}}"><input type="text" style="flex:1 1 180px" placeholder="Motivo, si quieres" aria-label="Motivo" value="{{e.texto}}" onInput="{{e.escribe}}"><span style="display:flex;gap:8px"><button class="sb" onClick="{{e.yo}}" style="background:var(--son);color:var(--ink)">Fui yo</button><button class="sb" onClick="{{e.robot}}" style="background:var(--son);color:var(--ink)">Fue el robot</button></span></si></div></si>
<si v="{{e.cmp}}"><div style="max-width:560px;margin:8px 0 4px"><table><thead><tr><th scope="col">{{e.cmp.t}}</th><th scope="col" class="n">Antes</th><th scope="col" class="n">Después</th></tr></thead><tbody><cada en="{{e.cmp.f}}" como="k"><tr><th scope="row">{{k.n}}</th><td class="n m">{{k.a}}</td><td class="n b">{{k.b}}</td></tr></cada></tbody></table><p class="nt">{{e.cmp.nota}}</p></div></si>
<div style="display:flex;flex-wrap:wrap;gap:0 18px"><button class="lk bl" onClick="{{e.comparar}}" aria-expanded="{{e.con}}">{{e.ct}}</button><si v="{{e.borrar}}"><button class="lk bl" style="font-weight:400;color:var(--mut)" onClick="{{e.borrar}}">{{e.bt}}</button></si></div></div></div></cada></section></div>
<section class="p" style="flex:1 1 310px;display:flex;flex-direction:column;gap:14px" aria-label="Apuntar un cambio"><h2 style="line-height:30px">Apuntar un cambio</h2><div style="margin:-6px -6px 0">${tSeg('tip', 'Qué has hecho')}</div>
<si v="{{pideE}}"><label class="m" style="display:grid;gap:5px">Estrategia<select value="{{es}}" onChange="{{setE}}" style="width:100%"><cada en="{{lista}}" como="o"><option value="{{o.id}}">{{o.nombre}}</option></cada></select></label></si>
<label class="m" style="display:grid;gap:5px">Motivo<textarea value="{{mo}}" onInput="{{setM}}" rows="5" maxlength="1000" placeholder="Por qué lo has cambiado"></textarea></label>
<button class="bt" onClick="{{add}}" aria-disabled="{{ad}}" style="min-height:38px;border:0;border-radius:6px;background:{{bb}};color:{{bc}};font:600 13px/1 var(--f);cursor:pointer">{{bg}}</button>
<si v="{{mal}}"><p role="alert" style="margin:0;color:var(--neg)">{{mal}}</p></si>
<p class="m" style="margin:0">Se guarda con la fecha y la hora de ahora, en hora del servidor. Si apuntas que apagas una estrategia, el panel te avisará si vuelve a operar. Escribir aquí no cambia nada en MT5.</p></section></div>`, class extends Componente {
  valores() {
    const d = app.d, S = this.state, f = S.f ?? 'todos', tp = S.tp ?? 'off', es = S.es ?? d.estrategias[0].id, mo = S.mo ?? '', textos = S.textos ?? {}, E = d.cambios, pend = E.filter(e => e.falta).length;
    const enviar = async (orden, limpia = {}) => { try { await mandar(orden); this.setState({ ...limpia, mal: null }); } catch (e) { this.setState({ mal: 'No se ha guardado. ' + e.message }); } };
    const v = curva(d), lo = Math.min(...v), hi = Math.max(...v), m = (hi - lo || 10) * .08, a = lo - m, b = hi + m * 2.5, xs = ['inicio', ...d.dias.map(x => fd(x[0]))], marks = marcasDe(d), ok = !DEMO && mo.trim().length > 2;
    return {
      guarda: !DEMO, bg: DEMO ? 'En la demo no se guarda' : 'Guardar en el diario', tit: pend ? pend === 1 ? 'Hay un cambio sin explicar' : `Hay ${pend} cambios sin explicar` : 'Todos los cambios están explicados',
      g: { alt: 'Resultado de la cuenta con los cambios marcados', h: '250px', lines: [{ d: linea(v, a, b), c: 'var(--c1)', w: 2.5 }], yt: ejeY(a, b, x => num(x), 4), xt: ejeX(xs, 6), marks, tips: xs.map((t, i) => ({ t, f: [{ c: 'var(--c1)', n: 'resultado', v: susd(v[i], 2) }, ...marks.filter(k => k.i + 1 === i).flatMap(k => k.L.map(e => ({ c: k.c, n: e.titulo, v: 'Cambio ' + e.n })))] })) },
      fil: seg([['todos', 'Todos'], ['falta', 'Sin explicar'], ['off', 'Apagadas'], ['lote', 'Lotes'], ['cierre', 'Cierres']], f, x => this.setState({ f: x })),
      filas: E.filter(e => f === 'todos' || (f === 'falta' ? e.falta : e.tipo === f)).reverse().map(e => ({
        ...e, f: fh(e.fecha), k: TIPO[e.tipo] + (e.quien ? '. ' + e.quien : ''), nf: e.falta ? 'var(--avf)' : 'var(--acf)', nc: e.falta ? 'var(--av)' : 'var(--ac)', comparar: () => this.setState({ cmp: S.cmp === e.id ? null : e.id }), con: S.cmp === e.id ? 'true' : 'false', ct: S.cmp === e.id ? 'Cerrar la comparación' : 'Comparar antes y después', cmp: S.cmp === e.id ? comparar(d, e) : null, pide: PIDE[e.clase], texto: textos[e.id] ?? '', escribe: x => this.setState({ textos: { ...textos, [e.id]: x.target.value } }),
        yo: () => enviar({ accion: 'explicar', id: e.id, quien: 'yo', motivo: textos[e.id] ?? '' }), robot: () => enviar({ accion: 'explicar', id: e.id, quien: 'robot', motivo: textos[e.id] ?? '' }),
        borrar: DEMO || e.tipo === 'det' || e.tipo === 'alta' ? null : () => S.borra === e.id ? enviar({ accion: 'borrar', id: e.id }, { borra: null }) : this.setState({ borra: e.id }), bt: S.borra === e.id ? 'Pulsa otra vez para borrarla' : 'Borrar',
      })), vacio: !E.some(e => f === 'todos' || (f === 'falta' ? e.falta : e.tipo === f)),
      tip: seg([['off', 'Apagar'], ['on', 'Encender'], ['lote', 'Lote'], ['cierre', 'Cerrar'], ['nota', 'Nota']], tp, x => this.setState({ tp: x })), pideE: tp !== 'nota', es, lista: d.estrategias, setE: x => this.setState({ es: x.target.value }), mo, setM: x => this.setState({ mo: x.target.value }),
      bb: ok ? 'var(--ac)' : 'var(--line)', bc: ok ? 'var(--bg)' : 'var(--mut)', ad: ok ? 'false' : 'true', mal: S.mal, add: () => ok && enviar({ accion: 'apuntar', tipo: tp, estrategia: es, motivo: mo }, { mo: '', f: 'todos' }),
    };
  }
});
