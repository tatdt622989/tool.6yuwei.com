import { defineTool } from '../types';

export default defineTool({
  slug: 'position-size-calculator',
  name: 'Position Size Calculator',
  seoTitle: 'Position Size Calculator: Shares to Buy From Your Stop Loss',
  description:
    'Free position size calculator: enter your account size, risk per trade, entry and stop loss to see how many shares to buy, what it costs and your reward/risk ratio.',
  category: 'finance',
  icon: 'Crosshair',
  keywords: [
    'position size calculator',
    'position sizing calculator',
    'stock position size calculator',
    'how many shares should i buy',
    'risk per trade calculator',
    'stop loss calculator',
    '1% rule trading calculator',
    'risk reward ratio calculator',
  ],
  intro:
    'Decide how much you are willing to lose first, then let the distance to your stop decide how many shares to buy.',
  howTo: [
    'Enter your “Account size ($)” and “Risk per trade (%)”; 1% to 2% is a common rule of thumb.',
    'Enter the “Entry price ($)” and “Stop-loss price ($)”; a stop below the entry is a long trade, above it a short. Add a “Target price (optional)” to see the reward/risk ratio.',
    'To trade only in round lots, check “Round down to whole lots”; “Shares per lot” is 100 by default.',
  ],
  sections: [
    {
      heading: 'How position size is calculated',
      body: [
        'Amount at risk = account × risk %. Risk per share = |entry − stop|. Shares = amount at risk ÷ risk per share, rounded down.',
        'With a $10,000 account and 2% risk you can lose $200. Buying at $50 with a stop at $47.50 risks $2.50 per share, so you can buy 80 shares for $4,000; if the stop is hit, you lose $200.',
        'A wider stop means a smaller position: with the stop at $45, each share risks $5 and the position drops to 40 shares. With a target of $55, the trade risks $2.50 to make $5, a reward/risk of 1 : 2.',
      ],
    },
    {
      heading: 'The 1% and 2% rules',
      body: [
        '“Never risk more than 1% or 2% of your account on a single trade” is a widely cited rule of thumb, not a regulation, and it does not make a strategy profitable; it keeps a losing streak from doing serious damage.',
        'At 2% per trade, 10 losses in a row leave about 81.7% of the account; at 10% about 34.9%, and at 20% about 10.7%, assuming each loss is a fixed percent of what is left.',
      ],
    },
    {
      heading: 'Why big losses are so hard to win back',
      body: [
        'The gain needed to break even is loss ÷ (1 − loss): a 10% loss needs an 11.1% gain, 20% needs 25%, 30% needs 42.9%, 50% needs 100% and 90% needs 900%.',
      ],
    },
    {
      heading: 'What the calculator leaves out',
      body: [
        'Results ignore commissions, regulatory fees and slippage. A stop order that becomes a market order can fill below your stop in a fast market, and a stock that gaps down overnight, for example after an earnings report, can open well past your stop.',
        'Under the Federal Reserve’s Regulation T, a margin account can generally borrow up to 50% of the purchase price of a stock.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the 1% rule in trading?',
      a: 'Size every trade so that hitting the stop loses no more than 1% of the account; some traders use 2%, others less.',
    },
    {
      q: 'Does it work for short selling?',
      a: 'Yes. Enter a stop above the entry and the trade is treated as a short; a target has to be below the entry. Margin requirements and borrow fees are not included.',
    },
    {
      q: 'What if the position costs more than my account?',
      a: 'Then the trade needs margin or other leverage. The calculator shows the largest position you can pay for in cash; you can also lower the risk per trade or rethink the stop.',
    },
    {
      q: 'Is this investment advice?',
      a: 'No. The calculator only does the math on the numbers you enter.',
    },
  ],
  related: ['percentage-calculator', 'compound-interest'],
  priority: 80,
  updated: '2026-11-12',
});
