import { defineTool } from '../types';

export default defineTool({
  slug: 'countdown-timer',
  name: 'Cuenta regresiva online',
  seoTitle: 'Cuenta regresiva online: temporizador gratis con alarma y pantalla completa',
  description:
    'Temporizador de cuenta regresiva online y gratis. Pon horas, minutos y segundos o toca 1, 3, 5, 10, 15 o 30 minutos. Con alarma, notificaciones y pantalla completa.',
  category: 'time',
  icon: 'Hourglass',
  keywords: [
    'cuenta regresiva',
    'temporizador online',
    'cronómetro regresivo',
    'temporizador con alarma',
    'cuenta regresiva 1 minuto',
    'temporizador 3 minutos',
    'temporizador 5 minutos',
    'temporizador 10 minutos',
    'temporizador 15 minutos',
    'temporizador 30 minutos',
    'temporizador 1 hora',
    'temporizador para clase',
    'cuenta regresiva pantalla completa',
    'reloj de cuenta regresiva',
  ],
  intro: 'Pon un tiempo, toca Iniciar y suena una alarma cuando la cuenta regresiva llega a cero.',
  howTo: [
    'Escribe horas, minutos y segundos, o toca un temporizador rápido (1, 3, 5, 10, 15 o 30 min), que empieza al instante.',
    'Toca Iniciar; usa Pausar, Reanudar y Reiniciar cuando lo necesites.',
    'Deja marcado Sonido de alarma para oír tres pitidos en cero; marca Notificación de escritorio y permítela para recibir el aviso en otras ventanas.',
    'Toca Pantalla completa para ver números grandes; Esc sale de pantalla completa.',
  ],
  sections: [
    {
      heading: 'Usos de una cuenta regresiva online',
      body: [
        'Sirve en clase para trabajos en equipo y exámenes rápidos, para limitar el tiempo de cada punto de una junta, una presentación de 5 minutos o una charla de 20 minutos, y para practicar exámenes de admisión con tiempo; en pantalla completa se proyecta fácil.',
        'En casa: un té de 3 minutos, 10 a 12 minutos para huevos duros, una mascarilla de 15 minutos o un límite de 30 minutos de pantalla para los niños. Para hacer ejercicio: planchas, descansos entre series o rondas de Tabata (20 segundos de trabajo, 10 de descanso).',
      ],
    },
    {
      heading: '¿La cuenta regresiva sigue exacta en otra pestaña?',
      body: [
        'Sí. Cambiar de pestaña no la hace más lenta, y al volver el tiempo restante es el correcto.',
        'Si el celular se bloquea o la computadora entra en suspensión, la alarma suena al despertar el equipo. Para algo importante, como un medicamento, pon también una alarma en tu celular.',
      ],
    },
    {
      heading: 'Alarma y notificaciones',
      body: [
        'Desmarca Sonido de alarma para usarla en silencio en un salón de examen o una biblioteca. Si antes bloqueaste las notificaciones, cámbialas a Permitir en la configuración del sitio, a la izquierda de la barra de direcciones.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Por qué no sonó la alarma?',
      a: 'Revisa que Sonido de alarma esté marcado y que tu equipo no esté en silencio; en iPhone, el interruptor de silencio puede bloquear el sonido de las páginas web. Además, la cuenta tiene que iniciarse con tu propio toque o clic.',
    },
    {
      q: '¿Puedo poner más de una hora?',
      a: 'Sí, hasta 99 horas, 59 minutos y 59 segundos.',
    },
    {
      q: '¿La alarma suena aunque cambie de pestaña?',
      a: 'Sí. Solo se detiene si cierras la pestaña o el navegador.',
    },
    {
      q: '¿Por qué no aparece el botón de pantalla completa en mi iPhone?',
      a: 'Safari en iPhone no deja que una página muestre un solo elemento en pantalla completa, así que el botón se oculta; gira el celular para ver números más grandes.',
    },
    {
      q: '¿Qué diferencia hay entre una cuenta regresiva y un temporizador Pomodoro?',
      a: 'La cuenta regresiva corre una sola vez; un temporizador Pomodoro alterna sesiones de 25 minutos de concentración con descansos de 5 minutos.',
    },
  ],
  related: ['random-picker', 'spin-wheel', 'bingo'],
  priority: 60,
  updated: '2026-10-29',
});
