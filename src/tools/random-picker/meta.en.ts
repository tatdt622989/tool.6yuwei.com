import { defineTool } from '../types';

export default defineTool({
  slug: 'random-picker',
  name: 'Random Name Picker',
  seoTitle: 'Random Name Picker: Pick Winners, Make Teams, Shuffle a List',
  description:
    'Pick a random name, make fair teams or shuffle the order. Save your class lists, skip absent students and avoid repeats. Free, no login.',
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
    'classroom name picker save list',
    'random group generator skip absent',
    'random student picker no login',
  ],
  intro: 'Paste a list to draw names, make random teams or shuffle the order, and save the classes you use every week.',
  howTo: [
    'Paste names into “Names or items”, one per line, choose “Pick winners”, “Make teams” or “Random order”, and press the button.',
    'To reuse a list, press “Save this list for next time” and name it. From then on, tap it under “My classes”.',
    'In “My classes”, tap anyone who’s out today to skip them. Tick “No repeats until everyone has been picked” to give everyone a turn.',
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
  ],
  faq: [
    {
      q: 'Can the same name be picked twice?',
      a: 'Not within one draw. A name listed twice counts as two entries unless “Ignore duplicate entries” is on. Across several draws, tick “No repeats until everyone has been picked” for a saved class, or “Remove winners from the list” for a one-off list.',
    },
    {
      q: 'What happens to the round when a student is absent?',
      a: 'Only the people who are here count toward the round. Anyone already picked is still marked as picked when they return, and once everyone has had a turn the next draw starts a new round.',
    },
    {
      q: 'How do I move a class to another computer or change who’s in it?',
      a: 'Press “Copy list” to get the names, one per line. Paste them on the other computer and save. If the class has changed, open “New list”, paste, edit and save under a new name, then delete the old one.',
    },
    {
      q: 'Is my list uploaded?',
      a: 'No. Lists stay in the browser on your device. “Delete list” removes a saved class and “Clear” empties the text box, so remember both on a shared computer.',
    },
  ],
  related: ['gift-exchange', 'spin-wheel', 'ichiban-kuji', 'random-number', 'countdown-timer', 'scratch-card', 'password-generator'],
  priority: 70,
  updated: '2026-12-22',
});
