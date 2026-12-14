import { defineTool } from '../types';

export default defineTool({
  slug: 'discount-calculator',
  name: 'Discount Calculator',
  seoTitle: 'Discount Calculator: Sale Price, Percent Off and Stacked Coupons',
  description:
    'Free discount calculator: get the sale price and your savings from any percent off. Handles extra % off coupons, BOGO and spend-and-save deals, and sales tax.',
  category: 'calc',
  icon: 'Tag',
  keywords: [
    'discount calculator',
    'percent off calculator',
    'sale price calculator',
    'sale calculator',
    'how much is 30 off',
    'what is 20 percent off',
    'price after discount',
    'extra 20 off calculator',
    'stacked discount calculator',
    'double discount calculator',
    'bogo calculator',
    'buy one get one 50 off',
    'discount calculator with tax',
    'savings calculator shopping',
    'percentage off price',
  ],
  intro:
    'Find the sale price and your savings, compare BOGO and spend-and-save deals as a single percent off, and add sales tax to see what you will pay at the register.',
  howTo: [
    'Choose a deal type: % off, BOGO % off, Buy X, get Y free, or Spend & save.',
    'For % off, enter the original price and the discount; add an Extra % off for a coupon on top of the sale.',
    'Optionally enter your sales tax rate to see the total with tax.',
  ],
  sections: [
    {
      heading: 'How to calculate a percent-off price',
      body: [
        'Sale price = original price × (1 − discount ÷ 100). 30% off a $79.99 pair of shoes is 79.99 × 0.70 = $55.99, a saving of $24.00.',
        'To go back from a sale price to the original, divide: a $48 jacket at 20% off was 48 ÷ 0.80 = $60.',
      ],
    },
    {
      heading: 'Stacked coupons: why 30% + 20% is not 50% off',
      body: [
        'An extra discount applies to the already reduced price: 30% off and then 20% off is 0.70 × 0.80 = 0.56 of the original, a total of 44% off, not 50%.',
        'The order of a percent-off and a dollar-off coupon matters: $10 off then 20% off a $50 item costs $32, while 20% off then $10 off costs $30. Most retailers apply percent-off discounts first.',
      ],
    },
    {
      heading: 'BOGO, buy 2 get 1 free and spend-and-save deals',
      body: [
        'Buy one, get one 50% off works out to 25% off both items; buy one, get one free is 50% off; buy 2, get 1 free is 33.3% off.',
        'Spend-and-save offers such as “$20 off orders of $100 or more” are worth the most right at the threshold: 20% off on a $100 order, about 14.8% off on $135.',
      ],
    },
    {
      heading: 'Sales tax is added after the discount',
      body: [
        'US prices usually exclude sales tax, which is added at checkout on the discounted price: with 8.25% sales tax, $55.99 comes to about $60.61.',
        'Rates range from 0% in states such as Oregon and Delaware to over 9% in parts of Louisiana, Tennessee and California, so enter your local combined rate. Manufacturer coupons can be taxed differently in some states.',
      ],
    },
  ],
  faq: [
    {
      q: 'How much is 30% off $80?',
      a: '30% of $80 is $24, so the sale price is $56 (80 × 0.70).',
    },
    {
      q: 'Is 20% off and then an extra 10% off the same as 30% off?',
      a: 'No. You pay 0.80 × 0.90 = 72% of the original, a total of 28% off.',
    },
    {
      q: 'Which is better, 40% off or $40 off?',
      a: '40% off is worth more on items over $100 and $40 off on items under $100; at exactly $100 they are the same.',
    },
  ],
  related: ['percentage-calculator', 'split-bill', 'calculator', 'unit-converter', 'exchange-rate'],
  priority: 55,
  updated: '2026-10-29',
});
