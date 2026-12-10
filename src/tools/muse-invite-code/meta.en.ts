import { defineTool } from '../types';

export default defineTool({
  slug: 'muse-invite-code',
  name: 'Muse Invite Codes',
  seoTitle: 'Muse Invite Codes: Public List, Tap to Copy, 1 Billion Tokens Each',
  description:
    'A public list of Muse invite codes: tap to copy, and used-up codes drop off as people report them. Redeem in Settings within 48 hours and you both get 1 billion Muse tokens.',
  category: 'generator',
  icon: 'Ticket',
  keywords: [
    'Muse invite code',
    'Muse invite codes',
    'Muse referral code',
    'Meta Muse invite',
    'Muse AI invite code',
    'Muse 1 billion tokens',
    'redeem Muse invite code',
  ],
  intro:
    'Muse invite codes, all in one place: tap one to copy it, then redeem it in Settings within 48 hours to get 1 billion Muse tokens each.',
  howTo: [
    'Tap any code in the library below, or press “Copy a random code”.',
    'Open Muse and, within 48 hours of signing up, paste it under Settings → Redeem invite code.',
    'Tap ✓ if it worked or ✗ if it was used up or invalid: codes many people report as used up leave the list.',
    'To share your own code, paste the 6 characters from the Invite friends screen into the box at the top and press Share.',
  ],
  sections: [
    {
      heading: 'How Muse invite codes work',
      body: [
        'Muse is the personal AI agent from Meta, available on iPhone, Android and on the web at muse.ai. Every account has a 6-character invite code. When a friend redeems it in Settings within 48 hours of joining, you each get 1 billion Muse tokens, and each code works up to 30 times.',
        'In the English app the place is Settings → Redeem invite code. The 48 hours start at sign-up, so enter a code right away. This follows the in-app Invite friends screen in December 2026; if it changes, trust what the app shows.',
      ],
    },
    {
      heading: 'How the library works',
      body: [
        'Old codes leave the list on their own. Each code works only 30 times, so popular codes run out fast: every card shows when the code was shared, how many times it was copied and how many people said it worked.',
        'Tap ✗ to report a used-up or invalid code. Once 3 or more people report it and no more say it worked, it leaves the list. “Copy a random code” prefers codes copied the fewest times, so uses spread out.',
      ],
    },
    {
      heading: 'Share your own code',
      body: [
        'Your code is at the top of the Invite friends screen in Muse, with the number of friends who redeemed it and the uses left. Paste it into the box at the top of this page and press Share: it goes to the top of the library, and you can move it back to the top every 6 hours.',
        'Only the code is made public. No name or account details are kept, and a code not shared again for 10 days leaves the list.',
      ],
    },
    {
      heading: 'Stay safe',
      body: [
        'Invite codes are free: never pay for one, and never type your password anywhere but the Muse app or muse.ai. This site is not affiliated with Meta, and some codes may no longer work. Muse is opening region by region; a code does not lift the region limit.',
      ],
    },
  ],
  faq: [
    {
      q: 'Where do I enter a Muse invite code?',
      a: 'Within 48 hours of signing up, go to Settings → Redeem invite code in Muse.',
    },
    {
      q: 'What do I get for redeeming a code?',
      a: 'According to the in-app Invite friends screen, you and the person who shared the code each get 1 billion Muse tokens.',
    },
    {
      q: 'How many people can use one code?',
      a: 'Up to 30. Popular codes in the library may already be used up: tap ✗ and try another one.',
    },
    {
      q: 'Where is my own Muse invite code?',
      a: 'At the top of the Invite friends screen in Muse.',
    },
    {
      q: 'What is made public when I share my code?',
      a: 'Only the code. No name, account or other personal details are kept, and the code leaves the list after 10 days unless shared again.',
    },
  ],
  related: ['qr-code-generator', 'fancy-text', 'url-encoder'],
  priority: 60,
  updated: '2026-12-10',
});
