import { defineTool } from '../types';

export default defineTool({
  slug: 'bingo',
  name: 'Bingo Caller',
  seoTitle: 'Bingo Caller: Free Online Number Caller with Printable Cards',
  description:
    'Free online bingo caller for 75-ball, 90-ball or any range. Call random numbers on a big screen with sound and voice, then print numbered bingo cards. No sign-up.',
  category: 'party',
  icon: 'Grid3x3',
  keywords: [
    'bingo caller',
    'bingo number generator',
    'online bingo caller',
    'bingo number caller',
    'virtual bingo caller',
    'bingo card generator',
    'printable bingo cards',
    'bingo caller 1-75',
    'bingo caller 1-90',
    'free bingo caller',
  ],
  intro:
    'Call bingo numbers one at a time with no repeats, on your phone or full screen on a projector.',
  howTo: [
    'Under “Number range”, pick 1–25, 1–50, 1–75 or 1–90, or choose “Custom” and enter the highest number.',
    'Press “Call next number”; “Undo last call” takes back a mistaken press. Press “Full screen” when you are presenting.',
    'For cards, open “Make and print bingo cards”, set the number of cards and the grid, then generate and print them.',
    'When someone shouts bingo, open “Someone shouted bingo? Check their card” and enter the number from the corner of their card.',
  ],
  sections: [
    {
      heading: 'How to run a bingo game with this caller',
      body: [
        'Standard American bingo uses 75 balls and a 5×5 card with a free space in the middle. B is 1–15, I is 16–30, N is 31–45, G is 46–60 and O is 61–75, so players only need to look down one column.',
        'Before you start, agree on what wins (a single line, four corners, an X or a full-card blackout) and how to split a prize when two people call bingo on the same number.',
        'The 1–90 range calls the numbers of the UK game, but the cards made here are square grids, not the 9×3 tickets used in British bingo halls.',
      ],
    },
    {
      heading: 'How many calls until someone gets bingo?',
      body: [
        'With 75-ball bingo and one line to win (20,000 simulated games per group size), a single card needs about 41 calls on average. With 10 cards the first bingo comes after about 26 calls, with 30 cards about 20, with 50 cards about 19, and with 100 cards about 16.',
        'For a group of 30, expect the first winner somewhere between the 14th and the 27th number.',
      ],
    },
    {
      heading: 'Is the draw fair?',
      body: [
        'Yes. Each call is picked from the numbers that have not come up yet, so every remaining number has the same chance.',
      ],
    },
    {
      heading: 'Printing cards and checking a winner',
      body: [
        'Cards are no two alike, each with a number in the corner. Choose a 3×3, 4×4 or 5×5 grid and print 1, 2, 4 or 6 cards per page.',
        'Checking only works for the set of cards last generated on this device, so do not press “Generate cards” again after you have handed the cards out.',
      ],
    },
  ],
  faq: [
    {
      q: 'Does the bingo caller repeat numbers?',
      a: 'No. A called number never comes up again, and when every number is out, the button turns off.',
    },
    {
      q: 'Can I use it on a TV or projector?',
      a: 'Yes. In “Full screen” you can also press the space bar or Enter to call the next number. iPhone browsers do not support full screen, so use a laptop or tablet.',
    },
    {
      q: 'Can I play 90-ball or a custom range?',
      a: 'Yes. Pick 1–90, or enter any highest number from 9 to 200. Once a game has started, press “Start over” before changing the range.',
    },
    {
      q: 'Will it call the numbers out loud?',
      a: 'Turn on “Read aloud” and your device’s built-in voice reads each call, with the letter in the 75-ball game.',
    },
    {
      q: 'Can I save the bingo cards as a PDF?',
      a: 'Yes. Press “Print” and choose “Save as PDF” in the print dialog.',
    },
    {
      q: 'Can remote players join over Zoom?',
      a: 'Share your screen in full screen and send the cards as a PDF beforehand. Winners tell you their card number so you can check it.',
    },
  ],
  related: ['prize-draw', 'random-picker', 'spin-wheel', 'gift-exchange', 'random-number', 'ichiban-kuji'],
  priority: 82,
  updated: '2026-11-10',
});
