import { defineTool } from '../types';

export default defineTool({
  slug: 'led-marquee',
  name: 'LED Scrolling Text',
  seoTitle: 'LED Scrolling Text: Phone Marquee and LED Banner Online',
  description:
    'Turn your phone into an LED scrolling text sign. Type a message, pick colors and speed, then go full screen for concerts, airport pickups and cheering.',
  category: 'party',
  icon: 'Megaphone',
  keywords: [
    'led scrolling text',
    'scrolling text',
    'phone marquee',
    'led banner',
    'led banner app online',
    'scrolling text sign',
    'scrolling text app',
    'led sign on phone',
    'airport pickup sign',
    'concert sign on phone',
  ],
  intro:
    'Type a message and your phone becomes a big LED scrolling sign: hold it up at a concert, greet someone at airport arrivals or get a message across a loud bar.',
  howTo: [
    'Type your text in “Message”.',
    'Under “Motion”, choose Scroll left, Scroll right or Static, then pick a text color and a background.',
    'Set the speed and text size, and turn on “LED dot effect”, “Blink” or “Mirror” if you like.',
    'Press “Full screen” and hold the phone sideways. Tap the screen to show “Rotate” and “Exit full screen”; on a computer, Esc also exits.',
    'Press “Copy share link” and send it to a friend to show the same sign on their phone.',
  ],
  sections: [
    {
      heading: 'How to make a sign people can read from far away',
      body: [
        'The farther away your audience is, the bigger and shorter the message should be. For a pickup or cheering sign, keep it to a name or a few words and choose “Static”; for a longer message, let it scroll and lower the speed.',
        'Red, yellow, green or white on black stands out in a dark venue; in daylight or a bright arrivals hall, black on yellow or black on white is easier to read. Turn your screen brightness all the way up.',
      ],
    },
    {
      heading: 'Full screen on iPhone and Android',
      body: [
        'On Android and computers, full screen hides the address bar and system bars. Safari on iPhone may not let a web page go full screen, so the sign covers the whole page instead.',
        'With rotation lock on, the sign turns the text to run along the long side by itself; if it ends up upside down, tap the screen and press “Rotate”.',
      ],
    },
    {
      heading: 'Blink, LED dots and mirror',
      body: [
        '“LED dot effect” makes the text look like the bulbs of a real LED board. “Blink” flashes once a second, below the WCAG limit of three flashes per second, but turn it off if someone nearby is sensitive to flashing light.',
        '“Mirror” flips the sign left to right for when people see it reflected in a mirror or a window.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can I use my phone as a concert sign?',
      a: 'Yes. Pick bright text on a black background, press “Full screen” and hold the phone up sideways. Check the venue’s rules on signs and phone use before you go.',
    },
    {
      q: 'How do I make an airport pickup sign on my phone?',
      a: 'Type the person’s name or “Welcome home”, choose “Static” and leave the text size at “Fill height”; the name scales to fit the screen.',
    },
    {
      q: 'Will my screen turn off while the sign is showing?',
      a: 'Supported browsers keep the screen on in full screen. If yours doesn’t, or battery saver is on, set a longer auto-lock time for the event.',
    },
  ],
  related: ['qr-code-generator', 'fancy-text', 'countdown-timer', 'screen-test', 'spin-wheel'],
  priority: 50,
  updated: '2026-11-04',
});
