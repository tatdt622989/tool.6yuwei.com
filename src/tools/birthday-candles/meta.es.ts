import { defineTool } from '../types';

export default defineTool({
  slug: 'birthday-candles',
  name: 'Soplar velas de cumpleaños',
  seoTitle: 'Soplar velas virtual: pastel de cumpleaños para enviar',
  description:
    '¿No puedes estar en su cumpleaños? Pon su nombre y un mensaje en este pastel virtual y manda el enlace. Sopla las velas en su celular y aparece lo que le escribiste.',
  category: 'party',
  icon: 'CakeSlice',
  keywords: [
    'soplar velas virtual',
    'pastel de cumpleaños virtual',
    'tarjeta de cumpleaños para soplar velas',
    'velas de cumpleaños virtuales',
    'soplar velas online',
    'torta de cumpleaños virtual',
    'tarta de cumpleaños virtual',
    'pastel virtual con nombre',
    'felicitación de cumpleaños a distancia',
    'pide un deseo y sopla las velas',
  ],
  intro: '¿Cumple años lejos de ti? Mándale un pastel con velas para soplar y tu mensaje.',
  howTo: [
    'Pide un deseo, toca “Soplar con el micrófono” y sopla, o toca las velas. Cuando se apagan todas aparece un mensaje de cumpleaños.',
    'Toca el nombre o el mensaje para cambiarlo, o elige otro mensaje.',
    'Toca “Enviar a quien cumple años” y elige un chat, o usa el botón de WhatsApp. Si tu navegador no tiene menú para compartir, se copia el enlace.',
  ],
  sections: [
    {
      heading: 'Para un cumpleaños a distancia o unos quince',
      body: [
        'Manda el enlace antes de la videollamada y ábranlo juntos. Si la llamada está en el mismo celular, quizá esté usando el micrófono. En ese caso, toquen las velas.',
        'En “Más opciones” puedes poner los 15 años con velas de número, cambiar el sabor o hacer un retrato de glaseado con una foto. La foto no sale de tu dispositivo.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Por qué no se apagan las velas cuando soplo?',
      a: 'Revisa que hayas permitido el micrófono. En el celular suele estar en el borde de abajo: acércate y sopla largo hacia ahí. También puedes tocar las velas o deslizar el dedo sobre ellas.',
    },
    {
      q: '¿Quién puede ver mi mensaje?',
      a: 'Quien tenga el enlace. El pastel va dentro del propio enlace y nunca llega a nuestro servidor, así que la vista previa del chat tampoco muestra el nombre ni el mensaje.',
    },
    {
      q: '¿Hace falta una app o una cuenta?',
      a: 'No, ni para ti ni para quien cumple años. Es gratis y se abre en el navegador del celular o de la computadora.',
    },
    {
      q: '¿Puedo cambiar el pastel después de enviarlo?',
      a: 'No. Con cada cambio se crea un enlace nuevo, y ese es el que tienes que mandar. El anterior sigue mostrando el pastel de antes.',
    },
  ],
  related: ['scratch-card', 'gift-exchange', 'countdown-timer', 'friendship-quiz', 'spin-wheel'],
  priority: 50,
  updated: '2026-12-25',
});
