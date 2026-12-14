import { defineTool } from '../types';

export default defineTool({
  slug: 'unit-price',
  name: 'Unit Price Calculator',
  seoTitle: 'Unit Price Calculator: Compare Price per Ounce, Pound or Item',
  description:
    'Free unit price calculator: enter the price and size of up to 6 options to compare the price per ounce, pound, fl oz or item and see which is the better deal.',
  category: 'calc',
  icon: 'Scale',
  keywords: [
    'unit price calculator',
    'price per ounce calculator',
    'price per unit calculator',
    'which is the better deal calculator',
    'cost per ounce calculator',
    'price per pound calculator',
    'unit price comparison',
    'cost per unit calculator',
  ],
  intro: 'Enter the price and size of each option to put them on the same unit, see which is the better deal and how much more the others cost.',
  howTo: [
    'For each option, enter the “Price ($)”, the “Size per pack” and its unit, such as $12.97 for 92 fl oz. For a multipack, put the number of packs in “Packs”.',
    'Tap “Add option” to compare up to 6 options.',
    'Ordering online or using a coupon? Open “Shipping and discount (optional)” and fill in “Shipping ($)” and “Discount (% off)”.',
    '“Copy result” gives you a short text summary to paste anywhere.',
  ],
  sections: [
    {
      heading: 'How to calculate unit price',
      body: [
        'Unit price is what you pay divided by how much you get. A 92 fl oz bottle of laundry detergent for $12.97 is about $0.141 per fl oz; a 154 fl oz jug for $19.94 is about $0.129, so the bottle costs 8.9% more per fl oz.',
      ],
    },
    {
      heading: 'When the bigger pack is not the better deal',
      body: [
        'Family size and value pack are marketing names, not promises. 6 rolls of 110 sheets for $9.98 is $1.51 per 100 sheets, while 8 rolls of 165 sheets for $17.48 is $1.32 per 100 sheets; comparing by roll would hide that the rolls are different sizes.',
        'Shrinkflation keeps the price while the package gets smaller. A cereal box that drops from 18 oz to 16.8 oz at the same $5.99 goes from about $0.333 to $0.357 per oz, a 7.1% price increase that never shows on the price tag.',
      ],
    },
    {
      heading: 'Unit price labels in stores and online',
      body: [
        'Many US grocery stores print a unit price on the shelf tag, but no federal law requires it, so tags vary: similar products can be labeled per ounce and per pound.',
        'Online listings often show no unit price, or one before coupons and shipping. A 2-pack of 100 fl oz jugs at $27.98 with 15% off comes to $23.78, and $5.99 shipping makes it $29.77: about $0.149 per fl oz, or 15% more than the $0.129 jug from the store.',
      ],
    },
    {
      heading: 'When the lowest unit price is not the best buy',
      body: [
        'Unit price only answers which option is cheapest for the same amount. A size you won’t use up before it expires is not a bargain, and for something new the smaller size is the cheaper way to find out whether you like it.',
        'Compare like with like. For concentrated detergents, enter the number of loads as the size and choose “loads” as the unit; ply, sheet size and quality are your call.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do you calculate price per ounce?',
      a: 'Divide the price by the number of ounces: a 12 oz box for $4.29 costs about $0.36 per oz. If the size is in pounds, multiply by 16 first: 1.7 lb is 27.2 oz.',
    },
    {
      q: 'Can I compare ounces with pounds, or ounces with grams?',
      a: 'Yes. Weights are converted before comparing, and so are volumes. For example, $8.49 for 1.7 lb is about $0.31 per oz, which beats $5.99 for 18 oz at about $0.33 per oz.',
    },
    {
      q: 'Can I compare ounces (weight) with fluid ounces?',
      a: 'No. An ounce measures weight and a fluid ounce measures volume. If your options mix weight, volume and count, the calculator shows a message instead of a ranking.',
    },
    {
      q: 'Does the calculator include shipping, coupons and sales tax?',
      a: 'It adds a shipping fee and takes a percent-off discount for each option; the discount applies to the price only, never to shipping. Sales tax is not included; when every option is taxed at the same rate, it does not change which one is the better deal.',
    },
  ],
  related: ['discount-calculator', 'deal-compare', 'cart-filler', 'percentage-calculator', 'split-bill', 'unit-converter'],
  priority: 76,
  updated: '2026-11-10',
});
