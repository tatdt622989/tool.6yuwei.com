import { defineTool } from '../types';

export default defineTool({
  slug: 'image-crop',
  name: 'Crop Image',
  seoTitle: 'Crop Image Online: Free Photo Cropper with 1:1, 4:5 and 16:9',
  description:
    'Crop images online for free. Drag the crop box, lock 1:1, 4:3, 3:2, 16:9, 9:16 or Instagram 4:5, rotate and flip, then save as JPG, PNG or WebP. No uploads.',
  category: 'image',
  icon: 'Crop',
  keywords: [
    'crop image',
    'crop image online',
    'image cropper',
    'photo cropper',
    'crop photo',
    'crop picture',
    'crop image to square',
    'crop image 16:9',
    'crop photo for instagram 4:5',
    'crop png',
    'crop jpg',
    'rotate image',
    'flip image',
  ],
  intro:
    'Drag a crop box over the part of the photo you want, snap it to common ratios for Instagram, YouTube or prints, and rotate or flip as needed.',
  howTo: [
    'Click the dashed box to choose an image, drop one onto it, or press Ctrl/Cmd + V to paste a screenshot.',
    'Under “Aspect ratio”, pick Free, 1:1, 4:3, 3:2, 16:9, 9:16 or 4:5 Instagram.',
    'Drag inside the box to move it and drag the handles to resize; arrow keys nudge it.',
    'Rotate or flip if needed, choose an “Output format”, then click “Crop and download”.',
  ],
  sections: [
    {
      heading: 'Which aspect ratio should I use?',
      body: [
        '1:1 suits profile pictures and Instagram grid posts, and 4:5 (1080 × 1350) is Instagram’s tallest feed format. 16:9 fits YouTube thumbnails, slides and link images; 9:16 is for Stories, Reels, TikTok and phone wallpapers.',
        '3:2 matches most DSLR and mirrorless sensors and the standard 4 × 6 inch print, so crop to 3:2 before ordering prints. 4:3 is the native shape of most phone cameras.',
      ],
    },
    {
      heading: 'Cropping vs resizing',
      body: [
        'Cropping cuts away part of the picture and keeps the remaining pixels as they were; resizing changes how many pixels the whole picture has. For an exact size like 1080 × 1080, crop to 1:1 here, then scale it down with the image resizer.',
        'Instagram recommends images at least 1080 pixels wide.',
      ],
    },
    {
      heading: 'Rotating, flipping and output quality',
      body: [
        'Rotating 90° at a time loses no quality, and Flip horizontal fixes front-camera selfies that show text backwards.',
        'PNG output is lossless and keeps transparency; for JPG and WebP, quality 90 or above is visually lossless.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I crop an image to a square?',
      a: 'Select the 1:1 aspect ratio, drag the box over the part you want to keep, and click “Crop and download”.',
    },
    {
      q: 'Can I crop HEIC photos from my iPhone?',
      a: 'Yes. Choose the HEIC photo as it is.',
    },
    {
      q: 'Will the cropped image keep its EXIF data?',
      a: 'No. Location, camera and date metadata are removed.',
    },
    {
      q: 'Is my image uploaded anywhere?',
      a: 'No. The image never leaves your device.',
    },
  ],
  related: ['image-resizer', 'image-compressor', 'image-converter', 'bead-pattern', 'heic-to-jpg', 'image-to-pdf'],
  priority: 78,
  updated: '2026-10-29',
});
