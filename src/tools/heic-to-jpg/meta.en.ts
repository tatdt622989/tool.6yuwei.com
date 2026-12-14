import { defineTool } from '../types';

export default defineTool({
  slug: 'heic-to-jpg',
  name: 'HEIC to JPG Converter',
  seoTitle: 'HEIC to JPG Converter: Convert iPhone Photos in Bulk, No Upload',
  description:
    'Free HEIC to JPG converter. Batch convert iPhone HEIC and HEIF photos to JPG or PNG, set the quality and download a ZIP. Works on Windows, with no upload.',
  category: 'image',
  icon: 'Smartphone',
  keywords: [
    'heic to jpg',
    'heic to jpg converter',
    'convert heic to jpg',
    'heic converter',
    'heic to png',
    'heif to jpg',
    'iphone photo to jpg',
    'convert iphone photos to jpg',
    'open heic on windows',
    'heic to jpg windows',
    'batch convert heic to jpg',
    'heic to jpg without uploading',
    'what is a heic file',
  ],
  intro:
    'Convert iPhone HEIC photos to JPG or PNG in bulk so they open on Windows, in older software and in any upload form.',
  howTo: [
    'Choose or drag in HEIC photos. You can add many at once, with .heic or .heif extensions.',
    'Pick JPG for most photos: smaller files that open everywhere.',
    'For JPG, a quality of 85–92 is recommended.',
    'Click “Download” for one, or “Download all (ZIP)” for everything.',
  ],
  sections: [
    {
      heading: 'What is a HEIC file?',
      body: [
        'HEIC is the photo format iPhones use by default since iOS 11. A HEIC file is roughly half the size of a JPG of the same quality.',
        'Macs and iPhones open it natively, but many Windows PCs, older software and upload forms accept only JPG or PNG, so you need to convert first.',
      ],
    },
    {
      heading: 'Make your iPhone shoot JPG',
      body: [
        'Open Settings > Camera > Formats and choose “Most Compatible”. New photos are saved as JPG at roughly double the file size; photos you already took stay HEIC.',
        'Under Settings > Photos > Transfer to Mac or PC, “Automatic” converts photos to JPG when you import them over a USB cable.',
      ],
    },
    {
      heading: 'How to open HEIC files on Windows',
      body: [
        'Windows 10 and 11 need “HEIF Image Extensions” (free) and “HEVC Video Extensions” (a small fee in most regions) from the Microsoft Store.',
        'Even then, Office, older editors and browser upload forms often can’t open HEIC, so converting to JPG is the simplest fix.',
      ],
    },
    {
      heading: 'JPG or PNG, and what quality?',
      body: [
        'JPG is right for photos: at quality 90 the result looks the same as the original. The JPG is usually larger than the HEIC, for example a 2 MB HEIC may become a 3–4 MB JPG. That is normal.',
        'PNG is lossless but three to five times bigger than JPG, so use it only for further editing.',
        'EXIF metadata such as the capture time, camera model and GPS location is not carried over to the converted file.',
      ],
    },
  ],
  faq: [
    {
      q: 'Are my photos uploaded when I convert HEIC to JPG?',
      a: 'No, your photos are never sent to a server.',
    },
    {
      q: 'Can I convert Live Photos?',
      a: 'Yes, you get the still image. The motion part is a separate MOV video file and isn’t inside the HEIC.',
    },
    {
      q: 'How many photos can I convert, and is it slow in Chrome?',
      a: 'There is no limit. Chrome, Edge and Firefox take a few seconds per 12-megapixel photo; on a phone, convert about 20 at a time.',
    },
  ],
  related: ['image-converter', 'image-compressor', 'image-resizer', 'id-watermark', 'image-to-pdf', 'image-crop'],
  priority: 88,
  updated: '2026-10-29',
});
