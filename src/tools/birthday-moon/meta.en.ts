import { defineTool } from '../types';

export default defineTool({
  slug: 'birthday-moon',
  name: 'Birthday Moon Phase',
  seoTitle: 'Birthday Moon Phase: What Was the Moon on the Day I Was Born?',
  description:
    'See the moon on your birthday or any date: its phase, age and how much was lit, the nearest full and new moons, and years your birthday falls on a full moon.',
  category: 'time',
  icon: 'MoonStar',
  keywords: [
    'birthday moon phase',
    'what was the moon on my birthday',
    'moon phase on the day i was born',
    'what phase was the moon on my birthday',
    'moon phase by date',
    'moon phase calculator',
    'full moon on my birthday',
    'moon age calculator',
  ],
  intro: 'Pick a date and see the moon that night: full, first quarter or a thin crescent, how much of it was lit and how many days old it was.',
  howTo: [
    'Pick a date. Add the time of birth under “Time (optional)” if you know it; otherwise you see the moon at 9 p.m.',
    'Switch the hemisphere to “Southern” to see the moon as people in Australia, New Zealand or South America do.',
    'Use “Download card” to save an image, or “Copy share link” to send the date to a friend.',
  ],
  sections: [
    {
      heading: 'Why the moon has phases',
      body: [
        'Half of the moon is always lit, but as it orbits Earth we see that half from a changing angle. On the same side of Earth as the Sun it is a new moon, on the far side a full moon, and at first and last quarter we see exactly half.',
        'One cycle from new moon to new moon, the synodic month, averages 29.53 days, but each one lasts anywhere from about 29.3 to 29.8 days.',
      ],
    },
    {
      heading: 'Moon age and illumination',
      body: [
        'Moon age is the time since the last new moon, in days: 0 at new moon, about 7.4 at first quarter, around 14.8 at full moon and about 22.1 at last quarter.',
        'Illumination is the share of the disk that is lit: lit share = (1 + cos phase angle) ÷ 2. Quarters are 50% lit, and a full moon is usually about 99.8% lit rather than exactly 100%.',
      ],
    },
    {
      heading: 'Why the moon looks flipped in the Southern Hemisphere',
      body: [
        'In the Southern Hemisphere you face north to see the moon, so the whole picture turns 180°: a waxing moon is lit on the left, and the man in the moon stands on his head.',
      ],
    },
  ],
  faq: [
    {
      q: 'Do I need my exact time of birth?',
      a: 'No. Without a time you see the moon at 9 p.m. The lit share changes by at most about 11 percentage points a day, so the phase name rarely changes.',
    },
    {
      q: 'How rare is a full moon on my birthday?',
      a: 'At 9 p.m., a given date has a full or nearly full moon (at least 97% lit) about one year in nine.',
    },
    {
      q: 'What is the Metonic cycle?',
      a: '235 synodic months last about 6,939.69 days, almost exactly 19 years, so the moon phase on a date comes back about every 19 years, usually within a day of moon age.',
    },
    {
      q: 'Which time zone should I pick if I was born abroad?',
      a: 'Pick the zone of the place where you were born and enter the local time. The phase name and the nearest new and full moons follow the zone you choose.',
    },
  ],
  related: ['age-calculator', 'zodiac-finder', 'date-diff', 'timezone-converter', 'countdown-timer'],
  priority: 50,
  updated: '2026-11-04',
});
