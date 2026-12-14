import { defineTool } from '../types';

export default defineTool({
  slug: 'fancy-text',
  name: 'Fancy Text Generator',
  seoTitle: 'Fancy Text Generator: Cool Fonts for Instagram & Discord',
  description:
    'Free fancy text generator. Turn text into 25 cool fonts, from bold and cursive to Gothic, bubble and upside down, to copy and paste into Instagram or Discord.',
  category: 'text',
  icon: 'WandSparkles',
  keywords: [
    'fancy text generator',
    'font generator',
    'cool fonts',
    'fonts copy and paste',
    'instagram fonts',
    'discord fonts',
    'cursive font generator',
    'bold text generator',
    'italic text generator',
    'gothic font generator',
    'bubble text',
    'upside down text',
    'strikethrough text generator',
    'small text generator',
    'aesthetic fonts',
    'tiktok fonts',
  ],
  intro:
    'Type your name or a short line and see it in 25 Unicode font styles at once.',
  howTo: [
    'Type your name, username or a short message into “Type your text”.',
    'Click “Copy” next to the style you like and paste it into your profile, bio or message.',
  ],
  sections: [
    {
      heading: 'How fancy text works',
      body: [
        'Instagram, Discord and TikTok don’t let you pick a font, so these styles aren’t fonts at all. They are Unicode characters that look like letters, so the text looks the same for whoever reads it.',
      ],
    },
    {
      heading: 'Using fancy fonts on Instagram, Discord and TikTok',
      body: [
        'On Instagram you can paste fancy text into your Name and Bio, captions and comments, but not your username (the part after @), which only accepts letters, numbers, periods and underscores. On TikTok, use it in your name and bio.',
        'Many platforms count each styled letter as two characters, so you may hit a 30-character name limit or 150-character bio limit sooner than expected.',
      ],
    },
    {
      heading: 'Accessibility: what screen readers hear',
      body: [
        'Screen readers such as VoiceOver and TalkBack often read these characters one by one (“mathematical bold capital H…”) or skip them entirely.',
        'Use fancy text as decoration for a name or a short tagline, and keep contact details, prices and links in normal text.',
      ],
    },
    {
      heading: 'Which style should you pick?',
      body: [
        'Bold and sans-serif bold are the most reliable for standing out. Cursive script suits names and brands, Gothic (Fraktur) feels medieval or metal, and double-struck and monospace feel technical. Black bubbles and squares only exist in capitals.',
        'Strikethrough, underline and slashed may sit slightly differently from app to app. Upside down flips both the letters and their order.',
      ],
    },
  ],
  faq: [
    {
      q: 'Why do some people see boxes or question marks?',
      a: 'Their device’s fonts don’t include that Unicode character, which happens on older phones and some computers. Bold, italic and sans-serif styles have the widest support.',
    },
    {
      q: 'Can I use fancy fonts in my Discord name?',
      a: 'Yes, in your display name or a server nickname. Some servers use bots that block non-standard characters in nicknames, so check the server rules.',
    },
    {
      q: 'Do fancy fonts work in hashtags?',
      a: 'No. Styled letters are different characters, so #𝐋𝐨𝐯𝐞 won’t match #Love. Keep hashtags in plain text.',
    },
    {
      q: 'Is fancy text bad for SEO or search?',
      a: 'Search usually doesn’t treat styled letters as normal letters, so your name may not be found if it is written only in fancy text.',
    },
    {
      q: 'Does it work with accented letters or emoji?',
      a: 'Unicode only has styled versions of the plain letters A–Z and digits 0–9. Accented letters, emoji and other scripts stay as they are, though strikethrough and underline still apply to them.',
    },
  ],
  related: ['case-converter', 'word-counter', 'lorem-ipsum', 'ascii-art', 'led-marquee', 'line-tools', 'qr-code-generator'],
  priority: 75,
  updated: '2026-10-29',
});
