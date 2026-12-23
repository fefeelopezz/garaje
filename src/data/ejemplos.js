// Service de ejemplo de la portada: los mismos productos que arma "Armá tu service" para la Amarok 2.0.
// Los códigos van a mano; el precio sale siempre de public/catalogo.csv al publicar.
import { readFileSync } from 'node:fs';

const lineas = readFileSync('public/catalogo.csv', 'utf8').split(/\r?\n/);
// Estos códigos no llevan comas ni comillas, y precio es la anteúltima columna.
function producto(codigo) {
  const l = lineas.find((x) => x.startsWith(codigo + ','));
  const precio = l && Number(l.split(',').at(-2));
  return precio ? { codigo, precio } : null;
}
export const plata = (n) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 }).format(n);
export const muestra = { nombre: 'Volkswagen Amarok 2.0', productos: ['WL7476', 'LX3234', 'WP9166', 'WF8465'].map(producto) };
export const aceiteEjemplo = producto('172795'); // Elaion Auro Plus 540, 4 litros
