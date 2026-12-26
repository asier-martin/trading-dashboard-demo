// Arranque: pide los datos al programa de Python, los renueva cada minuto y enseña la pantalla elegida.
import { Componente, registrar, montar, pintar } from './motor.js';
import { app, pedir } from './base.js';
import { PANTALLAS } from './piezas.js';
import './pantallas/resumen.js';
import './pantallas/cuentas.js';
import './pantallas/estrategias.js';
import './pantallas/riesgo.js';
import './pantallas/challenge.js';
import './pantallas/cobros.js';
import './pantallas/carteras.js';
import './pantallas/laboratorio.js';
import './pantallas/operaciones.js';
import './pantallas/diario.js';
import './pantallas/conexiones.js';

const CADA = 60_000;

registrar('App', `<div class="r"><div class="w"><usa que="Menu" activo="{{activa}}"></usa>
<main class="w" style="flex:1;min-height:0">
<si v="{{error}}"><div role="alert" class="p" style="background:var(--negf);color:var(--neg)">{{error}}</div></si>
<si v="{{lista}}"><usa que="{{activa}}"></usa></si>
<si v="{{vacia}}"><section class="p" style="flex:1"><h1>Todavía no hay datos de MT5</h1><p style="max-width:68ch">El panel busca el archivo <code>cartera_ftmo_vivo.json</code> en la carpeta <code>privado</code> y en Google Drive para ordenadores. En cuanto aparezca en uno de los dos sitios, se verá aquí.</p></section></si>
<si v="{{carga}}"><p class="p m" style="margin:0;flex:1">Leyendo tus datos…</p></si>
</main></div></div>`, class extends Componente {
  valores() {
    const d = app.d;
    return { activa: pantalla(), error: app.error, lista: d && !d.sin_datos, vacia: d?.sin_datos, carga: !d && !app.error };
  }
});

const pantalla = () => { const h = location.hash.slice(1); return PANTALLAS.some(p => p[0] === h) ? h : 'Resumen'; };
const raiz = montar(document.getElementById('panel'), 'App');
const todo = () => { document.title = PANTALLAS.find(p => p[0] === pantalla())[1] + ' · Cartera'; pintar(raiz); };

app.recargar = async () => {
  try {
    const [d, sim] = await Promise.all(['datos', 'simulacion'].map(async x => { const r = await pedir(x); const j = await r.json(); if (!r.ok) throw Error(j.error); return j; }));
    // si la cartera no ha cambiado se conserva el mismo objeto, para no repetir las simulaciones
    if (JSON.stringify(sim) !== app.simTexto) { app.simTexto = JSON.stringify(sim); app.sim = sim; }
    app.d = d; app.error = null;
  } catch (e) {
    app.error = e instanceof TypeError ? 'El panel se ha cerrado. Vuelve a abrir «Abrir panel» y recarga esta página.' : 'No he podido leer los datos. ' + e.message;
  }
  todo();
};
addEventListener('hashchange', () => { todo(); scrollTo(0, 0); });
setInterval(() => { if (!document.hidden) app.recargar(); }, CADA);
document.addEventListener('visibilitychange', () => { if (!document.hidden) app.recargar(); });
app.recargar();
