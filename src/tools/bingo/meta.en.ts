import { defineTool } from '../types';

export default defineTool({
  slug: 'bingo',
  name: 'Bingo Caller',
  seoTitle: 'Bingo Caller: Free Number Caller with Phone and Printable Cards',
  description:
    'Free online bingo caller for numbers or themes: animals, food, countries and songs. Guests scan a QR code to play on their phones, or you print numbered bingo cards. No sign-up.',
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
    'bingo on phone',
    'bingo with qr code',
    'theme bingo',
    'picture bingo',
    'animal bingo',
    'music bingo',
  ],
  intro:
    'Call bingo numbers one at a time with no repeats, or play with animals, food, countries or songs. Guests can scan a QR code and play on their own phones.',
  howTo: [
    'Choose “Number bingo”, or choose “Theme bingo” and pick a theme such as Animals or Songs.',
    'To let guests play on their phones, press “Let everyone play on their phone”, choose the lines and prizes, and show the QR code on the big screen.',
    'If you only need a number caller, go to “Number range” and pick 1–25, 1–50, 1–75 or 1–90, or choose “Custom” and enter the highest number.',
    'Press “Call next”; “Undo last call” takes back a mistaken press. Press “Full screen” when you are presenting.',
    'For cards, open “Make and print bingo cards”, set the number of cards and the grid, then generate and print them.',
    'When someone shouts bingo, open “Someone shouted bingo? Check their card” and enter the number from the corner of their card.',
  ],
  sections: [
    {
      heading: 'How to play theme bingo',
      body: [
        'It works like number bingo, but the squares hold animals, food, countries or song titles. Each theme has 75 entries, and every card has 24 of them plus the free space, so players look for whatever is called.',
        'For young children pick Animals or Food. Every square has a picture, so they can play before they can read.',
        'For a party pick Songs. Everyone sings a line of the song that comes up, then you call the next one.',
      ],
    },
    {
      heading: 'How to host bingo on everyone’s phones',
      body: [
        'Each phone that scans the QR code gets its own card. There is no app to install and no name to enter. When everyone is in, press “Close entry and start calling”. Each call appears on the big screen and on every phone, and players tap it themselves.',
        'The winner is whoever completes a line on the earliest call, not whoever shouts first. A missed tap still counts, and both the phone and the big screen announce the win. If more people finish on the same call than there are prizes left, the big screen draws the winner, or you can add prizes so everyone wins.',
        'Press “Let latecomers in” for people who arrive after the start. For guests without a phone, print paper cards before the first call and check them in the same game.',
        'Someone could get a second card in a private window, so compare “Cards out” on the big screen with the number of people in the room before you start. Extra cards with no phone connected can be removed with “Take back unused cards”. Number bingo on phones always uses 1 to 75.',
      ],
    },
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
        'With 75-ball bingo and one line to win (20,000 simulated games per group size), a single card needs about 41 calls on average. With 10 cards the first bingo comes after about 26 calls, with 30 cards about 20, with 50 cards about 18, and with 100 cards about 16.',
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
        'For cards made under “Make and print bingo cards”, checking only works for the set last generated on this device, so do not press “Generate cards” again after you have handed the cards out.',
      ],
    },
  ],
  faq: [
    {
      q: 'What if a phone locks or loses its connection?',
      a: 'The card is safe. Open the page again on the same phone and you get the same card, with any missed numbers filled in. You only get a new card if the host took back unused cards before the first call. If the host’s computer restarts, press “Go back to it” to keep calling.',
    },
    {
      q: 'How many people can join, and what is stored?',
      a: 'Up to 500 phone and paper cards per game. Only the numbers and cards are stored. A game is deleted after a day without play, after 7 days if it never starts, or right away when you press “End this game”.',
    },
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
      a: 'Turn on “Read aloud” and your device’s built-in voice reads each number or word, with the letter in the 75-ball game.',
    },
    {
      q: 'Can I save the bingo cards as a PDF?',
      a: 'Yes. Press “Print” and choose “Save as PDF” in the print dialog.',
    },
    {
      q: 'Can remote players join over Zoom?',
      a: 'Yes. Share your screen, and players scan the QR code or type the code to get a card on their phone. You can also send the cards as a PDF beforehand.',
    },
  ],
  related: ['prize-draw', 'random-picker', 'spin-wheel', 'gift-exchange', 'random-number', 'ichiban-kuji'],
  noAdsWithHash: ['#play=', '#host='],
  priority: 82,
  updated: '2026-12-30',
});
