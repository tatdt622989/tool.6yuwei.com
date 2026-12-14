import { defineTool } from '../types';

export default defineTool({
  slug: 'salary-per-second',
  name: 'Moneytivation',
  seoTitle: 'Salary Per Second Calculator: Watch Your Pay Tick Up Live',
  description:
    'Enter your salary or hourly wage and watch today’s earnings tick up live. See pay per day, hour and second, a workday progress bar and a clock-out countdown.',
  category: 'work',
  icon: 'Zap',
  keywords: [
    'salary per second',
    'how much do i earn per second',
    'earnings ticker',
    'live salary counter',
    'salary to hourly',
    'annual salary to daily pay',
    'paycheck calculator live',
    'work motivation',
    'motivation to work',
    'countdown to end of work day',
    'how long until i get off work',
    'money earned today',
    'salary per minute',
  ],
  intro: 'Set your pay and working hours, then watch today’s earnings climb every second.',
  howTo: [
    'Choose yearly, monthly or hourly pay and enter the amount.',
    'Enter your working days per month and your start and end times; tick “Unpaid lunch break” if the break is unpaid.',
    'The big number is what you have earned today; next to the bar is the time left until clock-out.',
    'Press “Full screen” to keep the meter on a second screen or a phone.',
  ],
  sections: [
    {
      heading: 'How per-second pay is worked out',
      body: [
        'Daily pay = monthly pay ÷ working days per month (divide an annual salary by 12 first). Hourly pay = daily pay ÷ hours actually worked, not counting an unpaid lunch. Pay per second = hourly pay ÷ 3,600.',
        'Example: $60,000 a year is $5,000 a month, about $227 a day over 22 working days. A 9-to-5 day with a 30-minute unpaid lunch is 7.5 hours, so about $30 an hour or roughly 0.84 cents every second. With hourly pay, daily pay = your wage × the hours you work in a day.',
      ],
    },
    {
      heading: 'Why watching your pay boosts work motivation',
      body: [
        'A salary shows up once or twice a month; broken down into cents per second, every minute of work shows a visible reward.',
        'Coffee and lunch prices are rough everyday averages, not exact price data.',
      ],
    },
    {
      heading: 'Night shifts and other currencies',
      body: [
        'If your end time is earlier than your start time, the shift ends the next day, so a 10 p.m. to 6 a.m. shift works. US dollars is the default here, and you can pick from a dozen others, including the euro, pound, Canadian and Australian dollar.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can I use it as a countdown to the end of the workday?',
      a: 'Yes. The time left until clock-out sits next to the progress bar; during lunch it shows the break time left, and after work when tomorrow’s shift starts.',
    },
    {
      q: 'Does the counter keep going during lunch?',
      a: 'Not if “Unpaid lunch break” is ticked; untick it to count the whole day.',
    },
    {
      q: 'Is this the same as my legal daily rate?',
      a: 'Not necessarily. Overtime, leave pay and similar figures follow your contract and local law, which may use a different formula.',
    },
    {
      q: 'Does it work in other currencies?',
      a: 'Yes. Converting pay into coffees and lunches works only for US dollars, Japanese yen and New Taiwan dollars.',
    },
  ],
  related: ['time-card-calculator', 'pomodoro', 'countdown-timer', 'meeting-cost', 'percentage-calculator'],
  priority: 50,
  updated: '2026-11-03',
});
