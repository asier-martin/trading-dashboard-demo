// Motor de plantillas: convierte una plantilla HTML y los valores de una pantalla en elementos de la página.
//
//   {{ruta.valor}}                       escribe un valor
//   <si v="{{x}}">...</si>               solo si x es verdadero
//   <cada en="{{lista}}" como="e">       repite para cada elemento
//   <usa que="Grafico" g="{{datos}}">    inserta otro componente
//   onClick="{{funcion}}"                conecta un evento
//
// Los textos se escriben siempre como texto, nunca como HTML: un comentario raro de MT5 no puede ejecutar nada.

const VACIOS = new Set(['input', 'br', 'hr', 'img']);
const SVG = 'http://www.w3.org/2000/svg';
const componentes = {};

export class Componente {
  constructor(props) { this.props = props; this.state = {}; }
  setState(cambio) { Object.assign(this.state, cambio); pintar(this); }
  valores() { return {}; }
}

export function registrar(nombre, plantilla, clase) {
  componentes[nombre] = { arbol: analizar(plantilla), clase };
}

export function analizar(texto) {
  const raiz = { hijos: [] }, pila = [raiz];
  const partes = /<!--[\s\S]*?-->|<(\/?)([\w-]+)((?:\s+[\w:-]+(?:="[^"]*")?)*)\s*(\/?)>|[^<]+/g;
  for (const m of texto.matchAll(partes)) {
    const padre = pila[pila.length - 1];
    if (m[0].startsWith('<!--')) continue;
    if (!m[2]) { if (m[0].trim() || !m[0].includes('\n')) padre.hijos.push({ texto: m[0].replace(/&nbsp;/g, '\u00a0').replace(/&lt;/g, '<').replace(/&amp;/g, '&') }); continue; }
    if (m[1]) {
      if (padre.etiqueta !== m[2]) throw Error(`Plantilla mal cerrada: </${m[2]}> dentro de <${padre.etiqueta}>`);
      pila.pop(); continue;
    }
    const nodo = { etiqueta: m[2], atributos: [...m[3].matchAll(/([\w:-]+)(?:="([^"]*)")?/g)].map(a => [a[1], a[2] ?? '']), hijos: [] };
    padre.hijos.push(nodo);
    if (!m[4] && !VACIOS.has(m[2])) pila.push(nodo);
  }
  if (pila.length > 1) throw Error(`Falta cerrar <${pila[pila.length - 1].etiqueta}>`);
  return raiz.hijos;
}

const buscar = (ruta, ambito) => ruta.trim().split('.').reduce((v, clave) => v?.[clave], ambito);

function valor(texto, ambito) {
  const unico = texto.match(/^\{\{([^}]+)\}\}$/);
  if (unico) return buscar(unico[1], ambito);
  return texto.replace(/\{\{([^}]+)\}\}/g, (_, ruta) => buscar(ruta, ambito) ?? '');
}

function resolver(nodos, ambito, salida = []) {
  for (const n of nodos) {
    if (n.texto !== undefined) { salida.push({ texto: String(valor(n.texto, ambito) ?? '') }); continue; }
    const a = Object.fromEntries(n.atributos.map(([k, v]) => [k, valor(v, ambito)]));
    if (n.etiqueta === 'si') { if (a.v) resolver(n.hijos, ambito, salida); }
    else if (n.etiqueta === 'cada') (a.en ?? []).forEach(x => resolver(n.hijos, { ...ambito, [a.como]: x }, salida));
    else if (n.etiqueta === 'usa') salida.push({ componente: a.que, props: a });
    else salida.push({ etiqueta: n.etiqueta, atributos: a, hijos: resolver(n.hijos, ambito) });
  }
  return salida;
}

function crear(v, padre) {
  if (v.texto !== undefined) return document.createTextNode(v.texto);
  if (v.componente) { const e = document.createElement('div'); e.style.display = 'contents'; e._nombre = v.componente; return e; }
  const enSvg = v.etiqueta === 'svg' || padre.namespaceURI === SVG;
  return enSvg ? document.createElementNS(SVG, v.etiqueta) : document.createElement(v.etiqueta);
}

const sirve = (e, v) => v.texto !== undefined ? e.nodeType === 3
  : v.componente ? e._nombre === v.componente : e.nodeType === 1 && !e._nombre && e.localName === v.etiqueta;

function ajustar(padre, lista) {
  lista.forEach((v, i) => {
    let e = padre.childNodes[i];
    if (!e || !sirve(e, v)) {
      const nuevo = crear(v, padre);
      if (e) padre.replaceChild(nuevo, e); else padre.appendChild(nuevo);
      e = nuevo;
    }
    if (v.texto !== undefined) { if (e.data !== v.texto) e.data = v.texto; return; }
    if (v.componente) { montar(e, v.componente, v.props); return; }
    atributos(e, v.atributos);
    ajustar(e, v.hijos);
    // el valor de un <select> solo se puede poner cuando ya tiene sus opciones
    if ('value' in v.atributos && 'value' in e && e.value !== String(v.atributos.value)) e.value = v.atributos.value;
  });
  while (padre.childNodes.length > lista.length) padre.removeChild(padre.lastChild);
}

function atributos(e, nuevos) {
  const viejos = e._atributos ?? {};
  e._eventos ??= {};
  for (const k of Object.keys(viejos)) if (!(k in nuevos) && !k.startsWith('on')) e.removeAttribute(k);
  for (const [k, v] of Object.entries(nuevos)) {
    if (k.startsWith('on')) {
      const evento = k.slice(2).toLowerCase();
      if (!(evento in e._eventos)) e.addEventListener(evento, x => e._eventos[evento]?.(x));
      e._eventos[evento] = v;
    } else if (viejos[k] !== v) {
      if (v === undefined || v === null || v === false) e.removeAttribute(k); else e.setAttribute(k, v);
    }
  }
  e._atributos = nuevos;
}

export function montar(anfitrion, nombre, props = {}) {
  const { clase } = componentes[nombre] ?? (() => { throw Error('No existe el componente ' + nombre); })();
  if (anfitrion._instancia?.nombre !== nombre) {
    anfitrion._instancia = new clase(props);
    Object.assign(anfitrion._instancia, { nombre, anfitrion });
  }
  anfitrion._instancia.props = props;
  pintar(anfitrion._instancia);
  return anfitrion._instancia;
}

export function pintar(c) {
  ajustar(c.anfitrion, resolver(componentes[c.nombre].arbol, c.valores()));
}
