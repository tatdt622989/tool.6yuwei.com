import { defineTool } from '../types';

export default defineTool({
  slug: 'random-picker',
  name: 'Random Name Picker',
  seoTitle: 'Random Name Picker: Pick Winners, Make Teams, Shuffle a List',
  description:
    'Paste a list of names to pick a random winner, split a class into fair random teams or shuffle the order. Free, no sign-up, unbiased crypto randomness.',
  category: 'party',
  icon: 'Shuffle',
  keywords: [
    'random name picker',
    'random name generator from list',
    'pick a random name',
    'random team generator',
    'random group generator',
    'random list randomizer',
    'shuffle list',
    'random order generator',
    'giveaway picker',
    'raffle picker',
    'random winner picker',
    'random student picker',
    'name picker for teachers',
    'pick names out of a hat',
  ],
  intro: 'Paste a list of names and draw a fair winner, split everyone into random teams, or put the whole list in random order.',
  howTo: [
    'Paste names into “Names or items”, one per line. Leave “Ignore duplicate entries” on so nobody gets two chances.',
    'Choose “Pick winners”, “Make teams” or “Random order”.',
    'For multi-round drawings tick “Remove winners from the list”; for teams, split by “Number of teams” or “People per team”.',
    'Press the button, then “Copy results” to paste the outcome into an email, Slack or Google Classroom.',
  ],
  sections: [
    {
      heading: 'How random teams are made',
      body: [
        'Team sizes never differ by more than one: 23 students in 5 teams gives three teams of 5 and two teams of 4, and which teams get the extra person is random too.',
        'With “People per team”, 10 people in teams of 3 makes 4 teams of 3, 3, 2 and 2, instead of leaving one person on their own.',
      ],
    },
    {
      heading: 'Ideas for teachers, giveaways and teams',
      body: [
        'Teachers use it to cold-call students fairly, set a presentation order, or form lab partners and project groups.',
        'For an Instagram, YouTube or Discord giveaway, paste the eligible usernames with duplicate removal on and screen-record the draw. For an office raffle, tick “Remove winners from the list” and draw from the smallest prize up to the grand prize.',
      ],
    },
    {
      heading: 'Tips for a drawing everyone trusts',
      body: [
        'Share the full list before you draw, decide the number of winners in advance, draw on a shared screen and post the results with the time of the draw.',
        'In the US, sweepstakes generally need official rules and a free way to enter.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can the random name picker be rigged?',
      a: 'No. Every draw is independent, there are no hidden weights, and each entry on the list has the same chance.',
    },
    {
      q: 'Can the same name be picked twice?',
      a: 'Not within one draw. A name listed twice counts as two entries unless “Ignore duplicate entries” is turned on.',
    },
    {
      q: 'How many names can I add?',
      a: 'Up to 10,000 entries.',
    },
    {
      q: 'Can I paste names from Excel or Google Sheets?',
      a: 'Yes. Copy a single column and paste it; each cell becomes one line, and blank rows are ignored.',
    },
    {
      q: 'Is my list saved?',
      a: 'The list and settings are saved only on your device, and Clear removes them.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'ichiban-kuji', 'random-number', 'countdown-timer', 'scratch-card', 'password-generator'],
  priority: 70,
  updated: '2026-10-29',
});
