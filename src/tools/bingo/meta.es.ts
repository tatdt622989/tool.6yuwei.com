import { defineTool } from '../types';

export default defineTool({
  slug: 'bingo',
  name: 'Tómbola de bingo online',
  seoTitle: 'Tómbola de bingo online gratis: cartones en el celular o para imprimir',
  description:
    'Tómbola de bingo online gratis con números o con temas: animales, comida, países y canciones. Tus invitados escanean un código QR y juegan en su celular, o imprimes cartones numerados. Sin registro.',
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
    'bingo en el celular',
    'bingo con código qr',
    'bingo temático',
    'bingo de animales',
    'bingo en inglés',
    'bingo musical',
  ],
  intro: 'Canta los números del bingo uno por uno y sin repetir, o juega con animales, comida, países o canciones. Con un código QR, cada quien juega en su propio celular.',
  howTo: [
    'Elige “Bingo de números”, o elige “Bingo temático” y un tema, por ejemplo Animales o Canciones.',
    'Para jugar con celulares, presiona “Que todos jueguen con su celular”, elige las líneas y los premios, y muestra el código QR en la pantalla grande.',
    'Si solo quieres la tómbola de números, en “Rango de números” elige 1–25, 1–50, 1–75 o 1–90, o elige “Personalizado” y escribe el número más alto.',
    'Presiona “Sacar el siguiente”; “Deshacer el último” corrige un error. Usa “Pantalla completa” para proyectarlo.',
    'Para los cartones, abre “Crear e imprimir cartones de bingo”, elige cuántos y las casillas, y luego créalos e imprímelos.',
    'Cuando alguien grite bingo, abre “¿Alguien gritó bingo? Revisa su cartón” y escribe el número de la esquina de su cartón.',
  ],
  sections: [
    {
      heading: 'Cómo se juega el bingo temático',
      body: [
        'Se juega igual que el de números, pero en las casillas hay animales, comida, países, palabras en inglés o canciones. Cada tema tiene 75 opciones y cada cartón lleva 24 de ellas más la casilla libre. Cada quien busca en su cartón lo que va saliendo.',
        'Con niños pequeños elige Animales o Comida: cada casilla tiene un dibujo y pueden jugar aunque todavía no lean. Para la clase de inglés elige Palabras en inglés y activa “Cantar en voz alta” para que escuchen la palabra y la busquen.',
        'En una fiesta elige Canciones: canten todos una frase de la canción que salga y luego saca la siguiente.',
      ],
    },
    {
      heading: 'Cómo organizar un bingo con los celulares de todos',
      body: [
        'Cada celular que escanea el código QR recibe un cartón distinto. No hay que instalar nada ni escribir un nombre. Cuando estén todos, presiona “Cerrar la entrada y empezar”. Todo lo que sale se ve en la pantalla grande y en los celulares, y cada quien lo toca en su cartón.',
        'Gana quien completa la línea con el número que salió antes, no quien grita primero. Si alguien olvida tocar un número, también cuenta, y el celular y la pantalla grande avisan. Si varias personas ganan a la vez y no alcanzan los premios, la pantalla grande sortea al ganador, o puedes agregar premios para todos.',
        'Con “Dejar entrar a los que llegan tarde” repartes cartones después de empezar. Para quien no trae celular, imprime cartones de papel antes del primer número y revísalos en el mismo juego.',
        'Una persona podría sacar otro cartón en una ventana privada, así que antes de empezar compara “Cartones” en la pantalla grande con la gente que hay. Si sobran cartones sin un celular conectado, usa “Retirar cartones sin conexión”. El bingo de números en el celular siempre es del 1 al 75.',
      ],
    },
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
        'Con 75 bolas y una línea para ganar (20,000 juegos simulados por cada tamaño de grupo), un solo cartón necesita unos 41 números en promedio. Con 10 cartones el primer bingo llega hacia el número 26, con 30 cartones hacia el 20, con 50 hacia el 18 y con 100 hacia el 16.',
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
        'De los cartones hechos en “Crear e imprimir cartones de bingo” solo se pueden revisar los últimos creados en este dispositivo, así que no vuelvas a presionar “Crear cartones” después de repartirlos.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Qué pasa si un celular se bloquea o pierde la conexión?',
      a: 'El cartón no se pierde. Al abrir la página otra vez en el mismo celular sale el mismo cartón, con los números que faltaban. Solo cambia si quien dirige retiró los cartones sin conexión antes de empezar. Si se reinicia la computadora de quien dirige, presiona “Volver a ese juego” para seguir.',
    },
    {
      q: '¿Cuántas personas caben y qué se guarda?',
      a: 'Hasta 500 cartones por juego, entre celulares y papel. Solo se guardan los números y los cartones. Un juego se borra tras un día sin jugar, a los 7 días si nunca empieza, o al instante si presionas “Terminar este juego”.',
    },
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
      a: 'Sí. Comparte tu pantalla y cada jugador escanea el código QR o escribe el código para recibir su cartón. También puedes mandar antes los cartones en PDF.',
    },
  ],
  related: ['random-picker', 'spin-wheel', 'gift-exchange'],
  noAdsWithHash: ['#play=', '#host='],
  priority: 82,
  updated: '2026-12-30',
});
