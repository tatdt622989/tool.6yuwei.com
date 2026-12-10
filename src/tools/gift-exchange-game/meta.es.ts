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
  intro: 'Para el día del intercambio: el intercambio robado sortea los turnos y lleva la cuenta de quién tiene cada regalo y cuántas veces lo robaron; el juego del dado tira y dice qué hacer.',
  howTo: [
    'Elige la dinámica. El intercambio robado funciona bien con 6 a 20 personas y regalos chistosos o útiles. El juego del dado sirve para grupos grandes que quieren terminar rápido.',
    'Intercambio robado: escribe un nombre por línea, elige cuántos robos bloquean un regalo y presiona “Sortear turnos y empezar”. En tu turno, abre un regalo nuevo (puedes anotar qué era) o toca un regalo ya abierto para robarlo.',
    'A quien le roban, vuelve a elegir en ese momento. El turno pasa al siguiente solo cuando alguien abre un regalo nuevo. Si te equivocas, usa “Deshacer”. Cuando todos los regalos están abiertos, el primero puede cambiar una vez más; al final copia el resultado para el grupo de WhatsApp.',
    'Juego del dado: siéntense en círculo, cada quien con un regalo envuelto. Elige unas reglas (o cambia el texto) y, si quieres, un tiempo límite. A quien le toque presiona “Tirar el dado” y hace lo que dice la pantalla. Para la tele, usa “Pantalla completa”.',
  ],
  sections: [
    {
      heading: '¿Cómo se juega el intercambio robado?',
      body: [
        'En el intercambio robado (en inglés, White Elephant o Yankee Swap) no se sortea a quién le regalas. Cada quien lleva un regalo envuelto a un montón común y solo se sortea el orden. En tu turno, abres un regalo del montón o le robas a alguien un regalo que ya está abierto.',
        'A quien le roban no se queda sin nada: elige otra vez en ese momento, abre uno nuevo o roba otro. Así se encadenan los robos hasta que alguien abre un regalo nuevo, y solo entonces le toca al siguiente de la lista. Por eso en un solo turno puede haber tres robos seguidos.',
        'Para que no se vuelva eterno, casi siempre se agregan dos reglas. Un límite de robos: cuando un regalo ya fue robado 3 veces, se queda con quien lo tiene. Aquí vienen 3 por defecto y puedes elegir de 1 a 5 o sin límite. Y no recuperar en seguida: a quien le acaban de robar no puede quitarle ese mismo regalo al otro en ese momento.',
        'El primero en abrir es quien sale perdiendo, porque no tiene con qué comparar. Por eso muchos grupos le dan un último cambio: cuando ya están abiertos todos, puede cambiar el suyo por cualquier regalo que no esté bloqueado, o quedarse con el suyo. Viene activado; quítale la palomita si tu grupo no lo juega así.',
      ],
    },
    {
      heading: 'El juego del dado para el intercambio',
      body: [
        'El juego del dado es ideal para grupos grandes o cuando hay poco tiempo. Todos se sientan en círculo con un regalo envuelto y van tirando el dado por turnos: cambia con tu izquierda, cambia con tu derecha, todos pasan un lugar, cambia con quien quieras. Cuando se acaba el tiempo, el regalo que tienes en las manos es tuyo.',
        'Hay tres juegos de reglas. El clásico solo cambia y pasa regalos, así nadie se siente robado. El de robo agrega robar y tirar otra vez, para más relajo. Abriendo regalos va abriendo los regalos durante el juego, y los cambios ya se hacen sabiendo qué hay. Cada número es texto que puedes cambiar, por ejemplo “cambia con quien cumpla años este mes”.',
        'Un tiempo de 5 a 10 minutos funciona bien. El reloj arranca con la primera tirada y la pantalla avisa cuando se acaba. Si no quieren tiempo, acuerden dos vueltas por persona.',
      ],
    },
    {
      heading: '¿Intercambio robado, dado o amigo secreto?',
      body: [
        'Si cada quien tiene que saber a quién le regala para ir a comprarlo, eso es el amigo secreto, y se sortea días antes. Para eso está nuestro sorteo de amigo secreto, que le manda a cada quien su enlace privado. El intercambio robado y el dado se juegan el mismo día: cada quien solo lleva un regalo envuelto.',
        'El intercambio robado va mejor con 6 a 20 personas y regalos chistosos o útiles; toma un rato y lo divertido son los robos. El dado sirve para 10 o más personas que quieren terminar en unos 10 minutos, como la posada de la oficina o la escuela. En cualquier caso, pónganse de acuerdo en un monto antes, por ejemplo $300 a $500.',
      ],
    },
    {
      heading: '¿Es justo? ¿Dónde se guardan los datos?',
      body: [
        'El orden de los turnos sale del generador criptográfico del navegador, crypto.getRandomValues(), con el método Fisher–Yates, así que cualquier orden tiene la misma probabilidad. El dado usa la misma fuente y evita el sesgo del módulo, así que cada cara sale una de cada seis veces. El dado que gira es solo animación: el número se decide en el momento en que tocas.',
        'Los nombres, cada paso del juego y tus reglas del dado se guardan solo en este navegador. No se sube nada y no hay cuentas. Si la página se recarga o se bloquea el celular a medio juego, ábrela otra vez y sigues desde el último paso; con “Deshacer” regresas paso por paso.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Cuántas veces se puede robar un regalo?',
      a: 'Lo más común son 3: después del tercer robo, el regalo se queda con quien lo tiene. Aquí vienen 3 por defecto y puedes elegir de 1 a 5 o sin límite.',
    },
    {
      q: '¿Puedo recuperar en seguida el regalo que me robaron?',
      a: 'Por defecto no, para que dos personas no se lo pasen para siempre. A quien le robaron abre uno nuevo o roba otro. Cuando empieza el turno del siguiente, ese regalo se puede robar otra vez.',
    },
    {
      q: '¿No sale perdiendo el primero?',
      a: 'Sí, por eso es común darle un último cambio cuando ya se abrieron todos. Viene activado: puede cambiar por cualquier regalo que no esté bloqueado o presionar “Me quedo con el mío”.',
    },
    {
      q: '¿Cuánto debe durar el juego del dado?',
      a: 'Para 10 a 20 personas, de 5 a 10 minutos. Puedes elegir 3, 5, 10 o 15 minutos; el reloj arranca con la primera tirada.',
    },
    {
      q: '¿Se puede poner en la tele o en un proyector?',
      a: 'Sí. Los dos juegos tienen un botón de “Pantalla completa” que agranda el texto y el dado.',
    },
    {
      q: '¿Qué pasa si me equivoco o cierro la página?',
      a: 'Con “Deshacer” regresas los pasos que necesites. El juego se guarda en este navegador, así que al volver a abrir la página sigues donde ibas.',
    },
  ],
  related: ['gift-exchange', 'scratch-card'],
  updated: '2026-12-10',
});
