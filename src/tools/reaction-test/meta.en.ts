import { defineTool } from '../types';

export default defineTool({
  slug: 'reaction-test',
  name: 'Reaction Time Test',
  seoTitle: 'Reaction Time Test: Measure Your Reflexes in Milliseconds',
  description:
    'Free reaction time test. Click the moment the screen turns green and get your time in milliseconds, averaged over 5 rounds and rated against typical scores.',
  category: 'test',
  icon: 'Zap',
  keywords: [
    'reaction time test',
    'reaction test',
    'reaction speed test',
    'reflex test',
    'human benchmark reaction time',
    'average reaction time',
    'reaction time tester',
    'test my reaction time',
    'click reaction test',
    'reaction time game',
    'good reaction time',
    'reaction time in ms',
    'gamer reaction time',
    'reaction time challenge',
  ],
  intro:
    'Wait for the screen to turn from red to green, then click as fast as you can.',
  howTo: [
    'Click the large panel below (or click it once and press Space) to start; the screen turns red.',
    'The red screen lasts a random 1.5 to 5 seconds. The instant it turns green, click or press Space.',
    'Clicking while it’s still red shows “Too soon” and that round doesn’t count; click again to retry.',
    'After five rounds you’ll see your average reaction time and a rating. Press “Challenge a friend” to send them a link with your score, or “Restart” to begin again from round 1.',
  ],
  sections: [
    {
      heading: 'What is a good reaction time?',
      body: [
        'Lab studies put simple visual reaction time for healthy young adults at roughly 200 to 250 milliseconds. Online tests add delay from the mouse, the browser and the display, so most people score between about 220 and 300 ms here; Human Benchmark reports a median of around 270 ms.',
        'Ratings for your five-round average: under 180 ms is Elite, 180 to 219 ms Very fast, 220 to 259 ms Above average, 260 to 299 ms Average, 300 to 359 ms A bit slow and 360 ms or more Slow. A click less than 100 ms after green counts as too early, because a real reaction that fast is almost impossible.',
      ],
    },
    {
      heading: 'Why your score changes from device to device',
      body: [
        'A 60 Hz monitor only refreshes every 16.7 ms, so the green screen can appear up to one frame late; a 144 Hz or 240 Hz display cuts that to 7 or 4 ms. Wireless mice, Bluetooth and touchscreens can add 10 to 50 ms more.',
        'To compare scores fairly, use the same device and browser each time. A wired mouse and a high refresh rate display give the best numbers.',
      ],
    },
    {
      heading: 'Reaction time in driving and sports',
      body: [
        'US road design guidelines (AASHTO) assume a perception-reaction time of 2.5 seconds for braking. At 60 mph you cover 88 feet every second.',
        // World Athletics Competition and Technical Rules, 2026 Edition, TR 16.6 (checked 2026-12-21):
        // https://worldathletics.org/download/download?filename=df5b2373-0019-4fab-9c1a-e8409ee99bef.pdf&urlslug=Competition+and+Technical+Rules+%E2%80%93+2026+Edition#page=111
        'Under World Athletics rules, a reaction of less than 0.100 seconds after the gun triggers a possible false start warning, and the Starter checks the data before confirming it. Elite sprinters typically react in 0.13 to 0.17 seconds.',
      ],
    },
    {
      heading: 'How to improve your reaction time',
      body: [
        'Sleep, caffeine, fatigue and focus all move your score by 20 to 50 ms, so test at a similar time of day if you’re tracking progress. Warm up with a few rounds and keep your finger resting lightly on the button.',
        'Practice helps up to a point: regular gaming and sports that demand quick responses are linked to faster reactions.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is 200 ms a good reaction time?',
      a: 'Yes. 200 ms is faster than most people and rates as Very fast here.',
    },
    {
      q: 'Why does it say “Too soon”?',
      a: 'You clicked before the screen turned green, or less than 100 ms after it did. The wait is random, so you can’t time it.',
    },
    {
      q: 'Why is my result faster or slower on my phone?',
      a: 'Touchscreens, display refresh rates and power-saving modes all add different amounts of delay, so compare results on the same device.',
    },
    {
      q: 'Does age affect reaction time?',
      a: 'Yes. Reaction time tends to be fastest in your 20s and slows gradually with age; staying active and practicing can reduce the decline.',
    },
  ],
  related: ['cps-test', 'typing-test', 'keyboard-tester', 'decibel-meter', 'stopwatch'],
  priority: 66,
  updated: '2026-12-25',
});
