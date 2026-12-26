import { Componente, registrar } from '../motor.js';
import { DEMO, app, usd, susd, sg, num, colv, fd, fh, hh, fecha, hace, semana, suma, linea, ejeY, ejeX, regla, seg, curva, marcasDe, vivas, filaDe, MESES, IC, mandar, tSeg, tIcono, tH, tLista } from '../base.js';

registrar('Resumen', `<h1 class="oculto">Resumen de la cartera</h1>
<section class="p" aria-label="Resumen del día" style="padding:14px"><div style="display:flex;flex-wrap:wrap;gap:12px 32px"><cada en="{{frases}}" como="i"><div style="flex:1 1 280px;min-width:0"><h2 class="m" style="font-weight:500">{{i.t}}</h2><p style="margin:3px 0 0;font-size:14px;line-height:1.45">{{i.d}}</p></div></cada></div><p class="nt">{{autor}}</p></section>
<div class="fi"><a class="p f" href="#Cuentas" style="flex:1.4 1 340px;padding:14px" aria-label="{{c.nombre}}">
<span style="display:flex;justify-content:space-between;gap:12px"><span style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px"><span style="width:9px;height:9px;background:var(--c1)"></span>{{c.nombre}}</span><span title="{{cuando}}" style="color:{{fresco.c}}">{{c.plataforma}}, {{fresco.t}}</span></span>
<span class="nu" style="display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 8px;margin:8px 0 12px"><span style="font:600 32px/1 var(--fd)">{{c.saldo}}</span><span style="font-size:14px;color:{{c.hc}}">{{c.hoyt}}</span><span style="margin-left:auto"><b class="md">{{c.margen}}</b> <span class="m">de margen</span></span></span>
<usa que="Regla" r="{{c.r}}"></usa><span style="display:block;margin-top:10px">{{hoyp}}</span></a>
<cada en="{{otras}}" como="o"><a class="p f" href="#Conexiones" style="flex:1 1 260px;padding:14px"><span style="display:flex;justify-content:space-between;gap:12px"><span style="font-weight:600;font-size:14px;display:flex;align-items:center;gap:8px"><span style="width:9px;height:9px;background:var(--son)"></span>{{o.nombre}}</span><span class="m">{{o.plataforma}}</span></span><span class="m" style="display:block;margin-top:14px;font-size:14px">Sin conectar todavía</span></a></cada></div>
<div class="fi" style="flex:1"><section class="p" style="flex:1 1 300px" aria-label="Estrategias">${tH('Estrategias', '<span class="m">resultado, $</span>')}${tLista(true)}</section>
<div class="co" style="flex:3 1 520px"><section class="p" aria-label="Resultado">${tH('Resultado acumulado', tSeg('per', 'Periodo'))}
<div style="display:flex;flex-wrap:wrap;align-items:baseline;gap:6px 18px"><span class="nu" style="font:600 34px/1.1 var(--fd)">{{total}}</span><span class="m">{{totald}}</span></div><usa que="Grafico" g="{{curva}}"></usa><a class="lk" href="#Diario" style="margin-top:-4px">Los números marcan los cambios. Ver el diario</a></section>
<section class="p" style="flex:1" aria-label="Día a día">${tH('Día a día')}<div class="nu" style="display:grid;grid-template-columns:48px repeat(6,minmax(0,1fr)) minmax(0,1.1fr);gap:2px"><span></span><cada en="{{cab}}" como="h"><span class="m" style="text-align:center">{{h}}</span></cada>
<cada en="{{celdas}}" como="d"><span title="{{d.tt}}" style="display:grid;place-items:center;height:26px;background:{{d.bg}};color:{{d.co}};font-weight:{{d.w}}">{{d.t}}</span></cada></div></section></div>
<div class="co pri" style="flex:1 1 300px"><section class="p" aria-label="Avisos">${tH('Avisos')}<cada en="{{avisos}}" como="a"><div class="li" style="padding:0"><div style="display:flex"><a href="{{a.h}}" onClick="{{a.go}}" class="f" style="display:flex;gap:10px;flex:1;min-width:0;padding:9px 0"><span style="color:{{a.c}};padding-top:2px">${tIcono('a.ic')}</span><span><b class="b">{{a.titulo}}</b><br><span class="m">{{a.detalle}}</span></span></a><si v="{{a.clave}}"><button class="bl pg f m" onClick="{{a.abre}}" aria-expanded="{{a.on}}" title="Marcar como revisado" aria-label="Marcar como revisado: {{a.titulo}}" style="width:34px;color:var(--mut);display:grid;place-items:center;flex:none">${tIcono('ok')}</button></si></div>
<si v="{{a.abierto}}"><div style="display:flex;flex-wrap:wrap;gap:8px;padding:0 0 10px 24px"><input type="text" value="{{motivo}}" onInput="{{escribe}}" maxlength="1000" placeholder="Por qué no hace falta hacer nada" aria-label="Motivo" style="flex:1 1 160px"><button class="sb" onClick="{{a.guardar}}" style="background:var(--son);color:var(--ink)">Revisado</button><span class="m" style="flex-basis:100%;color:{{notac}}">{{notam}}</span></div></si></div></cada><si v="{{bien}}"><p class="m" style="margin:0">{{bient}}</p></si><si v="{{nrev}}"><button class="lk bl" onClick="{{verrev}}" aria-expanded="{{revon}}" style="margin-top:6px;font-weight:400;color:var(--mut)">{{nrev}}</button></si><cada en="{{rev}}" como="a"><div class="li"><b class="b">{{a.titulo}}</b><div class="m" style="overflow-wrap:anywhere">{{a.motivo}}</div><button class="lk bl" onClick="{{a.vuelve}}">Volver a avisar</button></div></cada></section>
<section class="p" style="flex:1" aria-label="Posiciones abiertas">${tH('Posiciones abiertas', '<span class="m">flotante</span>')}<cada en="{{pos}}" como="p"><div class="li" style="display:flex;justify-content:space-between;gap:10px"><span><b class="b">{{p.nombre}}</b><br><span class="m">{{p.l}}<br>{{p.desde}}</span></span><span class="n"><b class="b" style="color:{{p.fc}}">{{p.ft}}</b><br><span class="m">{{p.st}}</span></span></div></cada><si v="{{nohay}}"><p class="m" style="margin:0">Ahora mismo no hay ninguna.</p></si></section></div></div>`, class extends Componente {
  valores() {
    const d = app.d, c = d.cuenta, N = d.dias.length, per = this.state.per ?? 'todo', mes = c.hora.slice(0, 7);
    const de = per === 'sem' ? Math.max(0, N - 7) : per === 'mes' ? Math.max(0, d.dias.findIndex(x => x[0].startsWith(mes))) : 0;
    const na = d.avisos.length, S = this.state, R = d.revisados, r = d.resumen;
    const autor = r.autor === 'claude' ? `Escrito por Claude a las ${hh(r.hora)}, hora de este PC, con los datos del panel.` : 'Resumen automático, hecho con reglas a partir de tus datos.' + (r.error ? ' ' + r.error + '.' : '');

    const v = curva(d), base = v[de], s = v.slice(de).map(x => x - base), xs = ['inicio', ...d.dias.slice(de).map(x => fd(x[0]))];
    if (de) xs[0] = fd(d.dias[de - 1][0]);
    const lo = Math.min(...s), hi = Math.max(...s), m = (hi - lo || 10) * .08, a = lo - m, b = hi + m * 2.5;
    const marks = marcasDe(d, de), ops = d.ops.filter(o => o[7].slice(0, 10) >= d.dias[de][0]);
    const g = {
      alt: 'Resultado acumulado de la cuenta', h: '262px', lines: [{ d: linea(s, a, b), c: 'var(--c1)', w: 2.75 }], yt: ejeY(a, b, x => num(x), 5), xt: ejeX(xs, 5), marks,
      pts: [{ x: '100%', y: 100 - (s[s.length - 1] - a) / (b - a) * 100 + '%', c: 'var(--c1)' }],
      tips: xs.map((t, i) => ({ t, f: [{ c: 'var(--c1)', n: 'acumulado', v: susd(s[i], 2) }, ...(i ? [{ c: '#fff', n: 'ese día', v: susd(d.dias[de + i - 1][1], 2) }] : []), ...marks.filter(k => k.i - de + 1 === i).flatMap(k => k.L.map(e => ({ c: k.c, n: e.titulo, v: 'Cambio ' + e.n })))] })),
    };


    const M = Math.max(1, ...d.dias.map(x => Math.abs(x[1]))), celdas = [], porDia = Object.fromEntries(d.dias), primero = new Date(d.dias[0][0] + 'T12:00:00');
    primero.setDate(primero.getDate() - (semana(d.dias[0][0]) + 6) % 7);
    const iso = x => new Date(x.getTime() - x.getTimezoneOffset() * 6e4).toISOString().slice(0, 10), vacia = { t: '', bg: 'transparent', co: 'var(--mut)', w: 400, tt: '' };
    for (const x = primero; iso(x) <= d.dias[N - 1][0];) {
      const dias = Array.from({ length: 7 }, () => { const k = iso(x); x.setDate(x.getDate() + 1); return k; }), val = [...dias.slice(0, 5).map(k => [k, porDia[k]]), ['finde', dias.slice(5).some(k => k in porDia) ? suma(dias.slice(5).map(k => porDia[k] ?? 0)) : undefined]];
      const tot = suma(dias.map(k => porDia[k] ?? 0));
      celdas.push({ ...vacia, t: fd(dias[0]), tt: 'Semana del ' + fd(dias[0]) });
      val.forEach(([k, w]) => celdas.push(w === undefined ? vacia : { t: sg(w) || '0', tt: (k === 'finde' ? 'Sábado y domingo' : fd(k)) + ': ' + susd(w, 2), bg: Math.abs(w) < .5 ? 'var(--line)' : `color-mix(in srgb, ${w > 0 ? 'var(--pos)' : 'var(--neg)'} ${Math.round(12 + Math.sqrt(Math.abs(w) / M) * 42)}%, var(--pan))`, co: 'var(--ink)', w: 400 }));
      celdas.push({ t: sg(tot) || '0', tt: 'Total de la semana', bg: 'transparent', co: colv(tot), w: 600 });
    }
    const manda = async (orden, bien) => { try { await mandar(orden, 'apuntes'); this.setState({ ...bien, mal: null }); } catch (e) { this.setState({ mal: 'No se ha guardado. ' + e.message }); } };
    const [ml, mc] = c.margen_hoy;
    return {
      hoyp: ml > 0 ? `Hoy puedes perder ${usd(ml)} más antes del límite. ` + (mc > 0 ? `Tus robots se paran antes, a los ${usd(mc)}.` : 'Tus robots ya deberían estar parados.') : 'Has llegado al límite de pérdida.',
      ok: IC.ok, motivo: S.motivo ?? '', escribe: x => this.setState({ motivo: x.target.value }), notam: S.mal ?? 'Vuelve a salir en 7 días si sigue igual.', notac: S.mal ? 'var(--neg)' : 'var(--mut)',
      bient: R.length ? 'No queda ninguno por mirar.' : 'Ninguno. Todo está como debería.', nrev: R.length ? (S.verrev ? 'Ocultar los revisados' : `Ver ${R.length === 1 ? 'el revisado' : `los ${R.length} revisados`}`) : null, verrev: () => this.setState({ verrev: !S.verrev }), revon: S.verrev ? 'true' : 'false',
      rev: S.verrev ? R.map(a => ({ ...a, vuelve: () => manda({ accion: 'volver', clave: a.clave }) })) : [],
      cuando: `${fecha(c.hora)}, ${hh(c.hora)} en el servidor de MT5`, lista: vivas().map(e => filaDe(e, null, () => { app.sel = e.id; })),
      frases: [['Qué ha pasado', r.que_ha_pasado], ['¿Es normal?', r.es_normal], ['Qué tienes que hacer', r.que_hacer]].map(([t, x]) => ({ t, d: x })), autor,
      c: { ...c, saldo: usd(c.balance), hoyt: susd(c.hoy) + ' hoy', hc: colv(c.hoy), margen: usd(c.equity - c.limite), r: regla(c.equity, c.limite, c.objetivo, c.inicial, 'Límite ' + num(c.limite), 'Objetivo ' + num(c.objetivo)) },
      fresco: { t: d.ejemplo ? 'datos de ejemplo' : hace(c.minutos), c: c.minutos > 60 && !d.ejemplo ? 'var(--av)' : 'var(--mut)' }, otras: d.otras,
      avisos: d.avisos.map(x => ({ ...x, clave: DEMO ? null : x.clave, h: '#' + x.pantalla, go: () => { if (x.estrategia) app.sel = x.estrategia; }, abierto: x.clave && S.abre === x.clave, on: S.abre === x.clave ? 'true' : 'false', abre: () => this.setState({ abre: S.abre === x.clave ? null : x.clave, motivo: '', mal: null }), guardar: () => manda({ accion: 'revisado', clave: x.clave, texto: S.motivo ?? '' }, { abre: null, motivo: '' }), ic: x.grave ? IC.no : IC.av, c: x.grave ? 'var(--neg)' : 'var(--av)' })), bien: !na,
      per: seg([['sem', '7 días'], ['mes', MESES[+mes.slice(5) - 1].replace(/^./, x => x.toUpperCase())], ['todo', 'Desde el ' + fd(d.dias[0][0])]], per, x => this.setState({ per: x })),
      curva: g, total: susd(s[s.length - 1], 2), totald: `cerrado en ${N - de} días, con ${ops.length} operaciones`,
      cab: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Finde', 'Semana'], celdas, nohay: !d.posiciones.length,
      pos: d.posiciones.map(p => ({ ...p, desde: 'desde el ' + fh(p.entrada), l: `${p.lado > 0 ? 'Compra' : 'Venta'} ${p.simbolo}, ${num(p.lotes, 2)} lotes`, ft: susd(p.flotante, 2), fc: colv(p.flotante), st: p.al_stop === null ? 'sin stop' : susd(p.al_stop) + ' al stop' })),
    };
  }
});
