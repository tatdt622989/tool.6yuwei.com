import { defineTool } from '../types';

export default defineTool({
  slug: 'pdf-split',
  name: 'Split PDF',
  seoTitle: 'Split PDF: Extract, Delete or Separate PDF Pages Online for Free',
  description:
    'Split a PDF online for free: extract pages, delete pages, save every page as a file or split every N pages. Thumbnails and page rotation included. No uploads.',
  category: 'pdf',
  icon: 'Scissors',
  keywords: [
    'split pdf',
    'pdf splitter',
    'extract pages from pdf',
    'delete pages from pdf',
    'remove pages from pdf',
    'separate pdf pages',
    'split pdf into separate files',
    'split pdf free',
    'split pdf online',
    'save one page of a pdf',
    'split pdf every page',
    'cut pdf pages',
    'rotate pdf page',
    'split pdf without uploading',
  ],
  intro: 'Pull out the pages you need, drop the ones you don’t, or break a PDF into several files.',
  howTo: [
    'Choose or drag in a PDF; a thumbnail of every page appears.',
    'Pick a split method: “Extract selected pages”, “Delete selected pages”, “Every page as a file” or “Split every N pages”.',
    'Click thumbnails or type ranges such as 1-3, 5, 8-10; use the arrow on a thumbnail to rotate a page.',
    'Download: a single result comes as a PDF, several as one ZIP.',
  ],
  sections: [
    {
      heading: 'Four ways to split a PDF',
      body: [
        'Extract selected pages makes a new PDF with just the pages you pick. Delete selected pages keeps everything except the pages you mark, which is handy for blank scanned pages or an ad insert.',
        'Every page as a file creates one PDF per page, named like report-p01.pdf. Split every N pages cuts the document into equal chunks, for example N = 2 for a stack of two-sided forms.',
      ],
    },
    {
      heading: 'How to type page ranges',
      body: [
        '“1-3, 5, 8-10” selects pages 1, 2, 3, 5, 8, 9 and 10; “8-” runs to the last page and “-3” starts at page 1. Shift-click selects a run of pages.',
        'If a single-sided scanner put fronts and backs in one file, select the odd pages to get the fronts and the even pages to get the backs.',
      ],
    },
    {
      heading: 'What carries over to the new file',
      body: [
        'Pages are copied, not re-rendered, so text stays sharp and searchable. Links and form fields are kept where possible, but bookmarks are not, and digital signatures will no longer validate.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I save just one page of a PDF?',
      a: 'Choose “Extract selected pages”, click the page’s thumbnail (or type its number) and click “Extract and download”.',
    },
    {
      q: 'How do I delete pages from a PDF for free?',
      a: 'Choose “Delete selected pages”, select the pages to remove and download; the other pages stay in their original order.',
    },
    {
      q: 'Is my PDF uploaded?',
      a: 'No. The file never leaves your device.',
    },
    {
      q: 'Can I split a password-protected PDF?',
      a: 'Not directly. Open it with the password in your PDF reader and save an unprotected copy, or print it to “Save as PDF”, then split that copy.',
    },
  ],
  related: ['pdf-merge', 'pdf-to-image', 'image-to-pdf', 'image-compressor'],
  priority: 86,
  updated: '2026-10-29',
});
