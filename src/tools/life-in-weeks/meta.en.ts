import { defineTool } from '../types';

export default defineTool({
  slug: 'life-in-weeks',
  name: 'Life in Weeks Calendar',
  seoTitle: 'Life in Weeks Calendar: How Many Weekends Do I Have Left?',
  description:
    'See your life as a grid of weeks. Enter your birthday to find how many weeks, weekends and summers are left, plus about how many more visits with family.',
  category: 'time',
  icon: 'Grid3x3',
  keywords: [
    'life in weeks',
    'life in weeks calendar',
    'how many weekends do i have left',
    'how many weeks do i have left',
    'how many summers do i have left',
    'life calendar',
    'weeks of my life',
    'my life in weeks',
    'life progress bar',
    'how many times will i see my parents',
  ],
  intro: 'Your life as a grid of weeks, one row per year and one box per week: see how many weekends and summers are still ahead.',
  howTo: [
    'Enter your date of birth and set an expected lifespan.',
    'Each row is a year and each box a week; the orange box is this week.',
    'Tick “Color the grid by life stage” to shade childhood, school, work and retirement.',
    'Under “Time with the people you love”, enter someone’s age and how often you see them.',
  ],
  sections: [
    {
      heading: 'How the weeks are counted',
      body: [
        'Each row starts on your birthday and has 52 boxes of 7 days; the extra day or two goes into the last box, so every row starts on your birthday again. If you were born on February 29, March 1 counts as your birthday in common years.',
        'Weeks lived and weeks ahead use real days divided by 7, so they run ahead of the boxes by about one week every 5.6 years: eighty years is roughly 4,174 weeks, while the grid shows 80 × 52 = 4,160 boxes.',
      ],
    },
    {
      heading: 'How the visits estimate works',
      body: [
        'The same lifespan setting is applied to the other person’s age, and the shorter of their years left and yours is multiplied by how often you see them. A parent who is 60 and whom you see 6 times a year comes to about 20 years and 120 visits with a setting of 80.',
        'It is a rough reminder, not a forecast; every number comes from what you enter. One more visit a year adds about 20 visits over 20 years.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many weekends do I have left?',
      a: 'The Saturdays from today until the birthday you set as your lifespan, including today if it is a Saturday. At 36 with a setting of 80, that is a little under 2,300 weekends.',
    },
    {
      q: 'What should I enter as my life expectancy?',
      a: 'Anything that feels right. The default of 80 is only a convenient assumption, not a prediction.',
    },
    {
      q: 'What if I am already older than the lifespan I set?',
      a: 'The grid grows to include your current year, the extra rows show in green as bonus time, and the counters stop counting down.',
    },
    {
      q: 'Is my date of birth uploaded?',
      a: 'No, but a share link carries your settings, so anyone you send it to can see them.',
    },
  ],
  related: ['age-calculator', 'date-diff', 'salary-per-second', 'compound-interest', 'new-year-countdown'],
  priority: 50,
  updated: '2026-11-04',
});
