// Words of the occasion pages (/en/scratch-card/valentine/ …). The card itself is in i18n.ts.
import { toolPath } from '../registry-core';
import type { ToolVariant } from '../types';
import { usePath, type OccasionId } from './logic';

/** Locales with occasion pages. */
export const OCCASION_LOCALES = ['en', 'es'] as const;
export type OccasionLocale = (typeof OCCASION_LOCALES)[number];

type PageText = ToolVariant['meta'];

export const OCCASION_PAGES: Record<OccasionLocale, Record<OccasionId, PageText>> = {
  en: {
    valentine: {
      name: 'Valentine Scratch Off Card',
      seoTitle: 'Valentine Scratch Off Card: Free, Ready to Send Online',
      description:
        'Want to ask someone out or surprise your partner? This Valentine scratch off card is already written. Change the words, send the link, and they scratch it on their phone.',
      keywords: ['valentine scratch off card', 'digital valentine scratch card', 'will you be my valentine scratch off', 'online valentine card'],
      intro: 'Asking someone out? The card is written. Add your name and send the link.',
      sections: [
        {
          heading: 'Ideas for a Valentine scratch card',
          body: ['Hide the plan for the evening, such as the restaurant and the time to be ready. For a crush, erase your name from the card and let them guess.'],
        },
      ],
    },
    birthday: {
      name: 'Birthday Scratch Off Card',
      seoTitle: 'Birthday Scratch Off Card: Free, Ready to Send Online',
      description:
        'It’s their birthday and you have no card yet. This birthday scratch off card is already written: add your name, send the link, and they scratch it to find your message.',
      keywords: ['birthday scratch off card', 'digital birthday scratch card', 'online birthday card with hidden message', 'birthday coupon scratch off'],
      intro: 'Birthday today and no card yet? Add your name to this one and send it.',
      sections: [
        {
          heading: 'Ideas for a birthday scratch card',
          body: ['Hide where the present is, or a coupon like “Good for one breakfast in bed”. In a group chat, one link works for everyone who opens it.'],
        },
      ],
    },
    pregnancy: {
      name: 'Pregnancy Scratch Off Card',
      seoTitle: 'Pregnancy Announcement Scratch Off Card: Free Online',
      description:
        'Telling family far away that you’re expecting? Send this pregnancy announcement scratch off card as a link. The link preview keeps the news secret until they scratch it.',
      keywords: ['pregnancy announcement scratch off card', 'digital pregnancy announcement', 'scratch off baby announcement', 'grandparents pregnancy reveal card'],
      intro: 'Family far away? They scratch this card to find out you’re expecting.',
      sections: [
        {
          heading: 'Keeping the news hidden until they scratch',
          body: ['The title and the name are visible from the start, so leave the baby out of both. On a video call, send the link while you talk and watch them scratch it.'],
        },
      ],
    },
    bridesmaid: {
      name: 'Bridesmaid Scratch Off Card',
      seoTitle: 'Bridesmaid Proposal Scratch Off Card: Free Online',
      description:
        'Friends in different cities, and you want to ask them all today? Put each name on this bridesmaid proposal scratch off card and send every friend her own link.',
      keywords: ['bridesmaid proposal scratch off card', 'will you be my bridesmaid scratch off', 'digital bridesmaid proposal', 'maid of honor scratch card'],
      intro: 'Friends in different cities? Send each one a card that asks for you.',
      sections: [
        {
          heading: 'Asking more than one friend',
          body: ['Put her name in the title, send the link, then change the name for the next friend. Each version has its own link. For a maid of honor, tap the message after scratching and change “bridesmaid”.'],
        },
      ],
    },
    godparent: {
      name: 'Godparent Scratch Off Card',
      seoTitle: 'Godparent Proposal Scratch Off Card: Free Online',
      description:
        'Found the right godparent for your child and want to ask in a special way? This scratch off card asks for you. Add your names, send the link, and they scratch to read it.',
      keywords: ['godparent proposal scratch off card', 'will you be my godmother scratch card', 'will you be my godfather card', 'digital godparent proposal'],
      intro: 'Found the right godparent? They scratch this card to read your question.',
      sections: [
        {
          heading: 'Godmother, godfather or both',
          body: ['The ready-made messages say “godparent”, so they fit anyone. Tap the message after scratching to write “godmother” or “godfather”, or to add your child’s name.'],
        },
      ],
    },
    gift: {
      name: 'Gift Reveal Scratch Off Card',
      seoTitle: 'Gift Reveal Scratch Off Card: Free, Send It as a Link',
      description:
        'The gift is still in the mail, or it’s a trip you can’t wrap. Send this scratch off card first: they scratch it on their phone and find out what is coming.',
      keywords: ['gift reveal scratch off card', 'scratch off gift card message', 'trip reveal scratch off', 'digital scratch off card'],
      intro: 'Gift still in the mail? They scratch this card to find out what’s coming.',
      sections: [
        {
          heading: 'Ideas for a gift reveal',
          body: ['For a trip, hide the city and the dates. For tickets, hide the name of the show. If it should stay a surprise, only give a hint, such as “Bring a warm coat”.'],
        },
      ],
    },
  },
  es: {
    valentine: {
      name: 'Tarjeta raspadita de San Valentín',
      seoTitle: 'Tarjeta raspadita de San Valentín gratis para enviar',
      description:
        '¿Quieres invitar a alguien en San Valentín o Amor y Amistad? Esta tarjeta raspadita ya está escrita: pon tu nombre, manda el enlace y la raspa en su celular.',
      keywords: ['tarjeta raspadita de San Valentín', 'tarjeta de San Valentín para raspar', 'tarjeta de Amor y Amistad digital', 'tarjeta de amor para raspar'],
      intro: '¿Quieres invitar a alguien? Pon tu nombre en esta tarjeta y mándala.',
      sections: [
        {
          heading: 'Ideas para una tarjeta de San Valentín',
          body: ['Esconde el plan de la noche: el restaurante y a qué hora pasas. Si todavía no se lo has dicho, borra tu nombre de la tarjeta y deja que adivine.'],
        },
      ],
    },
    birthday: {
      name: 'Tarjeta de cumpleaños raspadita',
      seoTitle: 'Tarjeta de cumpleaños raspadita gratis para enviar',
      description:
        '¿Es su cumpleaños y no tienes tarjeta? Esta tarjeta de cumpleaños raspadita ya está escrita: pon tu nombre, manda el enlace y al rasparla aparece tu mensaje.',
      keywords: ['tarjeta de cumpleaños raspadita', 'tarjeta de cumpleaños para raspar', 'tarjeta de cumpleaños digital', 'vale de cumpleaños para raspar'],
      intro: '¿Cumple hoy y no tienes tarjeta? Pon tu nombre en esta y mándala.',
      sections: [
        {
          heading: 'Ideas para una tarjeta de cumpleaños',
          body: ['Esconde dónde está el regalo, o un vale como “Vale por un desayuno en la cama”. En un grupo, el mismo enlace sirve para todos.'],
        },
      ],
    },
    pregnancy: {
      name: 'Tarjeta raspadita de embarazo',
      seoTitle: 'Anuncio de embarazo: tarjeta raspadita gratis para enviar',
      description:
        '¿La familia vive lejos y quieres contarle que esperan un bebé? Manda este anuncio de embarazo como tarjeta raspadita. La noticia no se ve hasta que la raspan.',
      keywords: ['anuncio de embarazo', 'tarjeta raspadita embarazo', 'anunciar embarazo a los abuelos', 'tarjeta para anunciar embarazo'],
      intro: '¿La familia vive lejos? Al raspar esta tarjeta se enteran del bebé.',
      sections: [
        {
          heading: 'Que nadie se entere antes de raspar',
          body: ['El título y el nombre se ven desde el principio, así que no menciones al bebé en ninguno de los dos. En una videollamada, manda el enlace mientras hablan y mira cómo la raspan.'],
        },
      ],
    },
    bridesmaid: {
      name: 'Tarjeta raspadita para dama de honor',
      seoTitle: 'Invitación de dama de honor: tarjeta raspadita gratis',
      description:
        '¿Tus amigas viven en ciudades distintas y quieres pedírselo hoy? Pon el nombre de cada una en esta invitación de dama de honor y mándale su propio enlace.',
      keywords: ['invitación de dama de honor', '¿quieres ser mi dama de honor?', 'tarjeta para dama de honor', 'tarjeta raspadita dama de honor'],
      intro: '¿Tus amigas viven lejos? Al raspar esta tarjeta leen tu pregunta.',
      sections: [
        {
          heading: 'Si se lo vas a pedir a varias',
          body: ['Pon su nombre en el título, manda el enlace y cambia el nombre para la siguiente. Cada versión tiene su propio enlace. Si es la madrina de boda, raspa la tarjeta, toca el mensaje y cámbialo.'],
        },
      ],
    },
    godparent: {
      name: 'Tarjeta raspadita para padrinos',
      seoTitle: 'Invitación para padrinos: tarjeta raspadita gratis',
      description:
        '¿Ya saben quién será el padrino o la madrina y quieren pedírselo de forma especial? Pongan sus nombres en esta tarjeta raspadita, manden el enlace y lo lee al rasparla.',
      keywords: ['invitación para padrinos', '¿quieres ser mi padrino?', '¿quieres ser mi madrina?', 'tarjeta para padrinos de bautizo'],
      intro: '¿Ya saben a quién pedírselo? Al raspar esta tarjeta lee su pregunta.',
      sections: [
        {
          heading: 'Para una madrina, un padrino o los dos',
          body: ['Los mensajes sirven para cualquiera. Después de raspar, toca el mensaje para dejar solo “madrina”, “padrino” o “padrinos”, o para poner el nombre de tu hijo o hija.'],
        },
      ],
    },
    gift: {
      name: 'Tarjeta raspadita para regalo',
      seoTitle: 'Tarjeta raspadita para regalo: gratis y por enlace',
      description:
        '¿El regalo todavía no llega, o es un viaje que no se puede envolver? Manda antes esta tarjeta raspadita: la raspa en su celular y descubre lo que viene.',
      keywords: ['tarjeta raspadita para regalo', 'tarjeta sorpresa para regalo', 'anunciar un viaje sorpresa', 'tarjeta raspadita digital'],
      intro: '¿El regalo no ha llegado? Al raspar esta tarjeta descubre lo que viene.',
      sections: [
        {
          heading: 'Ideas para anunciar un regalo',
          body: ['Si es un viaje, esconde la ciudad y las fechas. Si son entradas, el nombre del concierto. Para mantener la sorpresa, da solo una pista, como “Trae abrigo”.'],
        },
      ],
    },
  },
};

/** The page of one occasion in one locale, with the same page in the other locale as its alternate. */
export function occasionVariant(locale: OccasionLocale, id: OccasionId): ToolVariant {
  const path = (l: OccasionLocale) => usePath(toolPath('scratch-card', l), id);
  return {
    id,
    path: path(locale),
    alternates: Object.fromEntries(OCCASION_LOCALES.map((l) => [l, path(l)])),
    meta: OCCASION_PAGES[locale][id],
  };
}
