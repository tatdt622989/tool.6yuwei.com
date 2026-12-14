import { defineTool } from '../types';

export default defineTool({
  slug: 'gift-exchange-game',
  name: 'Intercambio robado y juego del dado',
  seoTitle: 'Intercambio robado y juego del dado online: turnos al azar y registro de robos',
  description:
    'Organiza el intercambio de regalos desde tu celular o la tele: sortea los turnos del intercambio robado, lleva la cuenta de quién tiene cada regalo y cuántas veces lo robaron, o juega el juego del dado. Gratis.',
  category: 'party',
  icon: 'Dices',
  keywords: [
    'intercambio robado',
    'intercambio de regalos robado',
    'juego del dado intercambio de regalos',
    'intercambio de regalos con dado',
    'dinámicas para intercambio de regalos',
    'juegos para intercambio de regalos',
    'reglas del intercambio robado',
    'elefante blanco intercambio',
    'white elephant en español',
  ],
  intro: 'Para el día del intercambio: el intercambio robado sortea los turnos y lleva la cuenta de quién tiene cada regalo y cuántas veces lo robaron; el juego del dado dice qué hacer.',
  howTo: [
    'Intercambio robado: escribe un nombre por línea, elige cuántos robos bloquean un regalo y presiona “Sortear turnos y empezar”.',
    'En tu turno, abre un regalo nuevo o toca uno ya abierto para robarlo; a quien le roban vuelve a elegir en ese momento.',
    'Cuando todos los regalos están abiertos, el primero puede cambiar una vez más; al final copia el resultado para el grupo de WhatsApp.',
    'Juego del dado: elige unas reglas y un tiempo límite; a quien le toque presiona “Tirar el dado” y hace lo que dice la pantalla.',
  ],
  sections: [
    {
      heading: '¿Cómo se juega el intercambio robado?',
      body: [
        'En el intercambio robado (White Elephant o Yankee Swap) no se sortea a quién le regalas: cada quien lleva un regalo envuelto y solo se sortea el orden. En tu turno, abres un regalo del montón o robas uno que ya está abierto.',
        'A quien le roban elige otra vez en ese momento: abre uno nuevo o roba otro. Solo cuando alguien abre un regalo nuevo le toca al siguiente.',
        'Casi siempre se agregan dos reglas: un regalo robado 3 veces se queda con quien lo tiene, y a quien le acaban de robar no puede recuperar ese mismo regalo en seguida.',
        'El primero en abrir sale perdiendo porque no tiene con qué comparar, así que muchos grupos le dan un último cambio cuando ya están abiertos todos.',
      ],
    },
    {
      heading: 'El juego del dado para el intercambio',
      body: [
        'Todos se sientan en círculo con un regalo envuelto y tiran el dado por turnos: cambia con tu izquierda, cambia con tu derecha, todos pasan un lugar, cambia con quien quieras. Cuando se acaba el tiempo, el regalo que tienes es tuyo.',
        'Tres juegos de reglas: el clásico solo cambia y pasa regalos, así nadie se siente robado; el de robo agrega robar y tirar otra vez; abriendo regalos los va abriendo durante el juego. Cada número es texto que puedes cambiar.',
        'Si no quieren tiempo, acuerden dos vueltas por persona.',
      ],
    },
    {
      heading: '¿Intercambio robado, dado o amigo secreto?',
      body: [
        'Si cada quien tiene que saber a quién le regala para ir a comprarlo, eso es el amigo secreto, y se sortea días antes con nuestro sorteo de amigo secreto. El intercambio robado y el dado se juegan el mismo día: cada quien solo lleva un regalo envuelto.',
        'El intercambio robado va mejor con 6 a 20 personas y regalos chistosos o útiles; el dado sirve para 10 o más personas que quieren terminar en unos 10 minutos, como la posada de la oficina o la escuela. Pónganse de acuerdo en un monto antes, por ejemplo $300 a $500.',
      ],
    },
    {
      heading: '¿Es justo?',
      body: [
        'Cualquier orden de turnos tiene la misma probabilidad y cada cara del dado sale una de cada seis veces; el dado que gira es solo animación: el número se decide en el momento en que tocas.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Cuántas veces se puede robar un regalo?',
      a: 'Lo más común son 3, y después el regalo queda bloqueado; aquí también puedes elegir de 1 a 5 o sin límite.',
    },
    {
      q: '¿Puedo recuperar en seguida el regalo que me robaron?',
      a: 'Por defecto no, para que dos personas no se lo pasen para siempre; cuando empieza el turno del siguiente, ese regalo se puede robar otra vez.',
    },
    {
      q: '¿No sale perdiendo el primero?',
      a: 'Sí, por eso viene activado un último cambio: puede cambiar por cualquier regalo que no esté bloqueado o presionar “Me quedo con el mío”.',
    },
    {
      q: '¿Cuánto debe durar el juego del dado?',
      a: 'Para 10 a 20 personas, de 5 a 10 minutos; puedes elegir 3, 5, 10 o 15 minutos y el reloj arranca con la primera tirada.',
    },
    {
      q: '¿Se puede poner en la tele o en un proyector?',
      a: 'Sí. Los dos juegos tienen un botón de “Pantalla completa” que agranda el texto y el dado.',
    },
    {
      q: '¿Qué pasa si me equivoco o cierro la página?',
      a: 'Con “Deshacer” regresas los pasos que necesites; al volver a abrir la página sigues donde ibas.',
    },
  ],
  related: ['gift-exchange', 'scratch-card'],
  updated: '2026-12-10',
});
