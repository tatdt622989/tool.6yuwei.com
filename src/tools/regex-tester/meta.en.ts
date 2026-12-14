import { defineTool } from '../types';

export default defineTool({
  slug: 'regex-tester',
  name: 'Regex Tester',
  seoTitle: 'Regex Tester: Test JavaScript Regular Expressions Online',
  description:
    'Free online regex tester. Highlight matches as you type, inspect capture and named groups, preview replacements, and look up syntax in the built-in cheat sheet.',
  category: 'dev',
  icon: 'Regex',
  keywords: [
    'regex tester',
    'regex test',
    'online regex tester',
    'javascript regex tester',
    'regular expression tester',
    'regex checker',
    'regex match',
    'regex replace',
    'regex cheat sheet',
    'test regex online',
    'regex named groups',
    'regex lookahead',
    'regexp tester',
  ],
  intro:
    'Type a pattern and some text to see every match highlighted, what each capture group grabbed, and what a replacement would produce.',
  howTo: [
    'Enter a pattern in “Regular expression” without the surrounding slashes, for example \\d{4}-\\d{2}-\\d{2}.',
    'Tick the flags you need (g, i, m, s, u, y).',
    'Paste your text into “Test string”; to try a substitution, type $1, $<name> and so on into “Replace with”.',
  ],
  sections: [
    {
      heading: 'What each flag does',
      body: [
        'g (global) finds every match instead of stopping at the first; i makes matching case-insensitive; m (multiline) makes ^ and $ match at the start and end of every line; s (dotAll) lets the dot match line breaks.',
        'u (unicode) treats the text as Unicode code points, so an emoji counts as one character and property escapes such as \\p{L} or \\p{Script=Greek} become available. y (sticky) only matches at the current lastIndex position, which is handy for a tokenizer.',
      ],
    },
    {
      heading: 'Patterns for everyday formats',
      body: [
        'US ZIP codes: ^\\d{5}(-\\d{4})?$. US phone numbers in common formats: ^\\(?\\d{3}\\)?[-. ]?\\d{3}[-. ]?\\d{4}$. ISO dates: ^\\d{4}-\\d{2}-\\d{2}$, which checks the shape but not whether month 13 exists.',
        'For email, a practical check is ^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$, followed by a confirmation email.',
      ],
    },
    {
      heading: 'JavaScript regex vs Python, PCRE and others',
      body: [
        'This tester uses the browser’s JavaScript (ECMAScript) engine, the same one Node.js, Deno and TypeScript run on. Python writes named groups as (?P<name>…) where JavaScript uses (?<name>…), and PCRE supports possessive quantifiers, atomic groups and recursion, which JavaScript does not.',
        'In code, backslashes inside a string literal need escaping: new RegExp("\\\\d+") equals /\\d+/. When you type into this page, write a single backslash.',
      ],
    },
    {
      heading: 'Catastrophic backtracking and ReDoS',
      body: [
        'Nested repetition such as (a+)+$ or (\\w+\\s?)*$ can make the engine try an exponential number of paths when the input almost matches but fails, which can freeze a page for minutes and is the basis of ReDoS attacks.',
        'Here, matching is stopped after 1.5 seconds, and at most 1,000 matches are collected. To fix a slow pattern, remove nested quantifiers and be specific: [^"]* instead of .* inside quotes.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the difference between greedy and lazy matching?',
      a: 'Quantifiers are greedy by default and match as much as possible; add ? to make them lazy. On <a><b>, the pattern <.+> matches the whole string, while <.+?> matches <a> and <b> separately.',
    },
    {
      q: 'Why doesn’t \\w match letters like é or ñ?',
      a: 'In JavaScript, \\w only covers A–Z, a–z, 0–9 and the underscore. To match letters from any language, turn on the u flag and use \\p{L}.',
    },
    {
      q: 'How do I reference a capture group in the replacement?',
      a: 'Use $1, $2 and so on for numbered groups, $<name> for named groups, and $& for the whole match. To insert a literal dollar sign, write $$.',
    },
  ],
  related: ['text-diff', 'json-formatter', 'html-entities', 'url-encoder'],
  priority: 55,
  updated: '2026-10-29',
});
