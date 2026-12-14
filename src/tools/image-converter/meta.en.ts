import { defineTool } from '../types';

export default defineTool({
  slug: 'image-converter',
  name: 'Image Converter',
  seoTitle: 'Image Converter: PNG to JPG, WebP to JPG, JPG to WebP Online',
  description:
    'Free online image converter. Change PNG to JPG, WebP to JPG or PNG, JPG to WebP, and to AVIF where your browser supports it. Batch convert with no uploads.',
  category: 'image',
  icon: 'RefreshCw',
  keywords: [
    'image converter',
    'png to jpg',
    'webp to jpg',
    'jpg to png',
    'webp to png',
    'jpg to webp',
    'png to webp',
    'convert image to jpg',
    'image to avif',
    'batch image converter',
    'free image converter online',
    'convert webp to jpg without uploading',
  ],
  intro:
    'Convert images to JPG, PNG, WebP or AVIF, several at a time; your photos are never uploaded.',
  howTo: [
    'Click the dashed box, drop images on it or paste with Ctrl/Cmd + V; several at once is fine.',
    'Under “Convert to”, pick JPG, PNG, WebP or AVIF.',
    'For JPG, WebP and AVIF, adjust “Quality”; for JPG, transparent areas get the “Background for transparent areas” color.',
  ],
  sections: [
    {
      heading: 'JPG, PNG, WebP and AVIF compared',
      body: [
        'JPG keeps files small and opens everywhere, but has no transparency, and every re-save loses a little quality. PNG is lossless with transparency, ideal for screenshots, logos and diagrams, but photos saved as PNG are very large.',
        'WebP supports lossy, lossless and transparency, and is typically 25–35% smaller than a JPG of similar quality. AVIF usually compresses even better, but some older photo viewers, editors and upload forms still can’t open it.',
      ],
    },
    {
      heading: 'Why convert WebP to JPG?',
      body: [
        'Older Microsoft Office, some print shops and photo labs, application portals and many upload forms only accept JPG or PNG. When a site says “unsupported file type”, convert to JPG.',
        'The other way, converting JPG or PNG to WebP speeds up your pages and improves Largest Contentful Paint, one of Google’s Core Web Vitals.',
      ],
    },
    {
      heading: 'Which format should you choose?',
      body: [
        'JPG for photos that must work everywhere; PNG for transparency or sharp text; WebP for your own website or blog; AVIF for the smallest files when your audience uses modern browsers.',
        'Quality 80–90 is a good default for JPG and WebP; below about 70, blocky artifacts appear.',
      ],
    },
    {
      heading: 'Converting doesn’t restore lost quality',
      body: [
        'Turning a compressed JPG into a PNG won’t bring back detail; it just stores the same pixels in a bigger file.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I convert WebP to JPG?',
      a: 'Drop the .webp file onto the box, keep “Convert to” on JPG and click “Download”.',
    },
    {
      q: 'Why is my PNG file bigger than the JPG?',
      a: 'PNG is lossless and stores every pixel exactly, so a photo saved as PNG can be five to ten times larger than a JPG.',
    },
    {
      q: 'Will converting PNG to JPG remove the transparent background?',
      a: 'Yes. Transparent pixels are filled with the background color you choose (white by default); keep PNG or WebP if you need transparency.',
    },
    {
      q: 'Why don’t I see the AVIF option?',
      a: 'It only appears when your browser can encode AVIF; recent Chrome and Edge can.',
    },
    {
      q: 'Can I convert HEIC photos from my iPhone here?',
      a: 'Yes. Add HEIC or HEIF photos as they are and convert them to JPG, PNG or WebP in Chrome, Edge, Firefox or Safari.',
    },
  ],
  related: ['heic-to-jpg', 'image-compressor', 'image-resizer', 'ascii-art', 'image-to-pdf', 'image-to-base64', 'color-converter'],
  priority: 70,
  updated: '2026-10-29',
});
