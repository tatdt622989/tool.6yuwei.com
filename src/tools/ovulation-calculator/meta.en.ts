import { defineTool } from '../types';

export default defineTool({
  slug: 'ovulation-calculator',
  name: 'Ovulation Calculator',
  seoTitle: 'Ovulation Calculator: Fertile Window and Ovulation Calendar',
  description:
    'Free ovulation calculator. Enter your last period and cycle length to find your ovulation day, fertile window and next period on a calendar for up to 6 cycles.',
  category: 'health',
  icon: 'Flower2',
  keywords: [
    'ovulation calculator',
    'fertility calculator',
    'ovulation calendar',
    'fertile window calculator',
    'when do i ovulate',
    'ovulation tracker',
    'most fertile days',
    'ovulation date calculator',
    'ovulation calculator to get pregnant',
    'period calculator',
    'next period calculator',
    'fertile days calculator',
    'how many days after period do you ovulate',
    'ovulation predictor',
  ],
  intro:
    'Enter the first day of your last period and your usual cycle length to estimate your ovulation day, your fertile window and your next period.',
  howTo: [
    'Pick the first day of your last period: the day bleeding started, not the day it ended.',
    'Enter your usual cycle length and period length.',
    'Choose 3 or 6 cycles to show.',
  ],
  sections: [
    {
      heading: 'How ovulation day is calculated',
      body: [
        'Ovulation is about 14 days before your next period, not day 14 of your cycle. With a 28-day cycle you ovulate around cycle day 15; with a 35-day cycle, around day 22.',
      ],
    },
    {
      heading: 'Not birth control',
      body: [
        'The days outside the fertile window are less fertile, not safe: ovulation can come early or late because of stress, illness, travel, weight change or breastfeeding, and sperm live for days.',
        'According to the CDC, fertility awareness methods have a typical-use failure rate of up to 23% a year. If you don’t want to get pregnant, use condoms, the pill or an IUD.',
      ],
    },
    {
      heading: 'Improve accuracy, and when to see a doctor',
      body: [
        'Ovulation predictor kits detect the LH surge, and ovulation usually follows within 24 to 36 hours of a positive test. Basal body temperature rises by about 0.5 to 1 °F (0.3 to 0.5 °C) after ovulation.',
        'See a doctor if your cycles are usually shorter than 21 days or longer than 35 days, or vary by more than 7 to 9 days. ACOG recommends a fertility evaluation after 12 months of trying, or after 6 months if you are 35 or older.',
      ],
    },
  ],
  faq: [
    {
      q: 'What are my most fertile days?',
      a: 'The fertile window is about 7 days, from 5 days before ovulation to the day after. The 2 or 3 days before ovulation and ovulation day itself are the most fertile; if you are trying to conceive, have sex every day or every other day during the window.',
    },
    {
      q: 'Does it work if my periods are irregular?',
      a: 'It gives a rough estimate. Enter your average cycle length from the last few months, and talk to your doctor if your cycles stay irregular.',
    },
    {
      q: 'How do I figure out my cycle length?',
      a: 'Count from the first day of one period to the day before the next one starts. If your period started on October 1 and the next on October 29, your cycle is 28 days.',
    },
  ],
  related: ['due-date-calculator', 'date-diff', 'bmi-calculator', 'water-intake', 'tdee-calculator', 'countdown-timer'],
  priority: 65,
  updated: '2026-10-29',
});
