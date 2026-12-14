import { defineTool } from '../types';

export default defineTool({
  slug: 'pomodoro',
  name: 'Pomodoro Timer',
  seoTitle: 'Pomodoro Timer: Free Online 25/5 Focus Timer for Study and Work',
  description:
    'Free online Pomodoro timer: 25 minute focus sessions, 5 minute breaks and a 15 minute long break every 4 rounds. Adjust every length and track today’s focus.',
  category: 'time',
  icon: 'TimerReset',
  keywords: [
    'pomodoro timer',
    'pomodoro technique',
    'online pomodoro timer',
    'pomodoro timer online',
    'focus timer',
    'study timer',
    '25 minute timer',
    '25 5 timer',
    'pomodoro clock',
    'tomato timer',
    'work timer with breaks',
    'productivity timer',
    '50 10 pomodoro',
    'study with me timer',
  ],
  intro:
    'Alternate focused work and short breaks with the Pomodoro Technique: 25 minutes of focus, a 5 minute break, and a longer break after every 4 pomodoros.',
  howTo: [
    'Press Start to begin a 25 minute focus session; the tab title shows the time left.',
    'When time is up, a sound plays and a break starts. Turn on Start the next phase automatically so you don’t have to press Start each time.',
    'Press Pause when you are interrupted, or Skip to jump to the next phase.',
    'Open Settings to change the focus and break lengths and the number of pomodoros before a long break.',
  ],
  sections: [
    {
      heading: 'How the Pomodoro Technique works',
      body: [
        'Developed by Francesco Cirillo in the late 1980s: pick one task, work on it for 25 minutes, then take a 5 minute break. After four pomodoros, take a longer break of 15 to 30 minutes.',
        'Committing to just 25 minutes makes it easier to start a task you have been putting off, and counting pomodoros shows how much focused time a task really takes.',
      ],
    },
    {
      heading: 'Choosing your session lengths',
      body: [
        'The classic 25/5 rhythm suits most studying, email and admin work. For deep work such as writing or programming, many people prefer 50/10 or 45/15; if you have trouble concentrating, start with 15 or 20 minute sessions.',
        'With the default settings, a full set of four pomodoros is 115 minutes, followed by a 15 minute long break. Eight pomodoros add up to 3 hours 20 minutes of real focus.',
      ],
    },
    {
      heading: 'Tips for better pomodoros',
      body: [
        'Write down the one task for this pomodoro and silence your phone. Jot down stray thoughts and deal with them during the break; if you are interrupted for real, reset and start the pomodoro again.',
        'Use breaks to step away from the screen, and avoid social media: a 5 minute break tends to stretch into 20.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is 25 minutes the best length for a pomodoro?',
      a: 'It is the original recommendation and a good starting point, but not a rule. Adjust the lengths in Settings.',
    },
    {
      q: 'Does the timer keep running in a background tab?',
      a: 'Yes, and the sound still plays at the end of each phase.',
    },
    {
      q: 'What does Skip do?',
      a: 'Skip moves straight to the next phase. A skipped focus session is not added to today’s count, and it leads to the break you would have earned.',
    },
    {
      q: 'When does today’s count reset?',
      a: 'At midnight in your local time.',
    },
    {
      q: 'Why didn’t I hear the sound?',
      a: 'Check that Sound is on in Settings and your device is not muted. Browsers only allow sound after you click the page, so start the first session yourself.',
    },
    {
      q: 'Can I use this for a study session with friends?',
      a: 'Yes. Share your screen in a video call or put the page on your stream so everyone follows the same schedule.',
    },
  ],
  related: ['countdown-timer', 'stopwatch', 'word-counter', 'meeting-cost', 'water-intake', 'salary-per-second'],
  priority: 55,
  updated: '2026-10-29',
});
