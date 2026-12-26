// Monte Carlo de la cuenta: repite trozos de 10 días de los backtests, elegidos al azar, y aplica las reglas de la cuenta.
// No usa nada del navegador, así que también se prueba desde Node.

const BLOQUE = 10;
const MAX_FASE = 1000;          // días de mercado que se dan como mucho a cada fase
const FASE2 = 5;                // % de beneficio que pide la fase 2
const COBRO = { cada: 10, minimo: 1, parte: .8, riesgo: .5 };       // días de mercado, % de la cuenta, reparto, tamaño ya financiada

const azar = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const orden = a => Float64Array.from(a).sort();
export const mediana = a => a.length ? orden(a)[a.length >> 1] : null;
export const cuantil = (a, p) => a.length ? orden(a)[Math.min(a.length - 1, Math.floor(a.length * p))] : 0;

// Resultado de cada día en % de la cuenta, para cada nivel de riesgo (entero y con los recortes).
// El riesgo solo cambia las estrategias propias: los EAs llevan su lote. La ventaja quita parte de la media del backtest.
export function sumar(sim, pesos, { riesgo = 1, ventaja = .5, inicial = 10000, niveles = 3 } = {}) {
  const total = Array.from({ length: niveles }, () => new Float64Array(sim.n));
  for (const s of sim.series) {
    const k = (pesos[s.id] ?? 0) * (s.propia ? riesgo : 1) / inicial * 100;
    if (!k) continue;
    total.forEach((t, i) => {
      const v = s.niveles[Math.min(i, s.niveles.length - 1)];
      let media = 0; for (const x of v) media += x; media *= (1 - ventaja) / sim.n;
      for (let d = 0; d < sim.n; d++) t[d] += (v[d] - media) * k;
    });
  }
  return total;
}

// c: la cuenta. plazo: días de mercado en total. Con cobrar, sigue después de aprobar y va pidiendo cobros.
export function simular(sim, c, pesos, { riesgo = 1, ventaja = .5, n = 2000, plazo = Infinity, cobrar = false, caminos = 0 } = {}) {
  const op = { ventaja, inicial: c.inicial, niveles: c.recortes.length + 1 };
  const reto = sumar(sim, pesos, { ...op, riesgo }), financiada = cobrar ? sumar(sim, pesos, { ...op, riesgo: riesgo * COBRO.riesgo }) : null;
  const muere = (c.corte / c.inicial - 1) * 100, peorDia = -c.corte_dia / c.inicial * 100;
  const fases = [[(c.objetivo / c.inicial - 1) * 100, 0], [FASE2, 0]].slice(c.fase - 1);
  fases[0][1] = (c.equity / c.inicial - 1) * 100;
  const pasa = fases.map(() => []), lineas = [], cobros = [], total = [];
  let quemaReto = 0, pierde = 0, sinCobrar = 0;
  for (let k = 0; k < n; k++) {
    const g = azar(11 + k * 7919);
    let t = 0, viva = true, sigue = true, b = 0, i = 0;
    const paso = (tabla, e) => {
      if (b % BLOQUE === 0) i = Math.floor(g() * (sim.n - BLOQUE + 1));
      let nivel = 0; c.recortes.forEach(([x], j) => { if (e <= x) nivel = j + 1; });
      const v = Math.max(tabla[nivel][i + b % BLOQUE], peorDia); b++; t++;
      return e + v;
    };
    fases.forEach(([objetivo, inicio], f) => {
      if (!sigue) return;
      let e = inicio, u = 0, fin = 0; b = 0;
      const linea = !f && k < caminos ? [e] : null;
      while (t < plazo && u < MAX_FASE) {
        e = paso(reto, e); u++;
        if (linea && linea.length <= 250) linea.push(e);
        if (e <= muere) { fin = -1; break; }
        if (e >= objetivo && u >= (f ? c.dias_minimos : c.dias_minimos - c.dias_operados)) { fin = 1; break; }
      }
      if (linea) lineas.push({ puntos: linea, fin });
      if (fin > 0) pasa[f].push(t); else { sigue = false; viva = fin === 0; }
    });
    if (!viva) quemaReto++;
    const pagos = [];
    if (sigue && cobrar) {
      let e = 0, u = 0; b = 0;
      while (t < plazo) {
        e = paso(financiada, e); u++;
        if (e <= muere) { viva = false; break; }
        if (u >= COBRO.cada && e >= COBRO.minimo) { pagos.push([t, e / 100 * c.inicial * COBRO.parte]); e = 0; u = 0; }
      }
    }
    cobros.push(pagos); total.push(pagos.reduce((a, p) => a + p[1], 0));
    if (!viva) { pierde++; if (!pagos.length) sinCobrar++; }
  }
  const parte = x => x / n * 100, fase = f => ({ p: parte(pasa[f].length), dia: mediana(pasa[f]) });
  return {
    fase1: c.fase === 1 ? fase(0) : null, fase2: fase(pasa.length - 1), aprueba: parte(pasa[pasa.length - 1].length), dias: mediana(pasa[pasa.length - 1]), quema: parte(quemaReto), lineas,
    cobros: [0, 1, 2, 3, 4].map(j => { const a = cobros.filter(p => p.length > j).map(p => p[j]); return { p: parte(a.length), dia: mediana(a.map(x => x[0])), valor: mediana(a.map(x => x[1])) }; }),
    media: total.reduce((a, b) => a + b, 0) / n, mediana: cuantil(total, .5), alto: cuantil(total, .9), pierde: parte(pierde), sinCobrar: parte(sinCobrar),
  };
}

// Un año sin límites ni cobros: mal año, media y buen año, y la caída que se alcanza en 1 de cada 10.
export function unAnio(sim, c, pesos, ventaja, n = 600, dias = 252, cada = 6) {
  const [v] = sumar(sim, pesos, { ventaja, inicial: c.inicial, niveles: 1 }), cortes = Array.from({ length: dias / cada + 1 }, () => []), caidas = [];
  for (let k = 0; k < n; k++) {
    const g = azar(5 + k * 7919); let e = 0, alto = 0, caida = 0, i = 0; cortes[0].push(0);
    for (let d = 0; d < dias; d++) {
      if (d % BLOQUE === 0) i = Math.floor(g() * (sim.n - BLOQUE + 1));
      e += v[i + d % BLOQUE]; alto = Math.max(alto, e); caida = Math.max(caida, alto - e);
      if ((d + 1) % cada === 0) cortes[(d + 1) / cada].push(e);
    }
    caidas.push(caida);
  }
  const $ = c.inicial / 100, media = v.reduce((a, b) => a + b, 0) / sim.n * $;
  return { bajo: cortes.map(a => cuantil(a, .05) * $), alto: cortes.map(a => cuantil(a, .95) * $), medio: cortes.map((_, i) => media * i * cada), mes: media * 21, caida: cuantil(caidas, .9) * $ };
}
