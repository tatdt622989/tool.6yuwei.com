import { defineTool } from '../types';

export default defineTool({
  slug: 'image-to-base64',
  name: 'Image to Base64 Converter',
  seoTitle: 'Image to Base64 Converter: Get a Data URI, CSS or HTML img Tag',
  description:
    'Convert PNG, JPG, SVG, WebP or GIF images to Base64 online. Get a data URI, raw Base64, a CSS background-image rule or an HTML img tag. Runs in your browser.',
  category: 'image',
  icon: 'FileCode',
  keywords: [
    'image to base64',
    'image to base64 converter',
    'convert image to base64',
    'png to base64',
    'jpg to base64',
    'svg to base64',
    'base64 image encoder',
    'image to data uri',
    'data uri generator',
    'base64 encode image online',
    'css background image base64',
    'img src base64',
  ],
  intro: 'Turn an image into a Base64 string you can paste straight into HTML, CSS, JSON or an email template.',
  howTo: [
    'Choose or drop an image, or press Ctrl/Cmd + V to paste a screenshot.',
    'Under “Output format”, pick Data URI, Base64 only, CSS background or HTML img.',
    'Click “Copy result”, or “Download .txt” to save it as a text file.',
  ],
  sections: [
    {
      heading: 'What are Base64 and data URIs?',
      body: [
        'Base64 writes binary data as plain text. It is an encoding, not encryption: anyone can turn it back into the image.',
        'A data URI puts a header such as data:image/png;base64, in front of the Base64 text. Browsers treat it as a complete image, so you can use it anywhere an image URL is accepted, such as an img src or a CSS url().',
      ],
    },
    {
      heading: 'When to inline images as Base64, and when not to',
      body: [
        'Good fits: a few tiny icons, a single self-contained HTML file, and sending an image inside a JSON API request. As a rule of thumb, inline only files under about 10 KB.',
        'Poor fits: photos and anything reused across pages. Base64 makes your HTML or CSS heavier, delays first render and prevents the image from being cached on its own, so a normal compressed image file is usually faster.',
      ],
    },
    {
      heading: 'Which output format should you use?',
      body: [
        '“Data URI” is the complete string for an img src. “Base64 only” drops the data: header, which most APIs expect when the MIME type is sent separately. “CSS background” writes a background-image declaration, and “HTML img” builds a full tag with the real width and height, which prevents layout shift.',
      ],
    },
    {
      heading: 'Base64 images in email',
      body: [
        'Many email clients, including Gmail and several versions of Outlook, strip or refuse to display data URI images. For newsletters, let your email platform host the images, or attach the image and reference it with a Content-ID (cid:).',
      ],
    },
  ],
  faq: [
    {
      q: 'Why is the Base64 output bigger than my image?',
      a: 'Base64 uses 4 characters to store every 3 bytes, so the text is about 33% larger. Gzip or Brotli on your server narrows the gap in transfer, but it is still bigger than the original file.',
    },
    {
      q: 'How do I use a Base64 image in HTML?',
      a: 'Put the full data URI in the src attribute: <img src="data:image/png;base64,…" alt="…">.',
    },
    {
      q: 'Can I convert SVG to Base64?',
      a: 'Yes. The output starts with data:image/svg+xml;base64,. A URL-encoded SVG data URI is often shorter, but Base64 is the most compatible option.',
    },
    {
      q: 'Is there a file size limit?',
      a: 'There is no hard limit, but files over a few megabytes can make text editors and web pages sluggish, so compress or resize large images first.',
    },
    {
      q: 'Are my images uploaded?',
      a: 'No. Neither the image nor the Base64 text is sent over the network.',
    },
  ],
  related: ['base64', 'image-compressor', 'image-converter', 'image-resizer', 'url-encoder', 'html-entities'],
  priority: 55,
  updated: '2026-10-29',
});
