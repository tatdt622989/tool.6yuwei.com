import { defineTool } from '../types';

export default defineTool({
  slug: 'spin-wheel',
  name: 'Spin the Wheel',
  seoTitle: 'Spin the Wheel: Free Random Wheel Picker with Custom Entries',
  description:
    'Make your own spinner wheel and spin to pick a random name, meal or prize. Set weighted odds, remove winners as you go and go full screen. Free, no sign-up.',
  category: 'party',
  icon: 'LoaderPinwheel',
  keywords: [
    'spin the wheel',
    'wheel spinner',
    'spinner wheel',
    'random wheel',
    'wheel of names',
    'random name wheel',
    'decision wheel',
    'prize wheel',
    'custom wheel spinner',
    'wheel picker',
    'yes or no wheel',
    'what should i eat wheel',
    'food wheel',
    'truth or dare wheel',
    'wheel of fortune generator',
    'spin wheel for classroom',
  ],
  intro: 'Type your entries, press Spin in the middle, and the wheel lands on a random result.',
  howTo: [
    'Pick a ready-made wheel, or type your own entries, one per line.',
    'Add “*” and a number after an entry to make it more likely, for example “Sticker*20”.',
    'Press “Spin” in the center or tap the wheel; the pointer at the top shows the result.',
    'To draw several different winners, tick “Remove each winner before the next spin”.',
  ],
  sections: [
    {
      heading: 'How weighted entries and odds work',
      body: [
        'Add an asterisk and a number after an entry to set its weight. Each entry’s chance is its weight divided by the total of all weights.',
        'For example, “Grand prize*1”, “Gift card*3”, “T-shirt*6”, “Sticker*20” and “Try again*10” add up to 40, so the grand prize has a 1 in 40 chance (2.5%) and the sticker 50%. An entry with no weight counts as 1, and a weight of 0 switches it off.',
      ],
    },
    {
      heading: 'Drawing several winners and history',
      body: [
        'With “Remove each winner before the next spin” ticked, the winner stays on the wheel so everyone sees it, and is removed just before the next spin. Every spin is logged with the time in “Results history”, ready to copy.',
        'For an official giveaway, spin in front of your audience or record it, and keep the copied history.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is this wheel spinner truly random?',
      a: 'Yes. There is no setting that forces a result; only the weights you add change the odds.',
    },
    {
      q: 'How many entries can the wheel hold?',
      a: 'Up to 100. For very long lists, the random name picker is easier to read.',
    },
    {
      q: 'Will my wheel be saved?',
      a: 'Yes, in this browser, including your settings and history. It is not kept in a private window or after you clear site data.',
    },
    {
      q: 'Does it work on a phone or a big screen?',
      a: 'Yes. Tap the center of the wheel on a phone, or press Full screen on a computer to project it. No app download is needed.',
    },
  ],
  related: ['gift-exchange', 'random-picker', 'ichiban-kuji', 'random-number', 'countdown-timer', 'scratch-card', 'password-generator'],
  priority: 95,
  updated: '2026-10-29',
});
