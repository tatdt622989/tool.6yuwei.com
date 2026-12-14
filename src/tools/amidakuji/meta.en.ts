import { defineTool } from '../types';

export default defineTool({
  slug: 'amidakuji',
  name: 'Amidakuji (Ladder Lottery)',
  seoTitle: 'Amidakuji Online: Free Ladder Lottery Generator (Ghost Leg)',
  description:
    'Free amidakuji online: a ladder lottery (ghost leg) generator for 2 to 20 names. Tap a name to trace its path, then share the same ladder with a link.',
  category: 'party',
  icon: 'Waypoints',
  keywords: [
    'amidakuji',
    'amidakuji online',
    'amidakuji generator',
    'ladder lottery',
    'ladder lottery generator',
    'ghost leg',
    'ghost leg generator',
    'ladder game online',
  ],
  intro:
    'Enter the names and what you are drawing for, and get a random amidakuji ladder.',
  howTo: [
    'Type one name per line under "Players", from 2 to 20 people.',
    'Under "What you are drawing for", pick "One winner", "Several winners", "Order" or "Custom". You can change what each outcome says.',
    'Press "Build the ladder", then tap a name to trace its path, or press "Reveal all".',
    'Use "Copy results" or "Copy link" to share it; press "Full screen" for a projector or TV.',
  ],
  sections: [
    {
      heading: 'How amidakuji works',
      body: [
        'Each player picks a vertical line and follows it down. Every time the path meets a rung it crosses to the neighboring line, and whatever sits at the bottom is yours. A rung only swaps two neighbors, so two players can never land on the same outcome.',
      ],
    },
    {
      heading: 'Ways to use it',
      body: [
        'At the office: decide who buys the coffee, takes notes or presents first. At home: use "Custom" to hand out chores.',
        'In a classroom or at a party: use "Order" for presentations or turns, and "Several winners" for small prizes. Press "Full screen" on a projector so the room can follow each path.',
      ],
    },
    {
      heading: 'What the link contains',
      body: [
        'Anyone with the link can press "Reveal all" and see every name and result, so send it only to the people who should see it.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many players can an amidakuji ladder have?',
      a: 'From 2 to 20. For bigger groups, use the Random Name Picker or the Raffle Generator on this site.',
    },
    {
      q: 'Does every line have the same chance of winning?',
      a: 'Yes, the outcomes are shuffled first, so with 5 players and one winner each player has a 20% chance.',
    },
    {
      q: 'Is ghost leg the same thing as amidakuji?',
      a: 'Yes. Ghost leg is the Chinese name and amidakuji the Japanese one; the rules are the same.',
    },
    {
      q: 'Can the result be rigged?',
      a: 'There is no way to choose a result. The host can draw again, so send the link before revealing anything.',
    },
    {
      q: 'Why is there no "Full screen" button on my phone?',
      a: 'Some phone browsers cannot do it, Safari on iPhone for example. Use a computer, an Android phone or an iPad for projecting.',
    },
  ],
  related: ['random-picker', 'spin-wheel', 'prize-draw', 'gift-exchange', 'bingo', 'seating-chart', 'lucky-red-envelope'],
  priority: 80,
  updated: '2026-11-25',
});
