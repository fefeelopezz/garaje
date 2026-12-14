# El Garaje · Tienda web

Catálogo con selector de vehículo y pedido de cotización por WhatsApp. Sin precios (por ahora).

## Probarla en tu PC
1. Instalá Node.js 22 o más nuevo (nodejs.org).
2. En esta carpeta: `npm install` y después `npm run dev`.
3. Abrí http://localhost:4321

## Lo que vas a tocar
- **`src/config.js`**: tu WhatsApp, dirección, horario y el link de la Google Sheet.
- **`public/catalogo.csv`**: el catálogo. Columnas:
  - `codigo`, `nombre`, `categoria`, `linea` (Original o Motrio), `aplica`, `detalle`, `foto` (opcional, URL de imagen).
  - `categoria`: filtro-aceite, filtro-aire, filtro-habitaculo, filtro-combustible, distribucion, kit-accesorios, bomba-agua.
  - `aplica`: a qué autos le va, separado por `;`. Puede ser un motor (`K4M`), un modelo (`KWID`), modelo+motor (`DUSTER:H5H`), o `NAFTA` / `DIESEL` para toda la gama.
- **`src/data/vehiculos.json`**: marcas, modelos, años y motores. Cada modelo tiene una `clave` (ej. `LOGAN2`) que se usa en `aplica`. Los marcados `"supuesto": true` son dudosos: revisalos.

## Editar el catálogo desde Google Sheets (sin programar)
1. Importá `public/catalogo.csv` en una Google Sheet nueva.
2. Archivo → Compartir → Publicar en la web → elegí la hoja → formato **CSV** → Publicar.
3. Pegá ese link en `catalogoCsvUrl` dentro de `src/config.js` y volvé a publicar el sitio una vez.
Desde ahí, cada cambio en la planilla aparece en la web solo (Google tarda unos minutos en actualizar).

## Publicar gratis
Netlify o Cloudflare Pages: comando de build `npm run build`, carpeta `dist`.
