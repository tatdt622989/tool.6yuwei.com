import { defineTool } from '../types';

export default defineTool({
  slug: 'pdf-merge',
  name: 'Merge PDF',
  seoTitle: 'Merge PDF: Combine PDF Files Into One, Free and Without Uploading',
  description:
    'Merge PDF files online for free. Combine several PDFs into one and drag to set the order. Runs in your browser, so files are never uploaded. No sign-up.',
  category: 'pdf',
  icon: 'Merge',
  keywords: [
    'merge pdf',
    'combine pdf',
    'merge pdf files',
    'combine pdf files into one',
    'pdf merger',
    'merge pdf free',
    'merge pdf online',
    'join pdf files',
    'combine pdfs',
    'merge pdf without uploading',
    'merge pdf on iphone',
    'merge pdf no watermark',
    'how to combine pdf files',
  ],
  intro:
    'Combine several PDFs into a single file in the order you choose.',
  howTo: [
    'Choose your PDFs or drag them in; you can pick several at once and add more later.',
    'Drag the handle on the left or use the up and down arrows to set the order; files are combined from top to bottom.',
    'Change the file name if you like, then click “Merge and download”.',
  ],
  sections: [
    {
      heading: 'What the merged PDF keeps',
      body: [
        'Pages are copied as they are: text stays selectable and searchable, and images are not recompressed, so quality does not drop and the output is roughly the sum of the input sizes. Pages of different sizes and orientations each keep their own.',
        'Bookmarks (the outline) are not carried over, fillable form fields may no longer be editable, and digital signatures become invalid. If a signature has to stay valid, send the original signed file separately.',
      ],
    },
    {
      heading: 'Common uses',
      body: [
        'Job portals, college and scholarship applications, insurance claims and many government websites accept only one PDF per upload, so save your résumé, cover letter, transcripts and certificates as PDFs and merge them in the required order.',
        'If the merged file is over an upload limit, it usually contains high-resolution scans: convert those pages with PDF to JPG at a lower resolution and rebuild them with JPG to PDF, or use Split PDF to remove pages you don’t need.',
      ],
    },
    {
      heading: 'Why some PDFs can’t be merged',
      body: [
        'A PDF with an open password or a permissions password (restricting printing, copying or editing) is encrypted. This tool doesn’t handle passwords, so it flags the file and skips it.',
        'Open the file in your usual reader (entering the password if needed), choose Print and select “Save as PDF” on a Mac or “Microsoft Print to PDF” on Windows, then add the new, unencrypted copy. If a file shows “can’t be read”, the download may be incomplete or the file may not really be a PDF despite its .pdf extension.',
      ],
    },
  ],
  faq: [
    {
      q: 'Are my PDFs uploaded anywhere?',
      a: 'No. The files are never sent to a server.',
    },
    {
      q: 'How many PDFs can I merge at once?',
      a: 'There is no limit on the number of files or merges; the practical limit is your device’s memory. On a phone, merge in batches if the files add up to several hundred MB.',
    },
    {
      q: 'Can I merge PDFs on an iPhone or Android phone?',
      a: 'Yes. Open this page in Safari or Chrome and choose PDFs from Files or your downloads.',
    },
    {
      q: 'Does merging reduce quality or add a watermark?',
      a: 'No. Pages are copied directly, and no watermark is added.',
    },
    {
      q: 'Can I merge only certain pages?',
      a: 'Yes, in two steps: use Split PDF to extract the pages you need, then merge the extracted files here.',
    },
    {
      q: 'How do I merge PDFs on a Mac without software?',
      a: 'Preview can do it by dragging thumbnails between documents, but it is fiddly with many files.',
    },
  ],
  related: ['pdf-split', 'image-to-pdf', 'pdf-to-image', 'image-compressor'],
  priority: 92,
  updated: '2026-10-29',
});
