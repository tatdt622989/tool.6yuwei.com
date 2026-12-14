import { defineTool } from '../types';

export default defineTool({
  slug: 'birthday-candles',
  name: 'Blow Out Birthday Candles',
  seoTitle: 'Blow Out Birthday Candles Online: Virtual Cake & Birthday Card',
  description:
    'Make a virtual birthday cake and send it as a link. They make a wish and blow into the mic to put out the candles, then get confetti, the song and your message.',
  category: 'party',
  icon: 'CakeSlice',
  keywords: [
    'blow out candles online',
    'blow out birthday candles',
    'virtual birthday cake',
    'online birthday card',
    'virtual candles to blow out',
    'birthday cake you can blow out',
    'long distance birthday ideas',
    'free birthday ecard',
    'make a wish online',
  ],
  intro:
    'Send a birthday cake to someone far away: when they blow at their phone, the candles go out one by one and then your message appears.',
  howTo: [
    'Enter the birthday person, their age, your message and your name, and pick a cake flavor.',
    'Press “Copy link” or “Share” to send it. “Preview as the recipient” lets you try it first.',
    'They open the link, make a wish, press “Blow with the microphone”, allow access and blow at the phone.',
  ],
  sections: [
    {
      heading: 'Ideas for a long-distance birthday',
      body: [
        'The message stays hidden until the last candle is out, so opening it is part of the gift.',
        'Send the link right at midnight, or open it together on a video call; if the call is on the same phone, the call app may be holding the microphone, so tap the candles instead. Everyone in a group chat can make their own cake.',
      ],
    },
    {
      heading: 'How hard and how long to blow',
      body: [
        'About two seconds of strong blowing puts out ten candles; a gentle breath takes longer, and a flame that almost went out recovers if you stop.',
      ],
    },
  ],
  faq: [
    {
      q: 'Why won’t the candles go out when I blow?',
      a: 'Check that you pressed “Blow with the microphone” and allowed microphone access. On a phone the microphone is usually on the bottom edge, so get close and blow one long breath at it.',
    },
    {
      q: 'Will talking or music blow out the candles?',
      a: 'Usually not: only sound that is loud, noise-like and lasts about 0.2 seconds counts as blowing. A fan or hair dryer aimed right at the microphone can count, though.',
    },
    {
      q: 'Can I blow out the candles without a microphone?',
      a: 'Yes. Tap a candle, swipe across a row to put out several at once, or press “Blow out with a button”.',
    },
    {
      q: 'Is my message uploaded, and who can see it?',
      a: 'It isn’t uploaded, but anyone with the link can read and forward it. Share it only with the birthday person or a group you trust, and leave out passwords, addresses and anything private.',
    },
    {
      q: 'Why is there no sound?',
      a: 'If the button says “Sound on”, the song is muted; press it to unmute. Turn up the volume too, since an iPhone in silent mode may not play sound from web pages.',
    },
    {
      q: 'How many candles does the cake get?',
      a: 'One candle per year up to age 10; from 11 the cake gets number candles, so a 30th birthday has a “3” and a “0”. Without an age the cake gets 5 candles.',
    },
  ],
  related: ['age-calculator', 'zodiac-finder', 'qr-code-generator', 'spin-wheel', 'mic-test', 'countdown-timer'],
  priority: 50,
  updated: '2026-11-04',
});
