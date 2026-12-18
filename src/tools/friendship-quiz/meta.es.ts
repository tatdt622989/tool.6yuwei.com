import { defineTool } from '../types';

export default defineTool({
  slug: 'friendship-quiz',
  name: '¿Cuánto me conoces?',
  seoTitle: '¿Cuánto me conoces? Crea tu test de amistad gratis',
  description: 'Crea un reto de cinco preguntas sobre ti. Comparte el enlace con tus amigos, compara sus respuestas y jueguen por turnos con un solo celular. Sin registro.',
  category: 'party',
  icon: 'MessagesSquare',
  keywords: ['test de amistad','cuánto me conoces','reto de amigos','quiz de mejores amigos','preguntas para amigos','juego para fiestas'],
  intro: 'Cuando dices «ya casi llego», ¿estás en la puerta o buscando las llaves? Contesta cinco preguntas y descubre quién te conoce mejor.',
  howTo: ['Elige un tema y responde cinco preguntas sobre ti.','Crea el reto y comparte el enlace o pasa el celular.','Tus amigos adivinan tus respuestas, revisan sus aciertos y pueden crear su propio reto.'],
  sections: [
    { heading: 'Cómo jugar en grupo', body: ['Manda el mismo enlace al grupo y espera a que todos terminen antes de revelar las respuestas. Comparen resultados y comenten la sorpresa más grande.','Si comparten un celular, toca «Siguiente jugador» después de cada ronda y pásalo a otra persona.'] },
    { heading: '¿Cómo se calcula el resultado?', body: ['Cada acierto vale un punto y el máximo es cinco. Aunque tengan gustos opuestos, puedes acertar todas. Antes de viajar juntos, prueba si sabes en qué gastaría más tu compañero de viaje.'] },
  ],
  faq: [
    { q: '¿Hace falta una cuenta?', a: 'No. Abre el enlace o escribe aquí el código de seis dígitos.' },
    { q: '¿El resultado llega a quien creó el reto?', a: 'No se envía automáticamente. Copia tu resultado y pégalo en el chat.' },
    { q: '¿Mis respuestas son privadas?', a: 'El enlace y el código contienen las respuestas. Quien los tenga puede descifrarlas. Compártelos solo con personas de confianza.' },
  ],
  related: ['gift-exchange','gift-exchange-game','scratch-card','bingo','spin-wheel'],
  priority: 81,
  ogSize: [1734, 907],
  updated: '2026-12-18',
});
