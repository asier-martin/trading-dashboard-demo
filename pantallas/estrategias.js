import { Componente, registrar } from '../motor.js';
import { app, usd, susd, sg, num, pc, colv, fd, fh, acum, linea, zona, ejeY, seg, vivas, filaDe, EST, VER, UNIDAD, tSeg, tChip, tH, tLista } from '../base.js';

const EXPLICA = {
  r: 'En R: 1 R es lo que se arriesga en cada operación.',
  pct: 'En % del precio del mercado.',
  cuenta: 'En % de la cuenta.',
};

const tFuera = lista => `<cada en="{{${lista}}}" como="x"><button class="li f" onClick="{{x.go}}" aria-pressed="{{x.on}}" style="display:block;width:calc(100% + 16px);margin:0 -8px;padding:9px 8px;border:0;border-top:1px solid var(--line);background:{{x.bg}};color:inherit;font:inherit;text-align:left;cursor:pointer"><span class="ln"><b class="b">{{x.nombre}}</b><span class="m">desde el {{x.desdet}}</span></span><span class="m" style="display:block">{{x.motivo}}</span></button></cada>`;

registrar('Estrategias', `<div class="fi" style="flex:1"><div class="co izq" style="flex:1 1 300px"><section class="p" aria-label="Estrategias" style="flex:0 1 auto">${tH('Estrategias', '<span class="m">resultado, $</span>')}<div style="margin:0 -8px 8px">${tSeg('fil', 'Filtrar', true)}</div><div class="tira">${tLista(false)}</div><si v="{{ninguna}}"><p class="m" style="margin:0">Ninguna estrategia necesita que la revises.</p></si></section>
<si v="{{espera}}"><section class="p fin" style="flex:0 0 auto" aria-label="Pendientes de activar">${tH('Pendientes de activar')}${tFuera('espera')}</section></si>
<section class="p fin" style="flex:1 1 auto" aria-label="Apagadas y retiradas">${tH('Apagadas y retiradas')}${tFuera('fuera')}<si v="{{nofuera}}"><p class="m" style="margin:0">Ninguna.</p></si></section></div>
<div class="co" style="flex:3 1 520px"><section class="p" style="padding:16px 14px"><div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px"><h1 style="font-size:30px;line-height:1.1">{{s.nombre}}</h1>${tChip('s.E')}<span class="m">{{s.mercado}}</span><span class="nu" style="margin-left:auto;font:600 24px/1 var(--fd);color:{{usc}}">{{us}}</span></div><p class="m" style="margin:8px 0 0;font-size:14px">{{nota}}</p></section>
<si v="{{graf}}"><section class="p">${tH('Resultado frente al backtest', tSeg('ver', 'Tramo del gráfico'))}<usa que="Grafico" g="{{gCono}}"></usa><div class="m" style="display:flex;flex-wrap:wrap;gap:4px 18px"><span class="ic"><span style="width:16px;height:9px;background:var(--ac);opacity:.35"></span>la mitad de los periodos</span><span class="ic"><span style="width:16px;height:9px;background:var(--mut);opacity:.3"></span>9 de cada 10</span><span>{{explica}}</span></div></section>
<section class="p" style="flex:1">${tH('Caída desde el último máximo', '<b class="nu md">{{ya}}</b>')}<usa que="Grafico" g="{{gDD}}"></usa><p class="m" style="margin:0">{{nivel}} 1 de cada 5 tandas de 100 operaciones llega al aviso, y 1 de cada 100 a la línea crítica.</p></section></si>
<si v="{{nograf}}"><section class="p" style="flex:1"><si v="{{gBt}}">${tH('Su backtest, últimas {{nbt}} operaciones')}<usa que="Grafico" g="{{gBt}}"></usa></si><p class="m" style="margin:0">{{nograf}}</p></section></si></div>
<div class="co" style="flex:1 1 300px"><si v="{{perc}}"><section class="p">${tH('Percentil frente al backtest')}<div class="nu" style="font:600 44px/1 var(--fd)">{{pp}}</div>
<div role="img" aria-label="{{perc}}" style="position:relative;margin:10px 0 28px;height:14px;background:linear-gradient(90deg,var(--negf) 0 5%,var(--line) 5% 25%,var(--acf) 25% 75%,var(--line) 75% 95%,var(--negf) 95%)"><si v="{{ppx}}"><span style="position:absolute;top:-5px;bottom:-5px;left:{{ppx}};width:4px;margin-left:-2px;background:var(--ink);box-shadow:0 0 0 2px var(--pan)"></span></si><span class="m" style="position:absolute;left:0;top:calc(100% + 6px)">peor</span><span class="m nu" style="position:absolute;left:50%;transform:translateX(-50%);top:calc(100% + 6px)">lo esperado</span><span class="m" style="position:absolute;right:0;top:calc(100% + 6px)">mejor</span></div><p class="m" style="margin:0">{{perc}}</p></section></si>
<section class="p">${tH('Real y backtest')}<table><thead><tr><th scope="col"><br></th><th scope="col" class="n">Real</th><th scope="col" class="n">Backtest</th></tr></thead><tbody><cada en="{{tabla}}" como="k"><tr><th scope="row">{{k.n}}</th><td class="n" style="font-weight:600">{{k.a}}</td><td class="n m">{{k.b}}</td></tr></cada></tbody></table><si v="{{casan}}"><p class="nt">{{casan}}</p></si></section>
<si v="{{faltan}}"><section class="p">${tH('Cuántas operaciones faltan')}<cada en="{{faltan}}" como="x"><div class="li"><div class="ln"><span class="b">{{x.t}}</span><span class="nu" style="font-weight:600">{{x.v}}</span></div><div role="img" aria-label="{{x.v}}" style="height:4px;margin:7px 0;background:var(--line)"><div style="height:4px;width:{{x.w}};background:{{x.c}}"></div></div><p class="m" style="margin:0">{{x.d}}</p></div></cada></section></si>
<si v="{{limites}}"><section class="p">${tH('Límites para quitarla')}<cada en="{{limites}}" como="x"><div class="li"><div class="ln"><span class="b">{{x.t}}</span><span class="nu" style="font-weight:600;color:{{x.c}}">{{x.v}}</span></div><p class="m" style="margin:4px 0 0">{{x.d}}</p></div></cada></section></si>
<section class="p"><a href="#Laboratorio" class="ln f"><span class="b">Laboratorio</span><span class="b" style="color:{{lab.c}}">{{lab.t}}</span></a><si v="{{lab.m}}"><p class="m" style="margin:4px 0 0">{{lab.m}}</p></si></section>
<section class="p" style="flex:1">${tH('Últimas operaciones')}<table><tbody><cada en="{{ult}}" como="o"><tr><th scope="row">{{o.f}}</th><td>{{o.l}}</td><td class="n m">{{o.r}}</td><td class="n" style="color:{{o.c}}">{{o.u}}</td></tr></cada></tbody></table><si v="{{noult}}"><p class="m" style="margin:0">Todavía no ha cerrado ninguna.</p></si><a class="lk" href="#Carteras" style="margin-top:8px">Probar la cartera sin ella o con otro peso</a></section></div></div>`, class extends Componente {
  valores() {
    const d = app.d, S = this.state, filtro = S.f ?? 'todas', ver = S.v ?? 'cien', activas = vivas(), mirar = activas.filter(e => e.E.orden < 4), apagadas = d.estrategias.filter(e => !e.activa).map(e => ({ ...e, E: EST[e.estado] }));
    const F = filtro === 'mirar' ? mirar : filtro === 'propias' ? activas.filter(e => e.propia) : filtro === 'eas' ? activas.filter(e => !e.propia) : activas;
    const s = [...activas, ...apagadas].find(e => e.id === app.sel) ?? activas[0] ?? apagadas[0], go = id => () => { app.sel = id; this.setState({}); };

    const parados = f => apagadas.filter(f).map(e => ({ ...filaDe(e, s.id, go(e.id)), desdet: fd(e.apagada) }));
    const b = s.backtest, n = s.real.length, u = UNIDAD[s.medida], graf = b && n > 0 && s.bandas, suyas = d.ops.filter(o => o[1] === s.id).slice(-7).reverse(), r = {
      s, nota: nota(s), graf, explica: EXPLICA[s.medida], us: susd(s.neto), usc: colv(s.neto), lista: F.map(e => filaDe(e, s.id, go(e.id))), ninguna: !F.length,
      fuera: parados(e => !e.pendiente), nofuera: !apagadas.some(e => !e.pendiente), espera: apagadas.some(e => e.pendiente) ? parados(e => e.pendiente) : null,
      nograf: graf ? null : !b ? 'Sin un backtest importado no hay gráfico que comparar.' : n ? 'Su backtest tiene muy pocas operaciones para comparar.' : 'Lo real se dibujará aquí encima cuando cierre su primera operación comparable.',
      fil: seg([['todas', 'Todas'], ['mirar', `Por revisar (${mirar.length})`], ['propias', 'Propias'], ['eas', 'EAs']], filtro, x => this.setState({ f: x })),
      ver: seg([['todo', 'Últimas 300'], ['cien', 'Últimas 100'], ['real', 'Solo en real']], ver, x => this.setState({ v: x })),
      ult: suyas.map(o => ({ f: fh(o[7]), l: o[4] > 0 ? 'Compra' : 'Venta', r: o[8] === null ? '–' : sg(o[8], 2) + ' R', u: susd(o[9], 2), c: colv(o[9]) })), noult: !suyas.length,
    };
    const L = d.laboratorio[s.id], V = L && VER[L.veredicto];
    r.lab = { t: V?.t ?? 'Sin probar', c: V?.c ?? 'var(--mut)', m: L?.motivo ? L.motivo[0].toUpperCase() + L.motivo.slice(1) + '.' : '' };
    const T = s.limites;
    if (T) {
      const color = k => T.pasados.includes(k) ? 'var(--neg)' : 'var(--ink)';
      r.limites = [{ t: 'Caída desde su máximo', v: `${usd(T.va)} de ${usd(T.caida)}`, c: color('caida'), d: `Se quita si pierde ${usd(T.caida)} desde su mejor momento, contando operaciones cerradas.` },
        { t: `Profit factor tras ${T.ops} operaciones`, v: T.llevan < T.ops ? `lleva ${num(T.llevan)} de ${T.ops}` : T.va_pf === null ? 'sin pérdidas' : num(T.va_pf, 2), c: color('pf'), d: `Se quita si entonces es menor de ${num(T.pf, 2)}.` }];
    }
    if (b && s.activa) {
      const barra = (t, van, hacen, d) => ({ t, v: van >= hacen ? 'ya las tiene' : `faltan ${num(hacen - van)}`, w: Math.min(100, van / hacen * 100) + '%', c: van >= hacen ? 'var(--pos)' : 'var(--ac)', d });
      const meses = (b.necesarias - s.medidas) / b.al_mes, tiempo = meses < 1.5 ? 'más o menos un mes' : meses < 24 ? `unos ${Math.round(meses)} meses` : `unos ${Math.round(meses / 12)} años`;
      r.faltan = [barra('Para compararla con su backtest', s.medidas, 10, `Lleva ${num(s.medidas)} de 10. Con menos, una racha no dice nada.`),
        b.necesarias ? barra('Para saber si gana de verdad', s.medidas, b.necesarias, s.medidas >= b.necesarias ? `Con ${num(b.necesarias)} operaciones, una ventaja como la de su backtest ya se distingue de la suerte.` : `Hacen falta unas ${num(b.necesarias)}. A su ritmo son ${tiempo} más.`)
          : { t: 'Para saber si gana de verdad', v: 'no se sabe', w: '0%', c: 'var(--mut)', d: 'Su backtest no gana, así que no hay ventaja que confirmar.' }];
    }
    const f2 = (v, dec = 2) => v === null || v === undefined ? '–' : num(v, dec), med = v => sg(v, 2) + ' ' + u;
    let pico = 0, caida = 0, total = 0; s.real.forEach(x => { total += x[1]; pico = Math.max(pico, total); caida = Math.min(caida, total - pico); });
    r.tabla = [['Operaciones', num(s.ops), b ? num(b.ops) : '–'], ['Resultado medio', n ? med(s.total / n) : '–', b ? med(b.media) : '–'], ['Profit factor', f2(s.pf), f2(b?.pf)],
      ['Aciertos', s.aciertos === null ? '–' : pc(s.aciertos), b ? pc(b.aciertos) : '–'], ['Peor racha', n ? num(caida, 1) + ' ' + u : '–', b ? num(b.peor, 1) + ' ' + u : '–']].map(([x, a, y]) => ({ n: x, a, b: y }));
    r.casan = [b && b.comparables ? `De las ${b.comparables} entradas del backtest hasta el ${fd(b.hasta)}, ${b.casan ? b.casan === 1 ? 'una también está' : b.casan + ' también están' : 'ninguna está'} en real.` : b && s.ops ? `Su informe de backtest acaba el ${fd(b.hasta)}: no hay fechas en común para comparar las entradas.` : '',
      s.en_bloque ? `${s.en_bloque === 1 ? 'Una operación no cuenta' : s.en_bloque + ' operaciones no cuentan'} en la comparación, porque se cerr${s.en_bloque === 1 ? 'ó' : 'aron'} a la vez que las de otros robots.` : '',
      s.sin_dato ? `De ${s.sin_dato === 1 ? 'una operación' : s.sin_dato + ' operaciones'} no se conoce el stop y tampoco cuenta${s.sin_dato > 1 ? 'n' : ''}.` : ''].filter(Boolean).join(' ');
    if (!graf) {
      if (!b || b.antes.length < 2) return r;
      const v = [0, ...acum(b.antes)], a = Math.min(...v), z = Math.max(...v), m = (z - a) * .05;
      r.nbt = b.antes.length;
      r.gBt = { alt: 'Resultado del backtest', h: '330px', lines: [{ d: linea(v, a - m, z + m), c: 'var(--mut)', w: 1.5 }], yt: ejeY(a - m, z + m, q => num(q, z - a < 8 ? 1 : 0) + ' ' + u, 4), xt: [{ x: '0%', t: `hace ${b.antes.length} ops.`, tr: 'none' }, { x: '100%', t: 'última', tr: 'translateX(-100%)' }] };
      return r;
    }

    // gráfico: backtest anterior, y desde ahí lo real encima de lo que esperaba el backtest
    const h0 = ver === 'real' ? 0 : ver === 'cien' ? Math.min(b.antes.length, Math.max(0, 100 - n)) : b.antes.length;
    const eq = [0, ...acum([...b.antes, ...s.real.map(x => x[1])])], z0 = eq[b.antes.length], tot = h0 + n, real = eq.slice(b.antes.length).map(x => x - z0), pv = eq.slice(b.antes.length - h0, b.antes.length + 1).map(x => x - z0);
    const Q = i => s.bandas.map(x => x[i]), lo0 = Math.min(...Q(0), ...real, ...pv), hi0 = Math.max(...Q(4), ...real, ...pv), m = (hi0 - lo0) * .05, lo = lo0 - m, hi = hi0 + m, dec = hi - lo < 8 ? 1 : 0;
    const corte = h0 ? [{ d: `M${(h0 / tot * 100).toFixed(2)} 0V100`, c: 'var(--mut)', w: 1.25, dash: '2 4' }] : [];
    const xt = [{ x: '0%', t: h0 ? `hace ${tot} ops.` : 'inicio', tr: 'none' }, ...(h0 && n / tot > .14 && n / tot < .8 ? [{ x: h0 / tot * 100 + '%', t: 'en real', tr: 'translateX(-50%)' }] : []), { x: '100%', t: h0 ? 'hoy' : `${n} ops.`, tr: 'translateX(-100%)' }];
    const cab = i => i < h0 ? 'Backtest' : i === h0 ? h0 ? 'Empieza en real' : 'Inicio' : `Operación ${i - h0}, ${fd(s.real[i - h0 - 1][0])}`;
    r.gCono = {
      alt: 'Resultado real frente a lo que esperaba el backtest', h: '330px', areas: [{ d: zona(Q(4), Q(0), lo, hi, h0, tot), c: 'var(--mut)', o: .16 }, { d: zona(Q(3), Q(1), lo, hi, h0, tot), c: 'var(--ac)', o: .18 }],
      lines: [...corte, ...(h0 ? [{ d: linea(pv, lo, hi, 0, tot), c: 'var(--mut)', w: 1.5 }] : []), { d: linea(Q(2), lo, hi, h0, tot), c: 'var(--mut)', w: 1.5, dash: '5 4' }, { d: linea(real, lo, hi, h0, tot), c: s.E.c, w: 2.5 }],
      yt: ejeY(lo, hi, q => num(q, dec) + ' ' + u, 4), xt, pts: [{ x: '100%', y: 100 - (real[n] - lo) / (hi - lo) * 100 + '%', c: s.E.c }],
      tips: Array.from({ length: tot + 1 }, (_, i) => ({ t: cab(i), f: i < h0 ? [{ c: '#fff', n: 'backtest', v: sg(pv[i], 1) + ' ' + u }] : [{ c: s.E.c, n: 'real', v: sg(real[i - h0], 1) + ' ' + u }, { c: 'var(--mut)', n: 'caso típico', v: sg(Q(2)[i - h0], 1) + ' ' + u }] })),
    };
    let alto = 0; const dd = eq.map(x => { alto = Math.max(alto, x); return x - alto; }).slice(b.antes.length - h0), ya = dd[dd.length - 1], dl = Math.min(b.critica, ...dd) * 1.12, Y = q => q / dl * 100 + '%';
    r.ya = num(ya, 1) + ' ' + u;
    r.nivel = ya <= b.critica ? 'Ha pasado la línea crítica: revísala.' : ya <= b.aviso ? 'Ha pasado el aviso: revísala antes de seguir.' : 'Aún no llega al aviso.';
    r.gDD = {
      alt: 'Caída desde el último máximo', h: '150px', lines: [...corte, ...(h0 ? [{ d: linea(dd.slice(0, h0 + 1), dl, 0, 0, tot), c: 'var(--mut)', w: 1.5 }] : []), { d: linea(dd.slice(h0), dl, 0, h0, tot), c: s.E.c, w: 2.5 }],
      refs: [{ y: Y(b.aviso), t: `Aviso ${num(b.aviso, 1)} ${u}`, c: 'var(--av)', dy: '-20px' }, { y: Y(b.critica), t: `Crítico ${num(b.critica, 1)} ${u}`, c: 'var(--neg)', dy: '2px' }],
      pts: [{ x: '100%', y: Y(ya), c: s.E.c }], yt: [{ y: '0%', t: '0 ' + u }], xt, tips: dd.map((q, i) => ({ t: cab(i), f: [{ c: i < h0 ? '#fff' : s.E.c, n: 'caída', v: num(q, 1) + ' ' + u }] })),
    };
    const p = Math.round(s.percentil);
    r.pp = n < 10 ? '–' : String(p); r.ppx = n < 10 ? null : p + '%';
    r.perc = n < 10 ? `Con ${n === 1 ? 'una operación' : n + ' operaciones'}, el resultado todavía no dice nada.` : `Está en el percentil ${p} de lo que esperaba el backtest: ${p < 5 ? 'peor de lo normal.' : p > 95 ? 'mejor de lo normal.' : 'dentro de lo normal.'}`;
    return r;
  }
});

function nota(s) {
  const b = s.backtest;
  return {
    no: `El backtest abrió ${b?.comparables} operaciones en estas fechas y en real no hay ninguna. Comprueba en el VPS que está activada.`,
    faltan: `Solo casan ${b?.casan} de las ${b?.comparables} entradas del backtest. Comprueba en el VPS que está activada y con los mismos inputs.`,
    muy_mala: 'Va peor que casi todos los periodos de su backtest. Revísala antes de seguir.',
    mala: 'Pocos periodos del backtest fueron peores, pero todavía entra en lo normal: vigílala, no la apagues.',
    ok: 'Se comporta como esperaba el backtest. No hay que hacer nada.',
    pocas: `Con ${s.medidas === 1 ? 'una operación comparable' : s.medidas + ' operaciones comparables'} aún no se puede juzgar. Hacen falta al menos 10.`,
    sin: 'No tiene un backtest importado, así que no hay con qué compararla.',
    pendiente: 'Todavía no opera. ' + (s.motivo || '') + ' Cuando la actives en MT5, apúntalo en Diario, con «Encender».',
    fuera: s.motivo || 'Está apagada.',
  }[s.estado];
}
