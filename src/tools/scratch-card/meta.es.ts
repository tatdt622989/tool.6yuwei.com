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
  intro: 'Esconde un mensaje bajo una capa para raspar y manda el enlace para que lo raspen.',
  howTo: [
    'Elige una idea (Declaración, Cumpleaños o Revelación de sexo) y cambia el “Mensaje oculto” por tus propias palabras.',
    'Si quieres, agrega un título y un nombre en “De parte de”, elige la capa y el color, y define cuánto hay que raspar para que se revele.',
    'Para un raspa y gana, cambia “Debajo de la capa para raspar” a “Un premio al azar” y escribe un resultado por línea.',
    'Toca “Copiar enlace” o “Compartir” para mandarlo, o deja que escaneen el código QR.',
  ],
  sections: [
    {
      heading: 'Ideas: declaraciones, cumpleaños y revelación de sexo',
      body: [
        'Declaración: pon “Me gustas mucho” bajo la capa de corazones y deja el nombre en blanco para que adivinen. Cumpleaños: esconde dónde está el regalo o un cupón como “Vale por un desayuno en la cama”.',
        'Revelación de sexo: elige una capa plateada o dorada, pon el color de la tarjeta según la respuesta, deja el título neutral y manda el enlace al grupo de la familia para que todos raspen al mismo tiempo.',
      ],
    },
    {
      heading: 'Cómo hacer un raspa y gana',
      body: [
        'Admite hasta 10 resultados y cada línea tiene la misma probabilidad; si escribes un resultado dos veces, su probabilidad se duplica.',
        'Con “Sin repetir”, todos comparten un mismo montón de tarjetas y cada celular recibe una hasta que se acaben. No es una forma justa de hacer un sorteo oficial con premios de valor.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Quien la recibe necesita una app o una cuenta?',
      a: 'No. El enlace se abre en el navegador de cualquier celular o computadora.',
    },
    {
      q: '¿Mi mensaje lo puede ver alguien más?',
      a: 'Quien tenga el enlace puede abrirla, así que mándala solo a quien quieras.',
    },
    {
      q: '¿Una tarjeta de premios muestra siempre el mismo resultado?',
      a: 'Depende del modo. Normalmente, cada vez que se abre se sortea de nuevo: el mismo celular ve todos los resultados antes de que se repita alguno, y dos personas pueden sacar el mismo. Con “Sin repetir”, a cada celular le toca una sola tarjeta, así que al volver a abrir el enlace aparece esa misma.',
    },
    {
      q: '¿Puedo editar una tarjeta después de enviarla?',
      a: 'No. Una tarjeta editada tiene un enlace nuevo; manda el nuevo.',
    },
    {
      q: '¿Cuánto hay que raspar?',
      a: 'El 50 % por defecto, y puedes elegir entre 30 % y 90 %. También se puede tocar “Raspar todo”.',
    },
    {
      q: 'El enlace es largo. ¿Se va a romper en WhatsApp?',
      a: 'Normalmente no. Si falla, seguramente se cortó una parte al copiarlo; mándalo con Compartir o con el código QR.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'random-picker'],
  priority: 50,
  updated: '2026-12-22',
});
