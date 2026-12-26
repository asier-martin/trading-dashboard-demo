import { Componente, registrar } from '../motor.js';
import { app, usd, susd, sg, pc, linea, zona, ejeY, ejeX, seg, hoyPesos, tSeg, tLey, tBar, tH } from '../base.js';
import { simular, unAnio } from '../simulacion.js';

const N = 1500, R = Math.round, diez = v => usd(R(v / 10) * 10), pt = n => Math.abs(n) + (Math.abs(n) === 1 ? ' punto' : ' puntos');

registrar('Carteras', `${tBar('Prueba un cambio antes de hacerlo', 'Compara con la cartera de hoy. Aquí nada toca tus robots.', '<span style="display:inline-flex;flex-wrap:wrap;align-items:center;gap:4px 8px"><span class="m">Ventaja que se conserva</span>' + tSeg('edge', 'Ventaja conservada') + '</span>')}
<div class="fi" style="flex:1"><section class="p" style="flex:1.25 1 400px" aria-label="Estrategias de la prueba">${tH('Estrategias de la prueba', '<button class="lk bl" onClick="{{reset}}">Volver a la cartera de hoy</button>')}
<cada en="{{filas}}" como="e"><div class="fd" style="display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,.9fr);align-items:center;gap:12px;min-height:50px;border-top:1px solid var(--line)"><span style="min-width:0"><span class="b" style="display:block;color:{{e.co}}">{{e.n}}</span><span class="m" style="display:block;line-height:1.25">{{e.m}}</span></span>
<span style="display:flex;align-items:center;border-radius:6px;background:{{e.bg}}"><button class="pg" onClick="{{e.menos}}" aria-label="Bajar {{e.n}}" style="width:32px;height:32px;border:0;background:transparent;color:inherit;font:400 18px/1 var(--f);cursor:pointer">−</button><span class="nu" style="width:48px;text-align:center;font-weight:600">{{e.w}}</span><button class="pg" onClick="{{e.mas}}" aria-label="Subir {{e.n}}" style="width:32px;height:32px;border:0;background:transparent;color:inherit;font:400 18px/1 var(--f);cursor:pointer">+</button></span>
<span style="text-align:right;color:{{e.dc}}">{{e.d}}</span></div></cada><p class="nt">«Sin ella» dice cuántos puntos cambia la probabilidad de cobrar en un año si quitas esa estrategia. Menos de 2 puntos es ruido de la simulación. {{sinbt}}</p></section>
<section class="p" style="flex:1.1 1 340px" aria-label="Comparación" aria-live="polite"><div style="font:600 24px/1.2 var(--fd);text-wrap:balance;margin-top:4px">{{ver}}</div><p class="m" style="margin:6px 0 16px;min-height:54px">{{ver2}}</p><table><thead><tr><th scope="col">En un año</th><th scope="col" class="n">Hoy</th><th scope="col" class="n">Prueba</th></tr></thead><tbody><cada en="{{met}}" como="m"><tr><th scope="row" style="padding:12px 0">{{m.n}}</th><td class="n m">{{m.a}}</td><td class="n md" style="color:{{m.c}}">{{m.b}}</td></tr></cada></tbody></table></section>
<section class="p" style="flex:1.7 1 460px" aria-label="Evolución esperada">${tH('Ganancia esperada en un año', tLey(['--ac', 'prueba'], ['--mut', 'hoy'], ['banda', '9 de cada 10 años']))}<usa que="Grafico" g="{{gE}}"></usa><p class="m" style="margin:0">Sin contar límites ni cobros, solo lo que ganan o pierden las estrategias.</p></section></div>`, class extends Componente {
  valores() {
    const d = app.d, c = d.cuenta, ed = this.state.e ?? 50, clave = [c.equity, c.fase].join();
    if (this.sim !== app.sim || this.k !== clave) { this.sim = app.sim; this.k = clave; this.hechas = {}; }
    const B = hoyPesos(), w = { ...B, ...this.state.w }, vacia = !Object.values(w).some(v => v > 0), igual = Object.keys(B).every(k => B[k] === w[k]);
    const S = p => this.hechas[ed + JSON.stringify(p)] ??= simular(app.sim, c, p, { ventaja: ed / 100, n: N, plazo: 252, cobrar: true }), A = p => this.hechas['a' + ed + JSON.stringify(p)] ??= unAnio(app.sim, c, p, ed / 100);
    const a = S(B), b = vacia ? a : S(w), ya = A(B), yb = vacia ? ya : A(w), pa = R(a.cobros[0].p), pb = R(b.cobros[0].p), dp = pb - pa, dl = R(b.pierde) - R(a.pierde);
    const poner = (id, v) => this.setState({ w: { ...w, [id]: Math.max(0, Math.min(2, v)) } });
    const mejor = (x, y, mas, u) => igual || Math.abs(x - y) < u ? 'var(--ink)' : (y > x) === mas ? 'var(--pos)' : 'var(--neg)';
    const peor = yb.caida > ya.caida * 1.2, cam = dp === 0 ? 'La probabilidad de cobrar no cambia' : `La probabilidad de cobrar ${dp > 0 ? 'sube' : 'baja'} ${pt(dp)}`, cal = dl === 0 ? 'la de perder la cuenta queda igual.' : `la de perder la cuenta ${dl > 0 ? 'sube' : 'baja'} ${pt(dl)}.`;
    const lo = Math.min(...yb.bajo, 0) * 1.08, hi = Math.max(...yb.alto, ...ya.medio) * 1.05, faltan = d.estrategias.filter(e => !app.sim.series.some(s => s.id === e.id)).map(e => e.nombre);
    return {
      edge: seg([[25, '25 %'], [50, '50 %'], [75, '75 %']], ed, v => this.setState({ e: v })), reset: () => this.setState({ w: {} }), sinbt: faltan.length ? `${faltan.join(', ')} no sale porque no tiene backtest importado.` : '',
      filas: app.sim.series.map(s => {
        const v = w[s.id], sin = { ...w, [s.id]: 0 }, q = v > 0 && Object.values(sin).some(x => x > 0) ? R(S(sin).cobros[0].p) - pb : null;
        return { n: s.nombre, m: s.mercado + (s.activa ? '' : s.pendiente ? ', pendiente de activar' : ', apagada hoy'), co: v ? 'var(--ink)' : 'var(--mut)', bg: v !== B[s.id] ? 'var(--acf)' : 'var(--hov)', w: v ? pc(v * 100) : 'fuera', menos: () => poner(s.id, v - .25), mas: () => poner(s.id, v === 0 ? 1 : v + .25), d: q === null ? '' : 'sin ella, ' + (q === 0 ? '0 puntos' : sg(q)[0] + pt(q)), dc: q === null || Math.abs(q) < 2 ? 'var(--mut)' : 'var(--ink)' };
      }),
      met: [['Aprueba las dos fases', pc(a.aprueba), pc(b.aprueba), mejor(a.aprueba, b.aprueba, true, 2)], ['Cobra al menos una vez', pc(pa), pc(pb), mejor(pa, pb, true, 2)], ['Cobro medio', diez(a.media), diez(b.media), mejor(a.media, b.media, true, 20)], ['Pierde la cuenta', pc(a.pierde, 1), pc(b.pierde, 1), mejor(a.pierde, b.pierde, false, 1)],
        ['Ganancia media al mes', usd(ya.mes), usd(yb.mes), mejor(ya.mes, yb.mes, true, 5)], ['Caída en 1 de cada 10 años', diez(-ya.caida), diez(-yb.caida), mejor(ya.caida, yb.caida, false, 20)]].map(([n, x, y, k]) => ({ n, a: x, b: y, c: k })),
      ver: vacia ? 'La prueba no tiene ninguna estrategia' : igual ? 'Es tu cartera de hoy' : Math.abs(dp) < 2 && Math.abs(dl) < 2 ? 'Casi igual que hoy' : dp >= 0 && dl <= 0 ? peor ? 'Cobra algo más, con caídas mayores' : 'Este cambio mejora la cuenta' : dp <= 0 && dl >= 0 ? 'Este cambio empeora la cuenta' : dp > 0 ? 'Cobra más, pero arriesga más' : 'Arriesga menos, pero cobra menos',
      ver2: vacia ? 'Sube el peso de alguna para comparar.' : igual ? 'Cambia un peso o añade una estrategia que esté fuera.' : `${cam} y ${cal}` + (peor ? ` La caída de un mal año crece un ${pc((yb.caida / ya.caida - 1) * 100)}.` : ''),
      gE: {
        alt: 'Ganancia esperada de la prueba y de la cartera de hoy', h: '390px', areas: [{ d: zona(yb.alto, yb.bajo, lo, hi), c: 'var(--ac)', o: .16 }], lines: [{ d: linea(ya.medio, lo, hi), c: 'var(--mut)', w: 2, dash: '5 4' }, { d: linea(yb.medio, lo, hi), c: 'var(--ac)', w: 2.5 }], yt: ejeY(lo, hi, v => usd(v), 6), xt: ejeX(['hoy', '3 meses', '6 meses', '9 meses', '1 año'], 5),
        tips: yb.medio.map((_, i) => ({ t: 'Día ' + i * 6, f: [{ c: 'var(--ac)', n: 'prueba', v: susd(yb.medio[i]) }, { c: 'var(--mut)', n: 'hoy', v: susd(ya.medio[i]) }, { c: '#fff', n: 'mal año (1 de cada 20)', v: susd(yb.bajo[i]) }] })),
      },
    };
  }
});
