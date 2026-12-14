import { defineTool } from '../types';

export default defineTool({
  slug: 'word-counter',
  name: 'Word Counter',
  seoTitle: 'Word Counter: Count Words, Characters & Reading Time Online',
  description:
    'Free online word counter. Paste your text to instantly count words, characters with and without spaces, sentences, paragraphs, and reading and speaking time.',
  category: 'text',
  icon: 'Type',
  keywords: [
    'word counter',
    'word count',
    'character counter',
    'character count',
    'count words online',
    'essay word counter',
    'words to minutes',
    'reading time calculator',
  ],
  intro:
    'Paste or type your text to see the word count, character count, sentences, paragraphs and reading and speaking time.',
  howTo: [
    'Paste your text into the box, or start typing.',
  ],
  sections: [
    {
      heading: 'How words and characters are counted',
      body: [
        'A word is any run of letters or digits separated by spaces or punctuation. “well-known”, “don’t” and numbers like 2026 each count as one word.',
        'The character count includes spaces and line breaks, which is the figure most character limits refer to; “Characters (no spaces)” leaves them out. An emoji counts as one character.',
      ],
    },
    {
      heading: 'Common word and character limits',
      body: [
        'The Common App personal statement allows up to 650 words, and many scholarship and college supplement essays ask for 250 to 500.',
        'A post on X (formerly Twitter) is limited to 280 characters for standard accounts, an Instagram caption to 2,200 and a LinkedIn post to 3,000. Search engines usually show around 150 to 160 characters of a meta description.',
      ],
    },
    {
      heading: 'Reading time and speaking time',
      body: [
        'Reading time uses 238 words per minute, the average adult silent reading speed for non-fiction in a 2019 review of 190 studies.',
        'Speaking time uses 130 words per minute, so a 5-minute talk is roughly 650 words.',
      ],
    },
  ],
  faq: [
    {
      q: 'Why is my count different from Microsoft Word or Google Docs?',
      a: 'Editors treat a few edge cases differently, such as words joined by an em dash, URLs and standalone symbols. The gap is usually a word or two.',
    },
    {
      q: 'How many pages is 1,000 words?',
      a: 'About 2 pages single-spaced or 4 pages double-spaced, in a 12-point font with 1-inch margins.',
    },
    {
      q: 'Does it work with other languages?',
      a: 'Yes. For Chinese and Japanese, which do not separate words with spaces, use the character count.',
    },
  ],
  related: ['password-generator', 'case-converter', 'text-diff', 'line-tools'],
  priority: 100,
  updated: '2026-10-29',
});
