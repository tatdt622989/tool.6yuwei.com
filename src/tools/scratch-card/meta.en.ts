import { defineTool } from '../types';

export default defineTool({
  slug: 'scratch-card',
  name: 'Scratch Card Maker',
  seoTitle: 'Scratch Card Maker: Free Online Scratch-Off Reveal Messages',
  description:
    'Make a free online scratch card: hide a message under a gold or silver layer and send the link. Great for gender reveals, birthday surprises and proposals.',
  category: 'party',
  icon: 'Ticket',
  keywords: [
    'online scratch card maker',
    'scratch card maker',
    'scratch off reveal message',
    'digital scratch off card',
    'gender reveal scratch card',
    'virtual scratch off',
    'scratch off card generator',
    'pregnancy announcement scratch off',
    'surprise message link',
  ],
  intro: 'Hide a message under a scratch-off layer and send the link for them to scratch.',
  howTo: [
    'Pick an idea (Confession, Birthday or Gender reveal) and change the “Hidden message” to your own words.',
    'Add a title and a “From” name if you like, choose a scratch layer and a card color, and set how much must be scratched to reveal it.',
    'For a prize game, switch “Under the scratch layer” to “A random prize” and list one result per line.',
    'Tap “Copy link” or “Share” to send it, or let them scan the QR code.',
  ],
  sections: [
    {
      heading: 'Scratch card ideas: confessions, birthdays and gender reveals',
      body: [
        'Confession: put “I really like you” under the hearts layer and leave the name blank to keep them guessing. Birthday: hide where the present is, or a coupon such as “Good for one breakfast in bed”.',
        'Gender reveal: choose a silver or gold layer, set the card color to match the answer, keep the title neutral, and post the link in the family group chat so everyone scratches at once.',
      ],
    },
    {
      heading: 'How to make a prize card',
      body: [
        'A prize card holds up to 10 results, and every line has the same chance; listing a result twice doubles its odds.',
        'Tick “No repeats” and everyone shares one stack of cards, one per phone, until they run out. For an official giveaway, use the random name picker or the spin wheel in front of everyone and keep a record.',
      ],
    },
  ],
  faq: [
    {
      q: 'Does the recipient need an app or an account?',
      a: 'No. The link opens in any phone or computer browser.',
    },
    {
      q: 'Can anyone else see my message?',
      a: 'Anyone who has the link can open it, so send it only to the people you mean it for and keep sensitive details out of it.',
    },
    {
      q: 'Does a prize card show the same result every time?',
      a: 'It depends on the mode. Normally, each open draws again: the same phone sees every result once before one repeats, and different people can get the same result. With “No repeats” on, each phone keeps one ticket, so reopening the link shows that same ticket.',
    },
    {
      q: 'Can I edit a card after sending it?',
      a: 'No. An edited card gets a new link, so send the new one.',
    },
    {
      q: 'How much do they need to scratch?',
      a: '50% by default, and you can set anything from 30% to 90%. They can also tap “Reveal all”.',
    },
    {
      q: 'The link is long. Will it break in a text message?',
      a: 'Usually not. If it fails, part of it was probably cut off while copying; send it with Share or the QR code.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'ichiban-kuji', 'random-picker', 'qr-code-generator', 'fancy-text', 'countdown-timer'],
  priority: 50,
  updated: '2026-12-22',
});
