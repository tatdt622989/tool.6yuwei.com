import { defineTool } from '../types';

export default defineTool({
  slug: 'scratch-card',
  name: 'Tarjeta para raspar online',
  seoTitle: 'Tarjeta para raspar online gratis: mensaje sorpresa o raspa y gana',
  description:
    'Crea gratis una tarjeta para raspar online: esconde un mensaje bajo una capa dorada o plateada y manda el enlace. Ideal para revelación de sexo, cumpleaños, declaraciones y juegos de raspa y gana.',
  category: 'party',
  icon: 'Ticket',
  keywords: [
    'tarjeta para raspar online',
    'tarjeta raspable online',
    'raspa y gana online',
    'raspadita virtual',
    'revelación de sexo tarjeta para raspar',
    'mensaje sorpresa para raspar',
    'crear raspa y gana gratis',
    'tarjeta de propuesta para raspar',
  ],
  intro:
    'Esconde un mensaje bajo una capa para raspar y manda el enlace; la otra persona la raspa con el dedo o el mouse para verlo. Para declaraciones, cumpleaños, revelación de sexo y juegos de raspa y gana, sin subir nada.',
  howTo: [
    'Elige una idea en “Empieza con una idea”, como Declaración, Cumpleaños o Revelación de sexo, y cambia el “Mensaje oculto” por tus propias palabras. Puedes usar saltos de línea.',
    'Si quieres, agrega un título y un nombre en “De parte de”, elige la capa para raspar y el color de la tarjeta, y define cuánto hay que raspar para que se revele sola. Prueba a raspar la vista previa.',
    'Para un raspa y gana, cambia “Debajo de la capa para raspar” a “Un premio al azar” y escribe un resultado por línea. Cada vez que se abre el enlace se sortea un resultado, y los que ya salieron quedan al final.',
    'Toca “Copiar enlace” y pégalo en WhatsApp o en un mensaje, usa “Compartir” en el celular o deja que escaneen el código QR. La tarjeta se revela sola al raspar lo suficiente, o al tocar “Raspar todo”.',
  ],
  sections: [
    {
      heading: 'Ideas: declaraciones, cumpleaños y revelación de sexo',
      body: [
        'Declaración: pon “Me gustas mucho” bajo la capa de corazones con un título como “Tengo algo que decirte”. Esos segundos de suspenso no los da un mensaje normal, y puedes dejar el nombre en blanco para que adivinen quién eres. Sorpresa de cumpleaños: esconde dónde está el regalo, el restaurante de esta noche o un cupón hecho por ti, como “Vale por un desayuno en la cama”.',
        'Revelación de sexo: elige una capa neutral plateada o dorada, pon el color de la tarjeta según la respuesta, deja el título neutral y manda el enlace al grupo de la familia para que todos raspen al mismo tiempo. Los anuncios de embarazo, las propuestas de matrimonio y otras grandes noticias funcionan igual. También puedes descargar el código QR e imprimirlo en una tarjeta o en la etiqueta de un regalo para entregarlo en persona.',
      ],
    },
    {
      heading: 'Cómo funciona el raspa y gana',
      body: [
        'Cambia “Debajo de la capa para raspar” a “Un premio al azar” y escribe hasta 10 resultados, uno por línea. La primera vez que se abre la tarjeta, la página sortea uno con el generador aleatorio criptográfico del navegador, crypto.getRandomValues(), así que cada línea tiene la misma probabilidad. Si escribes un resultado dos veces, su probabilidad se duplica: con 5 líneas, 2 de ellas “Sigue participando”, ese resultado sale primero el 40 % de las veces. Si se vuelve a abrir la misma tarjeta en el mismo celular, se sortea entre las líneas que todavía no salieron, así que nada se repite hasta que salgan todas.',
        'Como el sorteo ocurre en el navegador de quien la recibe, abrir o recargar el enlace sortea otra vez. Cada persona sortea por su cuenta, así que dos pueden sacar el mismo resultado. Para que cada premio sea para una sola persona, marca “Sin repetir”: todos comparten un mismo montón de tarjetas y cada celular recibe una hasta que se acaben. Sirve muy bien para juegos en la oficina, el salón de clases o una fiesta, pero no es una forma justa de hacer un sorteo oficial con premios de valor.',
      ],
    },
    {
      heading: 'Dónde se guarda la tarjeta y quién puede leerla',
      body: [
        'No hay cuentas, y las tarjetas no se guardan en una base de datos (solo las de premios con “Sin repetir”). El título, el remitente y el mensaje van codificados en la parte del enlace después de “#”. Los navegadores nunca envían esa parte a un servidor, así que este sitio no recibe tu tarjeta, y las vistas previas de WhatsApp o Messenger solo muestran el título y la imagen de la página, no tu mensaje.',
        'Pero codificado no es lo mismo que cifrado. Cualquiera que tenga el enlace completo puede abrir la tarjeta, incluso si se lo reenvían, y alguien con conocimientos técnicos podría decodificarla sin rasparla, así que no pongas contraseñas, direcciones ni otros datos delicados. Una tarjeta enviada no se puede editar: cámbiala y manda el enlace nuevo. Tu borrador se guarda solo en este navegador.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Quien la recibe necesita una app o una cuenta?',
      a: 'No. El enlace se abre en el navegador de cualquier celular o computadora, iPhone y Android incluidos, y la página no se desplaza mientras se raspa la tarjeta.',
    },
    {
      q: '¿Mi mensaje se sube o lo puede ver alguien más?',
      a: 'No se sube; solo existe dentro del enlace. La única excepción es una tarjeta de premios con “Sin repetir”: se cifra y se guarda en nuestro servidor, y la clave solo está en el enlace, así que no podemos leerla. En cualquier caso, quien tenga el enlace puede abrirla, así que mándala solo a quien quieras.',
    },
    {
      q: '¿Una tarjeta de premios muestra siempre el mismo resultado?',
      a: 'No. Cada vez que se abre el enlace o se recarga la página se sortea un resultado nuevo, y el mismo celular ve todos los resultados una vez antes de que se repita alguno. Cada persona sortea por su cuenta y dos pueden sacar el mismo, así que úsala para juegos y no para sorteos oficiales.',
    },
    {
      q: '¿Puedo editar una tarjeta después de enviarla?',
      a: 'No. El contenido es el propio enlace, así que una tarjeta editada tiene un enlace nuevo. Manda el nuevo.',
    },
    {
      q: '¿Cuánto hay que raspar?',
      a: 'Por defecto la tarjeta se revela sola al raspar el 50 %, y puedes elegir cualquier valor entre 30 % y 90 %. También se puede tocar “Raspar todo” para no raspar.',
    },
    {
      q: 'El enlace es largo. ¿Se va a romper en WhatsApp?',
      a: 'El enlace lleva la tarjeta dentro, por eso es más largo de lo normal, pero las apps de mensajes lo abren bien. Si no funciona, seguramente se cortó una parte al copiarlo; mándalo con el botón Compartir o con el código QR.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'random-picker'],
  priority: 50,
  updated: '2026-12-10',
});
