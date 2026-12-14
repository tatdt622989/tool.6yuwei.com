import { defineTool } from '../types';

export default defineTool({
  slug: 'case-converter',
  name: 'Case Converter',
  seoTitle: 'Case Converter: Title Case, Sentence Case, UPPER & lower Case',
  description:
    'Free online case converter. Change text to Title Case (AP style), Sentence case, UPPERCASE or lowercase, or to camelCase and snake_case as you type.',
  category: 'text',
  icon: 'CaseSensitive',
  keywords: [
    'case converter',
    'title case converter',
    'sentence case converter',
    'convert to title case',
    'uppercase to lowercase',
    'lowercase to uppercase',
    'capitalize words',
    'capitalize first letter',
    'all caps converter',
    'ap title case',
    'headline capitalization',
    'camelcase converter',
    'snake case converter',
    'kebab case converter',
    'toggle case',
  ],
  intro: 'Paste any text and switch it to Title Case, Sentence case, ALL CAPS or lowercase in one click, or turn phrases into camelCase, snake_case and other programming names.',
  howTo: [
    'Under “Convert to”, pick a style such as Title Case or Sentence case.',
    'To chain conversions, click “Use result as input” and pick another style.',
  ],
  sections: [
    {
      heading: 'How title case works here',
      body: [
        'Title Case follows the AP Stylebook: capitalize words of four letters or more, and keep articles (a, an, the), coordinating conjunctions (and, but, or, nor, for, so, yet) and short prepositions (at, by, in, of, on, to, up, via) lowercase. The first and last words, and the first word after a colon, are always capitalized.',
        'Chicago lowercases every preposition regardless of length, so it writes “Gone with the Wind” where AP writes “Gone With the Wind”. If you follow Chicago or APA, lowercase words like with, from, into and over by hand.',
      ],
    },
    {
      heading: 'Title case vs. sentence case',
      body: [
        'Sentence case capitalizes only the first word of each sentence, proper nouns you already typed and the pronoun I. It is the default for headings in the Google and Microsoft style guides.',
        'Use Title Case for book, film and song titles, headlines and formal presentations. Use Sentence case for blog headings, email subject lines and product interfaces.',
      ],
    },
    {
      heading: 'Fixing text typed with Caps Lock on',
      body: [
        'In mostly lowercase text, deliberate capitals are kept: acronyms such as NASA, HTML or FBI and names like iPhone or JavaScript. tOGGLE cASE flips every letter, which undoes text typed with Caps Lock on.',
      ],
    },
    {
      heading: 'camelCase, snake_case and other naming conventions',
      body: [
        'camelCase (userName) is standard for JavaScript and Java variables, PascalCase (UserName) for classes and React components, snake_case (user_name) for Python and SQL columns, kebab-case (user-name) for URLs, CSS classes and file names, and CONSTANT_CASE (USER_NAME) for constants and environment variables.',
        'Existing boundaries are detected, so XMLHttpRequest becomes xml_http_request. Multi-line input is converted line by line.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I change all caps to normal text?',
      a: 'Paste the text and choose Sentence case. Everything is lowercased and only the first letter of each sentence, plus the word I, is capitalized.',
    },
    {
      q: 'Can I capitalize the first letter of every word?',
      a: 'Title Case does that for all words except short articles, conjunctions and prepositions. If you need every word capitalized, convert to Title Case and fix the few small words.',
    },
    {
      q: 'Does it work with accented letters and other languages?',
      a: 'Yes. Letters like é, ñ and ü convert correctly, and scripts without case, such as Chinese or Japanese, are left unchanged.',
    },
  ],
  related: ['word-counter', 'line-tools', 'text-diff', 'fancy-text', 'regex-tester', 'json-formatter'],
  priority: 55,
  updated: '2026-10-29',
});
