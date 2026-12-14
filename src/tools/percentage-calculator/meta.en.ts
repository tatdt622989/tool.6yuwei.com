import { defineTool } from '../types';

export default defineTool({
  slug: 'percentage-calculator',
  name: 'Percentage Calculator',
  seoTitle: 'Percentage Calculator: Percent of a Number and Percent Change',
  description:
    'Free percentage calculator for four common questions: P% of X, X as a percent of Y, percent change from X to Y, and a number increased or decreased by P%.',
  category: 'calc',
  icon: 'Percent',
  keywords: [
    'percentage calculator',
    'percent calculator',
    'percentage of a number',
    'what is x percent of y',
    'x is what percent of y',
    'percent change calculator',
    'percentage increase calculator',
    'percentage decrease calculator',
    'percent difference',
    'how to calculate percentage',
    'percent off calculator',
    'increase by percentage',
    'percentage formula',
    'grade percentage calculator',
  ],
  intro:
    'Four common percentage problems on one page: a percent of a number, what share one number is of another, percent change, and adding or removing a percentage.',
  howTo: [
    'Pick the card that matches your question, such as “Percent change from X to Y” for a price or salary change.',
    'For markups, raises or markdowns, switch between Increase and Decrease in “Increase or decrease X by P%”.',
  ],
  sections: [
    {
      heading: 'The four percentage formulas',
      body: [
        'Percent of a number: X × P ÷ 100, so 15% of 80 is 12. What percent one number is of another: part ÷ whole × 100, so 42 out of 48 is 87.5%.',
        'Percent change: (new − old) ÷ old × 100, so a salary going from $62,000 to $65,100 rose 5%. Increase or decrease by a percent: X × (1 + P%) or X × (1 − P%), so a $250 item marked up 20% costs $300.',
      ],
    },
    {
      heading: 'Sales tax, tips and discounts',
      body: [
        'Add US sales tax with “Increase X by P%”: a $59.99 purchase with 8.25% sales tax comes to about $64.94. An 18% tip on a $64.50 check is about $11.61.',
        'To find the original price from a sale price, divide: a jacket that costs $48 after 20% off was 48 ÷ (1 − 0.20) = $60.',
      ],
    },
    {
      heading: 'Percent vs. percentage points',
      body: [
        'A rate moving from 6% to 7% went up one percentage point, but rose about 16.7% in relative terms. News about interest rates, unemployment and polls usually means percentage points.',
      ],
    },
    {
      heading: 'Why up 25% then down 20% gets you back to the start',
      body: [
        'Each change uses a new base, so successive changes multiply rather than add: $100 up 25% is $125, and 20% off $125 is $100, since 1.25 × 0.8 = 1.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can a percentage be more than 100%?',
      a: 'Yes. Revenue growing from $100,000 to $250,000 is a 150% increase. A decrease can’t be more than 100% for a quantity that can’t go below zero.',
    },
    {
      q: 'Why can’t I calculate percent change from 0?',
      a: 'Percent change divides by the starting value, and you can’t divide by zero. Describe the change in absolute terms instead, such as “up 25 units”.',
    },
    {
      q: 'What is the difference between percent change and percent difference?',
      a: 'Percent change compares a new value with an original one. Percent difference compares two values with no clear starting point and divides by their average: for 40 and 60 it is 40%.',
    },
  ],
  related: ['discount-calculator', 'calculator', 'compound-interest', 'split-bill', 'loan-calculator'],
  priority: 65,
  updated: '2026-10-29',
});
