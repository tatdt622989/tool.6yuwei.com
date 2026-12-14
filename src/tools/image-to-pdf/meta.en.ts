import { defineTool } from '../types';

export default defineTool({
  slug: 'image-to-pdf',
  name: 'JPG to PDF',
  seoTitle: 'JPG to PDF: Combine Images and Photos Into One PDF, Free',
  description:
    'Convert JPG to PDF for free. Combine photos, scans and screenshots into one PDF on US Letter, A4 or fit-to-image pages, in any order. No uploads.',
  category: 'pdf',
  icon: 'FileImage',
  keywords: [
    'jpg to pdf',
    'image to pdf',
    'convert jpg to pdf',
    'png to pdf',
    'photo to pdf',
    'picture to pdf',
    'combine jpg into one pdf',
    'multiple images to one pdf',
    'jpg to pdf free',
    'jpg to pdf converter',
    'screenshot to pdf',
    'convert photos to pdf on iphone',
    'scan to pdf',
    'jpg to pdf without uploading',
  ],
  intro:
    'Put photos, scans and screenshots into one PDF, one image per page, in the order you choose.',
  howTo: [
    'Choose or drag in images, or paste a screenshot with Ctrl/Cmd + V.',
    'Choose a page size (US Letter, A4 or “Fit image”), an orientation and a margin.',
    'Drag the handle or use the arrows to put the pages in order.',
    'Click “Convert to PDF and download”.',
  ],
  sections: [
    {
      heading: 'Letter, A4 or fit image?',
      body: [
        'US Letter (8.5 × 11 in) is standard in the United States and Canada; A4 (210 × 297 mm) is used almost everywhere else. Each image is scaled to fit and centered, without cropping or stretching.',
        '“Fit image” makes every page the size of its picture with no white border, ideal for screenshots and long receipts.',
      ],
    },
    {
      heading: 'Will the PDF be blurry?',
      body: [
        'No. JPG and PNG files are embedded without recompression, so there is no loss of quality, and the PDF is about the same size as your images added together.',
        'Portrait phone photos come out the right way up. If the PDF is too big for an upload limit, shrink the photos first with the image compressor or resizer.',
      ],
    },
  ],
  faq: [
    {
      q: 'Are my images uploaded?',
      a: 'No, your images never leave your device.',
    },
    {
      q: 'Can I convert photos to PDF on my iPhone?',
      a: 'Yes. Open this page in Safari, tap the box and choose Photo Library or Files; HEIC photos can be added as they are.',
    },
    {
      q: 'Is there a limit on the number of images?',
      a: 'There is no fixed limit. On a phone, 50 or so full-size photos at a time is comfortable.',
    },
  ],
  related: ['pdf-merge', 'heic-to-jpg', 'image-compressor', 'id-watermark', 'pdf-to-image', 'image-resizer'],
  priority: 90,
  updated: '2026-10-29',
});
