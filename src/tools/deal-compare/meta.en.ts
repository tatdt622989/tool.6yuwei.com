import { defineTool } from '../types';

export default defineTool({
  slug: 'deal-compare',
  name: 'Stacked Discount Calculator',
  seoTitle: 'Stacked Discount Calculator: Compare Coupon and Cashback Deals',
  description:
    'Stack a percent-off sale, a spend-and-save offer, a coupon, shipping and cash back on one order, then compare up to four deals to see which is really cheapest.',
  category: 'calc',
  icon: 'BadgePercent',
  keywords: [
    'stacked discount calculator',
    'coupon and cashback calculator',
    'stacking discounts',
    'which deal is better',
    'compare deals calculator',
    'cash back vs discount',
    'coupon stacking calculator',
    'effective discount calculator',
  ],
  intro:
    'Enter each offer once and see what you pay today, what comes back later and which deal costs the least.',
  howTo: [
    'Enter the “Order total” for each offer and rename it after the store or payment method.',
    'Fill in only the deals that offer has: “Percent off”, “Spend & save”, “Coupon”, “Shipping” and “Cash back”; check “Applies again for every multiple” if a spend-and-save deal repeats.',
    'Use “Add offer” to compare up to four, and “Copy result” to share a summary.',
  ],
  sections: [
    {
      heading: 'Why stacked discounts multiply instead of adding up',
      body: [
        'Each discount applies to what is left after the one before it: a $240 order with 20% off is $192, and a $20 coupon brings it to $172, 28.3% off. 30% off plus an extra 20% off is 0.70 × 0.80 = 0.56 of the price, so 44% off rather than 50%.',
        'A percent off can push you under a threshold: a $200 order at 20% off drops to $160 and no longer qualifies for “$25 off when you spend $200”.',
      ],
    },
    {
      heading: 'Why cash back is worth less than the same amount off',
      body: [
        'A coupon lowers what you pay at checkout. Cash back, points and store credit arrive later, often with an expiration date, a minimum to redeem or use at one retailer only.',
        '10% back in store credit is not 10% off: $100 buys $110 of goods, about 9.1% off, and only if you actually spend the credit.',
      ],
    },
    {
      heading: 'Caps, minimum spends and free-shipping thresholds',
      body: [
        'High cash back rates usually come with a cap: with 20% back capped at $40, nothing above $200 earns anything, so on a $500 purchase it is really 8% back.',
        'Coupon minimums and free-shipping thresholds are normally checked after discounts. When you are just short, a small add-on can lower the total; when you are far from a threshold, buying extra to reach it does not save money.',
      ],
    },
    {
      heading: 'A worked comparison: three offers on a $240 order',
      body: [
        'Store A: 30% off, $8.95 shipping (free over $175). Store B: 20% off plus a $20 coupon with a $150 minimum. Store C: 15% off with 20% cash back capped at $40.',
        'Store B has the lowest price now at $172.00, and Store A is $176.95 with shipping. Store C charges $204.00 but returns $40.00, an effective cost of $164.00 (31.7% off), so it is cheapest once the cash back arrives.',
      ],
    },
  ],
  faq: [
    {
      q: 'In what order does the calculator apply discounts?',
      a: 'Percent off, spend and save, the coupon (its minimum is checked at that point), shipping, then cash back on what you paid for merchandise. Retailers do not all follow this order, so check each offer’s terms.',
    },
    {
      q: 'Is 20% cash back the same as 20% off?',
      a: 'No. With 20% off you pay less at checkout; with 20% cash back you pay now and get money or points back later, often up to a cap.',
    },
    {
      q: 'How is the effective discount calculated?',
      a: 'It is 1 − effective cost ÷ order total: a $240 order that costs $164 after cash back is 31.7% off. Shipping counts as part of the cost.',
    },
    {
      q: 'What happens if a percent-off code and a dollar-off coupon are applied in the other order?',
      a: 'You pay a little more: 20% off and then $10 off a $50 item costs $30, while $10 off and then 20% off costs $32. The store decides the real order at checkout.',
    },
    {
      q: 'Can I use it for a single order?',
      a: 'Yes. Fill in one offer and leave the others blank or remove them.',
    },
    {
      q: 'Does it include sales tax?',
      a: 'No. Enter pre-tax prices for every offer so the comparison stays like for like.',
    },
  ],
  related: ['discount-calculator', 'unit-price', 'cart-filler', 'percentage-calculator', 'split-bill', 'exchange-rate'],
  priority: 77,
  updated: '2026-11-10',
});
