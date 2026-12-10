import { defineTool } from '../types';

export default defineTool({
  slug: 'gift-exchange-game',
  name: 'White Elephant Game',
  seoTitle: 'White Elephant game online: random turn order, steal tracker and gift exchange dice game',
  description:
    'Run a White Elephant gift exchange from your phone or TV: random turn order, a steal tracker with locks and a final swap, plus a gift exchange dice game. Free.',
  category: 'party',
  icon: 'Dices',
  keywords: [
    'white elephant game',
    'white elephant generator',
    'white elephant randomizer',
    'white elephant rules',
    'white elephant steal tracker',
    'yankee swap',
    'dirty santa game',
    'gift exchange dice game',
    'gift exchange games',
    'white elephant number picker',
  ],
  intro: 'Host the gift exchange itself: White Elephant draws the turn order and tracks who holds each gift and how often it was stolen, and the dice game rolls and tells everyone what to do.',
  howTo: [
    'Pick a game. White Elephant suits 6 to 20 people with funny or useful gifts. The dice game suits bigger groups that want to finish fast.',
    'White Elephant: enter one name per line, choose how many steals lock a gift, and tap “Draw the order and start”. On your turn, open a new gift (type what it is if you like) or tap an opened gift to steal it.',
    'Whoever loses a gift chooses again right away. The turn moves on only when someone opens a new gift. Tap “Undo” for mistakes. When every gift is open, player 1 may swap once more; then copy the results for the group chat.',
    'Dice game: sit in a circle, each holding a wrapped gift. Choose a rule set (or edit the text) and a time limit if you want one. Whoever’s turn it is taps “Roll the die” and does what the screen says. On a TV, tap “Full screen”.',
  ],
  sections: [
    {
      heading: 'How White Elephant works',
      body: [
        'White Elephant, also called Yankee Swap or Dirty Santa, needs no matching ahead of time. Everyone brings one wrapped gift for a shared pile, and only the turn order is drawn. On your turn you either unwrap a gift from the pile or steal one that someone has already opened.',
        'A player who gets robbed doesn’t go home empty-handed. They choose again straight away: open a new gift or steal a different one. The chain keeps going until someone opens a new gift, and only then does the next player in the order go. That’s why one turn can turn into three steals in a row, and why the game gets loud.',
        'Two house rules keep it from going on forever. A steal limit: once a gift has been stolen three times, it’s locked with its third owner. This tool defaults to 3, and you can pick 1 to 5 or no limit. And no immediate steal-backs: the person who just lost a gift can’t take that same gift right back, or two people could trade it forever.',
        'Going first is the worst spot, because player 1 opens a gift with nothing to compare it to. Many groups fix that with a final swap: once every gift is open, player 1 may trade for any gift that isn’t locked, or keep their own. It’s on by default here; untick it if your group doesn’t play that way.',
      ],
    },
    {
      heading: 'The gift exchange dice game',
      body: [
        'The dice game works well for larger groups or when time is short. Everyone sits in a circle holding a wrapped gift, and players take turns rolling: swap with the person on your left, swap right, everyone passes one seat, swap with anyone. When time runs out, the gift in your hands is yours.',
        'There are three rule sets to start from. Classic only swaps and passes, so nobody feels robbed. Steal adds stealing and roll-again for more chaos. Unwrap as you go opens gifts during the game, so later swaps are made with eyes open. Every face is plain text you can edit, for example “swap with whoever has a birthday this month”.',
        'A 5 to 10 minute timer works well. The clock starts on the first roll and the screen says when time is up. If you’d rather not time it, agree on two rounds each instead.',
      ],
    },
    {
      heading: 'White Elephant, dice or Secret Santa?',
      body: [
        'If people need to know who they’re buying for, that’s Secret Santa, and the names are drawn days ahead. Use our Secret Santa generator to send each person a private link. White Elephant and the dice game happen on the day: everyone just brings a wrapped gift.',
        'White Elephant is best for 6 to 20 people and gifts that are funny or genuinely useful. It takes a little while, and the stealing is the fun part. The dice game fits 10 or more people who want to finish in about 10 minutes, such as an office party or a classroom. Whichever you play, agree on a spending limit first, for example $20 to $30.',
      ],
    },
    {
      heading: 'Is it fair, and where does the data go?',
      body: [
        'The turn order comes from the browser’s cryptographic generator, crypto.getRandomValues(), shuffled with Fisher–Yates, so every order is equally likely. The die uses the same source with rejection sampling to avoid modulo bias, so each face comes up one time in six. The tumbling die is only animation: the number is set the moment you tap.',
        'Names, every step of the game and your dice rules stay in this browser. Nothing is uploaded, and there are no accounts. If the page reloads or your phone locks mid-game, open it again and play continues from the last step, and “Undo” walks back one move at a time.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many times can a gift be stolen in White Elephant?',
      a: 'Three is the most common rule: after the third steal, the gift is locked with whoever has it. This tool defaults to 3, and you can choose 1 to 5 or no limit.',
    },
    {
      q: 'Can you steal a gift right back?',
      a: 'Most groups say no, or two people could swap one gift forever. By default, the person who just lost a gift can’t take that same one back; they open a new gift or steal a different one. Once the next player’s turn starts, that gift can be stolen again.',
    },
    {
      q: 'Isn’t going first unfair?',
      a: 'It is, which is why player 1 often gets a final swap after every gift is open. That rule is on by default: they can trade for any gift that isn’t locked, or tap “Keep my gift”.',
    },
    {
      q: 'How long should the dice game last?',
      a: 'For 10 to 20 people, 5 to 10 minutes is about right. Choose 3, 5, 10 or 15 minutes; the clock starts on the first roll, and when it ends, everyone keeps the gift they’re holding.',
    },
    {
      q: 'Can I put it on a TV or projector?',
      a: 'Yes. Both games have a “Full screen” button that enlarges the text and the die. Connect a laptop to the TV, go full screen, and the host runs the game from there.',
    },
    {
      q: 'What if I tap the wrong thing or close the page?',
      a: 'Tap “Undo” to step back as far as you need. The game is saved in this browser, so reopening the page picks up from the last step.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'random-picker', 'bingo'],
  updated: '2026-12-10',
});
