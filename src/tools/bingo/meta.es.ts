import { defineTool } from '../types';

export default defineTool({
  slug: 'bingo',
  name: 'Tómbola de bingo online',
  seoTitle: 'Tómbola de bingo online gratis: canta números y crea cartones para imprimir',
  description:
    'Tómbola de bingo online gratis para 75 o 90 bolas o el rango que quieras. Canta números al azar en pantalla grande con sonido y voz, y crea cartones de bingo numerados para imprimir. Sin registro.',
  category: 'party',
  icon: 'Grid3x3',
  keywords: [
    'tómbola de bingo online',
    'bingo online gratis',
    'cantar números de bingo',
    'generador de números de bingo',
    'tómbola virtual de bingo',
    'cartones de bingo para imprimir',
    'generador de cartones de bingo',
    'bingo del 1 al 75',
    'bingo del 1 al 90',
    'bingo navideño',
  ],
  intro: 'Canta los números del bingo uno por uno y sin repetir, en tu celular o en pantalla completa en un proyector.',
  howTo: [
    'En “Rango de números”, elige 1–25, 1–50, 1–75 o 1–90, o elige “Personalizado” y escribe el número más alto.',
    'Presiona “Siguiente número”; “Deshacer el último” corrige un error. Usa “Pantalla completa” para proyectarlo.',
    'Para los cartones, abre “Crear e imprimir cartones de bingo”, elige cuántos y las casillas, y luego créalos e imprímelos.',
    'Cuando alguien grite bingo, abre “¿Alguien gritó bingo? Revisa su cartón” y escribe el número de la esquina de su cartón.',
  ],
  sections: [
    {
      heading: 'Cómo jugar bingo con esta tómbola',
      body: [
        'El bingo clásico de 75 bolas usa un cartón de 5×5 con una casilla libre en el centro. La B va del 1 al 15, la I del 16 al 30, la N del 31 al 45, la G del 46 al 60 y la O del 61 al 75, así que cada jugador solo busca en una columna.',
        'Antes de empezar, acuerden qué gana (una línea, las cuatro esquinas, una X o cartón lleno) y cómo se reparte el premio si dos personas cantan bingo con el mismo número.',
        'El rango 1–90 canta los números del bingo europeo, pero los cartones de aquí son cuadrados, no los cartones de 9×3 de las salas de bingo de Europa.',
      ],
    },
    {
      heading: '¿Cuántos números salen antes de que alguien cante bingo?',
      body: [
        'Con 75 bolas y una línea para ganar (20,000 juegos simulados por cada tamaño de grupo), un solo cartón necesita unos 41 números en promedio. Con 10 cartones el primer bingo llega hacia el número 26, con 30 cartones hacia el 20, con 50 hacia el 19 y con 100 hacia el 16.',
        'En un grupo de 30, espera al primer ganador entre el número 14 y el 27.',
      ],
    },
    {
      heading: '¿El sorteo es justo?',
      body: [
        'Sí. Cada número se saca de los que todavía no han salido, así que todos los que quedan tienen la misma probabilidad.',
      ],
    },
    {
      heading: 'Imprimir cartones y revisar al ganador',
      body: [
        'No hay dos cartones iguales y cada uno lleva un número en la esquina. Elige 3×3, 4×4 o 5×5 casillas e imprime 1, 2, 4 o 6 cartones por hoja.',
        'Solo se pueden revisar los últimos cartones creados en este dispositivo, así que no vuelvas a presionar “Crear cartones” después de repartirlos.',
      ],
    },
  ],
  faq: [
    {
      q: '¿La tómbola repite números?',
      a: 'No. Un número que ya salió no vuelve a salir, y cuando salen todos, el botón se desactiva.',
    },
    {
      q: '¿La puedo usar en una tele o un proyector?',
      a: 'Sí. En “Pantalla completa” también puedes presionar la barra espaciadora o Enter para sacar el siguiente número. Los navegadores del iPhone no tienen pantalla completa, así que usa una laptop o una tablet.',
    },
    {
      q: '¿Puedo jugar con 90 bolas o con otro rango?',
      a: 'Sí. Elige 1–90 o escribe cualquier número más alto entre 9 y 200. Si el juego ya empezó, presiona “Empezar de nuevo” antes de cambiar el rango.',
    },
    {
      q: '¿Canta los números en voz alta?',
      a: 'Activa “Cantar en voz alta” y la voz de tu dispositivo dice cada número, con su letra en el bingo de 75.',
    },
    {
      q: '¿Puedo guardar los cartones de bingo en PDF?',
      a: 'Sí. Presiona “Imprimir” y elige “Guardar como PDF” en la ventana de impresión.',
    },
    {
      q: '¿Se puede jugar a distancia por Zoom?',
      a: 'Comparte tu pantalla en pantalla completa y manda antes los cartones en PDF. Quien gane te dice el número de su cartón para que lo revises.',
    },
  ],
  related: ['random-picker', 'spin-wheel', 'gift-exchange'],
  priority: 82,
  updated: '2026-12-17',
});
