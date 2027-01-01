import { defineTool } from '../types';

export default defineTool({
  slug: 'scratch-card',
  name: 'Scratch Card Maker',
  seoTitle: 'Scratch Off Card Generator: Free Digital Scratch Card Maker',
  description:
    'Have news to share or a question to ask? Start from a finished digital scratch off card, change the words, and send the link. They scratch it on their phone to read it.',
  category: 'party',
  icon: 'Ticket',
  keywords: [
    'scratch off card generator',
    'digital scratch off card',
    'scratch card maker',
    'online scratch card maker',
    'virtual scratch off',
    'valentine scratch off card',
    'birthday scratch off card',
    'pregnancy announcement scratch off card',
    'bridesmaid proposal scratch off card',
    'gender reveal scratch card',
    'birthday coupon maker',
    'love coupon generator',
    'printable birthday coupon',
    'digital voucher for boyfriend',
    'scratch off coupon online',
  ],
  intro: 'Got news or a question? Change this card, send it, and they scratch it to find out.',
  howTo: [
    'Choose what the card is for, then scratch it to see what they will get.',
    'Tap the title, message or name on the card to change it, or pick another hidden message.',
    'Tap “Send this card” and choose a chat. If your browser has no share menu, the link is copied instead.',
  ],
  sections: [
    {
      heading: 'Prize draws, coupons and gender reveals',
      body: [
        'Open “More options” to change the scratch layer and card color, or to turn the card into a prize draw with up to 10 results. With “No repeats” on, everyone shares one stack of cards and each phone gets one.',
        'For a birthday coupon, open “More options”, choose “Coupon”, write what it’s good for, such as “Dinner on me”, and add an expiration date if you want one. Once it’s scratched, they can download it as an image and show it to you later. The gender reveal and confession cards are there too.',
      ],
    },
  ],
  faq: [
    {
      q: 'Do I or the person I send it to need an app or an account?',
      a: 'No. Making a card is free, and the link opens in any phone or computer browser.',
    },
    {
      q: 'Can anyone else see my message?',
      a: 'Anyone with the link can open the card. The link preview in a chat does not show your title, message or name.',
    },
    {
      q: 'Can I change a card after sending it?',
      a: 'No. The changed card has a new link, so send that one. The old link keeps showing the old words.',
    },
    {
      q: 'I scratched the card before sending it. Will it arrive scratched?',
      a: 'No. Everyone who opens the link gets a covered card.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'ichiban-kuji', 'random-picker', 'qr-code-generator', 'fancy-text', 'countdown-timer'],
  priority: 50,
  updated: '2027-01-01',
  privateHash: '#card=',
});
