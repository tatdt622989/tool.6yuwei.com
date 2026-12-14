import { defineTool } from '../types';

export default defineTool({
  slug: 'compound-interest',
  name: 'Compound Interest Calculator',
  seoTitle: 'Compound Interest Calculator with Monthly Contributions',
  description:
    'Free compound interest calculator with monthly contributions. See your future balance, total interest earned, APY and a year-by-year growth table.',
  category: 'finance',
  icon: 'TrendingUp',
  keywords: [
    'compound interest calculator',
    'compound interest calculator with monthly contributions',
    'compound interest calculator monthly',
    'daily compound interest calculator',
    'compound interest formula',
    'savings calculator',
    'investment calculator',
    'savings growth calculator',
    'future value calculator',
    'apy calculator',
    'rule of 72',
    'how much will my savings grow',
    'retirement savings calculator',
    'interest on interest',
  ],
  intro: 'See how a starting deposit and regular monthly savings grow when interest earns interest.',
  howTo: [
    'Enter your initial deposit, or 0 if you are only saving monthly.',
    'Enter your monthly contribution, added at the end of each month.',
    'Fill in the annual rate, the years and the compound frequency.',
  ],
  sections: [
    {
      heading: 'The compound interest formula',
      body: [
        'For a single deposit, A = P × (1 + r/n)^(n × t), where P is the starting amount, r the annual rate as a decimal, n the compounding periods per year and t the years. $10,000 at 5% grows to about $16,289 in 10 years compounded once a year, about $16,470 monthly and about $16,487 daily.',
      ],
    },
    {
      heading: 'Why starting early matters so much',
      body: [
        '$300 a month at 7% a year grows to about $787,000 after 40 years, from only $144,000 contributed. Start 10 years later and save the same for 30 years, and you end up with roughly $366,000, less than half as much.',
        '$10,000 plus $500 a month at 7% for 20 years ends near $300,900, of which $170,900 is interest.',
      ],
    },
    {
      heading: 'APR, APY and compounding frequency',
      body: [
        'APY is what you actually earn in a year once compounding is included: a 4.5% rate compounded daily is a 4.602% APY, and 5% compounded monthly is a 5.116% APY. Compare APYs between savings accounts or CDs; banks must disclose them under the Truth in Savings Act.',
        'Stocks and index funds have no compounding schedule, so enter a long-run average (many people use 5% to 7% after inflation) and treat the result as a rough projection.',
      ],
    },
    {
      heading: 'The rule of 72',
      body: [
        'Divide 72 by the annual rate to estimate how long money takes to double: about 12 years at 6% and 9 years at 8% (exactly 11.9 and 9.0 years with annual compounding). To double your money in 10 years you need roughly a 7.2% return.',
      ],
    },
  ],
  faq: [
    {
      q: 'How much is $10,000 worth in 10 years with compound interest?',
      a: 'At 5% it grows to about $16,289 with annual compounding; at 7% compounded monthly it becomes about $20,097.',
    },
    {
      q: 'Is daily or monthly compounding better?',
      a: 'Daily pays slightly more, but $10,000 at 5% for 10 years earns only about $17 more than monthly. The rate itself matters far more.',
    },
    {
      q: 'Does this include taxes and inflation?',
      a: 'No. Interest in a regular account is usually taxable, while 401(k)s and IRAs grow tax-deferred or tax-free; for today’s dollars, subtract expected inflation from your rate, for example 4% instead of 7%.',
    },
    {
      q: 'Can I use this for a 401(k) or index fund?',
      a: 'Yes, as an estimate: enter your balance, your monthly contribution including any employer match, and an average annual return. Real returns go up and down, so the result is a projection, not a guarantee.',
    },
  ],
  related: ['deposit-interest', 'loan-calculator', 'mortgage-calculator', 'percentage-calculator', 'calculator'],
  priority: 55,
  updated: '2026-10-29',
});
