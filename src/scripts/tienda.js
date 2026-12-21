import { CONFIG } from '../config.js';
import DATOS from '../data/vehiculos.json';
import AUTOS from '../data/autos.json'; // marcas/modelos que aparecen en las aplicaciones de los filtros

// ------------------------------------------------------------
// Categorías (orden en pantalla). "service": entra en "Armá tu service".
// ------------------------------------------------------------
const CATEGORIAS = [
  { id: 'aceite', nombre: 'Aceites de motor', service: false },
  { id: 'filtro-aceite', nombre: 'Filtros de aceite', service: true },
  { id: 'filtro-aire', nombre: 'Filtros de aire', service: true },
  { id: 'filtro-habitaculo', nombre: 'Filtros de habitáculo', service: true },
  { id: 'filtro-combustible', nombre: 'Filtros de combustible', service: true },
  { id: 'kit-filtros', nombre: 'Kits de filtros', service: false },
  { id: 'filtro-transmision', nombre: 'Filtros de caja automática', service: false },
  { id: 'filtro-otros', nombre: 'Otros filtros', service: false },
  { id: 'correas', nombre: 'Correas', service: false },
  { id: 'distribucion', nombre: 'Kits de distribución', service: false },
  { id: 'kit-accesorios', nombre: 'Tensores y accesorios', service: false },
  { id: 'bomba-agua', nombre: 'Bombas de agua y termostatos', service: false },
  { id: 'aceite-transmision', nombre: 'Aceites de caja y diferencial', service: false },
  { id: 'refrigerante', nombre: 'Refrigerantes', service: false },
  { id: 'lubricantes-otros', nombre: 'Grasas y otros lubricantes', service: false },
];
// Líneas que se comparan lado a lado (repuesto Renault vs alternativa Motrio)
const LINEAS_COMPARABLES = ['Original', 'Motrio'];
// Cuántos productos se muestran por categoría antes de "Ver más"
const POR_PAGINA = { todas: 6, una: 36 };
const nombreCat = (id) => CATEGORIAS.find((c) => c.id === id)?.nombre ?? id;

const ICONOS = {
  aceite: '<path d="M7 8h7l3 3v9H7z"/><path d="M9 8V5h3v3"/><path d="M17 11l3-2"/>',
  'filtro-aceite': '<rect x="7" y="4" width="10" height="16" rx="2"/><path d="M7 9h10M7 15h10"/>',
  'filtro-aire': '<rect x="4" y="6" width="16" height="12" rx="2"/><path d="M8 6v12M12 6v12M16 6v12"/>',
  'filtro-habitaculo': '<path d="M3 8h18M3 16h18"/><path d="M5 8l2 8M9 8l2 8M13 8l2 8M17 8l2 8"/>',
  'filtro-combustible': '<path d="M6 20V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14M4 20h13"/><path d="M15 9h2a2 2 0 0 1 2 2v5a1.5 1.5 0 0 0 3 0V8l-3-3"/>',
  distribucion: '<circle cx="7" cy="12" r="3"/><circle cx="17" cy="12" r="3"/><path d="M7 9h10M7 15h10"/>',
  'kit-accesorios': '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
  'bomba-agua': '<path d="M12 3c-3 4-5 7-5 10a5 5 0 0 0 10 0c0-3-2-6-5-10z"/>',
  'kit-filtros': '<rect x="3" y="7" width="7" height="12" rx="1.5"/><rect x="14" y="7" width="7" height="12" rx="1.5"/><path d="M3 11h7M14 11h7"/>',
  'filtro-transmision': '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>',
  'filtro-otros': '<rect x="7" y="4" width="10" height="16" rx="5"/><path d="M7 12h10"/>',
  correas: '<circle cx="6" cy="7" r="3"/><circle cx="18" cy="7" r="3"/><circle cx="12" cy="18" r="3"/><path d="M3.5 8.5 9.5 18M20.5 8.5 14.5 18M6 4h12"/>',
  'aceite-transmision': '<path d="M7 8h7l3 3v9H7z"/><path d="M9 8V5h3v3"/><circle cx="12" cy="15" r="2"/>',
  refrigerante: '<path d="M12 3v18M5 7l14 10M19 7 5 17"/>',
  'lubricantes-otros': '<path d="M8 21h8M10 21V11h4v10M9 11l1-6h4l1 6"/>',
};
const icono = (cat, clase = 'h-6 w-6') =>
  `<svg viewBox="0 0 24 24" class="${clase}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${ICONOS[cat] ?? ICONOS['filtro-aceite']}</svg>`;

// Producto especial: aceite a recomendar (para quien no sabe cuál lleva su motor)
const ACEITE_CONSULTA = {
  codigo: 'ACEITE',
  nombre: 'Aceite de motor recomendado para mi auto',
  categoria: 'aceite',
  linea: 'A confirmar',
  aplica: [],
  detalle: 'Te recomendamos viscosidad y cantidad según tu motor',
  precio: null,
};

// ------------------------------------------------------------
// Utilidades
// ------------------------------------------------------------
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
// Sinónimos para buscar por marca de auto (las listas usan abreviaturas distintas)
const SINONIMOS = [
  ['vw', 'volkswagen', 'volks'], ['mb', 'mercedes', 'benz', 'mercedes-benz'], ['chevrolet', 'chevr', 'chev', 'gm', 'chevy'],
  ['renault', 'ren'], ['peugeot', 'peug'], ['citroen', 'citr'], ['mitsubishi', 'mitsub'], ['habitaculo', 'cabina', 'habit', 'polen'],
  ['combustible', 'comb', 'nafta', 'gasoil'], ['distribucion', 'dist'],
];
const alternativas = (w) => SINONIMOS.find((g) => g.includes(w)) ?? [w];
const guardar = (k, v) => { try { localStorage.setItem('garaje.' + k, JSON.stringify(v)); } catch {} };
const PESOS = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
const plata = (n) => PESOS.format(n);
const leer = (k, d) => { try { return JSON.parse(localStorage.getItem('garaje.' + k)) ?? d; } catch { return d; } };

function parseCSV(texto) {
  const filas = [];
  let fila = [], campo = '', comillas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (comillas) {
      if (c === '"' && texto[i + 1] === '"') { campo += '"'; i++; }
      else if (c === '"') comillas = false;
      else campo += c;
    } else if (c === '"') comillas = true;
    else if (c === ',') { fila.push(campo); campo = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && texto[i + 1] === '\n') i++;
      fila.push(campo); filas.push(fila); fila = []; campo = '';
    } else campo += c;
  }
  if (campo || fila.length) { fila.push(campo); filas.push(fila); }
  const [cab, ...resto] = filas.filter((f) => f.some((x) => x.trim()));
  const claves = cab.map((h) => norm(h).trim());
  return resto.map((f) => Object.fromEntries(claves.map((k, i) => [k, (f[i] ?? '').trim()])));
}

async function cargarCatalogo() {
  const url = CONFIG.catalogoCsvUrl || '/catalogo.csv';
  let texto;
  try {
    const r = await fetch(url, { cache: 'no-cache' });
    if (!r.ok) throw new Error(r.status);
    texto = await r.text();
  } catch {
    const r = await fetch('/catalogo.csv'); // respaldo local
    texto = await r.text();
  }
  return parseCSV(texto)
    .filter((p) => p.codigo && p.nombre)
    .map((p) => ({
      codigo: p.codigo,
      nombre: p.nombre,
      categoria: p.categoria || 'otros',
      linea: p.linea || 'Original',
      aplica: (p.aplica || '').split(/[;|]/).map((x) => x.trim().toUpperCase()).filter(Boolean),
      detalle: p.detalle || p.tipo || '',
      vehiculo: p.vehiculo || '',
      tipo: p.tipo || '',
      segmento: p.segmento || '',
      equivale: p.equivale || '',
      precio: Number(String(p.precio || '').replace(/[^\d.]/g, '')) || null,
      foto: p.foto || '',
    }))
    .map((p) => ({ ...p, _cod: norm(p.codigo).replace(/[\s.\-/]/g, ''), _txt: norm(`${p.nombre} ${p.tipo} ${p.detalle} ${p.vehiculo} ${p.equivale} ${p.linea} ${p.segmento} ${nombreCat(p.categoria)} ${p.aplica.join(' ').replace(/:/g, ' ')}`) }));

}

// ------------------------------------------------------------
// Vehículos
// ------------------------------------------------------------
// Marcas: las de la tabla detallada (con año y motor) + las que salen de las aplicaciones de los filtros.
const MAYUS = (t) => norm(t).toUpperCase();
const primeraPalabra = (t) => MAYUS(t).split(/[\s(]/)[0];
const palabras = (t) => MAYUS(t).split(/[^A-Z0-9]+/).filter(Boolean);
const marcas = (() => {
  const nombres = [...new Set([...DATOS.marcas.map((m) => m.marca), ...Object.keys(AUTOS)])].sort((x, y) => x.localeCompare(y, 'es'));
  return nombres.map((marca) => {
    const det = DATOS.marcas.find((m) => m.marca === marca)?.modelos ?? [];
    const yaEstan = new Set(det.flatMap((m) => palabras(m.modelo)));
    const gen = Object.entries(AUTOS[marca] ?? {})
      .filter(([k]) => !yaEstan.has(primeraPalabra(k)))
      .map(([k, d]) => ({ clave: `G:${k}`, modelo: d.nombre, generico: true, base: `V:${MAYUS(marca)}:${MAYUS(k)}`, cils: d.cils }));
    const modelos = [...det, ...gen].sort((x, y) => x.modelo.localeCompare(y.modelo, 'es', { numeric: true }));
    return { marca, modelos };
  }).filter((m) => m.modelos.length);
})();
const buscarModelo = (marca, clave) => marcas.find((m) => m.marca === marca)?.modelos.find((m) => m.clave === clave);
const etiquetasVersion = (modelo, v) => {
  const t = [modelo.clave, v.comb === 'diesel' ? 'DIESEL' : 'NAFTA'];
  if (v.motor) t.push(v.motor, `${modelo.clave}:${v.motor}`);
  return t;
};
const nombreVersion = (v) => `${v.nombre}${v.motor ? ` (${v.motor})` : ''}${v.comb === 'diesel' ? ' · diésel' : ''}`;
const productoAplica = (p, etiquetas) => p.aplica.some((a) => etiquetas.includes(a));
// ¿El producto le va al auto elegido?
function aplicaA(p, au) {
  if (au.generico) {
    const base = au.modelo.base;
    return p.aplica.some((a) => a === base || (au.cil ? a === `${base}:${au.cil}` : a.startsWith(base + ':')));
  }
  if (productoAplica(p, au.etiquetas)) return true;
  // aplicaciones de las listas de filtros (MANN, WIX, Mahle...) para este modelo y cilindrada
  return p.aplica.some((a) => au.genericas.includes(a) || (au.genericasTodas && au.genericas.some((g) => a.startsWith(g + ':'))));
}

// ------------------------------------------------------------
// Estado
// ------------------------------------------------------------
let catalogo = [];
const estado = {
  auto: leer('auto', null), // { marca, modelo, anio, version: índice | 'ns' }
  categoria: 'todas',
  marca: 'todas',
  limites: {}, // categoría → cuántos se muestran (para "Ver más")
  busqueda: '',
  carrito: leer('carrito', []), // [{ codigo, cant }]
  preferencia: leer('preferencia', 'Original'),
};

function autoActual() {
  const a = estado.auto;
  if (!a?.marca || !a.modelo || a.version == null) return null;
  const modelo = buscarModelo(a.marca, a.modelo);
  if (!modelo) return null;
  if (modelo.generico) {
    const cil = a.version === 'todas' ? null : a.version;
    return { ...a, modelo, generico: true, cil, noSe: false, versiones: [] };
  }
  if (!a.anio) return null;
  const versionesAnio = modelo.versiones.filter((v) => a.anio >= v.desde && a.anio <= v.hasta);
  // modelos de las listas de filtros que corresponden a este modelo de la tabla detallada (ej. "Duster Oroch" → DUSTER, OROCH)
  const claves = Object.keys(AUTOS[a.marca] ?? {});
  const bases = palabras(modelo.modelo).filter((w) => claves.includes(w)).map((w) => `V:${MAYUS(a.marca)}:${w}`);
  const cilDe = (v) => v.nombre.match(/\d\.\d/)?.[0];
  if (a.version === 'ns') {
    return { ...a, modelo, versiones: versionesAnio, noSe: true, etiquetas: [...new Set(versionesAnio.flatMap((v) => etiquetasVersion(modelo, v)))], genericas: bases, genericasTodas: true };
  }
  const v = modelo.versiones[a.version];
  if (!v) return null;
  const cil = cilDe(v);
  return { ...a, modelo, versiones: [v], v, noSe: false, etiquetas: etiquetasVersion(modelo, v), genericas: cil ? bases.flatMap((b) => [b, `${b}:${cil}`]) : bases, genericasTodas: !cil };
}

function textoAuto(au) {
  if (au.generico) return `${au.marca} ${au.modelo.modelo}${au.cil ? ` ${au.cil}` : ' (motor a confirmar)'}`;
  return `${au.marca} ${au.modelo.modelo} ${au.anio}${au.noSe ? ' · motor a confirmar' : ` · ${nombreVersion(au.v)}`}`;
}

// ------------------------------------------------------------
// Selector de vehículo
// ------------------------------------------------------------
const opciones = (sel, items, placeholder) => {
  sel.innerHTML = `<option value="">${placeholder}</option>` + items.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');
};

function pintarSelector() {
  const sMarca = $('#sel-marca'), sModelo = $('#sel-modelo'), sAnio = $('#sel-anio'), sMotor = $('#sel-motor');
  const a = estado.auto || {};
  opciones(sMarca, marcas.map((m) => [m.marca, m.marca]), 'Elegí');
  sMarca.value = a.marca || '';

  const marca = marcas.find((m) => m.marca === a.marca);
  sModelo.disabled = !marca;
  opciones(sModelo, marca ? marca.modelos.map((m) => [m.clave, m.modelo]) : [], marca ? 'Elegí' : '—');
  sModelo.value = a.modelo || '';

  const modelo = marca && buscarModelo(a.marca, a.modelo);
  if (modelo?.generico) {
    // Modelos de las listas de filtros: sin año; el motor es la cilindrada que figura en las aplicaciones
    sAnio.disabled = true;
    opciones(sAnio, [], 'No hace falta');
    sMotor.disabled = false;
    opciones(sMotor, [...modelo.cils.map((c) => [c, `${c} L`]), ['todas', 'No sé / todas las versiones']], 'Elegí');
    sMotor.value = a.version ?? '';
    $('#no-se-motor').classList.add('hidden');
    $('#ayuda-motor').classList.remove('hidden');
    $('#ayuda-motor').textContent = 'Si no sabés la cilindrada, elegí "No sé" y te mostramos todo lo de ese modelo.';
    return pintarSelectorCerrado();
  }
  sAnio.disabled = !modelo;
  let anios = [];
  if (modelo) {
    const min = Math.min(...modelo.versiones.map((v) => v.desde));
    const max = Math.max(...modelo.versiones.map((v) => v.hasta));
    for (let y = max; y >= min; y--) anios.push([y, y]);
  }
  opciones(sAnio, anios, modelo ? 'Elegí' : '—');
  sAnio.value = a.anio || '';

  const versiones = modelo && a.anio ? modelo.versiones.map((v, i) => [i, v]).filter(([, v]) => a.anio >= v.desde && a.anio <= v.hasta) : [];
  sMotor.disabled = !versiones.length;
  opciones(sMotor, versiones.map(([i, v]) => [i, nombreVersion(v) + (v.supuesto ? ' *' : '')]), versiones.length ? 'Elegí' : '—');
  sMotor.value = a.version != null && a.version !== 'ns' ? a.version : '';

  const noSe = $('#no-se-motor'), ayuda = $('#ayuda-motor');
  noSe.classList.toggle('hidden', versiones.length < 2);
  ayuda.classList.toggle('hidden', versiones.length < 2);
  ayuda.textContent = versiones.length >= 2 ? 'Está en la cédula verde o en el manual.' : '';

  pintarSelectorCerrado();
}

function pintarSelectorCerrado() {
  const au = autoActual();
  $('#selector-abierto').classList.toggle('hidden', !!au);
  $('#selector-cerrado').classList.toggle('hidden', !au);
  if (au) {
    $('#auto-texto').textContent = au.generico ? `${au.marca} ${au.modelo.modelo}` : `${au.marca} ${au.modelo.modelo} ${au.anio}`;
    $('#auto-sub').innerHTML = au.generico
      ? `${au.cil ? `Motor ${esc(au.cil)} L` : 'Todas las versiones'} <span class="text-ambar">· compatibilidad según las listas de los fabricantes, confirmala con nosotros</span>`
      : au.noSe
      ? `Motor sin confirmar: te mostramos lo de todas sus versiones (${au.versiones.map((v) => esc(nombreVersion(v))).join(', ')}).`
      : esc(nombreVersion(au.v)) + (au.v.supuesto ? ' <span class="text-ambar">· verificá con nosotros</span>' : '');
  }
}

function setAuto(cambios) {
  estado.auto = { ...(estado.auto || {}), ...cambios };
  // Saltear pasos con una sola opción
  const a = estado.auto;
  const marca = marcas.find((m) => m.marca === a.marca);
  if (marca && !a.modelo && marca.modelos.length === 1) a.modelo = marca.modelos[0].clave;
  const modelo = marca && buscarModelo(a.marca, a.modelo);
  if (modelo?.generico) {
    a.anio = null;
    if (a.version == null && !modelo.cils.length) a.version = 'todas';
  } else if (modelo && !a.anio) {
    const min = Math.min(...modelo.versiones.map((v) => v.desde));
    const max = Math.max(...modelo.versiones.map((v) => v.hasta));
    if (min === max) a.anio = min;
  }
  if (modelo && !modelo.generico && a.anio && a.version == null) {
    const vs = modelo.versiones.map((v, i) => [i, v]).filter(([, v]) => a.anio >= v.desde && a.anio <= v.hasta);
    if (vs.length === 1) a.version = vs[0][0];
  }
  guardar('auto', estado.auto);
  estado.busqueda = '';
  estado.limites = {};
  $('#buscar').value = '';
  pintarTodo();
  if (autoActual()) $('#selector').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// ------------------------------------------------------------
// Aceite recomendado (regla general por marca, combustible y antigüedad; se confirma con el cliente)
// ------------------------------------------------------------
const ACEITES = { // [código 4 L, código 1 L, descripción]
  FR540: ['172995', '172996', '5W-40 sintético · norma Renault/PSA'],
  FR530: ['172895', '172896', '5W-30 sintético · norma Renault/PSA'],
  PLUS540: ['172795', '172796', '5W-40 sintético · norma VW/Mercedes/BMW'],
  FE530: ['171895', '171896', '5W-30 sintético · norma Ford'],
  D1530: ['171795', '171796', '5W-30 sintético · dexos1 (GM nafta)'],
  D2530: ['173895', '173896', '5W-30 sintético · dexos2 (GM diésel)'],
  DPF530: ['172695', '172696', '5W-30 sintético Low SAPS · diésel con filtro de partículas'],
  FS530: ['176095', '176096', '5W-30 sintético'],
  FS540: ['176195', '176196', '5W-40 sintético'],
  TS1040: ['176395', '176396', '10W-40 semisintético'],
  MI1540: ['174195', '174196', '15W-40 mineral · motores con muchos km'],
  SUPER2050: ['194095', '194096', '20W-50 mineral · motores viejos o gastados'],
  XV300: ['189295', '189296', '15W-40 diésel · motores sin filtro de partículas'],
};
const DIESEL_GEN = /^(S10|TRAILBLAZER|AMAROK|L200|D-MAX|SPRINTER|DUCATO|MASTER|TRAFIC|BOXER|JUMPER|H1|K2700|K2500|DAILY|TRANSIT|NP300|NAVARA|D22|SW4|FORTUNER|VITO)$/;
const AMBOS_GEN = /^(HILUX|RANGER|FRONTIER|PARTNER|BERLINGO|KANGOO|DUSTER|TERRANO|MONTERO|PAJERO|SPORTAGE|SORENTO|TUCSON|SANTA FE|CHEROKEE|COMMANDER|DEFENDER|DISCOVERY|PATROL|ECOSPORT|TORO|STRADA|FIORINO|DOBLO|CADDY|SAVEIRO|EXPRESS)$/;
const CLASICOS = /^(FALCON|TAUNUS|SIERRA|ESCORT|ORION|F-100|R4|R6|R9|R11|R12|R18|R19|R21|FUEGO|128|147|DUNA|REGATTA|TEMPRA|SPAZIO|UNO|504|505|405|GACEL|SENDA|CARAT|QUANTUM|SANTANA|POINTER|KADETT|MONZA|CORSA|CLASSIC|BEETLE)$/;
function aceitesPara(au) {
  const marca = au.marca;
  let diesel, nuevo = null, modeloG = '';
  if (au.generico) {
    modeloG = au.modelo.clave.slice(2);
    diesel = DIESEL_GEN.test(modeloG) ? true : AMBOS_GEN.test(modeloG) ? null : false;
  } else {
    const vs = au.versiones;
    diesel = vs.every((v) => v.comb === 'diesel') ? true : vs.some((v) => v.comb === 'diesel') ? null : false;
    nuevo = Number(au.anio) >= 2013;
  }
  const clasico = au.generico && CLASICOS.test(modeloG);
  const nafta = (() => {
    if (clasico) return ['TS1040', 'SUPER2050'];
    if (['Renault', 'Peugeot', 'Citroën', 'Nissan'].includes(marca)) return nuevo === false ? ['TS1040', 'FR540'] : ['FR540', 'TS1040'];
    if (['Volkswagen', 'Audi', 'Seat', 'Mercedes-Benz', 'BMW', 'Mini', 'Porsche'].includes(marca)) return ['PLUS540', 'TS1040'];
    if (marca === 'Ford') return ['FE530', 'TS1040'];
    if (marca === 'Chevrolet') return ['D1530', 'TS1040'];
    if (['Fiat', 'Jeep', 'Alfa Romeo', 'Chrysler', 'Dodge', 'RAM'].includes(marca)) return ['FS540', 'TS1040'];
    return ['FS530', 'TS1040'];
  })();
  const gasoleros = (() => {
    if (marca === 'Chevrolet') return ['D2530', 'XV300'];
    if (['Volkswagen', 'Audi', 'Mercedes-Benz', 'BMW'].includes(marca)) return ['PLUS540', 'DPF530'];
    if (['Renault', 'Peugeot', 'Citroën'].includes(marca)) return nuevo === false ? ['FR540', 'XV300'] : ['DPF530', 'FR540'];
    return nuevo === false ? ['XV300', 'DPF530'] : ['DPF530', 'XV300'];
  })();
  const claves = diesel === true ? gasoleros : diesel === false ? nafta : [nafta[0], gasoleros[0]];
  return [...new Set(claves)].map((k, i) => {
    const [c4, c1, desc] = ACEITES[k];
    const p = productoPorCodigo(c4);
    const esDiesel = gasoleros.includes(k) && !nafta.includes(k);
    const titulo = diesel === null ? (esDiesel ? 'Si es diésel' : 'Si es nafta') : i === 0 ? 'Recomendado' : 'Alternativa';
    return p ? { p, p1: productoPorCodigo(c1), desc, titulo } : null;
  }).filter(Boolean);
}

function bloqueAceites(au) {
  const recs = aceitesPara(au);
  if (!recs.length) return '';
  return `<div class="mb-4 rounded-2xl border border-ambar/30 bg-ambar/[.06] p-3 sm:p-4">
    <p class="mb-3 text-sm"><b class="text-ambar">Aceite para tu ${esc(au.modelo.modelo)}</b> <span class="text-gris">· recomendación general según marca y motor. Confirmá en el manual o preguntanos cuántos litros lleva.</span></p>
    <div class="grid gap-3 ${recs.length >= 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : recs.length === 2 ? 'sm:grid-cols-2' : ''}">${recs.map(({ p, p1, desc, titulo }) => `
      <div class="flex flex-col [&>article]:flex-1">
        <p class="mb-1.5 min-h-8 text-xs font-bold uppercase tracking-[.15em] ${titulo === 'Alternativa' ? 'text-gris' : 'text-ambar'}">${titulo === 'Alternativa' ? '' : '★ '}${titulo} <span class="font-medium normal-case tracking-normal text-texto/70">· ${esc(desc)}</span></p>
        ${tarjeta(p, au)}
        ${p1 ? `<p class="mt-1.5 text-xs text-gris">También en 1 litro: <b class="text-texto">${plata(p1.precio)}</b> <button data-mas="${esc(p1.codigo)}" class="ml-1 font-semibold text-ambar underline underline-offset-2">Agregar 1 L</button></p>` : ''}
      </div>`).join('')}
    </div>
  </div>`;
}

// ------------------------------------------------------------
// Armá tu service
// ------------------------------------------------------------
// Prioridad: la línea preferida (Original / Motrio); si no hay, la otra; si no, la opción con precio más barata.
function elegirParaService(au) {
  const pref = estado.preferencia;
  const otra = pref === 'Original' ? 'Motrio' : 'Original';
  return CATEGORIAS.filter((c) => c.service).map((c) => {
    const ops = catalogo.filter((p) => p.categoria === c.id && aplicaA(p, au));
    const conPrecio = ops.filter((p) => p.precio).sort((x, y) => x.precio - y.precio);
    const elegido = ops.find((p) => p.linea === pref) || ops.find((p) => p.linea === otra) || conPrecio[0] || ops[0];
    return { cat: c, producto: elegido };
  });
}

const insignia = (linea) => `<span class="rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${linea === 'Motrio' ? 'bg-ambar text-fondo' : 'bg-texto text-fondo'}">${esc(linea)}</span>`;

function pintarService() {
  const box = $('#service');
  const au = autoActual();
  if (!au || estado.busqueda) { box.classList.add('hidden'); return; }
  box.classList.remove('hidden');
  const items = elegirParaService(au);
  const aceite = aceitesPara(au)[0];
  const disponibles = items.filter((i) => i.producto);
  const total = disponibles.reduce((s, i) => s + (i.producto.precio || 0), 0) + (aceite?.p.precio || 0);
  const sinPrecio = disponibles.some((i) => !i.producto.precio);
  box.innerHTML = `
    <div class="fade-in overflow-hidden rounded-3xl border border-ambar/25 bg-gradient-to-br from-[#221a0f] via-panel to-panel text-texto">
      <div class="grid gap-6 p-5 sm:p-7 md:grid-cols-[1fr_1.3fr] md:items-center">
        <div>
          <p class="text-xs font-semibold uppercase tracking-[.2em] text-ambar">En un toque</p>
          <h2 class="mt-1 font-display text-2xl font-bold sm:text-3xl">Armá tu service</h2>
          <p class="mt-2 text-sm text-white/70">Los filtros que lleva tu ${esc(au.modelo.modelo)} en un service completo, más el aceite que le corresponde.</p>
          <div class="${au.generico ? 'hidden' : 'inline-flex'} mt-4 rounded-xl bg-white/10 p-1 text-sm" role="group" aria-label="Preferencia de marca">
            ${['Original', 'Motrio'].map((l) => `<button data-pref="${l}" class="rounded-lg px-3 py-1.5 font-semibold transition ${estado.preferencia === l ? 'bg-ambar text-fondo' : 'text-texto/70 hover:text-texto'}">${l === 'Motrio' ? 'Motrio (económico)' : 'Original'}</button>`).join('')}
          </div>
        </div>
        <div>
          <ul class="space-y-2">
            ${items.map(({ cat, producto }) => `
              <li class="flex items-center gap-3 rounded-xl ${producto ? 'bg-white/[.06]' : 'bg-white/[.03] opacity-60'} px-3 py-2.5">
                <span class="text-ambar">${icono(cat.id, 'h-5 w-5')}</span>
                <span class="flex-1 text-sm">${esc(cat.nombre.replace('Filtros', 'Filtro'))}</span>
                ${producto ? `<span class="hidden font-mono text-xs text-white/60 sm:inline">${esc(producto.codigo)}</span>${insignia(producto.linea)}<span class="w-20 text-right text-sm font-semibold">${producto.precio ? plata(producto.precio) : 'Consultar'}</span>`
                  : '<span class="text-xs text-white/60">Consultar</span>'}
              </li>`).join('')}
            <li class="flex items-center gap-3 rounded-xl bg-white/[.06] px-3 py-2.5">
              <span class="text-ambar">${icono('aceite', 'h-5 w-5')}</span>
              <span class="flex-1 text-sm">Aceite ${aceite ? `<span class="text-white/60">· ${esc(aceite.p.nombre)} 4 L</span>` : 'de motor'}</span>
              ${aceite ? `${insignia('YPF')}<span class="w-20 text-right text-sm font-semibold">${plata(aceite.p.precio)}</span>` : '<span class="text-xs text-white/60">Te lo recomendamos</span>'}
            </li>
          </ul>
          ${total ? `<p class="mt-3 text-right text-sm text-white/70">Total: <b class="text-base text-texto">${plata(total)}</b>${sinPrecio ? ' + lo que se consulta' : ''}${aceite ? ' · litros a confirmar' : ''}</p>` : ''}
          <button id="agregar-service" class="btn-ambar mt-3 w-full py-3 text-base">Agregar service completo (${disponibles.length + 1})</button>
        </div>
      </div>
    </div>`;
  box.querySelectorAll('[data-pref]').forEach((b) => b.addEventListener('click', () => {
    estado.preferencia = b.dataset.pref; guardar('preferencia', estado.preferencia); pintarService();
  }));
  $('#agregar-service').addEventListener('click', () => {
    disponibles.forEach(({ producto }) => agregar(producto.codigo, 1, true));
    agregar(aceite ? aceite.p.codigo : ACEITE_CONSULTA.codigo, 1, true);
    toast(`Service agregado: ${disponibles.length + 1} productos`);
    abrirCarrito();
  });
}

// ------------------------------------------------------------
// Catálogo
// ------------------------------------------------------------
// Productos según búsqueda o auto (sin filtrar por marca ni categoría)
function productosBase() {
  const au = autoActual();
  if (estado.busqueda) {
    const q = norm(estado.busqueda).replace(/[\s.\-/]/g, '');
    const palabras = norm(estado.busqueda).split(/\s+/).filter(Boolean);
    const grupos = palabras.map(alternativas);
    return catalogo.filter((p) => (q.length >= 2 && p._cod.includes(q)) || grupos.every((g) => g.some((w) => p._txt.includes(w))));
  }
  return au ? catalogo.filter((p) => aplicaA(p, au)) : catalogo;
}

function pintarFiltros(base) {
  // Marcas presentes en lo que se está viendo (más frecuentes primero)
  const cuenta = new Map();
  for (const p of base) cuenta.set(p.linea, (cuenta.get(p.linea) || 0) + 1);
  const lineas = [...cuenta.entries()].sort((x, y) => y[1] - x[1]).map(([l]) => l);
  if (estado.marca !== 'todas' && !cuenta.has(estado.marca)) estado.marca = 'todas';
  const porMarca = estado.marca === 'todas' ? base : base.filter((p) => p.linea === estado.marca);

  const presentes = new Set(porMarca.map((p) => p.categoria));
  const cats = [{ id: 'todas', nombre: 'Todo' }, ...CATEGORIAS.filter((c) => presentes.has(c.id) || (c.id === 'aceite' && estado.marca === 'todas'))];
  if (!cats.some((c) => c.id === estado.categoria)) estado.categoria = 'todas';
  $('#categorias').innerHTML = cats.map((c) => `<button class="chip" data-cat="${c.id}" aria-pressed="${estado.categoria === c.id}">${esc(c.nombre)}</button>`).join('');

  const marcasBox = $('#marcas');
  marcasBox.classList.toggle('hidden', lineas.length < 2);
  marcasBox.innerHTML = `<span class="shrink-0 text-xs font-semibold uppercase tracking-[.15em] text-gris">Marca</span>` +
    [['todas', 'Todas'], ...lineas.map((l) => [l, l])].map(([v, t]) => `<button class="chip px-3 py-1 text-xs" data-marca="${esc(v)}" aria-pressed="${estado.marca === v}">${esc(t)}${v !== 'todas' ? ` <span class="opacity-60">${cuenta.get(v)}</span>` : ''}</button>`).join('');
  return porMarca;
}

function cantidadEn(codigo) { return estado.carrito.find((i) => i.codigo === codigo)?.cant ?? 0; }

const precioHtml = (p, clase = 'text-lg') => p.precio
  ? `<p class="font-display ${clase} font-bold text-texto">${plata(p.precio)}</p>`
  : `<p class="text-sm font-semibold text-gris">Precio a consultar</p>`;

function tarjeta(p, au) {
  const cant = cantidadEn(p.codigo);
  const motores = au?.noSe
    ? au.versiones.filter((v) => productoAplica(p, etiquetasVersion(au.modelo, v))).map((v) => v.motor || v.nombre)
    : null;
  // Los Original/Motrio vienen de la tabla de aplicaciones Renault; el resto se vinculó leyendo la lista del fabricante.
  const largo = p.vehiculo.length > 90;
  const segmento = p.segmento && p.segmento !== 'Livianos' ? `<span class="rounded-md border border-linea px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-gris">${esc(p.segmento)}</span>` : '';
  return `
  <article class="card fade-in flex flex-col p-4 transition hover:border-ambar hover:shadow-[0_0_0_1px_var(--color-ambar)] focus-within:border-ambar">
    <div class="flex items-start gap-3">
      <div class="grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-xl ${p.linea === 'Motrio' ? 'bg-ambar-claro text-ambar' : 'bg-fondo text-texto'}">
        ${p.foto ? `<img src="${esc(p.foto)}" alt="" loading="lazy" class="h-full w-full object-cover" />` : icono(p.categoria, 'h-6 w-6')}
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-1.5">${insignia(p.linea)}${segmento}</div>
        <h3 class="mt-1.5 font-semibold leading-tight">${esc(p.nombre)}</h3>
        <p class="mt-0.5 text-xs text-gris">${p.tipo ? `${esc(p.tipo)} · ` : ''}<span class="font-mono">Cód. ${esc(p.codigo)}</span></p>
      </div>
    </div>
    ${p.vehiculo ? `
    <div class="mt-3 rounded-xl bg-fondo/70 px-3 py-2">
      <p class="text-[10px] font-bold uppercase tracking-[.15em] text-gris">${LINEAS_COMPARABLES.includes(p.linea) ? 'Aplica' : 'Para'}</p>
      <p class="${largo ? 'line-clamp-2' : ''} text-sm leading-snug text-texto/90">${esc(p.vehiculo)}</p>
      ${largo ? `<button data-expandir class="mt-0.5 text-xs font-medium text-ambar">Ver todo</button>` : ''}
    </div>` : ''}
    ${motores ? `<p class="mt-2 text-xs font-medium text-ambar">Para tu ${esc(au.modelo.modelo)} con motor ${esc(motores.join(' / '))}</p>` : ''}
    ${p.equivale ? `<p class="mt-2 text-xs text-gris">Equivale a <span class="font-mono text-texto/80">${esc(p.equivale)}</span></p>` : ''}
    <div class="mt-auto pt-4">
      <div class="mb-3">${precioHtml(p)}</div>
      ${cant
        ? `<div class="flex items-center justify-between rounded-xl bg-fondo p-1">
             <button data-menos="${esc(p.codigo)}" class="grid h-9 w-9 place-items-center rounded-lg bg-panel font-bold shadow-sm" aria-label="Quitar uno">−</button>
             <span class="text-sm font-semibold">${cant} en el pedido</span>
             <button data-mas="${esc(p.codigo)}" class="grid h-9 w-9 place-items-center rounded-lg bg-panel font-bold shadow-sm" aria-label="Agregar uno">+</button>
           </div>`
        : `<button data-mas="${esc(p.codigo)}" class="btn-agregar w-full">Agregar al pedido</button>`}
    </div>
  </article>`;
}

function tarjetaAceite(au) {
  const cant = cantidadEn(ACEITE_CONSULTA.codigo);
  return `
  <article class="card fade-in mb-3 flex flex-col justify-between gap-4 border-dashed p-5 sm:flex-row sm:items-center">
    <div class="flex items-center gap-3">
      <span class="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-ambar-claro text-ambar">${icono('aceite', 'h-7 w-7')}</span>
      <div>
        <h3 class="font-semibold">¿No sabés qué aceite lleva ${au ? `tu ${esc(au.modelo.modelo)}` : 'tu auto'}?</h3>
        <p class="text-sm text-gris">Agregalo así y te recomendamos viscosidad y litros según el motor.</p>
      </div>
    </div>
    ${cant ? `<button data-menos="${ACEITE_CONSULTA.codigo}" class="btn-suave shrink-0">✓ En el pedido · quitar</button>`
           : `<button data-mas="${ACEITE_CONSULTA.codigo}" class="btn-ambar shrink-0">Que me lo recomienden</button>`}
  </article>`;
}

const verMas = (cat, quedan) => quedan > 0
  ? `<button data-ver-mas="${cat}" class="btn-suave mt-3 w-full">Ver ${Math.min(quedan, POR_PAGINA.una)} más <span class="font-normal text-gris">(quedan ${quedan})</span></button>`
  : '';

function seccion(cat, productos, au) {
  const limite = estado.limites[cat] ?? (estado.categoria === 'todas' ? POR_PAGINA.todas : POR_PAGINA.una);
  const orig = productos.filter((p) => p.linea === 'Original');
  const motrio = productos.filter((p) => p.linea === 'Motrio');
  const comparar = au && orig.length && motrio.length;
  const titulo = `<div class="mb-3 mt-8 flex items-baseline justify-between gap-3"><h2 class="font-display text-xl font-bold">${esc(nombreCat(cat))}</h2><span class="shrink-0 text-xs text-gris">${productos.length.toLocaleString('es-AR')} ${productos.length === 1 ? 'opción' : 'opciones'}</span></div>`;
  let html = titulo;
  let resto = productos;
  if (comparar) {
    const col = (t, sub, ps) => `<div><p class="mb-2 text-xs font-semibold uppercase tracking-[.15em] text-gris">${t} <span class="font-normal normal-case tracking-normal">· ${sub}</span></p><div class="grid gap-3">${ps.map((p) => tarjeta(p, au)).join('')}</div></div>`;
    html += `<div class="grid gap-4 rounded-2xl bg-linea/40 p-3 sm:grid-cols-2 sm:p-4">${col('Original', 'repuesto de fábrica', orig)}${col('Motrio', 'alternativa económica', motrio)}</div>`;
    resto = productos.filter((p) => !LINEAS_COMPARABLES.includes(p.linea));
    if (resto.length) html += `<p class="mb-2 mt-5 text-xs font-semibold uppercase tracking-[.15em] text-gris">Otras marcas</p>`;
  }
  if (resto.length) html += `<div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">${resto.slice(0, limite).map((p) => tarjeta(p, au)).join('')}</div>${verMas(cat, resto.length - limite)}`;
  return html;
}

// Orden dentro de cada categoría: Original/Motrio primero, después con precio (livianos antes que pesados/maquinaria), después el resto.
const peso = (p) => (LINEAS_COMPARABLES.includes(p.linea) ? 0 : p.precio ? 1 : 3) + (/^(Pesados|Maquinaria)/.test(p.detalle) ? 1 : 0);

function pintarCatalogo() {
  const au = autoActual();
  const base = productosBase();
  const lista = pintarFiltros(base);
  const box = $('#resultados');
  let html = '';

  if (estado.busqueda) {
    html += `<p class="mt-4 text-sm text-gris">${lista.length.toLocaleString('es-AR')} resultado${lista.length === 1 ? '' : 's'} para “<b class="text-texto">${esc(estado.busqueda)}</b>” en todo el catálogo. <button id="limpiar-busqueda" class="font-medium text-ambar underline underline-offset-4">Limpiar</button></p>`;
  } else if (!au) {
    html += `<p class="mt-4 text-sm text-gris">Mostrando todo el catálogo (${catalogo.length.toLocaleString('es-AR')} productos). Elegí tu auto arriba para ver solo lo compatible, o buscá por código.</p>`;
  } else {
    html += `<p class="mt-4 text-sm text-gris">Lo que encontramos para tu auto según las listas de cada fabricante. <span class="text-ambar">Antes de comprar confirmá el código con nosotros</span> (ej. hay versiones nafta y diésel con la misma cilindrada).</p>`;
  }

  const porCat = new Map();
  for (const p of lista) { if (!porCat.has(p.categoria)) porCat.set(p.categoria, []); porCat.get(p.categoria).push(p); }
  const cats = estado.categoria === 'todas' ? CATEGORIAS.map((c) => c.id) : [estado.categoria];
  for (const c of cats) {
    const ps = (porCat.get(c) || []).sort((x, y) => peso(x) - peso(y));
    if (c === 'aceite' && estado.marca === 'todas' && (!estado.busqueda || norm('aceite').includes(norm(estado.busqueda)))) {
      const extra = (au && !estado.busqueda ? bloqueAceites(au) : '') + tarjetaAceite(au);
      html += ps.length ? seccion(c, ps, au).replace(/(<\/div>)/, `$1${extra}`) : `<div class="mb-3 mt-8"><h2 class="font-display text-xl font-bold">${esc(nombreCat(c))}</h2></div>${extra}`;
      continue;
    }
    if (ps.length) html += seccion(c, ps, au);
  }

  if (!lista.length) {
    const wa = linkWhatsApp(`Hola! Busco ${estado.busqueda ? `"${estado.busqueda}"` : 'repuestos'}${au ? ` para mi ${textoAuto(au)}` : ''}. ¿Lo tienen?`);
    html += `<div class="card mt-6 p-8 text-center"><p class="font-display text-lg font-bold">No lo encontramos en la web</p><p class="mt-1 text-sm text-gris">Seguramente lo conseguimos. Preguntanos directo.</p><a href="${wa}" target="_blank" rel="noopener" class="btn mt-4 bg-[#25D366] text-white">Consultar por WhatsApp</a></div>`;
  }
  box.innerHTML = html;
  $('#limpiar-busqueda')?.addEventListener('click', () => { estado.busqueda = ''; $('#buscar').value = ''; pintarTodo(); });
}

// ------------------------------------------------------------
// Carrito
// ------------------------------------------------------------
const productoPorCodigo = (c) => (c === ACEITE_CONSULTA.codigo ? ACEITE_CONSULTA : catalogo.find((p) => p.codigo === c));

function agregar(codigo, delta = 1, silencioso = false) {
  const i = estado.carrito.find((x) => x.codigo === codigo);
  if (i) {
    if (silencioso && delta > 0) return; // el service no duplica lo que ya está
    i.cant += delta;
  } else if (delta > 0) estado.carrito.push({ codigo, cant: delta });
  estado.carrito = estado.carrito.filter((x) => x.cant > 0 && productoPorCodigo(x.codigo));
  guardar('carrito', estado.carrito);
  if (!silencioso && delta > 0) toast(`Agregado: ${productoPorCodigo(codigo)?.nombre ?? codigo}`);
  pintarContador(delta > 0);
  pintarCatalogo();
  pintarCarrito();
}

function totales() {
  let total = 0, sinPrecio = 0;
  for (const i of estado.carrito) {
    const p = productoPorCodigo(i.codigo);
    if (!p) continue;
    if (p.precio) total += p.precio * i.cant; else sinPrecio += i.cant;
  }
  return { total, sinPrecio };
}

function pintarContador(animar) {
  const n = estado.carrito.reduce((s, i) => s + i.cant, 0);
  const { total } = totales();
  const c = $('#contador');
  c.textContent = n;
  c.classList.toggle('hidden', !n);
  if (animar) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
  $('#barra-cant').textContent = n;
  $('#barra-txt').textContent = n === 1 ? 'producto' : 'productos';
  $('#barra-total').textContent = total ? `· ${plata(total)}` : '';
  $('#barra-pedido').classList.toggle('hidden', !n);
  $('#barra-pedido').classList.toggle('flex', !!n);
  $('#wa-flotante').classList.toggle('hidden', !!n);
}

function pintarCarrito() {
  const box = $('#carrito-items');
  const items = estado.carrito.map((i) => ({ ...i, p: productoPorCodigo(i.codigo) })).filter((i) => i.p);
  $('#enviar-pedido').disabled = !items.length;
  const au = autoActual();
  if (!items.length) {
    box.innerHTML = `<div class="py-10 text-center text-gris"><p class="font-medium text-texto">Tu pedido está vacío</p><p class="mt-1 text-sm">Elegí tu auto y agregá lo que necesites.</p></div>`;
    return;
  }
  box.innerHTML = (au ? `<p class="mb-3 rounded-xl bg-panel px-3 py-2 text-xs text-gris">Para: <b class="text-texto">${esc(textoAuto(au))}</b></p>` : '') +
    items.map(({ p, cant }) => `
    <div class="flex items-center gap-3 rounded-xl bg-panel p-3">
      <span class="grid h-10 w-10 shrink-0 place-items-center rounded-lg ${p.linea === 'Motrio' ? 'bg-ambar-claro text-ambar' : 'bg-fondo'}">${icono(p.categoria, 'h-5 w-5')}</span>
      <div class="min-w-0 flex-1">
        <p class="truncate text-sm font-semibold">${esc(p.nombre)}${p.tipo ? ` <span class="font-normal text-gris">· ${esc(p.tipo)}</span>` : ''}</p>
        <p class="font-mono text-[11px] text-gris">${p.codigo === 'ACEITE' ? 'A recomendar' : `${esc(p.linea)} · ${esc(p.codigo)}`}</p>
        <p class="text-xs font-semibold ${p.precio ? 'text-texto' : 'text-gris'}">${p.precio ? `${plata(p.precio * cant)}${cant > 1 ? ` <span class="font-normal text-gris">(${plata(p.precio)} c/u)</span>` : ''}` : 'Precio a consultar'}</p>
      </div>
      <div class="flex items-center gap-1">
        <button data-menos="${esc(p.codigo)}" class="grid h-8 w-8 place-items-center rounded-lg bg-fondo font-bold" aria-label="Quitar uno">−</button>
        <span class="w-6 text-center text-sm font-semibold">${cant}</span>
        <button data-mas="${esc(p.codigo)}" class="grid h-8 w-8 place-items-center rounded-lg bg-fondo font-bold" aria-label="Agregar uno">+</button>
        <button data-quitar="${esc(p.codigo)}" class="ml-1 grid h-8 w-8 place-items-center rounded-lg text-gris transition hover:bg-red-500/15 hover:text-red-400" aria-label="Eliminar del pedido" title="Eliminar">${TACHO}</button>
      </div>
    </div>`).join('') +
    (() => {
      const { total, sinPrecio } = totales();
      return `<div class="mt-3 rounded-xl border border-linea px-4 py-3">
        <div class="flex items-baseline justify-between"><span class="text-sm text-gris">Total</span><span class="font-display text-2xl font-bold">${plata(total)}</span></div>
        ${sinPrecio ? `<p class="mt-1 text-xs text-gris">+ ${sinPrecio} ${sinPrecio === 1 ? 'producto' : 'productos'} con precio a consultar.</p>` : ''}
        <p class="mt-1 text-[11px] text-gris">Precios finales con IVA. Confirmamos stock por WhatsApp.</p>
      </div>`;
    })() +
    `<button data-vaciar class="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-linea px-3 py-2.5 text-sm font-semibold text-gris transition hover:border-red-500/40 hover:text-red-400">${TACHO} Vaciar carrito</button>`;
}

const TACHO = '<svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6M10 11v6M14 11v6"/></svg>';

function abrirCarrito() { $('#carrito').classList.remove('hidden'); document.body.style.overflow = 'hidden'; pintarCarrito(); }
function cerrarCarrito() { $('#carrito').classList.add('hidden'); document.body.style.overflow = ''; }

// ------------------------------------------------------------
// WhatsApp
// ------------------------------------------------------------
function linkWhatsApp(texto) {
  const num = String(CONFIG.whatsapp || '').replace(/\D/g, '');
  return `https://wa.me/${num}?text=${encodeURIComponent(texto)}`;
}

function armarMensaje() {
  const f = new FormData($('#form-pedido'));
  const au = autoActual();
  const lineas = [`Hola ${CONFIG.nombre}! Quiero hacer este pedido:`, ''];
  if (au) lineas.push(`🚗 *Auto:* ${textoAuto(au)}`, '');
  lineas.push('*Pedido:*');
  for (const i of estado.carrito) {
    const p = productoPorCodigo(i.codigo);
    if (!p) continue;
    lineas.push(p.codigo === 'ACEITE'
      ? `• ${i.cant} x Aceite de motor (recomendame viscosidad y litros)`
      : `• ${i.cant} x ${p.nombre}${p.tipo ? ` (${p.tipo})` : ''} — ${p.linea} — cód. ${p.codigo} — ${p.precio ? `${plata(p.precio * i.cant)}${i.cant > 1 ? ` (${plata(p.precio)} c/u)` : ''}` : 'precio a consultar'}`);
  }
  const { total, sinPrecio } = totales();
  if (total) lineas.push('', `*Total web:* ${plata(total)}${sinPrecio ? ' + lo que hay que consultar' : ''}`);
  lineas.push('');
  const nombre = String(f.get('nombre') || '').trim();
  if (nombre) lineas.push(`*Nombre:* ${nombre}`);
  const envio = f.get('entrega') === 'envio';
  const dir = String(f.get('direccion') || '').trim();
  lineas.push(`*Entrega:* ${envio ? `Envío${dir ? ` a ${dir}` : ''}` : 'Retiro en el local'}`);
  const com = String(f.get('comentario') || '').trim();
  if (com) lineas.push(`*Comentario:* ${com}`);
  return lineas.join('\n');
}

// ------------------------------------------------------------
// Varios
// ------------------------------------------------------------
let toastT;
function toast(t) {
  const el = $('#toast');
  el.textContent = t;
  el.style.opacity = '1';
  clearTimeout(toastT);
  toastT = setTimeout(() => (el.style.opacity = '0'), 1600);
}

function pintarTodo() {
  pintarSelector();
  pintarService();
  pintarCatalogo();
  pintarContador(false);
  pintarCarrito();
}

export async function iniciar() {
  $('#resultados').innerHTML = '<p class="mt-8 text-sm text-gris">Cargando catálogo…</p>';
  catalogo = await cargarCatalogo();
  estado.carrito = estado.carrito.filter((i) => productoPorCodigo(i.codigo));

  $('#sel-marca').addEventListener('change', (e) => setAuto({ marca: e.target.value, modelo: '', anio: null, version: null }));
  $('#sel-modelo').addEventListener('change', (e) => setAuto({ modelo: e.target.value, anio: null, version: null }));
  $('#sel-anio').addEventListener('change', (e) => setAuto({ anio: Number(e.target.value) || null, version: null }));
  $('#sel-motor').addEventListener('change', (e) => {
    const v = e.target.value;
    const gen = buscarModelo(estado.auto?.marca, estado.auto?.modelo)?.generico;
    setAuto({ version: v === '' ? null : gen ? v : Number(v) });
  });
  $('#no-se-motor').addEventListener('click', () => setAuto({ version: 'ns' }));
  $('#cambiar-auto').addEventListener('click', () => {
    estado.auto = { ...estado.auto, version: null };
    pintarTodo();
    $('#selector').scrollIntoView({ behavior: 'smooth' });
  });

  let t;
  $('#buscar').addEventListener('input', (e) => {
    clearTimeout(t);
    t = setTimeout(() => { estado.busqueda = e.target.value.trim(); estado.categoria = 'todas'; estado.limites = {}; pintarService(); pintarCatalogo(); }, 200);
  });

  // Botones + / − en todo el documento
  document.addEventListener('click', (e) => {
    const mas = e.target.closest('[data-mas]');
    const menos = e.target.closest('[data-menos]');
    if (mas) agregar(mas.dataset.mas, 1);
    if (menos) agregar(menos.dataset.menos, -1);
    const cat = e.target.closest('[data-cat]');
    if (cat) { estado.categoria = cat.dataset.cat; estado.limites = {}; pintarCatalogo(); }
    const marca = e.target.closest('[data-marca]');
    if (marca) { estado.marca = marca.dataset.marca; estado.limites = {}; pintarCatalogo(); }
    const vm = e.target.closest('[data-ver-mas]');
    if (vm) {
      const c = vm.dataset.verMas;
      const actual = estado.limites[c] ?? (estado.categoria === 'todas' ? POR_PAGINA.todas : POR_PAGINA.una);
      estado.limites[c] = actual + POR_PAGINA.una;
      pintarCatalogo();
    }
    const exp = e.target.closest('[data-expandir]');
    if (exp) {
      const txt = exp.previousElementSibling;
      const abierto = txt.classList.toggle('line-clamp-2') === false;
      exp.textContent = abierto ? 'Ver menos' : 'Ver todo';
    }
    const quitar = e.target.closest('[data-quitar]');
    if (quitar) agregar(quitar.dataset.quitar, -cantidadEn(quitar.dataset.quitar));
    if (e.target.closest('[data-vaciar]') && confirm('¿Vaciar todo el pedido?')) {
      estado.carrito = []; guardar('carrito', estado.carrito);
      pintarContador(false); pintarCatalogo(); pintarCarrito();
    }
  });

  $('#buscar-otro')?.addEventListener('click', () => { const b = $('#buscar'); b.scrollIntoView({ block: 'center' }); b.focus(); });
  $('#abrir-carrito').addEventListener('click', abrirCarrito);
  $('#barra-pedido').addEventListener('click', abrirCarrito);
  $('#carrito').querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', cerrarCarrito));
  document.addEventListener('keydown', (e) => e.key === 'Escape' && cerrarCarrito());

  const form = $('#form-pedido');
  const datos = leer('cliente', {});
  if (datos.nombre) form.nombre.value = datos.nombre;
  if (datos.direccion) form.direccion.value = datos.direccion;
  form.addEventListener('change', () => {
    $('#campo-direccion').classList.toggle('hidden', new FormData(form).get('entrega') !== 'envio');
    $('#campo-direccion').classList.toggle('block', new FormData(form).get('entrega') === 'envio');
  });

  if (!CONFIG.whatsapp) {
    $('#aviso-wa').classList.remove('hidden');
    $('#aviso-wa').textContent = 'Modo prueba: falta configurar el número del local. WhatsApp te va a pedir elegir un contacto.';
  }
  $('#enviar-pedido').addEventListener('click', () => {
    guardar('cliente', { nombre: form.nombre.value, direccion: form.direccion.value });
    window.open(linkWhatsApp(armarMensaje()), '_blank', 'noopener');
  });

  $('#wa-flotante').href = linkWhatsApp(`Hola ${CONFIG.nombre}! Tengo una consulta.`);

  pintarTodo();
}
