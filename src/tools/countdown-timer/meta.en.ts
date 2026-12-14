import { defineTool } from '../types';

export default defineTool({
  slug: 'countdown-timer',
  name: 'Countdown Timer',
  seoTitle: 'Countdown Timer: Free Online Timer with Alarm and Full Screen',
  description:
    'Free online countdown timer. Set hours, minutes and seconds or tap a 1, 3, 5, 10, 15 or 30 minute timer. Alarm sound, desktop alerts and full screen.',
  category: 'time',
  icon: 'Hourglass',
  keywords: [
    'countdown timer',
    'online timer',
    'timer',
    'set a timer',
    'timer with alarm',
    '1 minute timer',
    '3 minute timer',
    '5 minute timer',
    '10 minute timer',
    '15 minute timer',
    '30 minute timer',
    '1 hour timer',
    'classroom timer',
    'full screen timer',
    'countdown clock',
  ],
  intro: 'Set a time, press Start, and an alarm sounds when the countdown reaches zero.',
  howTo: [
    'Enter hours, minutes and seconds, or tap a quick timer (1, 3, 5, 10, 15 or 30 min), which starts right away.',
    'Press Start; use Pause, Resume and Reset as needed.',
    'Keep Alarm sound checked for three beeps at zero; check Desktop notification and allow it to get an alert in other windows.',
    'Press Full screen for large digits; Esc leaves full screen.',
  ],
  sections: [
    {
      heading: 'Ways to use an online countdown timer',
      body: [
        'Use it for group work and quizzes in class, agenda time boxes, a 5 minute pitch or 20 minute talk, and timed SAT or ACT practice; full screen makes it easy to project.',
        'At home: a 3 minute cup of tea, 10 to 12 minutes for hard-boiled eggs, a 15 minute face mask or a 30 minute screen-time limit for kids. For workouts: planks, rest between sets or single Tabata rounds (20 seconds on, 10 seconds off).',
      ],
    },
    {
      heading: 'Does the timer stay accurate in a background tab?',
      body: [
        'Yes. Switching tabs does not slow the countdown, and the remaining time is correct when you come back.',
        'If your phone locks or your computer goes to sleep, the alarm plays when the device wakes. For anything critical, such as medication, also set an alarm on your phone.',
      ],
    },
    {
      heading: 'Alarm and notifications',
      body: [
        'Uncheck Alarm sound for a silent timer in an exam room or library. If you blocked notifications earlier, set them to Allow in the site settings to the left of the address bar.',
      ],
    },
  ],
  faq: [
    {
      q: 'Why didn’t the timer make a sound?',
      a: 'Check that Alarm sound is on and your device is not muted; on an iPhone, the silent switch can block sound from web pages. The timer also has to be started by your own tap or click.',
    },
    {
      q: 'Can I set a timer for longer than an hour?',
      a: 'Yes, up to 99 hours, 59 minutes and 59 seconds.',
    },
    {
      q: 'Will the timer still go off if I switch tabs?',
      a: 'Yes. Only closing the tab or the browser stops it.',
    },
    {
      q: 'Why is there no full screen button on my iPhone?',
      a: 'Safari on iPhone does not let web pages show a single element in full screen, so the button is hidden; turn the phone sideways for larger digits.',
    },
    {
      q: 'What is the difference between a countdown timer and a Pomodoro timer?',
      a: 'A countdown timer runs once; a Pomodoro timer cycles between 25 minute focus sessions and 5 minute breaks.',
    },
  ],
  related: ['stopwatch', 'pomodoro', 'new-year-countdown', 'timezone-converter'],
  priority: 60,
  updated: '2026-10-29',
});
