import { Componente, registrar } from '../motor.js';
import { app, usd, susd, num, pc, colv, fd, linea, zona, ejeY, ejeX, consumo, seg, curva, tSeg, tBar, tH } from '../base.js';

registrar('Cuentas', `${tBar('Cuentas', '', tSeg('tabs', 'Cuenta'))}
<si v="{{otra}}"><section class="p" style="flex:1"><h2>{{otra.nombre}} todavía no está conectada</h2><p class="m" style="margin:6px 0 0;max-width:64ch;font-size:14px">Esta versión lee solo MetaTrader 5. Cuando se conecte {{otra.plataforma}}, aquí verás su saldo, sus reglas y sus posiciones. Hasta entonces no se enseña ninguna cifra.</p></section></si>
<si v="{{mia}}"><div class="fi" style="flex:1"><div class="co" style="flex:1 1 290px"><section class="p" aria-label="Saldo"><div class="m">Saldo en {{c.nombre}}, {{c.plataforma}}</div><div class="nu gr" style="margin:2px 0 10px">{{saldo}}</div>
<cada en="{{kp}}" como="k"><div class="li ln"><span class="m">{{k.n}}</span><span class="nu md" style="color:{{k.c}}">{{k.v}}</span></div></cada></section>
<section class="p" style="flex:1" aria-label="Tamaño de las operaciones">${tH('Tamaño de las operaciones')}<cada en="{{riesgo}}" como="q"><div style="display:flex;align-items:baseline;gap:12px;padding:8px 10px;margin:0 -10px;background:{{q.bg}};color:{{q.co}}"><span class="nu md" style="flex:0 0 58px">{{q.v}}</span><span>{{q.t}}</span></div></cada><p class="nt">{{rnota}}</p></section></div>
<div class="co" style="flex:2.4 1 500px"><section class="p" style="flex:1" aria-label="Evolución del saldo">${tH('Saldo, límite y objetivo')}<usa que="Grafico" g="{{g}}"></usa></section>
<section class="p" aria-label="Posiciones abiertas">${tH('Posiciones abiertas')}<si v="{{hay}}"><table><thead><tr><th scope="col">Estrategia</th><th scope="col">Mercado</th><th scope="col" class="solo">Entrada</th><th scope="col" class="n solo">Lotes</th><th scope="col" class="n solo">Al stop</th><th scope="col" class="n">Flotante</th></tr></thead><tbody><cada en="{{pos}}" como="p"><tr><th scope="row" class="b">{{p.nombre}}</th><td>{{p.simbolo}}</td><td class="solo">{{p.l}}</td><td class="n solo">{{p.v}}</td><td class="n solo">{{p.st}}</td><td class="n b" style="color:{{p.fc}}">{{p.ft}}</td></tr></cada></tbody></table></si><si v="{{nohay}}"><p class="m" style="margin:0">Ahora mismo no hay ninguna.</p></si></section></div>
<section class="p" style="flex:1.25 1 330px" aria-label="Reglas">${tH('Reglas de la cuenta')}<cada en="{{reglas}}" como="g"><div class="li" style="padding:12px 0"><div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:2px 14px;margin-bottom:10px"><span class="b">{{g.n}}</span><span class="nu" style="font-weight:600;color:{{g.c}}">{{g.v}}</span></div><usa que="Regla" r="{{g.r}}"></usa><p class="m" style="margin:5px 0 0">{{g.d}}</p></div></cada></section></div></si>`, class extends Componente {
  valores() {
    const d = app.d, c = d.cuenta, id = this.state.c ?? 0, tabs = seg([c, ...d.otras].map((x, i) => [i, x.nombre]), id, x => this.setState({ c: x }));
    if (id) return { tabs, otra: d.otras[id - 1] };
    const v = curva(d).map(x => x + c.inicial), xs = ['inicio', ...d.dias.map(x => fd(x[0]))], m = (c.objetivo - c.limite) * .07, a = c.limite - m, b = Math.max(c.objetivo, ...v) + m;
    const Y = x => 100 - (x - a) / (b - a) * 100 + '%', lims = v.map(() => c.limite);
    const g = {
      alt: 'Saldo diario con el límite y el objetivo', h: '380px', lines: [{ d: linea(v, a, b), c: 'var(--c1)', w: 2.5 }], areas: [{ d: zona(lims.map(() => a), lims, a, b), c: 'var(--neg)', o: .07 }],
      yt: ejeY(a, b, x => num(x), 6), xt: ejeX(xs, 5), pts: [{ x: '100%', y: Y(c.balance), c: 'var(--c1)' }],
      refs: [{ y: Y(c.objetivo), t: 'Objetivo ' + num(c.objetivo), c: 'var(--pos)', dy: '4px' }, { y: Y(c.limite), t: 'Límite de pérdida ' + num(c.limite), c: 'var(--neg)', dy: '-22px' }],
      tips: xs.map((t, i) => ({ t, f: [{ c: 'var(--c1)', n: 'saldo', v: usd(v[i], 2) }] })),
    };
    const k = (n, x, cc = 'var(--ink)') => ({ n, v: x, c: cc }), R = (n, x, r, t, cc = 'var(--ink)') => ({ n, v: x, r, d: t, c: cc });
    const meta = c.objetivo - c.inicial, maximo = c.inicial - c.limite, hoy = Math.max(0, -c.hoy), perdida = Math.max(0, c.inicial - c.equity), cumple = c.dias_operados >= c.dias_minimos;
    const nivel = x => c.inicial * (1 + x / 100);
    return {
      tabs, mia: true, c, g, saldo: usd(c.balance, 2),
      kp: [k('Equity', usd(c.equity, 2)), k('Hoy, con lo abierto', susd(c.hoy, 2), colv(c.hoy)), k('Desde el inicio', susd(c.total, 2), colv(c.total)), k('Hasta el límite', usd(c.equity - c.limite))],
      reglas: [
        R(`Objetivo de la fase ${c.fase}`, `${susd(c.total)} de ${usd(meta)}`, consumo(c.total, meta, '0', usd(meta)), c.total >= meta ? 'Objetivo alcanzado.' : `Faltan ${usd(meta - c.total)}.` + (c.fase === 1 ? ` Después viene la fase 2, con ${usd(c.inicial * .05)} de objetivo.` : '')),
        R('Pérdida de hoy', `${usd(hoy)} de ${usd(c.limite_dia)}`, consumo(hoy, c.limite_dia, '0', 'Límite ' + usd(c.limite_dia)), `Cuenta desde el saldo al empezar el día, ${usd(c.inicio_dia, 2)}. Tus robots se paran solos al perder ${usd(c.corte_dia)}.`),
        R('Pérdida total', `${usd(perdida)} de ${usd(maximo)}`, consumo(perdida, maximo, '0', 'Límite ' + usd(maximo)), (perdida ? '' : 'La cuenta está por encima del saldo inicial. ') + `El corte propio salta al perder ${usd(c.inicial - c.corte)}.`),
        R('Días operados', `${c.dias_operados} de ${c.dias_minimos}`, { ...consumo(Math.min(c.dias_operados, c.dias_minimos), c.dias_minimos, '0', 'Mínimo ' + c.dias_minimos), c: cumple ? 'var(--pos)' : 'var(--ac)' }, cumple ? 'Regla cumplida.' : 'Días con al menos una operación abierta.', cumple ? 'var(--pos)' : 'var(--ink)')],
      rnota: c.tramo ? `Las estrategias propias van con el riesgo recortado, porque la cuenta pierde más de un ${num(-c.recortes[c.tramo - 1][0])} %.` : c.recortes.length ? `Ahora operan con el riesgo normal, ${pc(c.riesgo_base, 1)}. Baja solo si la cuenta cae a ${usd(nivel(c.recortes[0][0]))}.` : `Riesgo por operación: ${pc(c.riesgo_base, 1)}.`,
      riesgo: [['×1', 'riesgo normal'], ...c.recortes.map(([x, f]) => ['×' + num(f, 2).replace(/0$/, ''), `si pierde un ${num(-x)} %`])].map(([x, t], i) => ({ v: x, t, bg: i === c.tramo ? 'var(--acf)' : 'transparent', co: i === c.tramo ? 'var(--ink)' : 'var(--mut)' })),
      hay: d.posiciones.length, nohay: !d.posiciones.length,
      pos: d.posiciones.map(p => ({ ...p, l: `${p.lado > 0 ? 'Compra' : 'Venta'} a ${p.precio.toLocaleString('es-ES', { maximumFractionDigits: 5 })}`, v: num(p.lotes, 2), st: p.al_stop === null ? 'sin stop' : susd(p.al_stop), ft: susd(p.flotante, 2), fc: colv(p.flotante) })),
    };
  }
});
