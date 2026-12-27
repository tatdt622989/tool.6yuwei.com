import { defineTool } from '../types';

export default defineTool({
  slug: 'gift-exchange',
  name: 'Sorteo de amigo secreto',
  seoTitle: 'Sorteo de amigo secreto e intercambio de regalos online gratis',
  description:
    'Sorteo de amigo secreto online gratis y sin registro, para el 14 de febrero, Amor y Amistad o Navidad. A nadie le toca su propio nombre, puedes separar a las parejas y cada quien recibe un enlace privado para raspar, o hagan el sorteo en vivo.',
  category: 'party',
  icon: 'Gift',
  keywords: [
    'sorteo amigo secreto',
    'amigo secreto online',
    'sorteo amigo secreto online gratis',
    'intercambio de regalos sorteo',
    'sorteo de nombres para intercambio',
    'amigo secreto por whatsapp',
    'amigo invisible online',
    'sorteo intercambio navidad',
    'intercambio 14 de febrero',
    'sorteo intercambio 14 de febrero',
    'intercambio de regalos san valentín',
    'amigo secreto amor y amistad',
    'amigo secreto oficina',
  ],
  intro:
    'Escribe la lista de nombres y haz el sorteo del amigo secreto sin que a nadie le toque su propio nombre. Manda enlaces privados por WhatsApp o sorteen en vivo, sin registrarse.',
  howTo: [
    'Escribe los nombres en “Participantes”, uno por línea. Se necesitan al menos 3 personas; con “Usar nombres de ejemplo” puedes probar primero.',
    'En “¿Para qué ocasión es?” elige 14 de febrero, Amor y Amistad, Oficina u otra. El nombre del evento, la invitación y los colores de los regalos cambian solos. También puedes dejarlo sin elegir.',
    'En “¿Cómo quieren hacer el sorteo?” elige “Enviar enlaces privados”, “Pasar el celular” o “Revelar en pantalla grande”. En las secciones opcionales puedes separar parejas o agregar presupuesto y fecha.',
    'Presiona “Hacer el sorteo”. Con enlaces privados, manda a cada persona su propio enlace: abre la caja de regalo y raspa la tarjeta para ver a quién le regala.',
    'En el sorteo en vivo, la persona en turno elige una caja de regalo y la abre. Puedes saltar a quien no esté. Al final puedes revelar y copiar la lista completa.',
  ],
  sections: [
    {
      heading: '¿Qué forma de sorteo te conviene?',
      body: [
        '“Enviar enlaces privados” es para grupos que no se van a ver antes del intercambio: compañeros de trabajo, amigos que viven lejos o la familia repartida en varias ciudades. Cada quien abre un enlace que solo debe ver esa persona y tiene tiempo de comprar el regalo. La pantalla nunca muestra a quién le tocó quién, así que quien organiza también puede participar.',
        '“Pasar el celular” es para un grupo que ya está reunido. La pantalla se tapa antes de pasar el celular, así que cada quien ve solo su resultado. Si la página se cierra a medias, ábrela otra vez en el mismo dispositivo y el sorteo sigue donde se quedó. “Revelar en pantalla grande” es para el día del intercambio: cada quien lleva un regalo envuelto y todo el grupo ve a quién le toca cuál. En pantalla completa se ve bien en una tele o un proyector.',
      ],
    },
    {
      heading: 'Amigo secreto, intercambio de regalos y amigo invisible',
      body: [
        'En el amigo secreto cada quien saca un nombre y le compra un regalo a esa persona sin decírselo a nadie. Quién regaló a quién se descubre el día del intercambio. En algunas oficinas el juego dura varios días, con detalles pequeños antes del regalo final; el sorteo es el mismo. Como cada persona necesita saber su resultado con tiempo, usa “Enviar enlaces privados” o “Pasar el celular”. En España a este juego se le llama amigo invisible.',
        'En un intercambio sin sorteo previo, cada quien lleva un regalo envuelto y el sorteo decide ese mismo día quién se lleva cuál. La única regla es que a nadie le toque el suyo, así que “Revelar en pantalla grande” funciona bien. Hay otras versiones en las que los regalos se pueden “robar” por turnos; para esas solo hace falta sortear el orden de los turnos. Si prefieren el intercambio robado o el juego del dado, nuestra herramienta de intercambio robado sortea los turnos y lleva la cuenta de los robos.',
        'Sea cual sea el juego, acuerden primero un presupuesto, por ejemplo “hasta $300” o “Q150”, escrito en la moneda de su país, para que nadie reciba algo que valga mucho más o mucho menos que lo que dio. Pon el presupuesto, la fecha y las reglas en “Agregar detalles del evento” y todos los verán junto con su resultado.',
      ],
    },
    {
      heading: 'Intercambio del 14 de febrero: cuándo hacer el sorteo',
      body: [
        'En México, muchos grupos de la oficina y la escuela hacen un intercambio por el 14 de febrero. En 2027 cae en domingo, así que lo práctico es hacerlo el viernes 12. Hagan el sorteo una o dos semanas antes con “Enviar enlaces privados” para que todos tengan tiempo de comprar. Si prefieren que cada quien lleve un regalo y se reparta ese mismo día, usen “Revelar en pantalla grande”.',
        'Para que sea de amistad y no de pareja, elijan un presupuesto bajo y digan en la nota qué tipo de regalo va: dulces, algo hecho a mano o algo útil.',
        'En Colombia, el amigo secreto se juega sobre todo por Amor y Amistad, el tercer sábado de septiembre. En 2027 es el 18. Si van a dejar dulces durante varios días antes del regalo, hagan el sorteo antes de empezar y anoten en la nota los días y el límite de gasto.',
      ],
    },
    {
      heading: 'Por qué los papelitos fallan',
      body: [
        'Con papelitos en una bolsa, a alguien le sale su propio nombre más seguido de lo que parece. En un grupo de cualquier tamaño, un sorteo al azar deja a todos con otra persona solo alrededor del 37 % de las veces, así que en unas dos de cada tres rondas hay que repetir. Y si sacan uno por uno, al último le puede quedar su propio nombre.',
        'Esta herramienta mezcla con el generador aleatorio criptográfico del navegador, crypto.getRandomValues(), y vuelve a mezclar toda la lista hasta que se cumplen todas las reglas. Así cada resultado válido tiene la misma probabilidad. Con 4 personas hay 9 resultados válidos; con 8 personas, 14 833. El resultado queda fijo al empezar el sorteo: la caja que eliges es la forma de revelarlo, no lo cambia.',
        'Separar parejas funciona igual. Si agregas tantas parejas que no existe ningún resultado válido, la herramienta te avisa de inmediato en lugar de atorarse a la mitad.',
      ],
    },
    {
      heading: 'Adónde van los nombres',
      body: [
        'No hay cuentas ni base de datos. La lista y los resultados se quedan en este navegador, y cada enlace solo lleva el nombre de su dueño, su resultado y los detalles del evento. La parte del enlace después de “#” no se envía a nuestro servidor, y el resultado se borra de la barra de direcciones en cuanto se abre el enlace.',
        'Un enlace está codificado, no cifrado. Quien lo tenga puede abrirlo, y alguien con conocimientos técnicos podría decodificarlo, así que manda cada enlace directamente y no pongas direcciones ni teléfonos en la nota. Al no haber servidor, la herramienta tampoco puede decirte quién ya abrió su enlace.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Qué es el amigo secreto?',
      a: 'Un intercambio de regalos en el que cada persona saca un nombre y le compra un regalo a esa persona en secreto. Quién regaló a quién se descubre al abrir los regalos.',
    },
    {
      q: '¿Sirve para el intercambio del 14 de febrero?',
      a: 'Sí. Elige “14 de febrero” en “¿Para qué ocasión es?” y cada persona verá ese nombre al abrir su enlace. El sorteo es el mismo: a nadie le toca su propio nombre.',
    },
    {
      q: '¿Le puede tocar a alguien su propio nombre?',
      a: 'No. La herramienta vuelve a mezclar hasta que a nadie le toca el suyo, y cada resultado válido tiene la misma probabilidad.',
    },
    {
      q: '¿Puedo evitar que a una pareja le toque entre sí?',
      a: 'Sí. Abre “¿Hay quienes no deban tocarse entre sí?”, elige a las dos personas y presiona “Separar”. Puedes agregar tantas parejas como permita un sorteo válido.',
    },
    {
      q: '¿Quien organiza puede participar sin ver los resultados?',
      a: 'Sí. En “Enviar enlaces privados” la pantalla solo muestra nombres y botones para compartir. Mientras no abras el enlace de otra persona ni el panel “Ver todos los resultados”, te enteras de tu resultado igual que los demás.',
    },
    {
      q: '¿Cómo mando los enlaces por WhatsApp?',
      a: 'Después del sorteo, presiona “WhatsApp” junto a cada nombre. Se abre WhatsApp con la invitación de esa persona lista para enviar y tú eliges su chat. “Copiar invitación” sirve para cualquier otra app, mensaje o correo.',
    },
    {
      q: '¿Puedo ver quién ya abrió su enlace?',
      a: 'No. No hay servidor que lo registre. La marca de verificación solo indica que copiaste o compartiste el enlace de esa persona.',
    },
    {
      q: '¿Qué hago si alguien se une después de mandar los enlaces?',
      a: 'Hagan el sorteo de nuevo, porque el resultado de cualquiera podría cambiar. Los enlaces viejos se siguen abriendo pero ya no valen, así que manda los nuevos a todos.',
    },
    {
      q: '¿Se necesita cuenta o descargar una app?',
      a: 'No. Funciona en el navegador de cualquier celular o computadora, y quien recibe un enlace solo lo abre y raspa.',
    },
  ],
  related: ['gift-exchange-game', 'friendship-quiz', 'scratch-card', 'bingo', 'prize-draw', 'spin-wheel'],
  priority: 85,
  updated: '2026-12-27',
});
