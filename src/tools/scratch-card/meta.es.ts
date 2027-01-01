import { defineTool } from '../types';

export default defineTool({
  slug: 'scratch-card',
  name: 'Tarjeta para raspar online',
  seoTitle: 'Tarjeta raspadita digital gratis: crea la tuya y envíala',
  description:
    '¿Tienes una noticia o una pregunta especial? Empieza con una tarjeta raspadita digital ya hecha, cambia el texto y manda el enlace. La raspan en su celular para leerla.',
  category: 'party',
  icon: 'Ticket',
  keywords: [
    'tarjeta raspadita digital',
    'tarjeta de raspar',
    'generador de tarjeta raspadita',
    'tarjeta para raspar online',
    'raspadita virtual',
    'rasca y gana online',
    'tarjeta de cumpleaños raspadita',
    'anuncio de embarazo raspadita',
    'invitación de dama de honor',
    'revelación de sexo tarjeta para raspar',
  ],
  intro: '¿Tienes una noticia? Cambia esta tarjeta, mándala y la descubren al rasparla.',
  howTo: [
    'Elige para qué es la tarjeta y ráspala para ver lo que va a recibir.',
    'Toca el título, el mensaje o el nombre en la tarjeta para cambiarlo, o elige otro mensaje oculto.',
    'Toca “Enviar esta tarjeta” y elige un chat. Si tu navegador no tiene menú para compartir, se copia el enlace.',
  ],
  sections: [
    {
      heading: 'Raspa y gana, vales y revelación de sexo',
      body: [
        'Abre “Más opciones” para cambiar la capa y el color, o para convertir la tarjeta en un raspa y gana (o rasca y gana) de hasta 10 resultados. Con “Sin repetir”, todos comparten un mismo montón de tarjetas y a cada celular le toca una.',
        'Para un vale, escríbelo como mensaje, por ejemplo “Vale por un desayuno en la cama”. En “Más opciones” también están las tarjetas de revelación de sexo y de declaración.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Hace falta una app o una cuenta?',
      a: 'No, ni para ti ni para quien la recibe. Es gratis y el enlace se abre en el navegador de cualquier celular o computadora.',
    },
    {
      q: '¿Alguien más puede ver mi mensaje?',
      a: 'Quien tenga el enlace puede abrir la tarjeta. La vista previa del enlace en el chat no muestra el título, el mensaje ni el nombre.',
    },
    {
      q: '¿Puedo cambiar una tarjeta después de enviarla?',
      a: 'No. Al cambiarla se crea un enlace nuevo, y ese es el que tienes que mandar. El anterior sigue mostrando el texto de antes.',
    },
    {
      q: 'Raspé la tarjeta antes de enviarla. ¿Le llega raspada?',
      a: 'No. A cada persona que abre el enlace le aparece sin raspar.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'random-picker'],
  priority: 50,
  updated: '2026-12-29',
  privateHash: '#card=',
});
