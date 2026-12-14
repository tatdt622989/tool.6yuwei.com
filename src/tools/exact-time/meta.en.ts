import { defineTool } from '../types';

export default defineTool({
  slug: 'exact-time',
  name: 'Exact Time',
  seoTitle: 'Exact Time Now – What Time Is It? Clock Synced to the Second',
  description:
    'What time is it exactly? See the exact time synced to a time server, how fast or slow your device clock is, UTC and US time zones, plus a countdown.',
  category: 'time',
  icon: 'Clock',
  keywords: [
    'exact time',
    'what time is it',
    'exact time now',
    'current time',
    'atomic clock',
    'atomic clock time',
    'time now with seconds',
    'clock with seconds',
    'what time is it right now',
    'official time',
    'utc time now',
    'is my clock accurate',
    'time zones usa',
    'eastern time now',
    'pacific time now',
    'online clock milliseconds',
    'countdown to time',
  ],
  intro:
    'The exact time for your time zone, corrected for any error in your device clock, with UTC and major world clocks and a countdown accurate to a tenth of a second.',
  howTo: [
    'Open the page; the status line says how far off your device clock is.',
    'Tick Milliseconds or 24-hour to change the display, or use Full screen.',
    'Check Time around the world for UTC and other cities.',
    'To count down to a moment, pick the date and time in Countdown to a time and press Start countdown, or use Next hour, Midnight or New Year.',
  ],
  sections: [
    {
      heading: 'Why device clocks drift',
      body: [
        'A typical quartz clock is accurate to about 20 parts per million: up to 1.7 seconds a day, or roughly a minute a month if nothing corrects it.',
        'Phones that sync automatically are usually right to within a fraction of a second. If this page shows a large error, turn on Set time automatically in your system settings.',
      ],
    },
    {
      heading: 'US time zones and daylight saving time',
      body: [
        'The US has six time zones: Eastern (UTC−5, or UTC−4 in summer), Central (UTC−6/−5), Mountain (UTC−7/−6), Pacific (UTC−8/−7), Alaska (UTC−9/−8) and Hawaii-Aleutian (UTC−10; Hawaii itself never changes).',
        'Daylight saving time in 2026 began on Sunday, March 8 and ends on Sunday, November 1 at 2:00 AM local time, when clocks fall back one hour. In 2027 it runs from March 14 to November 7. Hawaii and most of Arizona do not change their clocks.',
      ],
    },
    {
      heading: 'UTC, GMT and atomic time',
      body: [
        'Coordinated Universal Time (UTC) is the world’s reference time, computed from hundreds of atomic clocks. In the US, NIST and the US Naval Observatory keep the official time, which you can also see at time.gov.',
        'Leap seconds have occasionally been added to UTC; international timekeepers agreed in 2022 to stop adding them by 2035.',
        'Unix time counts the seconds since January 1, 1970 00:00 UTC.',
      ],
    },
  ],
  faq: [
    {
      q: 'What time is it right now exactly?',
      a: 'The large clock at the top of this page shows the exact time in your time zone, corrected for your device’s clock error.',
    },
    {
      q: 'Is my computer or phone clock accurate?',
      a: 'Usually within a second if automatic time is on. A Device clock error of more than a second or two means your device isn’t syncing.',
    },
    {
      q: 'Is this the atomic clock time?',
      a: 'It follows atomic time, typically to a few hundredths of a second. For legal or scientific time, the official US source is NIST at time.gov.',
    },
    {
      q: 'What is the difference between UTC and GMT?',
      a: 'UTC is the atomic-clock time standard; GMT is a time zone used by the UK and some other countries in winter. They show the same time, but UTC never changes for daylight saving.',
    },
  ],
  related: ['time-card-calculator', 'roman-numerals', 'tip-calculator', 'word-counter'],
  priority: 65,
  updated: '2026-10-29',
});
