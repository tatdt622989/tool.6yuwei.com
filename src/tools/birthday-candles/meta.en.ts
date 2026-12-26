import { defineTool } from '../types';

export default defineTool({
  slug: 'birthday-candles',
  name: 'Blow Out Birthday Candles',
  seoTitle: 'Blow Out Candles Online: Virtual Birthday Cake to Send',
  description:
    'Can’t be there for the birthday? Put a name and a message on an online birthday cake and send the link. They blow out the candles on their phone and your message appears.',
  category: 'party',
  icon: 'CakeSlice',
  keywords: [
    'blow out candles online',
    'virtual birthday candles',
    'birthday cake blow candles',
    'online birthday cake with candles',
    'blow out birthday candles',
    'virtual birthday cake',
    'birthday cake with name and candles',
    'long distance birthday ideas',
    'free birthday ecard',
    'make a wish online',
  ],
  intro: 'Can’t be there for the birthday? Send a cake they can really blow out, with your message behind the candles.',
  howTo: [
    'Press “Blow with the microphone” and blow, or tap the candles. A birthday message appears once they are all out.',
    'Tap the name or the message to change it, or pick another message.',
    'Press “Send to the birthday person” and choose a chat. If your browser has no share menu, the link is copied.',
  ],
  sections: [
    {
      heading: 'A birthday on a video call',
      body: [
        'Send the link before the call and open it together. If the call runs on the same phone, it may be using the microphone. In that case, tap the candles.',
        'To put a face on the cake, open “More options” and choose a photo. It is turned into a small icing portrait on your device, and the photo itself is never uploaded.',
      ],
    },
  ],
  faq: [
    {
      q: 'Why won’t the candles go out when I blow?',
      a: 'Check that you allowed the microphone. On a phone it is usually on the bottom edge, so get close and blow one long breath at it. Tapping or swiping across the candles always works.',
    },
    {
      q: 'Who can see my message?',
      a: 'Anyone who has the link. The cake is stored in the link itself and never reaches our server, so link previews in chats don’t show the name or the message either.',
    },
    {
      q: 'Can I change the cake after sending it?',
      a: 'No. Every change makes a new link, so send that one. The old link keeps showing the old cake.',
    },
    {
      q: 'How many candles does the cake get?',
      a: 'Five, unless you enter an age under “More options”. Then it gets one per year up to 10, and number candles from 11.',
    },
  ],
  related: ['scratch-card', 'gift-exchange', 'spin-wheel', 'age-calculator', 'countdown-timer', 'mic-test'],
  priority: 50,
  updated: '2026-12-25',
});
