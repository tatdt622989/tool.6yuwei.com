import { defineTool } from '../types';

export default defineTool({
  slug: 'pdf-to-image',
  name: 'PDF to JPG',
  seoTitle: 'PDF to JPG: Convert PDF Pages to JPG or PNG Images, Free',
  description:
    'Convert PDF to JPG or PNG online for free. Turn every page into an image at 72 to 300 DPI and download them one by one or as a ZIP. Nothing is uploaded.',
  category: 'pdf',
  icon: 'Images',
  keywords: [
    'pdf to jpg',
    'pdf to png',
    'pdf to image',
    'convert pdf to jpg',
    'pdf to jpg converter',
    'pdf to jpeg',
    'pdf to jpg free',
    'pdf to jpg high quality',
    'pdf to jpg 300 dpi',
    'save pdf as jpg',
    'pdf page to image',
    'pdf to picture',
    'pdf to jpg on iphone',
    'pdf to jpg without uploading',
  ],
  intro: 'Turn every page of a PDF into a JPG or PNG image, ready to post, paste into slides or attach where PDFs aren’t accepted.',
  howTo: [
    'Choose a PDF or drag it in. Conversion starts right away.',
    'Pick JPG or PNG and a resolution: 150 DPI suits screens, 300 DPI suits printing. For JPG you can also set the quality.',
    'Click “Download all (ZIP)” for every image in one file, or download single pages from their cards.',
  ],
  sections: [
    {
      heading: 'JPG or PNG?',
      body: [
        'JPG makes much smaller files and suits scanned documents, photos and pages you’ll share; a quality of 85 to 90 looks identical to most people.',
        'PNG is lossless, so text, lines and charts stay crisp. Use it for slides, diagrams and screenshots you’ll edit further, and expect files several times larger than JPG.',
      ],
    },
    {
      heading: 'Which DPI should I use?',
      body: [
        'DPI (dots per inch) decides how many pixels each inch of the page becomes: a US Letter page is 1275 × 1650 pixels at 150 DPI and 2550 × 3300 at 300 DPI.',
        '150 DPI is plenty for reading on a phone or laptop and for most uploads. Choose 200 DPI when small print must stay readable after zooming, and 300 DPI for printing or OCR.',
      ],
    },
    {
      heading: 'When converting PDF to images helps',
      body: [
        'Many forms, job sites and social networks accept only images. Converting lets you post a flyer on Instagram, drop a page into a slide deck, or send one page in a chat without the other person needing a PDF viewer.',
        'It also shrinks a bloated scan: convert to JPG at 150 DPI, then turn the images back into a PDF with JPG to PDF.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is my PDF uploaded to a server?',
      a: 'No. Nothing is sent anywhere.',
    },
    {
      q: 'How do I convert just one page of a PDF to JPG?',
      a: 'Type that page number in “Pages”, for example 4, or a range such as 1-3, 5. Leave it empty for all pages.',
    },
    {
      q: 'Can I convert PDF to JPG on an iPhone?',
      a: 'Yes. Open this page in Safari, choose the PDF from Files and download the images. A single image can also be saved to Photos by pressing and holding it.',
    },
    {
      q: 'Why does a password-protected PDF fail?',
      a: 'A PDF that needs a password to open can’t be rendered without it. Save an unprotected copy in your PDF reader, then convert that copy.',
    },
    {
      q: 'Is the text in the images searchable?',
      a: 'No. Images are pictures of the page, so keep the original PDF if you need to search or copy text, or run the images through OCR.',
    },
  ],
  related: ['image-to-pdf', 'pdf-split', 'pdf-merge', 'image-compressor', 'image-converter'],
  priority: 88,
  updated: '2026-10-29',
});
