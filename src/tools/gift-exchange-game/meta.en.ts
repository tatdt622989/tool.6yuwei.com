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
  intro: 'Host the gift exchange itself: White Elephant draws the turn order and tracks who holds each gift and how often it was stolen, and the dice game tells everyone what to do.',
  howTo: [
    'White Elephant: enter one name per line, choose how many steals lock a gift, and tap “Draw the order and start”.',
    'On your turn, open a new gift or tap an opened gift to steal it; whoever loses a gift chooses again right away.',
    'When every gift is open, player 1 may swap once more; then copy the results for the group chat.',
    'Dice game: choose a rule set and a time limit; whoever’s turn it is taps “Roll the die” and does what the screen says.',
  ],
  sections: [
    {
      heading: 'How White Elephant works',
      body: [
        'White Elephant, also called Yankee Swap or Dirty Santa, needs no matching ahead of time: everyone brings one wrapped gift and only the turn order is drawn. On your turn you unwrap a gift from the pile or steal one that is already open.',
        'A player who gets robbed chooses again straight away: open a new gift or steal a different one. Only when someone opens a new gift does the next player go.',
        'Two house rules are common: a gift stolen three times is locked, and the person who just lost a gift can’t take it right back.',
        'Going first is the worst spot, because player 1 has nothing to compare with, so many groups give player 1 a final swap once every gift is open.',
      ],
    },
    {
      heading: 'The gift exchange dice game',
      body: [
        'Everyone sits in a circle holding a wrapped gift and takes turns rolling: swap left, swap right, everyone passes one seat, swap with anyone. When time runs out, the gift in your hands is yours.',
        'Three rule sets: Classic only swaps and passes, so nobody feels robbed; Steal adds stealing and roll-again; Unwrap as you go opens gifts during the game. Every face is text you can edit.',
        'If you’d rather not time it, agree on two rounds each instead.',
      ],
    },
    {
      heading: 'White Elephant, dice or Secret Santa?',
      body: [
        'If people need to know who they’re buying for, that’s Secret Santa, drawn days ahead with our Secret Santa generator. White Elephant and the dice game happen on the day: everyone just brings a wrapped gift.',
        'White Elephant is best for 6 to 20 people with funny or useful gifts; the dice game fits 10 or more people who want to finish in about 10 minutes, such as an office party or a classroom. Agree on a spending limit first, for example $20 to $30.',
      ],
    },
    {
      heading: 'Is it fair?',
      body: [
        'Every turn order is equally likely and each face of the die comes up one time in six; the tumbling die is only animation, and the number is set the moment you tap.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many times can a gift be stolen in White Elephant?',
      a: 'Three is the most common rule, after which the gift is locked; you can also choose 1 to 5 or no limit.',
    },
    {
      q: 'Can you steal a gift right back?',
      a: 'Most groups say no, or two people could swap one gift forever; once the next player’s turn starts, that gift can be stolen again.',
    },
    {
      q: 'Isn’t going first unfair?',
      a: 'It is, so by default player 1 gets a final swap for any gift that isn’t locked, or can tap “Keep my gift”.',
    },
    {
      q: 'How long should the dice game last?',
      a: 'For 10 to 20 people, 5 to 10 minutes is about right; choose 3, 5, 10 or 15 minutes, and the clock starts on the first roll.',
    },
    {
      q: 'Can I put it on a TV or projector?',
      a: 'Yes. Both games have a “Full screen” button that enlarges the text and the die.',
    },
    {
      q: 'What if I tap the wrong thing or close the page?',
      a: 'Tap “Undo” to step back as far as you need; reopening the page picks up from the last step.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'random-picker', 'bingo'],
  updated: '2026-12-10',
});
