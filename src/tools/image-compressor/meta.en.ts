import { defineTool } from '../types';

export default defineTool({
  slug: 'image-compressor',
  name: 'Image Compressor',
  seoTitle: 'Image Compressor: Compress JPG, PNG and WebP Online in Bulk',
  description:
    'Free image compressor that shrinks JPG, PNG and WebP files without visible quality loss. Batch compress, cap the width and convert to WebP. No uploads.',
  category: 'image',
  icon: 'Minimize2',
  keywords: [
    'image compressor',
    'compress image',
    'compress jpeg',
    'compress png',
    'reduce image size',
    'reduce file size of photo',
    'compress image to 100kb',
    'compress image to 1mb',
    'bulk image compressor',
    'image optimizer',
    'compress images for website',
    'compress photo for email',
    'compress image without losing quality',
  ],
  intro: 'Shrink photos and screenshots in seconds.',
  howTo: [
    'Click the dashed box, drop images onto it, or press Ctrl/Cmd + V to paste. You can add many at once.',
    'Adjust “Quality”; 70–85 keeps photos looking the same while cutting the size dramatically.',
    'Optionally pick an “Output format” (WebP is usually smallest) and a “Max width (px)” for large photos.',
    'Click “Download” or “Download all”.',
  ],
  sections: [
    {
      heading: 'How image compression works',
      body: [
        'JPG and WebP are lossy. Between quality 70 and 85, most photos look identical on screen while the file shrinks by 50–80%; below 60 you start to see blocky artifacts and color banding.',
        'PNG is lossless, so the quality slider can’t make it smaller. Reduce its dimensions, or convert photo-like PNGs to JPG or WebP.',
      ],
    },
    {
      heading: 'Resize first: the biggest saving is pixel count',
      body: [
        'Halving the width removes three quarters of the pixels. Common targets: 1200–1600 px for blog and article images, 1080 px for Instagram, 1920 px for full-screen hero images, and 800–1200 px for email attachments.',
      ],
    },
    {
      heading: 'Typical file size limits',
      body: [
        'Job application portals and government forms often ask for images under 1 MB or even 200 KB; Gmail and Outlook limit attachments to 20–25 MB for the whole message; WordPress hosts commonly default to a 2–8 MB upload limit.',
        'For your own website, smaller images improve Largest Contentful Paint (LCP). Aim for under 200 KB for most content images and use WebP where you can.',
      ],
    },
    {
      heading: 'Your photos stay on your device',
      body: [
        'Personal photos, ID scans and unreleased work never leave your computer or phone.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I compress an image to under 100 KB?',
      a: 'Set a max width such as 1000 px, then lower the quality until the size fits. Most photos fit under 100 KB at 1000 px wide and quality 70.',
    },
    {
      q: 'Will compressing reduce image quality?',
      a: 'At quality 70–85 the difference is very hard to see on screen. Text-heavy screenshots show artifacts sooner, so keep those as PNG or use a higher quality.',
    },
    {
      q: 'Why does it say “Original kept”?',
      a: 'If re-encoding would make a file bigger, the tool keeps your original instead.',
    },
    {
      q: 'Does compression remove EXIF data?',
      a: 'Yes. GPS location, camera model and other EXIF metadata are not carried over.',
    },
    {
      q: 'Is there a limit on how many images I can compress?',
      a: 'No fixed limit. Very large batches simply take a little longer.',
    },
  ],
  related: ['image-resizer', 'image-converter', 'heic-to-jpg', 'id-watermark', 'image-crop', 'image-to-pdf', 'image-to-base64'],
  priority: 80,
  updated: '2026-10-29',
});
