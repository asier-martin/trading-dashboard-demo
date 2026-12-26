import { Componente, registrar } from '../motor.js';
import { app, usd, sg, num, pc, prob, linea, ejeX, seg, hoyPesos, tSeg, tLey, tBar, tH, tPartes, tDeslizador } from '../base.js';
import { simular } from '../simulacion.js';

const RIESGOS = [.2, .4, .6, .8, 1, 1.2, 1.4, 1.6];

registrar('Challenge', `${tBar('Qué probabilidad tienes de aprobar FTMO', 'Simula 4.000 veces lo que queda desde la equity de hoy, {{saldo}}, con trozos al azar de tus backtests.')}
<div class="fi" style="flex:1"><div class="co" style="flex:1 1 300px"><section class="p" aria-label="Resultado"><div class="nu gg">{{ap}}</div><div class="m" style="margin-top:4px">de las simulaciones aprueban</div>${tPartes}
<div class="li" style="margin-top:12px;padding-bottom:0"><div class="nu" style="font:600 20px/1.2 var(--fd)">{{med}}</div><div class="m">hasta aprobar, en el caso típico</div></div></section>
<section class="p" aria-label="Controles">${tDeslizador('rg', 'Riesgo de tus estrategias', '{{rt}}', .2, 1.6, .1, 'setR')}<div class="m ln"><span>0,2 %</span><span>1,6 %</span></div><p class="m" style="margin:6px 0 0">Hoy es el {{base}}. Los EAs comprados no cambian: llevan su propio lote.</p>
<div class="b" style="margin:16px 0 6px">Ventaja del backtest que se conserva</div><div style="margin:0 -6px 8px">${tSeg('edge', 'Ventaja conservada')}</div>
<table><thead><tr><th scope="col">Se conserva</th><th scope="col" class="n">Aprueba</th><th scope="col" class="n">Pierde</th></tr></thead><tbody><cada en="{{casos}}" como="k"><tr style="font-weight:{{k.fw}}"><th scope="row" style="font-weight:inherit">{{k.n}}</th><td class="n">{{k.a}}</td><td class="n">{{k.q}}</td></tr></cada></tbody></table><p class="nt">En real casi siempre se gana menos que en el backtest. El 50 % es una suposición, no un dato: mira cuánto cambia.</p></section>
<section class="p" style="flex:1"><a class="lk" href="#Cobros">Ver cuánto cobrarías después</a></section></div>
<section class="p" style="flex:2.4 1 500px" aria-label="Caminos">${tH('40 caminos posibles de la fase {{fase}}', tLey(['--pos', 'llega al objetivo'], ['--neg', 'toca el corte'], ['--mut', 'sigue en marcha']))}<usa que="Grafico" g="{{gC}}"></usa></section>
<div class="co" style="flex:1.3 1 330px"><section class="p" aria-label="Según el riesgo">${tH('{{tr}}', tLey(['--pos', 'aprueba'], ['--neg', 'pierde la cuenta']))}<usa que="Grafico" g="{{gR}}"></usa></section>
<section class="p" style="flex:1" aria-label="Reglas">${tH('Reglas que aplica')}<cada en="{{reglas}}" como="g"><div class="li">{{g}}</div></cada></section></div></div>`, class extends Componente {
  valores() {
    const d = app.d, c = d.cuenta, base = c.riesgo_base, r = this.state.r ?? base, ed = this.state.e ?? 50, clave = [c.equity, c.fase].join();
    if (this.sim !== app.sim || this.k !== clave) {
      this.sim = app.sim; this.k = clave; this.pesos = hoyPesos(); this.hechas = {};
      this.curvas = {};
    }
    const go = e => this.hechas[r + '|' + e] ??= simular(app.sim, c, this.pesos, { riesgo: r / base, ventaja: e / 100, n: 4000, caminos: 40 }), s = go(ed), W = this.curvas[ed] ??= RIESGOS.map(x => simular(app.sim, c, this.pesos, { riesgo: x / base, ventaja: ed / 100, n: 1500 }));
    const meta = (c.objetivo / c.inicial - 1) * 100, corte = (c.corte / c.inicial - 1) * 100, lo = corte - 1, hi = meta + 1, Y = v => 100 - (v - lo) / (hi - lo) * 100 + '%';
    const linea250 = p => p.map((v, i) => (i ? 'L' : 'M') + (i / 250 * 100).toFixed(2) + ' ' + (100 - (Math.min(Math.max(v, corte), meta) - lo) / (hi - lo) * 100).toFixed(2)).join('');
    const part = [['Aprueba', s.aprueba, 'var(--pos)'], ['Pierde la cuenta', s.quema, 'var(--neg)'], ['Sin terminar', 100 - s.aprueba - s.quema, 'var(--mut)']].filter(p => p[1] > .04).map(([n, v, k]) => ({ n, v: prob(v), w: v + '%', c: k }));
    const x = (r - .2) / 1.4 * 100 + '%', sube = W[W.length - 1].quema - W[2].quema;
    return {
      saldo: usd(c.equity), ap: prob(s.aprueba), alt: part.map(p => p.n + ' ' + p.v).join(', '), part, rt: pc(r, 1), rv: r, base: pc(base, 1), fase: c.fase, setR: e => this.setState({ r: +(+e.target.value).toFixed(1) }),
      edge: seg([[0, 'Nada'], [25, '25 %'], [50, '50 %'], [75, '75 %']], ed, v => this.setState({ e: v })), casos: [0, 25, 50, 75].map(e => { const o = go(e); return { n: e ? pc(e) : 'Nada', a: prob(o.aprueba), q: prob(o.quema), fw: e === ed ? 600 : 400 }; }), med: s.dias ? s.dias + ' días de mercado' : 'No llega',
      reglas: [`${c.fase === 1 ? `Fase 1 hasta +${num(meta)} % y fase 2 hasta +5 %` : 'Fase 2 hasta +5 %'}.`, `La cuenta se da por perdida al ${num(corte)} %, tu propio corte.`, `Ningún día pierde más de un ${num(c.corte_dia / c.inicial * 100)} %.`, ...c.recortes.map(([n, f]) => `Al perder un ${num(-n)} %, tus estrategias bajan a ×${num(f, 2).replace(/0$/, '')}.`), 'Cada fase se corta a los 1.000 días de mercado.'],
      tr: sube > 3 ? 'Arriesgar más hace perder más cuentas' : 'Cómo cambia según el riesgo',
      gC: { alt: 'Cuarenta caminos simulados', h: '500px', lines: s.lineas.map(q => ({ d: linea250(q.puntos), c: q.fin > 0 ? 'var(--pos)' : q.fin < 0 ? 'var(--neg)' : 'var(--mut)', w: 1.25, o: .55 })), refs: [{ y: Y(meta), t: `Objetivo +${num(meta)} %`, c: 'var(--pos)', dy: '4px' }, { y: Y(corte), t: `Corte ${num(corte)} %`, c: 'var(--neg)', dy: '-22px' }], yt: [-5, 0, 5].map(v => ({ y: Y(v), t: v ? sg(v) + ' %' : '0 %' })), xt: ejeX(['hoy', '50', '100', '150', '200', '250 d'], 6) },
      gR: {
        alt: 'Probabilidad de aprobar y de perder la cuenta según el riesgo', h: '230px', lines: [{ d: linea(W.map(w => w.aprueba), 0, 100), c: 'var(--pos)', w: 2.5 }, { d: linea(W.map(w => w.quema), 0, 100), c: 'var(--neg)', w: 2.5 }], pts: [{ x, y: 100 - s.aprueba + '%', c: 'var(--pos)' }, { x, y: 100 - s.quema + '%', c: 'var(--neg)' }],
        yt: [0, 25, 50, 75, 100].map(v => ({ y: 100 - v + '%', t: v + ' %' })), xt: [0, 2, 4, 7].map(i => ({ x: i / 7 * 100 + '%', t: num(RIESGOS[i], 1) + ' %', tr: i ? i === 7 ? 'translateX(-100%)' : 'translateX(-50%)' : 'none' })),
        tips: RIESGOS.map((v, i) => ({ t: 'Riesgo ' + num(v, 1) + ' %', f: [{ c: 'var(--pos)', n: 'aprueba', v: prob(W[i].aprueba) }, { c: 'var(--neg)', n: 'pierde la cuenta', v: prob(W[i].quema) }, { c: '#fff', n: 'días, caso típico', v: '' + (W[i].dias ?? '–') }] })),
      },
    };
  }
});
