import { defineTool } from '../types';

export default defineTool({
  slug: 'muse-invite-code',
  name: 'Códigos de invitación de Muse',
  seoTitle: 'Códigos de invitación Muse: copia uno y gana mil millones de tokens',
  description:
    'Lista pública de códigos de invitación de Muse: toca uno para copiarlo y los agotados salen de la lista. Canjéalo en Configuración dentro de las 48 horas y los dos reciben mil millones de tokens.',
  category: 'generator',
  icon: 'Ticket',
  keywords: [
    'código de invitación muse',
    'códigos muse',
    'códigos de invitación muse gratis',
    'código muse ai',
    'código de referido muse',
    'muse meta código de invitación',
    'muse mil millones de tokens',
    'cómo canjear código muse',
    'código de invitación muse no funciona',
    'muse código invitación inválido',
  ],
  intro: 'Todos los códigos de invitación de Muse en un solo lugar: toca uno para copiarlo.',
  howTo: [
    'Toca cualquier código o “Copiar uno al azar”.',
    'Dentro de las 48 horas después de registrarte, pégalo en Muse, en Configuración → Canjear código de invitación.',
    'Toca ✓ si funcionó o ✗ si estaba agotado o no era válido. Si falló, toca “¿No funciona?” para ver si sirve probar con otro.',
    'Para compartir tu código, pégalo en el cuadro de arriba y toca Compartir.',
  ],
  sections: [
    {
      heading: 'Qué recibes',
      body: [
        'Tú y quien compartió el código reciben mil millones de tokens de Muse cada uno. Esto sigue la pantalla para invitar amigos de la app en diciembre de 2026; si cambia, vale lo que muestre la app.',
      ],
    },
    {
      heading: 'Dónde está tu código y cómo compartirlo',
      body: [
        'Tu código de 6 caracteres está arriba de todo en la pantalla para invitar amigos de Muse. Al compartirlo, se coloca arriba de todo en la lista, y puedes volver a subirlo cada 6 horas.',
      ],
    },
    {
      heading: 'Cuídate',
      body: [
        'Los códigos de invitación son gratis: nunca pagues por uno y no escribas tu contraseña en ningún lugar que no sea la app de Muse o muse.ai. Este sitio no tiene relación con Meta, puede que algunos códigos ya no funcionen y un código no quita la restricción por región.',
      ],
    },
  ],
  faq: [
    {
      q: '¿Por qué mi código de invitación Muse no funciona?',
      a: 'Primero revisa que esté bien escrito: son 6 caracteres, sin espacios antes ni después. Si está bien y Muse dice que no es válido o que llegó al límite, puede que esté agotado: prueba con otro. Si tu cuenta ya canjeó un código o te registraste hace más de 48 horas, cambiar de código no sirve.',
      link: { text: 'Toca “¿No funciona?” debajo de un código y elige tu caso para ver qué hacer', href: '#ml-list' },
    },
    {
      q: '¿Cuántas personas pueden usar un código?',
      a: 'Las fuentes no coinciden: guíate por la pantalla de invitación de la app (consultado el 2026-12-24). Muse publicó que puedes invitar hasta a 20 amigos, y otros dicen que un código sirve 30 veces.',
    },
    {
      q: '¿Qué se publica cuando comparto mi código?',
      a: 'Solo el código. No se guarda ningún nombre ni dato de la cuenta. El código se elimina automáticamente 30 días después de la última vez que se compartió.',
    },
    {
      q: '¿Cómo retiro un código de invitación de Muse que compartí?',
      a: 'Escribe a contact@6yuwei.com, incluye el código de 6 caracteres que compartiste y pide que lo retiremos de este sitio. No hace falta enviar los datos de tu cuenta ni tu contraseña.',
    },
  ],
  related: ['gift-exchange', 'scratch-card', 'random-picker'],
  priority: 60,
  updated: '2026-12-24',
});
