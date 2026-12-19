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
  intro: 'Muse invite codes, all in one place: tap one to copy it.',
  howTo: [
    'Tap any code, or press “Copy a random code”.',
    'Within 48 hours of signing up, paste it under Settings → Redeem invite code in Muse.',
    'Tap ✓ if it worked, ✗ if it was used up or invalid.',
    'To share your own code, paste it into the box at the top and press Share.',
  ],
  sections: [
    {
      heading: 'What you get',
      body: [
        'You and the person who shared the code each get 1 billion Muse tokens. This follows the in-app Invite friends screen in December 2026; if it changes, trust what the app shows.',
      ],
    },
    {
      heading: 'Share your own code',
      body: [
        'It goes to the top of the library, and you can move it back to the top every 6 hours.',
      ],
    },
    {
      heading: 'Stay safe',
      body: [
        'Invite codes are free: never pay for one, and never type your password anywhere but the Muse app or muse.ai. This site is not affiliated with Meta, some codes may no longer work, and a code does not lift the region limit.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many people can use one code?',
      a: 'Up to 30. Popular codes may already be used up; if one fails, try another.',
    },
    {
      q: 'Where is my own Muse invite code?',
      a: 'At the top of the Invite friends screen in Muse.',
    },
    {
      q: 'What is made public when I share my code?',
      a: 'Only the code. No name or account details are kept. Codes are automatically deleted 30 days after they were last shared.',
    },
    {
      q: 'How do I remove a Muse invite code I shared?',
      a: 'Email contact@6yuwei.com with the 6-character code you shared and ask us to remove it from this site. You don’t need to send your account details or password.',
    },
  ],
  related: ['qr-code-generator', 'fancy-text', 'url-encoder'],
  priority: 60,
  updated: '2026-12-19',
});
