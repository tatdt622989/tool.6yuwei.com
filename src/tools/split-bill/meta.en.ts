import { defineTool } from '../types';

export default defineTool({
  slug: 'split-bill',
  name: 'Split the Bill Calculator',
  seoTitle: 'Split the Bill Calculator with Tip and Tax: Who Owes What',
  description:
    'Free bill splitting calculator for restaurants and group trips. Add tax and a 15–22% tip, split evenly, by what each person ordered or by income, to the cent.',
  category: 'calc',
  icon: 'Users',
  keywords: [
    'split the bill calculator',
    'bill splitter',
    'split bill with tip',
    'tip calculator split',
    'tip and split calculator',
    'split check calculator',
    'restaurant bill splitter',
    'split bill with tax and tip',
    'how much does each person owe',
    'split the bill evenly',
    'itemized bill split',
    'group dinner bill calculator',
    'tip calculator for groups',
    'split a check by item',
    'split bill by income',
    'proportional split calculator',
    'split bills by income calculator',
    'split rent by income',
  ],
  intro: 'Enter the bill, the tax rate and the tip, and see exactly what each person owes.',
  howTo: [
    'Choose “Split evenly”, “Itemized” or “By share”.',
    'Enter the bill and the number of people, what each person ordered plus shared items, or each person’s share (or income, with “By income”).',
    'Enter your sales tax rate and pick a tip (15%, 18%, 20% or 22%) or type your own.',
    'Choose “Exact to the cent” or round each share up to $1 or $5, then tap “Copy the split”.',
  ],
  sections: [
    {
      heading: 'How to split a bill with tax and tip',
      body: [
        'Add tax and tip to the subtotal, then divide by the number of people. A $120 dinner for four with 8% sales tax and a 20% tip totals $153.60, so each person pays $38.40.',
        'Leftover cents go to a few people instead of rounding everyone up: a $100 check for three becomes $33.34, $33.33 and $33.33.',
      ],
    },
    {
      heading: 'Should you tip on the pre-tax or post-tax amount?',
      body: [
        'Etiquette guides generally say to tip on the pre-tax subtotal, and that is how this calculator works: 20% of a $120 subtotal is $24.00, while 20% of the $129.60 after-tax total is $25.92.',
        'If your receipt only shows a total that already includes tax, enter that total as the subtotal and set the tax rate to 0.',
      ],
    },
    {
      heading: 'How much to tip in the US',
      body: [
        'At a sit-down restaurant, 15% is the minimum many people use, 18% to 20% is standard, and 22% or more is for excellent service. Bartenders usually get $1 to $2 per drink, and food delivery drivers typically get 15% to 20%.',
        'Many restaurants add an automatic gratuity of 18% to 20% for parties of six or more. If it’s on the receipt, include it in the bill and set the tip to 0.',
      ],
    },
    {
      heading: 'Itemized splits: when one person ordered the steak',
      body: [
        'Enter what each person ordered and put shared plates in the shared box, which is divided equally. Tax and tip are shared in proportion to what each person ordered, and the shares always add up to the exact total.',
      ],
    },
    {
      heading: 'Proportional splits: by income or by custom shares',
      body: [
        'Each person owes the total times their share, divided by the sum of all shares: 1 is a regular portion, 2 pays double, 0.5 pays half and 0 pays nothing.',
        'By income: if one partner makes $60,000 and the other $40,000, the split is 60% and 40%, so a $2,400 rent comes to $1,440 and $960. Set tax and tip to 0 for rent, utilities or groceries.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can one person pay nothing, like the birthday guest?',
      a: 'Yes. In “By share”, tap “Pays $0” next to that person and the rest of the group covers the bill. At least one person needs a share above 0.',
    },
    {
      q: 'How do you split bills based on income?',
      a: 'Divide each person’s income by the total income to get their percentage. With incomes of $60,000 and $40,000 the split is 60/40, so a $150 bill is $90 and $60.',
    },
    {
      q: 'Does this work for trips and shared expenses, not just restaurants?',
      a: 'Yes. Set tax and tip to 0 and use it for an Airbnb, a rental car or groceries.',
    },
  ],
  related: ['percentage-calculator', 'discount-calculator', 'calculator', 'exchange-rate', 'unit-converter'],
  priority: 45,
  updated: '2026-11-25',
});
