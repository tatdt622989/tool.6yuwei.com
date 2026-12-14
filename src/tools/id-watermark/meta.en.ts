import { defineTool } from '../types';

export default defineTool({
  slug: 'id-watermark',
  name: 'ID Watermark',
  seoTitle: 'Watermark ID Card Online: Mark Copies “For Verification Only”',
  description:
    'Add a “for verification only” watermark to photos of your ID, driver’s license or passport, and black out part of the number. Runs in your browser, no upload.',
  category: 'image',
  icon: 'Stamp',
  keywords: [
    'watermark id card online',
    'add watermark to id copy',
    'add watermark to document photo',
    'for verification only watermark',
    'watermark driver license photo',
    'watermark passport copy',
    'protect id copy from identity theft',
    'black out id number in photo',
  ],
  intro:
    'Stamp “for [purpose] only” across a photo or scan of your ID so a leaked copy is harder to reuse.',
  howTo: [
    'Choose, drag in or paste ID photos or scans, up to 20 at once.',
    'Pick a watermark template and fill in “Recipient” and “Purpose”, such as “First City Bank” and “account opening”.',
    'Adjust the color, text size, angle and opacity. The style applies to every image.',
    'To hide a number, choose “Black box” or “Mosaic” under “Mask” and drag over it in the preview.',
    'Choose JPG or PNG and download, or use “Download all (ZIP)” for several images.',
  ],
  sections: [
    {
      heading: 'Why watermark a copy of your ID?',
      body: [
        'Once you send an ID copy, you no longer control how it is stored, and a clean copy is exactly what someone needs to open accounts in your name.',
        'Writing who it is for, what for and the date makes it harder to pass off elsewhere. A watermark has no special legal effect: it lowers the risk of misuse, it does not remove it.',
      ],
    },
    {
      heading: 'What to write, and where to put it',
      body: [
        'Be specific: recipient, purpose and date, for example “For rental application with Oak Street Apartments only – Nov 4, 2026”.',
        'Run the text diagonally across your name, photo and ID number, or it can simply be cropped off. Around 30–50% opacity keeps the details readable.',
        'Black out what the recipient does not need, but leave anything they must verify, or your copy may be rejected.',
      ],
    },
  ],
  faq: [
    {
      q: 'Are my ID photos uploaded?',
      a: 'No, your photos are never sent to a server. The downloaded file also carries no EXIF metadata from the original, such as the capture time and GPS location.',
    },
    {
      q: 'Will a bank or landlord accept a watermarked ID copy?',
      a: 'Usually, as long as your name, photo and ID number stay clearly readable. If someone insists on an unmarked copy, ask why or offer to show the original in person.',
    },
    {
      q: 'Can a watermark be edited out?',
      a: 'No watermark is impossible to remove, but a repeated pattern across the details is much harder to clean up than a corner stamp. Black boxes and mosaics are drawn into the pixels, not added as a layer someone could remove.',
    },
    {
      q: 'What is the difference between Black box and Mosaic?',
      a: 'Black box covers the area completely; Mosaic looks less harsh, but on a large area the outline can still show. Use Black box for numbers.',
    },
  ],
  related: ['image-crop', 'image-compressor', 'heic-to-jpg', 'image-to-pdf', 'image-resizer'],
  priority: 50,
  updated: '2026-11-04',
});
