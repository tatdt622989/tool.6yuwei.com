import { defineTool } from '../types';

export default defineTool({
  slug: 'loan-calculator',
  name: 'Loan Calculator',
  seoTitle: 'Loan Calculator: Monthly Payment, APR with Fees and Amortization',
  description:
    'Free personal loan calculator. Enter the amount, rate, term and origination fee to see your monthly payment, total interest, true APR and amortization schedule.',
  category: 'finance',
  icon: 'HandCoins',
  keywords: [
    'loan calculator',
    'personal loan calculator',
    'loan payment calculator',
    'monthly loan payment calculator',
    'loan calculator with origination fee',
    'apr calculator',
    'personal loan apr calculator',
    'origination fee calculator',
    'loan amortization calculator',
    'amortization schedule',
    'how much will my loan payment be',
    'debt consolidation loan calculator',
    'auto loan calculator',
    'simple loan calculator',
  ],
  intro: 'Work out the monthly payment on a personal loan, the total interest you will pay, and the real APR once the origination fee is counted.',
  howTo: [
    'Enter the loan amount in dollars and the loan term in months, for example 60 for a five-year loan.',
    'Enter the interest rate the lender quoted.',
    'Enter any origination fee or other upfront fee, or 0 if the lender charges none.',
  ],
  sections: [
    {
      heading: 'How your loan payment is calculated',
      body: [
        'Most installment loans are fully amortizing: payment = P × r ÷ (1 − (1 + r)^−n), where P is the loan amount, r the monthly rate (the annual rate ÷ 12) and n the number of payments.',
        'A $15,000 loan at 12% for 60 months costs $333.67 a month: $20,020 in total, of which $5,020 is interest.',
      ],
    },
    {
      heading: 'Interest rate vs APR: why the fee matters',
      body: [
        'Many online lenders charge an origination fee of 1% to 10% and subtract it from the money they send you, so your real cost rises. APR captures that, and lenders must disclose it under the federal Truth in Lending Act.',
        'Example: $15,000 at 12% for 60 months with a $450 (3%) fee. You receive $14,550 but make the same $333.67 payments, an APR of about 13.35%. On a 36-month loan the same fee pushes the APR to about 14.13%.',
      ],
    },
    {
      heading: 'Shorter term or lower payment?',
      body: [
        'A longer term lowers the payment but raises total interest: $15,000 at 12% costs $498.21 a month over 36 months with $2,936 of interest, or $333.67 a month over 60 months with $5,020.',
        'Your rate matters even more: a $20,000, five-year loan costs $4,332 in interest at 8% and $10,472 at 18%.',
      ],
    },
    {
      heading: 'Using a personal loan to pay off credit cards',
      body: [
        'Paying off $5,000 of credit card debt at 24% over three years costs about $2,062 in interest; a 36-month personal loan at 11% cuts that to about $893.',
        'It only helps if the new APR, including any fee, is lower than your card rate and you stop adding new balances to the cards.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the monthly payment on a $10,000 loan?',
      a: 'At 10% for 36 months the payment is about $322.67, and you pay about $1,616 in interest.',
    },
    {
      q: 'What is the difference between interest rate and APR?',
      a: 'APR adds upfront fees such as the origination fee to the interest and expresses the total cost as a yearly rate. With no fees the two are the same; with fees the APR is always higher.',
    },
    {
      q: 'Can I use this as an auto loan calculator?',
      a: 'Yes. Enter the car price minus your down payment and trade-in as the loan amount, the rate, and a term such as 60 or 72 months.',
    },
    {
      q: 'Does paying extra each month save interest?',
      a: 'Yes. Extra payments go straight to principal and shorten the loan. Confirm there is no prepayment penalty first.',
    },
  ],
  related: ['mortgage-calculator', 'compound-interest', 'deposit-interest', 'percentage-calculator', 'calculator'],
  priority: 80,
  updated: '2026-10-29',
});
