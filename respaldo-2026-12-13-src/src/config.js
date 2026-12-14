// ============================================================
//  CONFIGURACIÓN DE LA TIENDA — esto es lo único que tenés que tocar
// ============================================================
export const CONFIG = {
  nombre: 'El Garaje',
  subtitulo: 'Lubricentro',

  // Tu WhatsApp en formato internacional, SIN "+", espacios ni guiones.
  // Ejemplo Argentina celular: 549 + código de área sin 0 + número sin 15
  // => '5491123456789'
  whatsapp: '',

  // Google Sheet publicada como CSV (Archivo > Compartir > Publicar en la web > CSV).
  // Si queda vacío, se usa el archivo public/catalogo.csv.
  catalogoCsvUrl: '',

  direccion: 'Avenida Roca 201',
  mapsUrl: 'https://www.google.com/maps/place/EL+GARAGE+SRL/data=!4m2!3m1!1s0x0:0xa912da5bb53523d6',
  horario: 'Lun a Vie 8 a 18 h · Sáb 8 a 13 h',
};
