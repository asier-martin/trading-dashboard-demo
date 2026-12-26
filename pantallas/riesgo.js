import { Componente, registrar } from '../motor.js';
import { app, usd, susd, num, pc, fd, suma, linea, ejeY, ejeX, consumo, curva, tBar, tH } from '../base.js';

registrar('Riesgo', `${tBar('{{titulo}}', '{{sub}}')}
<div class="fi"><section class="p" style="flex:1 1 300px" aria-label="Operaciones por mercado">${tH('Operaciones por mercado', '<span class="m">estrategias activas</span>')}<cada en="{{merc}}" como="m"><div style="display:grid;grid-template-columns:86px minmax(0,1fr) 36px;gap:10px;align-items:center;min-height:32px;border-top:1px solid var(--line)"><span>{{m.n}}</span><span style="height:10px"><span style="display:block;height:10px;width:{{m.w}};background:{{m.c}}"></span></span><span class="n">{{m.v}}</span></div></cada></section>
<section class="p" style="flex:2.2 1 480px" aria-label="Caída desde máximos">${tH('Caída desde el máximo de la cuenta', '<span class="m">la peor, {{peorc}}, con el saldo al cierre de cada día</span>')}<usa que="Grafico" g="{{gDD}}"></usa></section>
<section class="p" style="flex:1.1 1 310px" aria-label="Riesgo abierto">${tH('Si saltan todos los stops ahora')}<div class="nu gr">{{peor}}</div><p class="m" style="margin:4px 0 12px">{{peort}}</p><div class="li" style="padding:11px 0"><div class="ln" style="margin-bottom:9px"><span class="b">Riesgo abierto</span><span class="nu" style="font-weight:600">{{abv}}</span></div><usa que="Regla" r="{{ab}}"></usa></div><p class="m" style="margin:4px 0 0">No cuenta las órdenes pendientes: MT5 no las envía al panel.</p></section></div>
<div class="fi" style="flex:1"><section class="p" style="flex:1.5 1 500px" aria-label="Correlación">${tH('Qué estrategias se mueven juntas', '<span class="m" style="display:flex;align-items:center;gap:8px">se compensan<span style="width:90px;height:8px;background:linear-gradient(90deg,var(--c1),var(--line),var(--c2))"></span>se mueven juntas</span>')}<div class="sx" tabindex="0" role="group" aria-label="Tabla de correlaciones"><div class="nu" style="{{rejilla}}"><span></span><cada en="{{cc}}" como="h"><span class="m" style="text-align:center;white-space:normal;line-height:1.2;align-self:end;padding-bottom:3px">{{h}}</span></cada>
<cada en="{{corr}}" como="x"><span title="{{x.tt}}" style="display:flex;align-items:center;justify-content:{{x.j}};height:30px;position:{{x.pos}};left:0;z-index:{{x.z}};background:{{x.bg}};overflow:hidden">{{x.t}}</span></cada></div></div><p class="nt">Correlación de los resultados diarios en el backtest desde {{desde}}. Cerca de 0 es lo bueno: cada una va a lo suyo.</p></section>
<section class="p" style="flex:1.2 1 420px" aria-label="Días buenos y malos">${tH('Cómo de malos son los días malos')}<p class="m" style="margin:0 0 8px">{{pd}}</p><usa que="Grafico" g="{{gH}}"></usa></section>
<section class="p" style="flex:1 1 300px" aria-label="Calculadora de lotes">${tH('Calculadora de lotes')}<div style="display:grid;grid-template-columns:1fr 1fr;gap:12px"><label class="m" style="display:grid;gap:5px">Mercado<select value="{{k.s}}" onChange="{{k.setS}}" style="width:100%"><cada en="{{k.lista}}" como="o"><option value="{{o.simbolo}}">{{o.simbolo}}</option></cada></select></label><label class="m" style="display:grid;gap:5px">Riesgo, en %<input type="text" inputmode="decimal" value="{{k.r}}" onInput="{{k.setR}}"></label><label class="m" style="display:grid;gap:5px">Precio de entrada<input type="text" inputmode="decimal" value="{{k.p}}" onInput="{{k.setP}}"></label><label class="m" style="display:grid;gap:5px">Stop<input type="text" inputmode="decimal" value="{{k.t}}" onInput="{{k.setT}}" placeholder="{{k.ej}}"></label></div>
<div aria-live="polite"><div class="nu gr" style="margin-top:14px">{{k.lote}}</div><p style="margin:2px 0 0;color:{{k.c}}">{{k.d}}</p></div><p class="nt">Sobre el equity de ahora, {{k.eq}}. Solo hace la cuenta: no abre nada en MT5.</p></section></div>`, class extends Componente {
  // lotes para arriesgar un % del equity con ese stop, redondeados como lo hace MT5
  lotes(d) {
    const S = this.state, C = d.contratos, s = S.ks ?? C.find(x => x.simbolo === 'USDJPY')?.simbolo ?? C[0]?.simbolo, x = C.find(q => q.simbolo === s), eq = d.cuenta.equity, leer = t => parseFloat(String(t).replace(',', '.')), txt = v => String(v).replace('.', ',');
    const r = S.kr ?? txt(d.cuenta.riesgo_base), p = S.kp ?? (x?.precio ? txt(x.precio) : ''), t = S.kt ?? '', R0 = leer(r), P = leer(p), T = leer(t), base = { lista: C, s, r, p, t, eq: usd(eq), ej: x?.precio ? txt(+(x.precio * .997).toPrecision(5)) : '', setS: e => this.setState({ ks: e.target.value, kp: null, kt: null }), setR: e => this.setState({ kr: e.target.value }), setP: e => this.setState({ kp: e.target.value }), setT: e => this.setState({ kt: e.target.value }) };
    const nada = (texto, c = 'var(--mut)') => ({ ...base, lote: '–', d: texto, c });
    if (t === '') return nada('Escribe el precio del stop y te digo el lote.');
    if (!(R0 > 0 && P > 0 && T > 0) || P === T) return nada('Revisa los números: tienen que ser mayores que cero, y el stop, distinto de la entrada.', 'var(--neg)');
    const uno = Math.abs(P - T) * (x.divisa ? x.valor / T : x.valor), ideal = eq * R0 / 100 / uno, lote = Math.max(Math.floor(ideal * 100 + 1e-6) / 100, .01), real = lote * uno, pasa = ideal < .01, de = pc(real / eq * 100, 2);
    return { ...base, lote: `${num(lote, 2)} lotes`, c: pasa ? 'var(--av)' : 'var(--mut)', d: pasa ? `Cuidado: el mínimo de MT5 es 0,01 lotes y con ese stop arriesgas ${usd(real, 2)}, un ${de} de la cuenta. Es ${num(real / (eq * R0 / 100), 1)} veces lo que querías.` : `Si salta el stop pierdes ${usd(real, 2)}, un ${de} de la cuenta, sin contar comisión ni deslizamiento.` };
  }

  valores() {
    const d = app.d, c = d.cuenta, cn = {}; const vivas = d.estrategias.filter(e => e.activa), ops = d.ops.filter(o => vivas.some(e => e.id === o[1])); ops.forEach(o => { cn[o[3]] = (cn[o[3]] ?? 0) + 1; });
    const M = Object.entries(cn).sort((a, b) => b[1] - a[1]), top = M[0] ?? ['', 1], juntas = vivas.filter(e => e.mercado === top[0] || ops.some(o => o[1] === e.id && o[3] === top[0]));
    let pico = c.inicial; const dd = curva(d).map(x => { const v = x + c.inicial; pico = Math.max(pico, v); return (v / pico - 1) * 100; }), lo = Math.min(-.5, ...dd) * 1.12, xs = ['inicio', ...d.dias.map(x => fd(x[0]))];

    const S = app.sim.series.filter(s => s.activa), V = S.map(s => { const v = s.niveles[0], m = suma(v) / v.length; return v.map(x => x - m); }), dev = V.map(v => Math.sqrt(suma(v.map(x => x * x))));
    const corr = []; S.forEach((a, i) => {
      corr.push({ t: a.nombre, bg: 'var(--pan)', j: 'flex-start', tt: a.nombre, pos: 'sticky', z: 1 });
      S.forEach((b, j) => {
        if (j >= i) { corr.push({ t: '', bg: j === i ? 'var(--hov)' : 'transparent', j: 'center', tt: '', pos: 'static', z: 0 }); return; }
        const r = suma(V[i].map((x, k) => x * V[j][k])) / (dev[i] * dev[j] || 1);
        corr.push({ t: num(r, 1), j: 'center', pos: 'static', z: 0, tt: `${a.nombre} y ${b.nombre}: ${num(r, 2)}`, bg: `color-mix(in srgb, ${r > 0 ? 'var(--c2)' : 'var(--c1)'} ${Math.round(Math.min(1, Math.abs(r) / .7) * 62)}%, var(--line))` });
      });
    });

    const dt = d.dias.filter(x => x[1]), val = dt.map(x => x[1]), rango = Math.max(...val, 0) - Math.min(...val, 0) || 100, st = [10, 20, 25, 50, 100, 200, 500, 1000].find(k => rango / k <= 14) ?? 2000;
    const a = Math.floor(Math.min(...val, 0) / st), nb = Math.floor(Math.max(...val, 0) / st) + 1 - a, B = Array(nb).fill(0), w = 100 / nb; val.forEach(v => B[Math.floor(v / st) - a]++);
    const mb = Math.max(...B) + 1, salto = Math.ceil(nb / 5), mi = Math.min(...val), malos = val.filter(v => v < 0).length;
    const alStop = d.posiciones.filter(p => p.al_stop !== null), n = d.posiciones.length;
    return {
      k: this.lotes(d),
      titulo: ops.length ? `${top[0]} concentra el ${pc(top[1] / ops.length * 100)} de las operaciones` : 'Todavía no hay operaciones',
      sub: juntas.length > 1 ? `Si ${top[0]} hace un movimiento brusco, afecta a ${juntas.length} estrategias a la vez: ${juntas.map(e => e.nombre).join(', ')}.` : 'Un movimiento brusco en ese mercado afectaría sobre todo a una estrategia.',
      merc: M.map(([m, v]) => ({ n: m, v, w: v / top[1] * 100 + '%', c: m === top[0] ? 'var(--ac)' : 'color-mix(in srgb, var(--mut) 45%, var(--pan))' })),
      peorc: pc(-Math.min(...dd), 1), gDD: { alt: 'Caída de la cuenta desde su máximo', h: '312px', lines: [{ d: linea(dd, lo, 0), c: 'var(--c1)', w: 2 }], yt: ejeY(lo, 0, v => num(v, 1) + ' %', 4), xt: ejeX(xs, 5), tips: xs.map((t, i) => ({ t, f: [{ c: 'var(--c1)', n: 'desde el máximo', v: num(dd[i], 2) + ' %' }] })) },
      desde: app.sim.dias[0].slice(0, 4), corr, cc: S.map(s => corto(s.nombre)), rejilla: `display:grid;grid-template-columns:128px repeat(${S.length},minmax(46px,1fr));gap:2px;min-width:${132 + S.length * 50}px`,
      peor: usd(-c.riesgo_abierto), peort: !n ? 'No hay posiciones abiertas.' : `Es lo que perderías respecto al saldo sumando ${n === 1 ? 'la posición abierta' : `las ${n} posiciones abiertas`}.` + (alStop.length < n ? ` ${n - alStop.length === 1 ? 'Una no tiene' : n - alStop.length + ' no tienen'} stop y no se puede contar.` : ''),
      abv: `${pc(c.riesgo_abierto / c.inicial * 100, 2)} de ${pc(c.riesgo_max / c.inicial * 100, 1)}`, ab: consumo(c.riesgo_abierto, c.riesgo_max, '0 %', 'Tope ' + pc(c.riesgo_max / c.inicial * 100, 1)),
      pd: dt.length ? `${dt.length} días con operaciones cerradas, ${malos} de ellos en pérdidas. El peor fue el ${fd(dt[val.indexOf(mi)][0])}, con ${susd(mi)}.` : 'Todavía no hay días con operaciones cerradas.',
      gH: {
        alt: 'Número de días por tramo de resultado', h: '226px', centro: true, bars: B.map((b, i) => ({ x: `calc(${i * w}% + 2px)`, w: `calc(${w}% - 4px)`, y: 100 - b / mb * 100 + '%', h: b / mb * 100 + '%', c: a + i < 0 ? 'var(--neg)' : 'var(--pos)' })), yt: ejeY(0, mb, v => num(v), 4),
        xt: Array.from({ length: nb + 1 }, (_, i) => i).filter(i => (i + a) % salto === 0).map(i => ({ x: i * w + '%', t: i + a ? susd((i + a) * st) : '0', tr: i === 0 ? 'none' : i === nb ? 'translateX(-100%)' : 'translateX(-50%)' })),
        tips: B.map((b, i) => ({ t: `de ${num((i + a) * st)} a ${num((i + a + 1) * st)} $`, f: [{ c: '#fff', n: b === 1 ? 'día' : 'días', v: '' + b }] })),
      },
    };
  }
});
// nombres para las cabeceras estrechas: palabras cortas y un corte permitido en nombres como «MiRobot»
const corto = n => n.replace(/^The /, '').split(' ').slice(0, 2).map(p => p.replace(/([a-z])([A-Z])/g, '$1\u200b$2')).map(p => p.length > 7 && !p.includes('\u200b') ? p.slice(0, 5) + '.' : p).join(' ');
