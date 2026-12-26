import { defineTool } from '../types';
import { LIMITS_EN } from './schema';

export default defineTool({
  slug: 'custom-card-pack',
  name: 'Custom Card Pack Opening',
  seoTitle: 'Custom Card Pack Opening: Make Your Own Card Pack and Send It',
  description:
    'Want to surprise a friend with a card pack about your group, your relationship or your cat? Pick a sample, change a few words and send a link they can tear open.',
  category: 'party',
  icon: 'WandSparkles',
  keywords: [
    'custom card pack',
    'custom card pack opening',
    'custom booster pack',
    'make your own card pack',
    'pack opening simulator',
    'card pack maker',
    'friend group card pack',
    'anniversary card pack',
    'cat card pack',
  ],
  intro: 'Pick a ready-made pack about your friends, your anniversary or your cat, change a few words, and send a link they can tear open.',
  howTo: [
    'Pick a sample: Friend group, Couple anniversary or My cat.',
    'Change the pack name, the subtitle and any card’s name or text.',
    'Press “Copy link” and send it. Your friend tears the pack open, flips the cards and can make one back.',
  ],
  sections: [
    {
      heading: 'What a card shows and what the link carries',
      body: [
        'A card can only show an emoji, characters, or a Lucide or Tabler icon. You can’t upload photos, and the link never contains any. The link carries the pack name, subtitle, rarities and their weights, and each card’s name, text and emoji or icon. If you share the cards you drew, it carries those too. Anyone who opens the link can see all of it.',
      ],
    },
    {
      heading: 'Have an AI chat write the cards',
      body: [
        `Type a theme, copy the prompt into your own ChatGPT, Gemini or Claude account, and paste the JSON it sends back. The JSON has a title, subtitle, color, rarities with a weight each, and cards with a name, rarity, emoji or icon, and text. A pack holds 3 to ${LIMITS_EN.cards} cards and up to ${LIMITS_EN.rarities} rarities.`,
      ],
    },
  ],
  faq: [
    {
      q: 'Is it free, and do I need an account?',
      a: 'It’s free, and neither you nor your friend signs in. If you want AI to write the cards, you use your own AI account. The samples don’t need one.',
    },
    {
      q: 'Is my pack stored on a server?',
      a: 'Not with a regular link: the whole pack is inside the link itself. Short links and “No repeats” packs are encrypted in your browser and then stored on our server. We can’t read them, and they’re deleted after six months without being opened.',
    },
    {
      q: 'Will my friend get the same cards as me?',
      a: 'Usually not. Everyone who opens the link draws at random. To show what you got, open the pack and press “Share my card”. Your friend sees your cards first, then opens their own.',
    },
    {
      q: 'How do the odds work?',
      a: 'Each draw picks a rarity by its weight, then a card of that rarity you haven’t drawn yet. The percentages above the pack and next to each card are for the whole rarity, so its cards share them.',
    },
  ],
  related: ['scratch-card', 'birthday-candles', 'random-picker', 'spin-wheel'],
  priority: 60,
  updated: '2026-12-24',
  noAdsWithHash: ['p=', 's='],
});
