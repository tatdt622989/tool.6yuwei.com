import { defineTool } from '../types';

export default defineTool({
  slug: 'stopwatch',
  name: 'Online Stopwatch',
  seoTitle: 'Online Stopwatch with Laps: Accurate to 1/100 Second',
  description:
    'Free online stopwatch accurate to 1/100 of a second. Record laps and split times, spot your fastest and slowest lap, and use Space, L and R as shortcuts.',
  category: 'time',
  icon: 'Timer',
  keywords: [
    'stopwatch',
    'online stopwatch',
    'stopwatch with laps',
    'lap timer',
    'split timer',
    'stop watch online',
    'stopwatch timer',
    'full screen stopwatch',
    'stopwatch with milliseconds',
    'stopwatch keyboard shortcut',
    'running lap timer',
    'free stopwatch',
  ],
  intro: 'Press Start to time anything to a hundredth of a second and record each lap with its lap and total time.',
  howTo: [
    'Press Start or the Space bar to begin, Stop to pause and Resume to keep adding to the same time.',
    'While it runs, press Lap or the L key to mark a lap; the table highlights your fastest and slowest lap.',
    'Press Reset or the R key to go back to zero and clear all laps.',
    'Press Copy laps to paste the table into notes, Excel or Google Sheets.',
  ],
  sections: [
    {
      heading: 'Lap time vs. split time',
      body: [
        'Total time (often called the split) is how long has passed since you pressed Start. Lap time is how long that one lap took: this lap’s total time minus the previous one.',
        'Running a mile on a standard 400 meter track, for example, you press Lap at the end of each of the four laps and see both your pace per lap and your running total.',
      ],
    },
    {
      heading: 'How accurate is an online stopwatch?',
      body: [
        'The biggest source of error is human reaction time, typically around 0.2 seconds when you start or stop by hand. That is fine for training and everyday timing, but official races use automatic timing systems.',
        'To keep comparisons fair, have the same person time every attempt and use the keyboard rather than a mouse.',
      ],
    },
  ],
  faq: [
    {
      q: 'Does the stopwatch keep running if I switch tabs?',
      a: 'Yes. The time is correct when you come back.',
    },
    {
      q: 'Will I lose my time if I reload or close the page?',
      a: 'No. The stopwatch picks up where it left off when you open this page again; private windows and clearing your browsing data remove it.',
    },
    {
      q: 'Is there a time limit?',
      a: 'No. After 60 minutes the display switches to hours, minutes and seconds, for example 1:02:03.45.',
    },
    {
      q: 'What is the difference between a stopwatch and a timer?',
      a: 'A stopwatch counts up from zero to measure how long something takes; a countdown timer counts down from a time you set and alerts you at zero.',
    },
    {
      q: 'Why doesn’t the Space bar work?',
      a: 'If a text box or button has focus, Space acts on it first. Click an empty area of the page and try again.',
    },
  ],
  related: ['countdown-timer', 'pomodoro', 'timezone-converter', 'meeting-cost', 'random-number'],
  priority: 50,
  updated: '2026-10-29',
});
