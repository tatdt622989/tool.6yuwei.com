import { defineTool } from '../types';

export default defineTool({
  slug: 'tip-calculator',
  name: 'Tip Calculator',
  seoTitle: 'Tip Calculator – Split the Bill and Tip per Person',
  description:
    'Free tip calculator: pick 15%, 18%, 20% or a custom tip, split the bill between friends, round up per person and choose to tip on the pre-tax amount.',
  category: 'calc',
  icon: 'HandCoins',
  keywords: [
    'tip calculator',
    'tip calculator split bill',
    'gratuity calculator',
    'how much to tip',
    'calculate tip',
    '20 percent tip calculator',
    '18 percent tip',
    '15 percent tip',
    'tip per person',
    'split the check calculator',
    'restaurant tip calculator',
    'tip on pre tax or post tax',
    'bill splitter',
    'tip calculator round up',
    'how to calculate a tip',
  ],
  intro:
    'Enter the bill, a tip percentage and how many people are paying to get the tip, the total and what each person owes.',
  howTo: [
    'Type the bill and pick a tip percentage, or choose Custom.',
    'Set Split between to the number of people paying.',
    'Use Round up to whole dollars for even amounts per person or for the total.',
    'Tick Tip on the pre-tax amount and enter the sales tax to tip on food and drinks only.',
  ],
  sections: [
    {
      heading: 'How to calculate a tip',
      body: [
        'A tip is the bill multiplied by the tip percentage. A 20% tip on a $64.50 check is 64.50 × 0.20 = $12.90, so the total is $77.40.',
        'When you split, add the tip first and then divide. A $120 dinner for four with a 20% tip is $144, or $36 per person.',
      ],
    },
    {
      heading: 'Should you tip on the pre-tax or after-tax amount?',
      body: [
        'Etiquette guides such as the Emily Post Institute say to tip on the pre-tax amount, because sales tax goes to the government. Card terminals often calculate the percentage on the total including tax.',
        'On $100 of food with 8.25% sales tax, 20% of the pre-tax $100 is $20.00, while 20% of $108.25 is $21.65. Either is fine; tipping on the total is the more generous option.',
      ],
    },
    {
      heading: 'How much to tip in the US',
      body: [
        'Sit-down restaurants: 15% to 20% of the pre-tax bill, 20% for good service and 22% to 25% for excellent service. Large parties often get an automatic gratuity of 18% to 20%, so check the receipt before tipping twice.',
        'Bartenders $1 to $2 per drink or 15% to 20% of the tab; food delivery, hair stylists, barbers, taxi and rideshare drivers 15% to 20%; takeout counters optional. These are customs, not rules.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I calculate 20% of a bill quickly?',
      a: 'Move the decimal point one place to the left to get 10%, then double it. For a $47.50 bill, 10% is $4.75 and 20% is $9.50.',
    },
    {
      q: 'Should I tip if a service charge or gratuity is already included?',
      a: 'An automatic gratuity already is the tip. A generic service charge may not go to the staff; ask if you’re unsure.',
    },
    {
      q: 'What does rounding up each person do?',
      a: 'It raises each person’s share to the next whole dollar and treats the extra as tip.',
    },
  ],
  related: ['sales-tax-calculator', 'fraction-calculator', 'gpa-calculator', 'time-card-calculator', 'bmi-calculator'],
  priority: 85,
  updated: '2026-10-29',
});
