import { Componente, registrar } from '../motor.js';
import { DEMO, app, pedir, usd, sg, num, pc, fd, suma, linea, ejeY, ejeX, enviar, hoyPesos, marca, VER, IC, tIcono, tChip, tLey, tBar, tH } from '../base.js';
import { simular, unAnio } from '../simulacion.js';

const N = 3000, VENTAJA = .5;
const GRUPOS = [['¿Es suerte?', ['muestra', 'suerte', 'azar', 'permutacion']], ['Si la castigas', ['costes', 'mejores', 'años', 'fuera', 'lotes']], ['En tu cartera', ['cartera', 'cabe']]];
const TITULO = {
  muestra: 'Número de operaciones', suerte: 'Ventaja frente a la suerte', azar: 'Control de entradas al azar', permutacion: 'Mercados falsos', costes: 'Costes un 50 % más altos', mejores: 'Sin sus mejores operaciones',
  años: 'Año por año', fuera: 'Fuera de lo ajustado', lotes: 'Lote después de perder', cartera: 'Probabilidad de aprobar', cabe: 'Tamaño en tu cuenta',
};
const R = { pasa: marca('Superada', 'ok', 'pos', 'posf'), duda: marca('En duda', 'av', 'av', 'avf'), falla: marca('No superada', 'no', 'neg', 'negf'), no: marca('No hecha', 'na', 'mut', 'line') };
const campo = (t, dentro, ayuda = '') => `<label class="m" style="display:grid;gap:5px">${t}${dentro}${ayuda && `<span style="line-height:1.35">${ayuda}</span>`}</label>`;
const entrada = (id, tipo, mas = '') => `<input type="${tipo}" value="{{o.${id}}}" onInput="{{pon.${id}}}" style="width:100%" ${mas}>`;
const fila = `<button class="f li" onClick="{{x.go}}" aria-pressed="{{x.on}}" style="display:grid;grid-template-columns:18px minmax(0,1fr) auto;gap:8px;align-items:center;width:calc(100% + 16px);min-height:46px;margin:0 -8px;padding:4px 8px;border:0;border-top:1px solid var(--line);background:{{x.bg}};color:inherit;font:inherit;text-align:left;cursor:pointer"><span style="color:{{x.V.c}};display:grid">${tIcono('x.V.ic')}</span><span style="min-width:0"><span class="b" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">{{x.nombre}}</span><span class="m">{{x.sub}}</span></span><span class="b" style="color:{{x.V.c}}">{{x.V.t}}</span></button>`;

registrar('Laboratorio', `${tBar('Laboratorio', 'Aquí se pone a prueba cada estrategia antes de meterla en la cartera.', DEMO ? '<span class="m" style="margin-left:auto">Probar un backtest nuevo solo funciona en el panel instalado.</span>' : '<button class="sb" onClick="{{nueva}}" style="background:var(--son);color:var(--ink);margin-left:auto">Probar un backtest</button>')}
<si v="{{mal}}"><p role="alert" class="p" style="margin:0;color:var(--neg)">{{mal}}</p></si>
<si v="{{espera}}"><p role="status" class="p m" style="margin:0">{{espera}}</p></si>
<si v="{{listo}}"><div class="fi" style="flex:1"><div class="co" style="flex:1 1 280px"><section class="p" style="flex:1" aria-label="Estrategias probadas">${tH('Probadas')}<cada en="{{hechas}}" como="x">${fila}</cada><si v="{{ninguna}}"><p class="m" style="margin:0">Todavía ninguna.</p></si>
<si v="{{pend}}"><h2 style="margin:20px 0 6px">De tu cartera, sin probar</h2><p class="m" style="margin:0 0 8px">Ya tienen su informe importado: no hay que subir nada.</p><cada en="{{pend}}" como="x">${fila}</cada><button class="caja f" onClick="{{todas}}" style="margin-top:12px">Probar todas</button><p class="nt">Después di en cada una cuántas variantes probaste. Sin ese dato se le exige más.</p></si></section></div>
<si v="{{f}}"><div class="co pri" style="flex:3 1 540px"><section class="p" style="padding:16px 14px"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px"><h1 style="font-size:30px;line-height:1.1">{{f.nombre}}</h1>${tChip('f.V')}<span class="m">{{f.que}}</span></div><p style="margin:8px 0 0;font-size:14px;max-width:90ch">{{f.frase}}</p><si v="{{f.sinhacer}}"><p class="m" style="margin:4px 0 0;max-width:90ch">{{f.sinhacer}}</p></si></section>
<cada en="{{f.grupos}}" como="g"><section class="p" style="flex:{{g.x}}" aria-label="{{g.t}}"><h2 style="line-height:30px">{{g.t}}</h2><cada en="{{g.p}}" como="p"><div class="li" style="display:grid;grid-template-columns:18px minmax(0,1fr);gap:2px 10px"><span title="{{p.V.t}}" style="color:{{p.V.c}};padding-top:2px">${tIcono('p.V.ic')}</span><div><div class="ln" style="flex-wrap:wrap"><b class="b" style="font-size:14px">{{p.t}}</b><span class="nu b" style="color:{{p.V.c}}">{{p.valor}}</span></div><p class="m" style="margin:2px 0 0;max-width:86ch">{{p.texto}}</p></div></div></cada></section></cada></div>
<div class="co" style="flex:1.4 1 340px"><section class="p" aria-label="Curva del backtest">${tH('Su backtest', tLey(['--ac', 'tal cual'], ['--c2', 'con más costes']))}<usa que="Grafico" g="{{f.g}}"></usa></section>
<section class="p" aria-label="Efecto en la cartera">${tH('Tu cartera en un año')}<si v="{{f.met}}"><table><thead><tr><th scope="col"><br></th><th scope="col" class="n">Sin ella</th><th scope="col" class="n">Con ella</th></tr></thead><tbody><cada en="{{f.met}}" como="m"><tr><th scope="row">{{m.n}}</th><td class="n m">{{m.a}}</td><td class="n md">{{m.b}}</td></tr></cada></tbody></table></si><p class="nt">{{f.cnota}}</p></section>
<section class="p" aria-label="Cifras del backtest">${tH('Cifras')}<cada en="{{f.cifras}}" como="k"><div class="li ln"><span class="m">{{k.n}}</span><span class="nu b">{{k.v}}</span></div></cada></section>
<section class="p" style="flex:1" aria-label="Año por año">${tH('Año por año', '<span class="m">en {{f.u}}</span>')}<cada en="{{f.anos}}" como="b"><div style="display:grid;grid-template-columns:44px minmax(0,1fr) 60px;gap:10px;align-items:center;min-height:30px;border-top:1px solid var(--line)"><span class="nu">{{b.n}}</span><span style="position:relative;height:10px"><span style="position:absolute;top:0;bottom:0;left:{{b.x}};width:{{b.w}};background:{{b.c}}"></span></span><span class="n">{{b.v}}</span></div></cada>
<si v="{{f.guarda}}"><div style="display:flex;flex-wrap:wrap;gap:0 20px;margin-top:14px"><button class="lk bl" onClick="{{f.repetir}}">Cambiar los datos y repetir</button><button class="lk bl" style="font-weight:400;color:var(--mut)" onClick="{{f.borrar}}">{{f.bt}}</button></div></si></section></div></si>
<si v="{{form}}"><section class="p pri" style="flex:3 1 540px" aria-label="{{form.t}}">${tH('{{form.t}}')}<div style="display:grid;gap:16px;max-width:560px">
<si v="{{form.sube}}">${campo('Informe del probador de MT5', '<input type="file" accept=".html,.htm,.gz" onChange="{{archivo}}" style="width:100%;padding:6px 8px">', 'En el probador, pestaña Backtest: botón derecho, Informe, HTML. Se queda en este PC.')}${campo('Nombre de la estrategia', entrada('nombre', 'text', 'maxlength="60"'))}</si>
${campo('Variantes que probaste antes de quedarte con esta', entrada('variantes', 'number', 'min="1" step="1"'), 'Cuenta cada combinación de parámetros. Cuantas más, más se le exige. Si no lo sabes, déjalo en blanco.')}
<si v="{{registro}}">${campo('O cuéntalas de tu registro de pruebas', '<select onChange="{{linea}}" value="{{o.linea}}" style="width:100%"><cada en="{{registro}}" como="r"><option value="{{r.v}}">{{r.t}}</option></cada></select>')}</si>
${campo('Último día que usaste para ajustarla, si lo sabes', entrada('ajustada', 'date'), 'Lo de después sirve para ver si gana con datos que no conocía.')}
<si v="{{form.tamano}}"><div style="display:flex;flex-wrap:wrap;gap:12px"><div style="flex:2 1 220px">${campo('Tamaño con el que entraría', '<select value="{{o.modo}}" onChange="{{pon.modo}}" style="width:100%"><option value="riesgo">Un riesgo fijo por operación</option><option value="lote">Un lote fijo</option><option value="informe">El lote del informe, a escala</option></select>')}</div><si v="{{form.valor}}"><div style="flex:1 1 130px">${campo('{{form.valor}}', entrada('valor', 'text', 'inputmode="decimal"'))}</div></si></div></si>
<div><h2>Si ya hiciste los controles en Python</h2><p class="m" style="margin:3px 0 10px">Un informe no trae las reglas de la estrategia, así que el panel no puede hacerlos. Si los dejas en blanco, salen como no hechos.</p><div style="display:flex;flex-wrap:wrap;gap:12px"><div style="flex:1 1 180px">${campo('p del control al azar', entrada('p_azar', 'text', 'inputmode="decimal" placeholder="0,03"'))}</div><div style="flex:1 1 180px">${campo('p de la permutación (MCPT)', entrada('p_mcpt', 'text', 'inputmode="decimal" placeholder="0,01"'))}</div></div></div>
<button class="bt" onClick="{{hacer}}" aria-disabled="{{form.no}}" style="min-height:40px;border:0;border-radius:6px;background:{{form.bb}};color:{{form.bc}};font:600 13px/1 var(--f);cursor:pointer">{{form.b}}</button></div></section></si></div></si>`, class extends Componente {
  async pedir(espera, funcion) {
    this.setState({ espera, mal: null });
    try { await funcion(); this.setState({ espera: null }); } catch (e) { this.setState({ espera: null, mal: e.message }); }
  }

  async cargar() {
    const r = await pedir('laboratorio'), j = await r.json();
    if (!r.ok) throw Error(j.error);
    this.lab = j;
  }

  // la cartera de hoy sin la estrategia y con ella
  comparar(f) {
    const d = app.d, mia = d.estrategias.find(e => e.id === f.estrategia || e.nombre.toLowerCase() === f.nombre.toLowerCase()), id = f.serie?.id ?? f.estrategia;
    const sim = f.serie ? { ...app.sim, series: [...app.sim.series, f.serie] } : app.sim, sin = { ...hoyPesos(), ...(mia ? { [mia.id]: 0 } : {}) };
    if (!sim.series.some(s => s.id === id) || !Object.values(sin).some(v => v > 0)) return null;
    return { sim, sin, con: { ...sin, [id]: 1 }, id, clave: JSON.stringify([sin, sim.dias, d.cuenta.hora.slice(0, 10), d.cuenta.fase, f.fecha]) };
  }

  async medir(f) {
    const x = this.comparar(f), c = app.d.cuenta;
    if (DEMO || !x || f.cartera?.clave === x.clave) return;
    await new Promise(r => setTimeout(r, 30));          // deja pintar el aviso de espera antes de calcular
    const S = p => simular(x.sim, c, p, { ventaja: VENTAJA, n: N, plazo: 252 }), a = S(x.sin), b = S(x.con), mes = p => unAnio(x.sim, c, p, VENTAJA, 1).mes;
    await enviar('laboratorio', { accion: 'cartera', id: f.id, clave: x.clave, cartera: { aprueba: [a.aprueba, b.aprueba], pierde: [a.quema, b.quema], mes: [mes(x.sin), mes(x.con)] } });
  }

  async alDia(ids) {
    await this.cargar();
    for (const f of this.lab.fichas) if (!ids || ids.includes(f.id)) await this.medir(f);
    await this.cargar();
    await app.recargar();
  }

  valores() {
    const S = this.state, L = this.lab;
    if (!L) {
      if (!this.pide) { this.pide = true; setTimeout(() => this.pedir('Leyendo las fichas…', async () => { await this.cargar(); await this.alDia([(this.lab.fichas[0] ?? {}).id]); })); }
      return { mal: S.mal, espera: S.espera };
    }
    const ver = S.form ? null : L.fichas.find(f => f.id === S.sel) ?? L.fichas[0], o = { nombre: '', variantes: '', linea: '', ajustada: '', modo: 'riesgo', valor: num(app.d.cuenta.riesgo_base, 2), p_azar: '', p_mcpt: '', ...S.o };
    const abrir = f => { this.setState({ sel: f.id, form: null, borra: null }); const x = this.comparar(f); if (x && f.cartera?.clave !== x.clave) this.pedir('Midiéndola con tu cartera de hoy…', () => this.alDia([f.id])); };
    const form = S.form ?? (ver ? null : { modo: 'subir' }), sube = form?.modo === 'subir', falta = sube && !(S.archivo && o.nombre.trim());
    const r = {
      listo: true, mal: S.mal, espera: S.espera, nueva: () => this.setState({ form: { modo: 'subir' }, o: {}, archivo: null, mal: null }),
      hechas: L.fichas.map(f => ({ ...f, V: VER[f.veredicto], sub: `${num(f.datos.n)} ops., el ${fd(f.fecha)}`, on: f === ver ? 'true' : 'false', bg: f === ver ? 'var(--acf)' : 'transparent', go: () => abrir(f) })), ninguna: !L.fichas.length,
      pend: !DEMO && L.pendientes.length ? L.pendientes.map(e => { const on = form?.id === e.id; return { ...e, V: marca('Sin probar', 'na', 'mut', 'line'), sub: e.activa ? 'operando ahora' : e.pendiente ? 'pendiente de activar' : 'apagada', on: on ? 'true' : 'false', bg: on ? 'var(--acf)' : 'transparent', go: () => this.setState({ form: { modo: 'evaluar', id: e.id, nombre: e.nombre }, o: {}, mal: null }) }; }) : null,
      todas: () => this.pedir('Probando todas. Puede tardar un minuto…', async () => { for (const e of L.pendientes) await enviar('laboratorio', { accion: 'evaluar', estrategia: e.id }); await this.alDia(); this.setState({ form: null }); }),
      o, pon: Object.fromEntries(Object.keys(o).map(k => [k, e => this.setState({ o: { ...o, [k]: e.target.value, ...(k === 'modo' ? { valor: e.target.value === 'lote' ? '0,01' : num(app.d.cuenta.riesgo_base, 2) } : k === 'variantes' ? { linea: '' } : {}) } })])),
      archivo: e => { const a = e.target.files[0]; this.setState({ archivo: a, o: { ...o, nombre: o.nombre || (a?.name ?? '').replace(/\.(html?|gz)/gi, '') } }); },
      registro: L.registro.length ? [{ v: '', t: 'Elige una línea' }, ...L.registro.map(([v, n]) => ({ v, t: `${v}, ${n} ${n === 1 ? 'prueba' : 'pruebas'}` }))] : null,
      linea: e => { const l = L.registro.find(x => x[0] === e.target.value); this.setState({ o: { ...o, linea: e.target.value, variantes: l ? String(l[1]) : o.variantes } }); },
      hacer: () => {
        if (falta) return;
        const op = { variantes: o.variantes, ajustada: o.ajustada, modo: o.modo, valor: o.valor, p_azar: o.p_azar, p_mcpt: o.p_mcpt };
        this.pedir('Leyendo el informe y haciendo las pruebas. Con miles de operaciones tarda unos segundos…', async () => {
          let id;
          if (sube) {
            const r = await fetch('/api/informe?' + new URLSearchParams({ ...op, nombre: o.nombre }), { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: S.archivo }), j = await r.json();
            if (!r.ok) throw Error(j.error);
            id = j.id;
          } else id = (await enviar('laboratorio', form.modo === 'evaluar' ? { accion: 'evaluar', estrategia: form.id, ...op } : { accion: 'repetir', id: form.id, ...op })).id;
          await this.alDia([id]);
          this.setState({ sel: id, form: null, o: {}, archivo: null });
        });
      },
    };
    if (form) r.form = { t: sube ? 'Probar un backtest' : `Probar ${form.nombre}`, sube, tamano: sube || form.subida, valor: o.modo === 'riesgo' ? 'Riesgo, en %' : o.modo === 'lote' ? 'Lotes' : null, no: falta ? 'true' : 'false', bb: falta ? 'var(--line)' : 'var(--ac)', bc: falta ? 'var(--mut)' : 'var(--bg)', b: falta ? 'Elige el informe y ponle nombre' : 'Hacer las pruebas' };
    if (ver) r.f = this.ficha(ver, S);
    return r;
  }

  ficha(f, S) {
    const D = f.datos, u = D.unidad, P = Object.fromEntries(f.pruebas.map(p => [p.id, p])), op = f.opciones, c = f.cartera, x = this.comparar(f), sin = f.pruebas.filter(p => p.r === 'no').map(p => TITULO[p.id].toLowerCase());
    const dos = f.pruebas.filter(p => p.r === 'pasa').map(p => TITULO[p.id].toLowerCase()), v = D.curva, y1 = v.map(q => q[1]), y2 = v.map(q => q[2]), lo0 = Math.min(...y1, ...y2), hi0 = Math.max(...y1, ...y2), m = (hi0 - lo0 || 1) * .05, lo = lo0 - m, hi = hi0 + m;
    const V = D.años.map(a => a[1]), mx = Math.max(...V.map(Math.abs), .01), hayNeg = V.some(q => q < 0), z = hayNeg ? 50 : 0, k = (100 - z) / mx, motivo = f.motivo && f.motivo[0].toUpperCase() + f.motivo.slice(1);
    const frase = { entra: `Supera ${dos.length} pruebas y no falla ninguna.` + (motivo ? ` Lo único a vigilar: ${f.motivo}.` : ''), duda: motivo + '.', fuera: motivo + '.', medir: motivo + '.' }[f.veredicto];
    const de = app.sim.dias[0], tarde = f.serie && D.desde.slice(0, 10) > de && (new Date(D.desde) - new Date(de)) / 864e5 > 90;
    return {
      ...f, guarda: !DEMO, V: VER[f.veredicto], u, frase, sinhacer: sin.length ? `Sin hacer, y por eso no cuentan como superadas: ${sin.join(', ')}.` : '', que: `${D.simbolos.join(', ')}, de ${fd(D.desde)} ${D.desde.slice(0, 4)} a ${fd(D.hasta)} ${D.hasta.slice(0, 4)}`,
      grupos: GRUPOS.map(([t, ids]) => ({ t, p: ids.filter(i => P[i]).map(i => ({ ...P[i], t: TITULO[i], V: R[P[i].r], texto: P[i].texto })) })).filter(g => g.p.length).map((g, i, a) => ({ ...g, x: i === a.length - 1 ? '1 1 auto' : 'none' })),
      g: { alt: 'Resultado acumulado del backtest, tal cual y con más costes', h: '230px', lines: [{ d: linea(y2, lo, hi), c: 'var(--c2)', w: 1.5 }, { d: linea(y1, lo, hi), c: 'var(--ac)', w: 2 }], yt: ejeY(lo, hi, q => num(q, hi - lo < 8 ? 1 : 0) + ' ' + u, 4), xt: ejeX(v.map(q => fd(q[0]).split(' ')[1] + ' ' + q[0].slice(0, 4)), 3), tips: v.map(q => ({ t: `${fd(q[0])} ${q[0].slice(0, 4)}`, f: [{ c: 'var(--ac)', n: 'tal cual', v: `${sg(q[1], 1) || '0'} ${u}` }, { c: 'var(--c2)', n: 'con más costes', v: `${sg(q[2], 1) || '0'} ${u}` }] })) },
      met: c ? [['Aprueba las dos fases', ...c.aprueba.map(q => pc(q))], ['Pierde la cuenta', ...c.pierde.map(q => pc(q, 1))], ['Ganancia media al mes', ...c.mes.map(q => usd(q))]].map(([n, a, b]) => ({ n, a, b })) : null,
      cnota: !x ? 'No se puede medir: su backtest no está importado o no hay más estrategias con las que compararla.' : (c ? `Medido el ${fd(c.fecha)}, guardando la mitad de la ventaja de cada backtest. ` : 'Se medirá en cuanto termine el cálculo. ') + this.junta(x) + (tarde ? ` El informe empieza en ${D.desde.slice(0, 4)}: antes cuenta como si no operase, así que su aportación sale algo baja.` : ''),
      cifras: [['Operaciones', num(D.n)], ['Media por operación', `${sg(D.media, 3) || '0'} ${u}`], ['Aciertos', pc(D.aciertos)], ['Profit factor', D.pf === null ? '–' : num(D.pf, 2)], ['Peor racha', `${num(D.caida, 1)} ${u}`], ['Variantes probadas', op.variantes ? num(op.variantes) : 'sin decir']].map(([n, q]) => ({ n, v: q })),
      anos: D.años.map(([n, q]) => ({ n, v: sg(q, 1) || '0', c: q < 0 ? 'var(--neg)' : 'var(--pos)', w: Math.abs(q) * k + '%', x: (q < 0 ? z + q * k : z) + '%' })),
      repetir: () => this.setState({ form: { modo: 'repetir', id: f.id, nombre: f.nombre, subida: !f.estrategia }, o: Object.fromEntries(Object.entries({ variantes: op.variantes, ajustada: op.ajustada, p_azar: op.p_azar, p_mcpt: op.p_mcpt, modo: op.tamano.modo, valor: op.tamano.valor }).filter(e => e[1] !== null && e[1] !== undefined).map(([a, b]) => [a, a === 'ajustada' ? b : String(b).replace('.', ',')])) }),
      borrar: () => S.borra === f.id ? this.pedir('Borrando…', async () => { await enviar('laboratorio', { accion: 'borrar', id: f.id }); this.setState({ sel: null, borra: null }); await this.alDia([]); }) : this.setState({ borra: f.id }), bt: S.borra === f.id ? 'Pulsa otra vez para borrarla' : 'Borrar la ficha',
    };
  }

  // con cuál de las estrategias activas se mueve más
  junta({ sim, sin, id }) {
    const centrar = s => { const v = s.niveles[0], m = suma(v) / v.length; return v.map(x => x - m); }, A = centrar(sim.series.find(s => s.id === id)), largo = v => Math.sqrt(suma(v.map(x => x * x)));
    const c = sim.series.filter(s => sin[s.id] > 0).map(s => { const B = centrar(s); return [s.nombre, suma(A.map((x, i) => x * B[i])) / (largo(A) * largo(B) || 1)]; }).sort((a, b) => b[1] - a[1])[0];
    return c[1] < .2 ? 'No se mueve a la vez que ninguna de las que ya tienes.' : `Se mueve en parte con ${c[0]}: correlación ${num(c[1], 2)}.`;
  }
});
