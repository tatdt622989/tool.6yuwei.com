import { defineTool } from '../types';

export default defineTool({
  slug: 'work-hours-cost',
  name: 'Work Hours Calculator',
  seoTitle: 'Work Hours Calculator: How Long Do You Work to Afford It?',
  description:
    'Turn any price into work time. Enter your salary or hourly wage and a price to see how many hours and working days it costs you, for one-off buys and habits.',
  category: 'work',
  icon: 'ShoppingBag',
  keywords: [
    'work hours calculator',
    'how many hours of work to afford',
    'time cost calculator',
    'price in work hours',
    'how long do i have to work to buy',
    'cost in hours worked',
    'salary to hourly rate',
    'latte factor calculator',
  ],
  intro: 'Enter your pay and a price to see what it costs in your own working time, or what a daily coffee or a subscription adds up to over a year.',
  howTo: [
    'Under “Your pay and hours”, choose Monthly, Yearly or Hourly, enter the amount and check “Working days per month” and “Paid hours per day”.',
    'Choose “One-off purchase” and enter the price, or “Recurring cost” and fill in “Cost each time” and “How often”.',
    'Press “Copy link to this result” to send the result to someone.',
  ],
  sections: [
    {
      heading: 'How a price is converted into work time',
      body: [
        'Hourly rate = monthly pay ÷ (working days per month × paid hours per day); an annual salary is divided by 12 first. Hours of work = price ÷ hourly rate.',
        'With the starting values, $60,000 a year at 22 working days of 7.5 paid hours is $30.30 an hour. A $1,000 phone then costs 33 hours of work: 4 working days and 3 hours, or 20% of a month’s pay.',
        'For the common 2,080-hour work year (40 hours a week for 52 weeks), set working days per month to 21.67 and paid hours per day to 8.',
      ],
    },
    {
      heading: 'Gross pay, take-home pay and other limits',
      body: [
        'The fields are labeled as gross pay, so taxes, deductions, rent and food are not taken off, and saving up for something takes longer than the time shown. To see it against take-home pay, enter your net pay instead.',
        'Bonuses, overtime pay and tips only count if you include them in your pay. Commuting time and unpaid overtime are not counted.',
      ],
    },
    {
      heading: 'Worked example: a coffee every workday',
      body: [
        'At $30.30 an hour, a $5 coffee every workday is 264 times and $1,320 a year: 43.56 hours, or 5 working days, 6 hours and 4 minutes, 2.2% of your working time for the year.',
        'A $15 monthly subscription is $180 a year, just under 6 hours of work. A $60 dinner out every week is $3,120 a year, about 13.7 working days.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many hours do I have to work to buy a $1,000 phone?',
      a: 'At $30.30 an hour it is 33 hours; at $20 an hour it is 50 hours. Enter your own pay to get your number.',
    },
    {
      q: 'What is the difference between “Workdays” and “Daily”?',
      a: '“Workdays” is working days per month times 12, so 264 times a year at 22 days. “Daily” is 365, “Weekly” is 52 and “Monthly” is 12.',
    },
    {
      q: 'Can I use it with an hourly wage or a part-time job?',
      a: 'Yes. Choose Hourly and enter your wage; it is used directly as the rate.',
    },
    {
      q: 'Does the shared link show my pay?',
      a: 'Yes. The link holds the pay, hours and price you entered, so do not share it if your pay should stay private.',
    },
  ],
  related: ['salary-per-second', 'meeting-cost', 'life-in-weeks', 'salary-calculator', 'take-home-pay', 'compound-interest'],
  priority: 78,
  updated: '2026-11-10',
});
