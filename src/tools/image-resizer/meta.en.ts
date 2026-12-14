import { defineTool } from '../types';

export default defineTool({
  slug: 'image-resizer',
  name: 'Image Resizer',
  seoTitle: 'Image Resizer: Resize Photos in Pixels or Percent, in Bulk',
  description:
    'Free image resizer. Change dimensions in pixels or by percentage, keep the aspect ratio or crop to fit, with presets for Instagram, YouTube and passport photos.',
  category: 'image',
  icon: 'Scaling',
  keywords: [
    'image resizer',
    'resize image',
    'photo resizer',
    'resize image online',
    'change image size',
    'resize image to 1080x1080',
    'resize image for instagram',
    'youtube thumbnail size 1280x720',
    'resize photo for passport 600x600',
    'resize image by percentage',
    'bulk image resizer',
    'reduce image dimensions',
    'resize image without losing quality',
  ],
  intro: 'Resize one image or a whole batch to exact pixel dimensions or a percentage, with one-click sizes for Instagram, Stories, YouTube thumbnails and US passport photos.',
  howTo: [
    'Choose images, drop them in or press Ctrl/Cmd + V to paste; you can add several at once.',
    'Under “Resize by”, choose “Pixels” and enter a width or height; with “Lock aspect ratio” ticked, one side is enough.',
    'For an exact size, click one of the “Popular sizes” or enter both sides, then pick fill and crop, fit inside or stretch.',
    'To scale everything by the same amount, choose “Percentage”, then click “Download” or “Download all”.',
  ],
  sections: [
    {
      heading: 'Pixels, DPI and file size',
      body: [
        'On screen, an image’s size is set by its pixel dimensions, such as 1920 × 1080; the DPI value only matters for printing. To load faster or fit an upload limit, reduce the pixel dimensions rather than the DPI.',
        'Halving both sides leaves a quarter of the pixels and usually cuts the file size dramatically. Enlarging a small image can’t add detail; it only makes it softer.',
      ],
    },
    {
      heading: 'Fill and crop vs fit inside vs stretch',
      body: [
        '“Fill and crop” scales the photo until it covers the whole box and trims the overflow from the center, with no distortion and no bars, which is ideal for social posts, profile pictures and thumbnails. Check the preview if your subject is off-center.',
        '“Fit inside” keeps the whole picture and fills the leftover space with a padding color (or transparency for PNG and WebP). “Stretch” forces the exact size and distorts the photo if the proportions differ.',
      ],
    },
    {
      heading: 'Common image sizes for social media and documents',
      body: [
        'Instagram uses 1080 × 1080 for square posts, 1080 × 1350 for portrait (4:5) posts and 1080 × 1920 for Stories and Reels. Facebook and most link previews use 1200 × 630, X (Twitter) single images 1600 × 900 (16:9), and YouTube thumbnails 1280 × 720 under 2 MB.',
        'For a US passport photo submitted online, the State Department asks for a square image between 600 × 600 and 1200 × 1200 pixels; crop so the head takes up 50–69% of the height before resizing.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I resize an image without stretching it?',
      a: 'Keep “Lock aspect ratio” ticked and enter just the width or the height. For an exact box like 1080 × 1080, choose “Fill and crop” or “Fit inside” instead of “Stretch”.',
    },
    {
      q: 'Does resizing reduce image quality?',
      a: 'Shrinking keeps images sharp. Enlarging beyond the original size makes them look soft because no new detail can be created.',
    },
    {
      q: 'How do I resize a photo to 600 × 600 for a passport application?',
      a: 'Click “US passport photo” in Popular sizes, which sets 600 × 600 with “Fill and crop”. Make sure your head is centered first.',
    },
    {
      q: 'Can I resize many images at once?',
      a: 'Yes. The same settings apply to all of them, and “Download all” saves each with its new size in the name, such as photo-1080x1080.jpg.',
    },
    {
      q: 'Will resizing make the file smaller?',
      a: 'Usually yes, because there are fewer pixels. For an even smaller file, choose JPG or WebP and lower the quality.',
    },
    {
      q: 'Are my images uploaded?',
      a: 'No. Your photos are resized on your own device and never sent to a server.',
    },
  ],
  related: ['image-compressor', 'image-crop', 'image-converter', 'bead-pattern', 'heic-to-jpg', 'image-to-pdf', 'image-to-base64'],
  priority: 70,
  updated: '2026-10-29',
});
