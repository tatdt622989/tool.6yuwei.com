import { defineTool } from '../types';

export default defineTool({
  slug: 'ichiban-kuji',
  name: 'Ichiban Kuji Simulator',
  seoTitle: 'Ichiban Kuji Simulator: Online Kuji Draw Board with Live Odds',
  description:
    'Free ichiban kuji simulator: set up prize tiers A to Last One, then open tickets on a numbered board or draw 10 at once. See prizes left, next-draw odds and the cost to buy out the board, plus a hash to prove fairness on stream.',
  category: 'party',
  icon: 'Gift',
  keywords: [
    'ichiban kuji simulator',
    'ichiban kuji odds',
    'ichiban kuji calculator',
    'online kuji draw',
    'last one prize',
    'prize ticket board',
    'kuji lottery generator',
    'live stream prize draw',
  ],
  intro: 'Set up your own A, B and C prizes plus a Last One prize, shuffle, and open tickets one by one or ten at a time while the tool tracks what is left, your odds on the next draw and the cost to buy out the rest.',
  howTo: [
    'Open "Prize setup", pick a preset such as "Standard 80 tickets" or enter your own tiers and counts, then tap "Apply and shuffle".',
    'Tap any ticket on the board to open it, or use "Draw 1", "Draw 5" or "Draw 10" to pick at random.',
    'The "Odds calculator" tells you how likely you are to land a tier within a given number of draws.',
    'On a live stream, post the hash from "Fairness check" before the first draw and tap "Publish ticket list" when the board is empty.',
  ],
  sections: [
    {
      heading: 'What is ichiban kuji?',
      body: [
        'Ichiban kuji is a Japanese prize lottery: each set has a fixed number of tickets, Prize A is usually a large figure, and every ticket wins something. Tickets are not put back, so the fewer that remain, the better your odds on any big prize still in the box, and whoever draws the final ticket also gets the Last One prize.',
      ],
    },
    {
      heading: 'How to calculate ichiban kuji odds',
      body: [
        'Tickets are drawn without replacement, so the odds follow a hypergeometric distribution. In an 80-ticket set with one Prize A, your first draw has a 1 in 80 (1.25%) chance and 10 draws give exactly 12.5%; with two Prize B tickets, 10 draws give about 23.6%.',
        'Odds change as the board empties: with 40 of 80 tickets gone and Prize A still there, the next draw is 2.5% and the next 10 draws 25%. With R tickets left and k of the prize you want, you need (R + 1) ÷ (k + 1) draws on average, and R − k + 1 draws to guarantee one.',
        'Buying out the board costs the remaining tickets times the price per draw, so a full 80-ticket set at $10 a draw is $800.',
      ],
    },
    {
      heading: 'Proving a streamed kuji draw is fair',
      body: [
        'The prize behind every ticket number is fixed when you shuffle, and the whole ticket list gets a SHA-256 hash. Post that hash before the first draw; when the board is empty, publish the list, and anyone can paste it into a hash generator to check it matches.',
        'A random salt means nobody can find Prize A from the hash alone. This proves the tickets were not swapped, but the host could still look at the list, so for more trust let viewers call out the ticket numbers.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is this an official Ichiban Kuji?',
      a: 'No. It is a free tool for simulating draws and running your own kuji-style draws, not affiliated with BANDAI SPIRITS or any official campaign, and it does not sell prizes.',
    },
    {
      q: 'Is the draw really random?',
      a: 'Yes. Every arrangement is equally likely, and the layout is fixed from the start like a real ticket box, so picking a number and drawing at random are equally fair.',
    },
    {
      q: 'What is the Last One prize?',
      a: 'A bonus for whoever draws the very last ticket, often a special edition of the top prize. Turn it on in "Prize setup" and the tool marks who won it.',
    },
    {
      q: 'Can I undo a mis-tap?',
      a: 'Yes. "Undo last draw" puts the latest ticket back with the same prize behind it; to start over, tap "Reshuffle" and confirm.',
    },
    {
      q: 'Will my board still be there if I close the page?',
      a: 'Yes, you can reload or come back later and keep drawing. It does not sync to other devices and is deleted if you clear your browsing data.',
    },
    {
      q: 'Can I use it on a live stream?',
      a: 'Yes. Use "Full screen" to show the board, and enter each viewer’s name before they draw to get a per-player tally.',
    },
  ],
  related: ['spin-wheel', 'random-picker', 'scratch-card', 'random-number', 'hash-generator', 'split-bill'],
  priority: 60,
  updated: '2026-11-05',
});
