import { defineTool } from '../types';

export default defineTool({
  slug: 'cart-filler',
  name: 'Free Shipping Threshold Calculator',
  seoTitle: 'Free Shipping Threshold Calculator: Find the Cheapest Items to Add',
  description:
    'Free cart filler calculator: enter a free shipping or coupon minimum and your item prices, and find the combination that reaches it with the least extra spend.',
  category: 'calc',
  icon: 'ShoppingCart',
  keywords: [
    'free shipping threshold calculator',
    'cart filler calculator',
    'reach minimum order',
    'how to hit coupon minimum',
    'free shipping filler item calculator',
    'minimum order calculator',
    'add on item calculator',
    'spend threshold calculator',
  ],
  intro:
    'List what you are buying and what you could add, set the amount to reach, and find the combination that gets there with the smallest total.',
  howTo: [
    'Enter the threshold under Amount to reach ($), such as 35 for a $35 free shipping minimum; for a coupon like $10 off $50, also fill in the discount.',
    'Type or paste items one per line, such as “Water bottle 12.95”; start a line with * for must-haves and add x2 after the price to allow up to 2.',
    'Under Items found, checked items are must-haves and unchecked ones are optional filler.',
  ],
  sections: [
    {
      heading: 'How spending thresholds work',
      body: [
        'Free shipping minimums, coupon minimums and spend-and-save offers work the same way: the perk applies once your cart reaches a set amount, and being a few cents short gets you nothing. Everything above the line is money spent only to qualify.',
        'Example: a $42.50 cart and a $10 off $50 coupon. With lip balm at $3.99 (up to 3), hand cream at $8.75 and a tote bag at $9.99 as options, the cheapest way over the line is two lip balms for $7.98, a cart of $50.48.',
        'Stores usually count the subtotal after other discounts and before tax and shipping, and some exclude certain items, so check the offer terms first.',
      ],
    },
    {
      heading: 'When topping up pays off and when it does not',
      body: [
        'If the extras cost less than the discount, your bill goes down. In the example, the cart alone costs $42.50, and adding $7.98 of lip balm and taking $10 off brings it to $40.48, which is $2.02 less.',
        'If the extras cost more than the discount, you only save when you wanted them anyway. Spending an extra $30 to get $10 off means paying $20 more than you planned.',
      ],
    },
    {
      heading: 'Free shipping minimums vs. coupon minimums',
      body: [
        'For free shipping, compare the filler with the shipping fee. In a $27.48 cart with a $35 minimum, the cheapest filler is two packs of cable clips for $8.58; with $5.99 shipping, that is $2.59 more than paying for shipping, so add them only if you will use them.',
        'Leave the discount field blank for free shipping. Some coupons check the subtotal before other promotions and some after, which can move the line by several dollars.',
      ],
    },
    {
      heading: 'Offers that repeat for every multiple',
      body: [
        'For deals such as $20 off every $100, turn on Discount repeats for every multiple.',
        'Example: a $79.00 jacket plus a $22.00 belt makes $101.00 and costs $81.00, about 19.8% off; reaching $200.46 costs $160.46, about 20% off. The rate is slightly better, but the bill nearly doubles, so the higher tier only pays off if those items were already on your list.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is the suggested cart really the cheapest one?',
      a: 'Yes, for the items, prices and quantities you entered; when two carts tie, it picks the one with fewer items. Tax and shipping are not added.',
    },
    {
      q: 'What is the difference between a must-have and an optional item?',
      a: 'Must-haves are always in the cart; optional items are added only when needed to reach the amount.',
    },
    {
      q: 'Can I add more than one of the same item?',
      a: 'Yes. Put x2 or x3 after the price to allow up to that many; the limit is 99 per line.',
    },
    {
      q: 'What if my whole list is still under the minimum?',
      a: 'The result shows how much you are still short. Add an item that costs at least that much.',
    },
    {
      q: 'Does it include sales tax?',
      a: 'No. Thresholds are normally checked against the pre-tax subtotal, so enter prices as listed.',
    },
  ],
  related: ['discount-calculator', 'deal-compare', 'unit-price', 'split-bill', 'percentage-calculator', 'random-picker'],
  priority: 74,
  updated: '2026-11-10',
});
