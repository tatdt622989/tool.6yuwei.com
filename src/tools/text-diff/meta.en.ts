import { defineTool } from '../types';

export default defineTool({
  slug: 'text-diff',
  name: 'Diff Checker',
  seoTitle: 'Diff Checker: Compare Two Texts and Highlight Differences Online',
  description:
    'Free online diff checker. Paste two versions of a text to compare them line by line with changed words highlighted. Side-by-side or unified view, fully private.',
  category: 'text',
  icon: 'Diff',
  keywords: [
    'diff checker',
    'text compare',
    'compare text',
    'compare two texts',
    'text diff',
    'online diff tool',
    'find differences between two texts',
    'compare documents online',
    'diff tool side by side',
    'compare two lists',
    'compare code online',
    'text comparison tool',
    'what changed between two versions',
    'word diff',
  ],
  intro: 'Paste the original and the edited text to see which lines were added, removed or changed, and which words changed inside each line.',
  howTo: [
    'Paste the old version into “Original text” and the new one into “Changed text”.',
    'Red is removed, green is added, and a darker highlight marks the exact words that changed.',
    'Tick “Ignore whitespace” or “Ignore case” if needed, and choose “Word” or “Character” highlighting.',
    'Switch between “Side by side” and “Unified” under “View”.',
  ],
  sections: [
    {
      heading: 'Word or character highlighting?',
      body: [
        'Word mode compares whole words and reads best for essays and contracts. Character mode catches a single changed letter, such as color vs. colour, which suits code, URLs and serial numbers.',
        'When a line has been completely rewritten, set the highlighting to Off and rely on the red and green line colors. Hide unchanged lines keeps three lines of context around each change.',
      ],
    },
    {
      heading: 'When to ignore whitespace and case',
      body: [
        'Text copied from Word, PDFs or web pages often picks up extra spaces and tabs. Ignore whitespace trims each line and treats runs of spaces as one.',
        'Ignore case suits URLs, email addresses and SQL keywords. Leave both options off for code: indentation matters in Python and YAML, and most languages treat userId and userID as different names.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can I compare Word or PDF files directly?',
      a: 'Not as files. Copy the text and paste it in; for text from a PDF, tick “Ignore whitespace” to cut the noise from extra line breaks and spaces.',
    },
    {
      q: 'Why does changing one word count as one line added and one removed?',
      a: 'A line-based diff counts an edited line as the old line removed and the new line added, the same way Git does. The changed words are highlighted within the line.',
    },
    {
      q: 'Can I compare two lists to find missing items?',
      a: 'Yes. Paste one list on each side: lines only in the original show as removed, and lines only in the new list show as added. If the order differs, sort both first with the Sort Lines tool.',
    },
    {
      q: 'Is my text uploaded anywhere?',
      a: 'No. Your text never leaves your device.',
    },
    {
      q: 'Does it work on a phone?',
      a: 'Yes. Small screens default to the unified view, and you can switch to side by side.',
    },
  ],
  related: ['word-counter', 'line-tools', 'case-converter', 'json-formatter', 'regex-tester', 'markdown-preview'],
  priority: 60,
  updated: '2026-10-29',
});
