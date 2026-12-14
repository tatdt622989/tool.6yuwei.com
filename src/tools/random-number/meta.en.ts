import { defineTool } from '../types';

export default defineTool({
  slug: 'random-number',
  name: 'Random Number Generator',
  seoTitle: 'Random Number Generator: Pick Numbers 1–10, 1–100 or Any Range',
  description:
    'Free random number generator. Pick one or many numbers in any range, with no repeats, decimals or sorting. Plus Powerball picks, a dice roller and a coin flip.',
  category: 'generator',
  icon: 'Dices',
  keywords: [
    'random number generator',
    'random number generator 1-10',
    'random number generator 1-100',
    'pick a random number',
    'random number picker',
    'random number generator no repeats',
    'random number list generator',
    'random decimal generator',
    'lottery number generator',
    'powerball number generator',
    'mega millions number generator',
    'roll a dice online',
    'dice roller',
    'flip a coin',
    'heads or tails',
    'true random number generator',
  ],
  intro:
    'Set a range and how many numbers you need to get fair random numbers instantly, or roll dice and flip a coin.',
  howTo: [
    'Choose a mode: Numbers, Roll dice or Flip a coin.',
    'Enter Min, Max and How many; for decimals, choose the number of places.',
    'Check No repeats if every number must be different, or use a quick pick such as Powerball.',
  ],
  sections: [
    {
      heading: 'No repeats and decimals',
      body: [
        'With No repeats checked, no number appears twice in the same draw, which suits raffle tickets or random seats.',
        'Decimals go up to 6 places, so 0 to 1 with 2 decimal places has 101 possible results, from 0.00 to 1.00.',
      ],
    },
    {
      heading: 'Powerball and Mega Millions quick picks',
      body: [
        'Powerball draws 5 white balls from 1 to 69 plus a red Powerball from 1 to 26; Mega Millions draws 5 from 1 to 70 plus a gold Mega Ball from 1 to 24.',
        'The odds of matching every number are 1 in 292,201,338 for Powerball and 1 in 290,472,336 for Mega Millions.',
      ],
    },
    {
      heading: 'Dice rolls and coin flips',
      body: [
        'Dice mode rolls up to 10 six-sided dice and adds them up; coin mode flips up to 1,000 coins and shows the share of heads and tails.',
        'Each flip is independent: after five heads in a row, the next flip is still 50/50. Believing tails is “due” is the gambler’s fallacy.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is this random number generator truly random?',
      a: 'Yes. Every number in the range is equally likely, and the results can’t be predicted in advance.',
    },
    {
      q: 'Are the min and max included?',
      a: 'Yes, the range is inclusive.',
    },
    {
      q: 'How many numbers can I generate at once?',
      a: 'Up to 10,000 per draw. With No repeats, no more than the number of values in your range.',
    },
    {
      q: 'Can I generate negative numbers?',
      a: 'Yes. Enter a negative minimum such as -50.',
    },
    {
      q: 'Can a random number generator help me win the lottery?',
      a: 'No. Every combination has the same odds; a random pick only makes it less likely you share a jackpot with people who play birthdays.',
    },
  ],
  related: ['random-picker', 'spin-wheel', 'password-generator', 'qr-code-generator'],
  priority: 60,
  updated: '2026-10-29',
});
