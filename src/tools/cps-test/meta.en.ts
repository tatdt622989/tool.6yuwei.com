import { defineTool } from '../types';

export default defineTool({
  slug: 'cps-test',
  name: 'CPS Test',
  seoTitle: 'CPS Test: Click Speed Test in 1, 5, 10, 30 or 60 Seconds',
  description:
    'Free CPS test that measures how many clicks per second you can make. Pick 1, 5, 10, 30 or 60 seconds, see live CPS, get a rank and save your best click speed.',
  category: 'test',
  icon: 'MousePointerClick',
  keywords: [
    'cps test',
    'click speed test',
    'clicks per second test',
    'cps checker',
    'cps tester',
    'click test',
    'mouse click speed test',
    'click counter',
    '5 second cps test',
    '10 second cps test',
    'jitter click test',
    'butterfly click test',
    'drag click test',
    'minecraft cps test',
    'kohi click test',
    'average cps',
  ],
  intro: 'Click the big pad below as fast as you can to measure your clicks per second.',
  howTo: [
    'Pick a test length: 1, 5, 10, 30 or 60 seconds.',
    'Click the “Click here to start” pad; the timer starts on your first click. To use the keyboard, click the pad once and then tap the Space bar.',
    'When time runs out you see your CPS and rank. Wait about a second, then click the pad to go again.',
  ],
  sections: [
    {
      heading: 'How CPS is calculated',
      body: [
        'CPS stands for clicks per second: total clicks divided by the length of the test in seconds. Thirty-five clicks in a 5-second test is 35 ÷ 5 = 7 CPS.',
        'The clock starts on your first click and stops exactly at the chosen length; clicks after that don’t count.',
      ],
    },
    {
      heading: 'What is a good CPS? Average scores and ranks',
      body: [
        'Most people clicking normally with one finger land between 5 and 7 CPS. Regular gamers often hold 8 to 10, jitter clickers reach 10 to 14, butterfly clickers usually score 15 to 25, and drag clicking can go past 30.',
        'Ranks: Sloth (under 3), Turtle (3 to 5), Rabbit (5 to 7), Cheetah (7 to 9), Falcon (9 to 11), Lightning (11 to 14), Supersonic (14 to 20) and Autoclicker (20 and up). Longer tests produce lower scores, so compare scores of the same length.',
      ],
    },
    {
      heading: 'Jitter clicking vs. butterfly clicking vs. drag clicking',
      body: [
        'Jitter clicking tenses your wrist and forearm so they vibrate and drive one finger, reaching 10 to 14 CPS. Butterfly clicking alternates two fingers on one button for 15 to 25 CPS. Drag clicking slides a finger along the button so friction fires a burst of clicks, and can exceed 30 CPS.',
        'Heavy clicking wears out mouse switches faster and can strain your wrist, so take breaks.',
      ],
    },
    {
      heading: 'CPS in Minecraft and how to click faster',
      body: [
        'Minecraft 1.8 PvP has no attack cooldown, so higher CPS means more hits. Since 1.9 an attack cooldown punishes spam clicking, but bridging still rewards fast clicks.',
        'To improve, stick to the 5 or 10 second test, rest your wrist on the desk, click with your fingertip and rest between runs.',
      ],
    },
  ],
  faq: [
    {
      q: 'Which CPS test length is most accurate?',
      a: 'The 5 and 10 second tests are the usual benchmarks. The 1 second test is noisy, and the 30 and 60 second tests also measure endurance and give lower numbers.',
    },
    {
      q: 'Is 10 CPS good?',
      a: 'Yes. 10 CPS is clearly above average and typical of experienced gamers.',
    },
    {
      q: 'Can I take the CPS test on a phone or touchpad?',
      a: 'Yes. On a phone, tap the pad with your finger. On a touchpad, pressing it down gives more accurate results than tap-to-click.',
    },
    {
      q: 'Will butterfly clicking get me banned?',
      a: 'It is a manual technique, but some servers’ anti-cheat systems may flag very high or very regular clicking. Check the server or tournament rules first.',
    },
  ],
  related: ['reaction-test', 'typing-test', 'keyboard-tester', 'stopwatch'],
  priority: 72,
  updated: '2026-10-29',
});
