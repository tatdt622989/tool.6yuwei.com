import { defineTool } from '../types';

export default defineTool({
  slug: 'beyblade-x-scorer',
  name: 'Beyblade X Score Tracker',
  seoTitle: 'Beyblade X Score Tracker: Official Points, 3on3 and Combo Win Rates',
  description:
    'Tap to score Beyblade X battles with official points (Spin 1, Over 2, Burst 2, Xtreme 3, first to 4), rotate 3on3 decks and find your best combo by win rate.',
  category: 'party',
  icon: 'Disc3',
  keywords: [
    'beyblade x score tracker',
    'beyblade x scoring',
    'beyblade x scoring rules',
    'beyblade x points',
    'beyblade x score keeper',
    'beyblade x 3on3 rules',
    'beyblade x win rate',
    'xtreme finish points',
    'beyblade scoreboard',
    'beyblade x tournament scoring',
    'beyblade x scoreboard app',
    'best beyblade x combo',
    'how many points to win beyblade x',
  ],
  intro: 'Turn your phone into a match scoreboard: tap a finish to score, let 3on3 decks rotate on their own, and use win rates to find your strongest combo.',
  howTo: [
    'Choose the points needed to win (4 is the official standard) and the format: 1on1 or 3on3.',
    'Enter both player names, plus combos or 3on3 decks if you want win rates.',
    'After each battle, tap the finish under the winner: Spin, Over, Burst or Xtreme, or tap Draw.',
    'Tap Undo to take back the last battle.',
  ],
  sections: [
    {
      heading: 'How Beyblade X scoring works',
      body: [
        'Under the standard official rules, the first player to 4 points wins: Spin Finish 1 point, Over Finish 2, Burst Finish 2 and Xtreme Finish 3. A draw scores nothing.',
        'Some events use a different target, so you can switch between 3, 4, 5 and 7 points. Always follow the rules announced by your event.',
      ],
    },
    {
      heading: 'Scoring a 3on3 battle',
      body: [
        'Each player launches three Beys in a set order and goes back to the first after the third, until someone reaches the target. The Bey in play moves on after every battle, while Draw keeps the same Beys, as the official rules replay a draw.',
        'If the real order differs, tap the button next to the right Bey; a deck with only two Beys rotates between those two.',
      ],
    },
    {
      heading: 'Find your strongest combo with win rates',
      body: [
        'The table groups battles by Bey name and shows battles, wins, losses, draws, win rate, average points and finishes. Capital letters are ignored, but write a combo the same way each time, for example "DranSword 3-60F".',
        'The 95% range shows where the true win rate probably lies: 7 wins in 10 battles is 70%, but the range runs from about 40% to 89%. Beys with fewer than 10 battles are marked small sample; to compare two combos, play at least 30 battles with each.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many points is an Xtreme Finish in Beyblade X?',
      a: 'Three points, the most for a single battle. Over and Burst Finishes are 2 points each and a Spin Finish is 1 point.',
    },
    {
      q: 'Will I lose the score if I refresh the page?',
      a: 'No. The match continues where you left off.',
    },
    {
      q: 'Do unfinished matches count toward win rates?',
      a: 'No. Battles are saved only when a player reaches the target and the match ends.',
    },
    {
      q: 'Can I export my battle history?',
      a: 'Yes. Export CSV downloads every battle with the date, players, Beys, winner, finish and points.',
    },
    {
      q: 'Can I use it full screen during a match?',
      a: 'Yes. Full screen shows only the scores and bigger finish buttons and keeps the screen on; on iPhone Safari the scoreboard fills the screen instead.',
    },
    {
      q: 'Is this an official Beyblade tool?',
      a: 'No. It is an unofficial fan-made tool and is not affiliated with TAKARA TOMY or Hasbro.',
    },
  ],
  related: ['random-picker', 'spin-wheel', 'stopwatch', 'countdown-timer'],
  priority: 40,
  updated: '2026-10-30',
});
