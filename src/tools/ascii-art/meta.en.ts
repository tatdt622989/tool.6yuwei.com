import { defineTool } from '../types';

export default defineTool({
  slug: 'ascii-art',
  name: 'Image to ASCII Art Converter',
  seoTitle: 'Image to ASCII Art Converter: Photo to Text Art Generator',
  description:
    'Turn a photo into ASCII art in your browser. Pick classic ASCII, blocks or braille, tune width, contrast and dithering, then copy the text or save TXT or PNG.',
  category: 'image',
  icon: 'ScanText',
  keywords: [
    'image to ascii',
    'ascii art generator',
    'photo to ascii art',
    'photo to text art',
    'image to text art',
    'picture to ascii',
    'ascii art converter',
    'braille art generator',
  ],
  intro: 'Choose a picture and get text art made of characters in an instant.',
  howTo: [
    'Click the dashed box, drop an image onto it, or paste a screenshot with Ctrl/Cmd + V.',
    'Set the size with “Width” or the “Phone message”, “Chat post” and “Big poster” buttons, then pick a “Character set”.',
    'Fine-tune “Brightness”, “Contrast” and “Dithering”, and set “Background” to match where you will paste the art.',
    'Press “Copy text”, or save it with “Download .txt”, “Download PNG” or “Copy as HTML”.',
  ],
  sections: [
    {
      heading: 'Pictures that convert well',
      body: [
        'Large subjects on a plain background with clear contrast work best: silhouettes, logos, pets and close-up portraits.',
        'More width means more detail: about 30 to 40 columns for a phone message, 80 or more for faces, and up to 200 for posters or prints.',
      ],
    },
    {
      heading: 'Why ASCII art looks broken in some apps',
      body: [
        'ASCII art only lines up in a monospace font: plain-text editors, terminals and code blocks wrapped in triple backticks (```) on Discord, Slack and GitHub.',
        'Most chat apps and social posts use proportional fonts, so the columns drift apart. Switch to the braille set and a smaller width, or send the PNG.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is the difference between ASCII art and text art?',
      a: 'Strict ASCII art uses only the 95 printable ASCII characters; text art also uses Unicode characters such as blocks, braille dots and Chinese characters. “Classic ASCII” and “Simple” stay within ASCII.',
    },
    {
      q: 'Can I keep the colors when I paste?',
      a: '“Copy text” only copies the characters. Use “Copy as HTML” for editors and email apps, or “Download PNG”.',
    },
    {
      q: 'Why is braille art the most detailed?',
      a: 'Each braille character holds 2 × 4 dots that can be on or off independently, so it gives the finest detail per column.',
    },
    {
      q: 'Can I use my own characters?',
      a: 'Yes. Choose “Custom” and type them, for example 01 for a matrix look. Do not mix full-width and half-width characters, or the lines will not line up.',
    },
    {
      q: 'Is my photo uploaded?',
      a: 'No. The picture is neither uploaded nor saved.',
    },
  ],
  related: ['fancy-text', 'image-crop', 'image-resizer', 'image-compressor', 'qr-code-generator'],
  priority: 50,
  updated: '2026-11-04',
});
