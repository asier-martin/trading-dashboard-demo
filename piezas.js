// Gráfico, regla de límite y barra de arriba: las piezas que usan todas las pantallas.
import { Componente, registrar } from './motor.js';
import { DEMO, app, hace } from './base.js';

registrar('Grafico', `<div role="img" aria-label="{{g.alt}}" style="position:relative;height:{{g.h}};margin:8px 0 34px 54px" onMouseMove="{{mover}}" onMouseLeave="{{salir}}">
<cada en="{{g.yt}}" como="y"><div style="position:absolute;left:0;right:0;top:{{y.y}};border-top:1px solid var(--line)"><span class="nu" style="position:absolute;right:calc(100% + 8px);top:-9px;line-height:18px;color:var(--mut)">{{y.t}}</span></div></cada>
<cada en="{{g.bars}}" como="b"><div style="position:absolute;left:{{b.x}};top:{{b.y}};width:{{b.w}};height:{{b.h}};background:{{b.c}}"></div></cada>
<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">
<cada en="{{g.areas}}" como="a"><path d="{{a.d}}" fill="{{a.c}}" fill-opacity="{{a.o}}"></path></cada>
<cada en="{{g.lines}}" como="l"><path d="{{l.d}}" fill="none" stroke="{{l.c}}" stroke-width="{{l.w}}" stroke-opacity="{{l.o}}" stroke-dasharray="{{l.dash}}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"></path></cada>
</svg>
<cada en="{{g.refs}}" como="r"><div style="position:absolute;left:0;right:0;top:{{r.y}};border-top:1.5px dashed {{r.c}}"><span style="position:absolute;left:0;top:{{r.dy}};line-height:18px;color:{{r.c}};background:var(--pan);padding:0 6px 0 0;white-space:nowrap">{{r.t}}</span></div></cada>
<cada en="{{g.marks}}" como="k"><div style="position:absolute;top:0;bottom:0;left:{{k.x}};border-left:1.5px dotted {{k.c}}"><si v="{{k.n}}"><span style="position:absolute;top:-4px;left:0;transform:translateX(-50%);min-width:20px;height:20px;box-sizing:border-box;padding:0 5px;display:grid;place-items:center;font-size:12px;font-weight:600;line-height:1;white-space:nowrap;background:{{k.cn}};color:var(--pan)">{{k.n}}</span></si></div></cada>
<cada en="{{g.pts}}" como="p"><div style="position:absolute;left:{{p.x}};top:{{p.y}};width:9px;height:9px;margin:-6.5px 0 0 -6.5px;border:2px solid var(--pan);border-radius:50%;background:{{p.c}}"></div></cada>
<cada en="{{g.xt}}" como="x"><span style="position:absolute;left:{{x.x}};top:calc(100% + 8px);transform:{{x.tr}};line-height:18px;color:var(--mut);white-space:nowrap">{{x.t}}</span></cada>
<si v="{{tip}}"><div style="position:absolute;top:0;bottom:0;left:{{tip.x}};border-left:1px solid var(--mut);pointer-events:none"></div>
<div style="position:absolute;top:0;left:{{tip.x}};transform:{{tip.tr}};z-index:3;background:var(--side);color:#fff;border-radius:4px;padding:8px 11px;line-height:1.5;white-space:nowrap;pointer-events:none"><div style="color:var(--sidem)">{{tip.t}}</div>
<cada en="{{tip.f}}" como="f"><div style="display:flex;align-items:center;gap:8px"><span style="width:12px;height:3px;background:{{f.c}}"></span><b style="font-weight:600">{{f.v}}</b><span style="color:var(--sidem)">{{f.n}}</span></div></cada></div></si>
</div>`, class extends Componente {
  valores() {
    const g = this.props.g, T = g.tips ?? [], i = this.state.i, t = i != null && T[i];
    const x = T.length > 1 ? (g.centro ? (i + .5) / T.length : i / (T.length - 1)) * 100 : 50;
    return {
      g: { ...g, lines: (g.lines ?? []).map(l => ({ w: 2, o: 1, dash: 'none', ...l })) },
      tip: t ? { ...t, x: x + '%', tr: x > 55 ? 'translateX(calc(-100% - 10px))' : 'translateX(10px)' } : null,
      mover: e => {
        if (!T.length) return;
        const r = e.currentTarget.getBoundingClientRect(), q = (e.clientX - r.left) / r.width;
        const n = Math.max(0, Math.min(T.length - 1, g.centro ? Math.floor(q * T.length) : Math.round(q * (T.length - 1))));
        if (n !== i) this.setState({ i: n });
      },
      salir: () => this.setState({ i: null }),
    };
  }
});

registrar('Regla', `<span role="img" aria-label="{{r.alt}}" style="display:block;position:relative;height:6px;background:var(--line)"><span style="position:absolute;top:0;bottom:0;left:{{r.fx}};width:{{r.fw}};background:{{r.c}}"></span><span style="position:absolute;top:-4px;bottom:-4px;left:{{r.ini}};border-left:1px solid var(--mut)"></span><span style="position:absolute;top:-5px;bottom:-5px;left:{{r.x}};width:3px;margin-left:-1px;background:var(--ink)"></span></span><span class="m nu" style="display:flex;justify-content:space-between;margin-top:8px"><span>{{r.a}}</span><span>{{r.b}}</span></span>`, class extends Componente { valores() { return { r: this.props.r }; } });

export const PANTALLAS = [['Resumen', 'Resumen'], ['Cuentas', 'Cuentas'], ['Estrategias', 'Estrategias'], ['Riesgo', 'Riesgo'], ['Challenge', 'Challenge'], ['Cobros', 'Cobros'], ['Carteras', 'Probar cartera'], ['Laboratorio', 'Laboratorio'],
  ['Operaciones', 'Operaciones'], ['Diario', 'Diario'], ['Conexiones', 'Conexiones']];

registrar('Menu', `<header style="display:flex;flex-wrap:wrap;align-items:center;gap:0 18px;background:var(--pan);padding:0 14px"><span style="font:600 16px/46px var(--fd)">Cartera</span>
<nav aria-label="Secciones" class="nav sx" style="display:flex;flex:1 1 300px;min-width:0"><cada en="{{items}}" como="i"><a href="{{i.h}}" class="{{i.k}}" aria-current="{{i.cur}}">{{i.t}}</a></cada></nav>
<si v="{{aviso}}"><span class="demo" style="color:var(--av);line-height:30px">{{aviso}}</span></si></header>`, class extends Componente {
  valores() {
    const a = this.props.activo, d = app.d, viejo = d?.cuenta && !d.ejemplo && d.cuenta.minutos > 60;
    return { aviso: DEMO ? 'Demo con datos inventados' : d?.ejemplo ? 'Datos de ejemplo, inventados' : viejo ? 'Datos de ' + hace(d.cuenta.minutos) : '', items: PANTALLAS.map(([h, t]) => ({ h: '#' + h, t, cur: h === a ? 'page' : null, k: h === a ? 'on' : '' })) };
  }
});
