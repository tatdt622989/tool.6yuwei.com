import { defineTool } from '../types';

export default defineTool({
  slug: 'time-card-calculator',
  name: 'Time Card Calculator',
  seoTitle: 'Time Card Calculator – Weekly Hours, Breaks, Overtime and Pay',
  description:
    'Free weekly time card calculator. Enter clock-in and clock-out times with lunch breaks to total hours in decimal and h:mm, with overtime and gross pay.',
  category: 'work',
  icon: 'ClipboardClock',
  keywords: [
    'time card calculator',
    'timesheet calculator',
    'hours calculator',
    'work hours calculator',
    'weekly time card calculator',
    'time clock calculator',
    'hours worked calculator',
    'time card calculator with lunch',
    'payroll hours calculator',
    'overtime calculator',
    'decimal hours calculator',
    'convert minutes to decimal hours',
    'california overtime calculator',
    'clock in clock out calculator',
    'biweekly time card calculator',
    'hours and minutes calculator for work',
  ],
  intro:
    'Fill in when you clocked in and out each day and how long your unpaid breaks were, and the calculator totals the week, splits out overtime and works out gross pay.',
  howTo: [
    'Choose AM/PM or 24-hour, and the day your workweek starts.',
    'For each day you worked, type the time in, the time out and the unpaid break (for example 9, 5:30pm, 30). Leave days off empty.',
    'Pick the overtime rule: Federal for most US jobs, California for daily overtime, or No overtime.',
    'Enter your hourly rate to see gross pay, and set Round punches if your employer rounds clock times.',
  ],
  sections: [
    {
      heading: 'How to calculate hours worked',
      body: [
        'Subtract the clock-in time from the clock-out time, then subtract unpaid breaks. 8:45 AM to 5:30 PM is 8 hours 45 minutes; minus a 30-minute lunch, that is 8.25 hours.',
        'For shifts that cross midnight, add 24 hours to the end time: 10:00 PM to 6:30 AM is (6:30 + 24:00) − 22:00 = 8:30.',
        'In AM/PM mode, an end time without AM or PM is read as whichever gives the shorter shift, so 9 to 5 is 8 hours, not 20.',
      ],
    },
    {
      heading: 'Hours and minutes vs. decimal hours',
      body: [
        'Payroll systems usually want decimal hours. Divide the minutes by 60: 15 minutes = 0.25, 30 = 0.50, 45 = 0.75, 20 = 0.33, 40 = 0.67, 10 = 0.17 and 50 = 0.83 hours.',
        'Don’t write 7 hours 30 minutes as 7.30; it is 7.50. At $20 an hour that slip costs $4 on a single day.',
      ],
    },
    {
      heading: 'Overtime: federal 40-hour rule and California daily overtime',
      body: [
        'Under the federal Fair Labor Standards Act, non-exempt employees must be paid at least 1.5 times their regular rate for hours over 40 in a workweek; there is no federal daily overtime. The workweek is any fixed, recurring seven-day period your employer sets.',
        'Example: five 9-hour days is 45 hours. At $20 an hour that is $800 regular plus 5 × $30 = $150 overtime, for $950 gross.',
        'California adds 1.5× for hours over 8 in a day and 2× for hours over 12, plus 1.5× for the first 8 hours and 2× beyond 8 on the seventh consecutive day of work in a workweek. Four 10-hour days have no federal overtime, but in California they pay $880 instead of $800. Alaska, Nevada and Colorado have their own daily overtime rules.',
      ],
    },
    {
      heading: 'Rounding punches and the 7-minute rule',
      body: [
        'Federal rules (29 CFR 785.48) let employers round clock times to the nearest 5 minutes, tenth of an hour or quarter hour, as long as the rounding is neutral over time. With quarter-hour rounding, 8:07 counts as 8:00 and 8:08 as 8:15 (the 7-minute rule).',
        'California courts have been stricter about rounding, so many California employers now pay to the minute.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is lunch break counted as hours worked?',
      a: 'Meal periods of 30 minutes or more, when you are fully relieved of duty, are usually unpaid. Short rest breaks of 5 to 20 minutes must be paid under federal rules, so don’t subtract them.',
    },
    {
      q: 'How do I enter an overnight shift?',
      a: 'Just type the times, for example 10pm in and 6am out. The shift is counted on the day it began.',
    },
    {
      q: 'Can I use this for a biweekly timesheet?',
      a: 'Yes, fill in one week at a time. Overtime is calculated per workweek even when you are paid every two weeks.',
    },
  ],
  related: ['exact-time', 'tip-calculator', 'sales-tax-calculator', 'fraction-calculator', 'gpa-calculator', 'salary-per-second'],
  priority: 72,
  updated: '2026-10-29',
});
