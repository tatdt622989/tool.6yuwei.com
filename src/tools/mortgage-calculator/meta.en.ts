import { defineTool } from '../types';

export default defineTool({
  slug: 'mortgage-calculator',
  name: 'Mortgage Calculator',
  seoTitle: 'Mortgage Calculator: Monthly Payment with Taxes, Insurance and HOA',
  description:
    'Free mortgage calculator. Enter home price, down payment, rate and term to estimate your monthly payment with property tax, insurance and HOA, plus total interest.',
  category: 'finance',
  icon: 'House',
  keywords: [
    'mortgage calculator',
    'mortgage payment calculator',
    'home loan calculator',
    'house payment calculator',
    'monthly mortgage payment',
    'mortgage calculator with taxes and insurance',
    'piti calculator',
    'mortgage calculator with hoa',
    'mortgage amortization calculator',
    '30 year mortgage calculator',
    '15 year mortgage calculator',
    'mortgage interest calculator',
    'down payment calculator',
    'how much house can i afford',
  ],
  intro: 'Estimate your monthly house payment, including principal, interest, property tax, homeowners insurance and HOA dues, and the total interest over the life of the loan.',
  howTo: [
    'Enter the home price and your down payment as a percentage of the price, for example 20.',
    'Enter the interest rate and the loan term in years, usually 30 or 15.',
    'Optionally add yearly property tax, yearly homeowners insurance and monthly HOA dues, or set them to 0 for principal and interest only.',
  ],
  sections: [
    {
      heading: 'How your mortgage payment is calculated',
      body: [
        'A fixed-rate mortgage is repaid in equal monthly payments. The principal and interest part is P × r ÷ (1 − (1 + r)^−n), where P is the loan amount, r the monthly rate (the annual rate ÷ 12) and n the number of payments (360 for a 30-year loan). Most lenders also collect property tax and homeowners insurance through an escrow account, so your real house payment is PITI: principal, interest, taxes and insurance, plus HOA dues if you have them.',
        'For a $350,000 home with 20% down, you borrow $280,000; at 6.5% for 30 years, principal and interest come to $1,769.79 a month. Add $3,850 a year in property tax and $1,800 a year in insurance and the total is about $2,240.62 a month.',
        'Early payments are mostly interest: in the first month of that loan, $1,516.67 goes to interest and only $253.12 to principal. Over 30 years you would pay about $357,125 in interest, more than the amount you borrowed.',
      ],
    },
    {
      heading: '15-year vs 30-year mortgage',
      body: [
        'A 15-year loan has a much higher monthly payment but saves a large amount of interest: the same $280,000 at 6.5% costs $2,439.10 a month with about $159,038 of interest, compared with $1,769.79 a month and $357,125 over 30 years. Lenders also usually price 15-year loans lower.',
        'A 30-year loan gives you a lower required payment; you can still make extra principal payments when you can afford them, as long as the loan has no prepayment penalty.',
      ],
    },
    {
      heading: 'Down payment and PMI',
      body: [
        'With a conventional loan and less than 20% down, lenders require private mortgage insurance (PMI), typically 0.3% to 1.5% of the loan amount a year. Under the Homeowners Protection Act you can ask to cancel PMI once your balance reaches 80% of the home’s original value, and it ends automatically at 78%. FHA loans allow 3.5% down but charge their own mortgage insurance premium, which often lasts for the life of the loan.',
      ],
    },
    {
      heading: 'How much house can you afford?',
      body: [
        'A common guideline is the 28/36 rule: keep your total housing payment at or below 28% of your gross monthly income, and all debt payments at or below 36%. The $2,240.62 payment above fits the 28% guideline with a gross income of about $8,000 a month.',
        'Rates matter as much as price: on a $280,000 loan, each half-point is worth about $90 a month, so compare offers from several lenders on the same day.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the monthly payment on a $300,000 mortgage?',
      a: 'At 6.5% for 30 years, principal and interest are about $1,896.20 a month. Property tax, insurance and any HOA dues are added on top.',
    },
    {
      q: 'Does this mortgage calculator include PMI?',
      a: 'No. If your down payment is under 20%, PMI usually applies; ask your lender for the exact rate and add it to the monthly total.',
    },
    {
      q: 'How much does a 1% higher rate cost?',
      a: 'On a $280,000, 30-year loan, going from 6% to 7% raises the payment from $1,678.74 to $1,862.85, about $184 a month, and adds roughly $66,000 of interest over the life of the loan.',
    },
    {
      q: 'Is this for fixed-rate or adjustable-rate mortgages?',
      a: 'It assumes a fixed rate for the whole term. For an adjustable-rate mortgage (ARM), estimate the payment for the initial fixed period, then try a higher rate to see what could happen after the first adjustment.',
    },
  ],
  related: ['loan-calculator', 'compound-interest', 'percentage-calculator', 'unit-converter', 'calculator'],
  priority: 80,
  updated: '2026-10-29',
});
