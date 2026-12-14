// ============================================================
//  CONFIGURACIÓN DE LA TIENDA — esto es lo único que tenés que tocar
// ============================================================
export const CONFIG = {
  nombre: 'El Garage',
  subtitulo: 'Lubricentro',

  // Tu WhatsApp en formato internacional, SIN "+", espacios ni guiones.
  // Ejemplo Argentina celular: 549 + código de área sin 0 + número sin 15
  // => '5491123456789'
  whatsapp: '5492984246101',

  // Google Sheet publicada como CSV (Archivo > Compartir > Publicar en la web > CSV).
  // Si queda vacío, se usa el archivo public/catalogo.csv.
  catalogoCsvUrl: '',

  // Dirección del local tal como la buscarías en Google Maps. Vacía = sin mapa.
  direccion: 'Avenida Roca 201',
  // Link de Google Maps del local (botón "Cómo llegar") y búsqueda para el mapa embebido.
  mapsLink: 'https://www.google.com/maps/place/EL+GARAGE+SRL/data=!4m2!3m1!1s0x0:0xa912da5bb53523d6',
  mapsBusqueda: 'EL GARAGE SRL, Avenida Roca 201',
  horario: 'Lun a Vie 8 a 18 h · Sáb 8 a 13 h',
  telefono: '(298) 443-3215',
  telefonoLink: 'tel:+542984433215',
  email: 'elgarageroca@gmail.com',
};
