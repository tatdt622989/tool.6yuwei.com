import { defineTool } from '../types';

export default defineTool({
  slug: 'sales-tax-calculator',
  name: 'Sales Tax Calculator',
  seoTitle: 'Sales Tax Calculator – Add or Remove Tax by State (2026 Rates)',
  description:
    'Free sales tax calculator with 2026 state rates. Add tax to a price, work backward from a total to the pre-tax price, or find the tax rate from a receipt.',
  category: 'calc',
  icon: 'BadgePercent',
  keywords: [
    'sales tax calculator',
    'reverse sales tax calculator',
    'sales tax by state',
    'how to calculate sales tax',
    'calculate tax on a price',
    'remove sales tax from total',
    'price before tax calculator',
    'sales tax rate 2026',
    'state sales tax rates',
    'california sales tax calculator',
    'texas sales tax calculator',
    'new york sales tax calculator',
    'florida sales tax calculator',
    'tax calculator for shopping',
    'how to find sales tax rate from receipt',
    'sales tax formula',
  ],
  intro: 'Add sales tax to a price or take it out of a total, using a state’s 2026 statewide rate or the combined rate from your receipt.',
  howTo: [
    'Choose Add tax to go from a price to a total, or Remove tax to work back to the price before tax.',
    'Pick your state for its statewide rate, or keep Custom rate and type the combined rate for your city or county.',
    'To check a receipt, use Find the tax rate from a receipt with the subtotal and the total paid.',
  ],
  sections: [
    {
      heading: 'How to calculate sales tax',
      body: [
        'Total = price × (1 + rate ÷ 100). A $100.00 purchase at California’s 7.25% statewide rate carries $7.25 of tax, for a total of $107.25.',
        'Stores round the tax to the nearest cent, usually on the whole receipt, so adding up item-by-item taxes can be a cent or two off.',
      ],
    },
    {
      heading: 'How to remove sales tax from a total (reverse sales tax)',
      body: [
        'Price = total ÷ (1 + rate ÷ 100), and the tax is the total minus that price. At 8.25%, a $54.11 total is a $49.99 price and $4.12 of tax.',
        'Because tax is rounded to the cent, some totals cannot come from any whole-cent price; the calculator then shows the nearest price.',
      ],
    },
    {
      heading: 'Why your rate may be higher than the state preset',
      body: [
        'The presets use each state’s statewide rate in effect in 2026 (Tax Foundation, July 2026). Counties, cities and special districts usually add their own tax: Louisiana’s state rate is 5% but its average combined rate is about 10.13%, and Chicago’s combined rate is 10.25%.',
        'For an exact answer, look up the combined rate for the address where you buy or where an order is delivered, and enter it as Custom rate.',
      ],
    },
    {
      heading: 'What is and isn’t taxed',
      body: [
        'Most states exempt groceries or tax them at a reduced rate, and prescription drugs are exempt almost everywhere. Since the Supreme Court’s 2018 South Dakota v. Wayfair decision, most large online retailers charge the rate for your delivery address.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I calculate sales tax on a price?',
      a: 'Multiply the price by the rate divided by 100. At 6.25%, the tax on $80 is 80 × 0.0625 = $5.00 and the total is $85.00.',
    },
    {
      q: 'How do I figure out the price before tax?',
      a: 'Divide the total by 1 plus the rate as a decimal. With an 8% rate, a $54.00 total means a $50.00 price and $4.00 of tax.',
    },
    {
      q: 'Which states have no sales tax?',
      a: 'Alaska, Delaware, Montana, New Hampshire and Oregon have no statewide sales tax. Local governments in Alaska can still charge one, averaging about 1.8%.',
    },
    {
      q: 'Which state has the highest sales tax?',
      a: 'California has the highest statewide rate at 7.25%. Including local taxes, Louisiana has the highest average combined rate at about 10.13%.',
    },
    {
      q: 'How can I find the tax rate from a receipt?',
      a: 'Enter the subtotal and the total paid under Find the tax rate from a receipt. The rate is (total − subtotal) ÷ subtotal × 100.',
    },
  ],
  related: ['tip-calculator', 'fraction-calculator', 'time-card-calculator', 'gpa-calculator', 'word-counter'],
  priority: 75,
  updated: '2026-10-29',
});
