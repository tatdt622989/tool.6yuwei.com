import { defineTool } from '../types';

export default defineTool({
  slug: 'random-picker',
  name: 'Sorteo de nombres',
  seoTitle: 'Sorteo de nombres online: elige un ganador al azar o haz equipos',
  description:
    'Pega una lista de nombres para sacar un ganador al azar, hacer equipos aleatorios en tu clase o mezclar el orden. Gratis, sin registro y con azar criptográfico imparcial.',
  category: 'party',
  icon: 'Shuffle',
  keywords: [
    'sorteo de nombres',
    'elegir nombre al azar',
    'sorteo aleatorio',
    'sacar un nombre al azar',
    'sorteo online gratis',
    'elegir ganador al azar',
    'hacer equipos al azar',
    'generador de equipos aleatorios',
    'ordenar lista al azar',
    'sorteo de alumnos al azar',
    'sorteo para rifas',
    'sorteo de instagram',
  ],
  intro: 'Pega una lista de nombres y saca un ganador justo, divide a todos en equipos al azar o pon la lista en orden aleatorio.',
  howTo: [
    'Pega los nombres en “Nombres o elementos”, uno por línea. Deja activado “Ignorar nombres repetidos” para que nadie tenga dos oportunidades.',
    'Elige “Sortear ganadores”, “Hacer equipos” u “Orden al azar”.',
    'Para sorteos de varias rondas marca “Quitar a los ganadores de la lista”; para equipos, divide por “Número de equipos” o “Personas por equipo”.',
    'Toca el botón y luego “Copiar resultados” para pegarlos en WhatsApp, un correo o Google Classroom.',
  ],
  sections: [
    {
      heading: 'Cómo se hacen los equipos al azar',
      body: [
        'Los equipos nunca difieren en más de una persona: 23 alumnos en 5 equipos dan tres equipos de 5 y dos de 4, y también es al azar qué equipos llevan a la persona extra.',
        'Con “Personas por equipo”, 10 personas en equipos de 3 forman 4 equipos de 3, 3, 2 y 2, en vez de dejar a alguien solo.',
      ],
    },
    {
      heading: 'Ideas para maestros, sorteos y equipos',
      body: [
        'Los maestros lo usan para pasar alumnos al frente sin favoritismos, definir el orden de las exposiciones o formar parejas y equipos de proyecto.',
        'Para un sorteo en Instagram, YouTube o Facebook, pega los usuarios participantes con los repetidos ignorados y graba la pantalla mientras sorteas. Para una rifa en la oficina, marca “Quitar a los ganadores de la lista” y sortea del premio más chico al premio mayor.',
      ],
    },
    {
      heading: 'Consejos para un sorteo confiable',
      body: [
        'Comparte la lista completa antes de sortear, decide de antemano cuántos ganadores habrá, sortea en una pantalla compartida y publica los resultados con la hora del sorteo.',
        'Los sorteos comerciales suelen necesitar bases publicadas y, en algunos países, un permiso oficial.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Se puede hacer trampa en el sorteo de nombres?',
      a: 'No. Cada sorteo es independiente, no hay pesos ocultos y cada elemento de la lista tiene la misma probabilidad.',
    },
    {
      q: '¿Puede salir el mismo nombre dos veces?',
      a: 'No en un mismo sorteo. Un nombre escrito dos veces cuenta como dos participaciones, a menos que actives “Ignorar nombres repetidos”.',
    },
    {
      q: '¿Cuántos nombres puedo agregar?',
      a: 'Hasta 10,000.',
    },
    {
      q: '¿Puedo pegar nombres desde Excel o Google Sheets?',
      a: 'Sí. Copia una sola columna y pégala; cada celda queda en una línea y las filas vacías se ignoran.',
    },
    {
      q: '¿Se guarda mi lista?',
      a: 'La lista y los ajustes se guardan solo en tu dispositivo, y “Borrar” los elimina.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'countdown-timer', 'scratch-card'],
  priority: 70,
  updated: '2026-12-17',
});
