import { defineTool } from '../types';

export default defineTool({
  slug: 'date-diff',
  name: 'Days Between Dates Calculator',
  seoTitle: 'Days Between Dates Calculator: Days, Weeks and Business Days',
  description:
    'Count the days between two dates, or add and subtract days from a date. See the result in years, months and days, weeks, business days and hours.',
  category: 'time',
  icon: 'CalendarRange',
  keywords: [
    'days between dates',
    'days between dates calculator',
    'date calculator',
    'date duration calculator',
    'how many days until',
    'how many days since',
    'day counter',
    'count days',
    'business days calculator',
    'add days to date',
    'subtract days from date',
    '90 days from today',
    'weeks between dates',
    'date difference calculator',
  ],
  intro:
    'Find out how many days are between two dates, or which date falls a set number of days before or after another.',
  howTo: [
    'Choose Days between dates, then pick a start date and an end date.',
    'Tick Include end date if both the first and last day should count.',
    'To find a deadline instead, switch to Add or subtract days, pick a start date, enter a number of days and choose After or Before.',
  ],
  sections: [
    {
      heading: 'How the day count works',
      body: [
        'By default the calculator counts from the start date up to, but not including, the end date: October 29, 2026 to December 31, 2026 is 63 days, or exactly 9 weeks. Leap years are handled automatically, and daylight saving time never adds or removes a day.',
        'The years, months and days breakdown uses calendar months, so January 15 to March 14 is 1 month and 27 days.',
      ],
    },
    {
      heading: 'Business days vs. calendar days',
      body: [
        'Business days are Monday through Friday; in 2026 there are 261 weekdays. Holidays such as Thanksgiving or Christmas Day are not subtracted, so take one day off for each holiday that falls on a weekday in your range.',
      ],
    },
    {
      heading: 'Adding and subtracting days',
      body: [
        'Use Add or subtract days to find a date a set number of days away, or choose Before to count backwards. Quick buttons cover 7, 30, 90, 100, 180 and 365 days.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many days are left until Christmas?',
      a: 'Set the start date to today and the end date to December 25. From October 29, 2026, for example, there are 57 days until Christmas.',
    },
    {
      q: 'Does the calculator include the end date?',
      a: 'Not by default. Tick Include end date to count both the first and the last day, so March 1 to March 31 is 31 days, not 30.',
    },
    {
      q: 'What date is 90 days from today?',
      a: 'Switch to Add or subtract days and tap 90 days. From October 29, 2026, it is January 27, 2027.',
    },
    {
      q: 'How many weeks are between two dates?',
      a: 'The Weeks figure divides the total days by 7 and shows any remaining days, for example 9 weeks 3 days.',
    },
    {
      q: 'Can I count days between dates in the past?',
      a: 'Yes. If the end date is earlier than the start date, the tool counts from the earlier date.',
    },
  ],
  related: ['age-calculator', 'countdown-timer', 'timezone-converter', 'life-in-weeks', 'timestamp-converter'],
  priority: 75,
  updated: '2026-10-29',
});
