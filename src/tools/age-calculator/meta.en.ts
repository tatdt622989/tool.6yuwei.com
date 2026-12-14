import { defineTool } from '../types';

export default defineTool({
  slug: 'age-calculator',
  name: 'Age Calculator',
  seoTitle: 'Age Calculator: Exact Age in Years, Months and Days',
  description:
    'Find your exact age in years, months and days from your date of birth, plus your age in weeks and days, a countdown to your next birthday and your zodiac sign.',
  category: 'time',
  icon: 'Cake',
  keywords: [
    'age calculator',
    'how old am i',
    'calculate age',
    'age calculator by date of birth',
    'exact age calculator',
    'age in years months and days',
    'chronological age calculator',
    'age in days',
    'age in weeks',
    'age in months',
    'days until my birthday',
    'when will i be 10000 days old',
    'birthday calculator',
    'what day was i born',
    'zodiac sign by birthday',
  ],
  intro: 'Enter your date of birth to see your exact age in years, months and days, your age in weeks and days, and the countdown to your next birthday.',
  howTo: [
    'Choose your birth month and day, then type your birth year.',
    'To see your age on another date, such as a school cutoff, change Age on this date.',
  ],
  sections: [
    {
      heading: 'How exact age is calculated',
      body: [
        'Your age goes up by one year on each birthday; the months and days are whole calendar months since your last birthday plus the days left over. Someone born on June 15, 1990 is 36 years, 4 months and 14 days old on October 29, 2026, which is 436 months, 1,897 weeks or 13,285 days.',
        'A month is complete when the same day number comes around again, so January 31 to February 28 is 28 days rather than one month.',
      ],
    },
    {
      heading: 'Age requirements in the US',
      body: [
        'You can vote in federal elections at 18, buy alcohol at 21, and rent a car without a young driver fee from 25 at most agencies. Full Social Security retirement age is 67 for anyone born in 1960 or later, and Medicare eligibility starts at 65.',
        'School enrollment often uses a cutoff date, such as turning 5 by September 1 for kindergarten; set Age on this date to the cutoff to check.',
      ],
    },
    {
      heading: 'Leap day birthdays',
      body: [
        'In common years the calculator treats March 1 as the birthday, so someone born on February 29, 2004 turns 23 on Monday, March 1, 2027. Some states and organizations use February 28 instead, so check the rule that applies if the exact day matters.',
      ],
    },
  ],
  faq: [
    {
      q: 'How old am I in days?',
      a: 'Someone born on January 1, 2000, for example, is 9,798 days old on October 29, 2026.',
    },
    {
      q: 'When will I be 10,000 days old?',
      a: 'About 27 years and 4 months after you were born (10,000 ÷ 365.2425 ≈ 27.38 years); someone born on July 9, 1999 turns 10,000 days old on November 24, 2026. The calculator counts your birth day as day 0, so if you count it as day 1, your 10,000th day is the day before.',
    },
    {
      q: 'Which zodiac sign dates does the calculator use?',
      a: 'Common Western astrology ranges, such as Aries from March 21 to April 19. Dates on the edge of two signs can differ by a day between sources.',
    },
  ],
  related: ['date-diff', 'countdown-timer', 'timezone-converter', 'birthday-candles', 'life-in-weeks', 'birthday-moon', 'bmi-calculator'],
  priority: 65,
  updated: '2026-11-12',
});
