// Ejemplos de la portada. Los códigos se eligieron a mano; el precio sale siempre de public/catalogo.csv al publicar.
import { readFileSync } from 'node:fs';

const EJEMPLOS = [
  { nombre: 'Fiat Palio 1.4', auto: { marca: 'Fiat', modelo: 'G:PALIO', anio: null, version: '1.4' }, codigos: ['OC196', 'WA48010 (22)', 'LA422', 'WF10307'] },
  { nombre: 'Fiat Cronos 1.3', auto: { marca: 'Fiat', modelo: 'G:CRONOS', anio: null, version: '1.3' }, codigos: ['WL10482', 'WA11150 (10)', 'WP2090', null] },
  { nombre: 'Toyota Hilux 3.0', auto: { marca: 'Toyota', modelo: 'G:HILUX', anio: null, version: '3.0' }, codigos: ['WL7570', 'C 23 107', 'WP9290', 'WF10559A'] },
  { nombre: 'Ford Ranger 3.2', auto: { marca: 'Ford', modelo: 'G:RANGER', anio: null, version: '3.2' }, codigos: ['WL7508', 'WA9763', 'WP2094', 'WF10279'] },
  { nombre: 'Volkswagen Amarok 2.0', auto: { marca: 'Volkswagen', modelo: 'G:AMAROK', anio: null, version: '2.0' }, codigos: ['WL7476', 'LX3234', 'WP9166', 'WF8465'] },
];

const lineas = readFileSync('public/catalogo.csv', 'utf8').split(/\r?\n/).filter(Boolean).slice(1);
export const cantidadProductos = lineas.length;
// Los códigos usados acá no llevan comas ni comillas, y precio es la anteúltima columna.
export function producto(codigo) {
  const l = lineas.find((x) => x.startsWith(codigo + ','));
  const precio = l && Number(l.split(',').at(-2));
  return precio ? { codigo, precio } : null;
}
export const plata = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
export const ejemplos = EJEMPLOS.map((e) => ({ ...e, productos: e.codigos.map((c) => c && producto(c)) }));
export const aceiteEjemplo = producto('172795'); // Elaion Auro Plus 540, 4 litros (el que recomienda el catálogo para la Amarok)
