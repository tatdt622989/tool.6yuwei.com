import { defineTool } from '../types';

export default defineTool({
  slug: 'markdown-preview',
  name: 'Markdown Preview',
  seoTitle: 'Markdown Preview: Online Markdown Editor with Live HTML Output',
  description:
    'Free online Markdown editor with live preview. Supports GitHub Flavored Markdown tables, task lists and code blocks. Copy the HTML or download .md or .html.',
  category: 'dev',
  icon: 'FileText',
  keywords: [
    'markdown preview',
    'markdown editor',
    'online markdown editor',
    'markdown viewer',
    'markdown to html',
    'markdown live preview',
    'github markdown preview',
    'readme preview',
    'markdown table',
    'gfm preview',
    'convert markdown to html',
    'md file viewer',
  ],
  intro: 'Write Markdown on the left and see it rendered on the right as you type.',
  howTo: [
    'Type or paste Markdown into the editor; “Load example” shows every common element.',
    'Tick “Treat single line breaks as <br>” if every new line should break.',
    'Use “Copy HTML”, or “Download .md” / “Download .html” to save a file.',
  ],
  sections: [
    {
      heading: 'Markdown syntax cheat sheet',
      body: [
        'Headings start with # (up to ######). **Double asterisks** make bold, *single asterisks* italic and ~~tildes~~ strikethrough. Links are [text](https://example.com) and images are ![alt text](image.png).',
        'Start a line with - or * for a bullet list and 1. for a numbered list. Use > for a blockquote, single backticks for `inline code` and three backticks on their own lines for a code block.',
      ],
    },
    {
      heading: 'GitHub Flavored Markdown (GFM)',
      body: [
        'GFM adds tables, task lists (- [ ] and - [x]), strikethrough and automatic links for bare URLs.',
        'A table is a header row, a separator row of dashes and data rows, with cells divided by |. Put a colon in the separator to align a column: :--- left, :---: center, ---: right.',
      ],
    },
    {
      heading: 'Line breaks: the most common surprise',
      body: [
        'In standard Markdown, a single line break inside a paragraph is treated as a space. Leave a blank line for a new paragraph, or end a line with two spaces or a backslash to force a break.',
        'Tick “Treat single line breaks as <br>” to preview GitHub comment-style breaks. Leave it off for README files, which follow the standard rule.',
      ],
    },
    {
      heading: 'Is the HTML output safe?',
      body: [
        'The preview and the HTML you copy or download have scripts, event handlers and other dangerous markup stripped. The downloaded .html file is a complete page, ready to open, print or attach to an email.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can I preview a GitHub README here?',
      a: 'Yes. Paste README.md and tables, task lists and code blocks render as on GitHub, although Mermaid diagrams, alerts and emoji shortcodes are not supported.',
    },
    {
      q: 'Does my draft get saved?',
      a: 'Yes, in this browser only, and it comes back next time you open the page. Clearing your browser data, or clicking “Clear”, removes it.',
    },
    {
      q: 'How do I convert Markdown to HTML?',
      a: 'Paste your Markdown and click “Copy HTML”, or “Download .html” to get a complete web page.',
    },
  ],
  related: ['html-entities', 'word-counter', 'json-formatter', 'text-diff'],
  priority: 45,
  updated: '2026-10-29',
});
