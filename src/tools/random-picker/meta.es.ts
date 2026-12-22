import { defineTool } from '../types';

export default defineTool({
  slug: 'random-picker',
  name: 'Sorteo de nombres',
  seoTitle: 'Sorteo de nombres online: elige un ganador al azar o haz equipos',
  description:
    'Saca un nombre al azar, haz equipos o mezcla el orden. Guarda las listas de tus clases, omite a los ausentes y evita repetidos. Gratis y sin registro.',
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
    'selector aleatorio alumnos guardar lista',
    'generador grupos aleatorios ausentes',
    'sorteo alumnos sin registro',
  ],
  intro: 'Pega una lista para sortear nombres, hacer equipos o mezclar el orden, y guarda las clases que usas cada semana.',
  howTo: [
    'Pega los nombres en “Nombres o elementos”, uno por línea, elige “Sortear ganadores”, “Hacer equipos” u “Orden al azar” y toca el botón.',
    'Para volver a usar una lista, toca “Guardar esta lista para la próxima vez” y ponle un nombre. Después solo tienes que elegirla en “Mis clases”.',
    'En “Mis clases”, toca a quien faltó hoy para omitirlo. Marca “No repetir a nadie hasta que salgan todos” para que todos participen.',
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
  ],
  faq: [
    {
      q: '¿Puede salir el mismo nombre dos veces?',
      a: 'No en un mismo sorteo. Un nombre escrito dos veces cuenta como dos participaciones, a menos que actives “Ignorar nombres repetidos”. Si haces varios sorteos, marca “No repetir a nadie hasta que salgan todos” en una clase guardada, o “Quitar a los ganadores de la lista” en una lista de una sola vez.',
    },
    {
      q: '¿Qué pasa con la ronda cuando falta un alumno?',
      a: 'La ronda solo cuenta a quienes vinieron hoy. Si alguien ya había salido y falta, al volver sigue contando como sorteado. Cuando ya salieron todos, el siguiente sorteo empieza una ronda nueva.',
    },
    {
      q: '¿Cómo paso una clase a otra computadora o cambio a sus integrantes?',
      a: 'Toca “Copiar lista” para obtener los nombres, uno por línea. En la otra computadora, pégalos y guarda la lista. Si cambió el grupo, abre “Lista nueva”, pega, corrige y guarda con otro nombre; luego elimina la anterior.',
    },
    {
      q: '¿Se sube mi lista a internet?',
      a: 'No. Las listas se quedan en el navegador de tu dispositivo. “Eliminar lista” quita una clase guardada y “Borrar” vacía el cuadro de texto; no lo olvides en una computadora compartida.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'countdown-timer', 'scratch-card'],
  priority: 70,
  updated: '2026-12-22',
});
