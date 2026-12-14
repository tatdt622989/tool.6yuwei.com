import { defineTool } from '../types';

export default defineTool({
  slug: 'qr-code-generator',
  name: 'QR Code Generator',
  seoTitle: 'QR Code Generator: Free, No Sign-Up, Never Expires (PNG and SVG)',
  description:
    'Free QR code generator for URLs, text, Wi-Fi, email, phone numbers and contact cards. Pick colors and size, then download PNG or SVG. Static codes never expire.',
  category: 'generator',
  icon: 'QrCode',
  keywords: [
    'qr code generator',
    'free qr code generator',
    'qr code generator free no sign up',
    'qr code generator no expiration',
    'create qr code',
    'make a qr code',
    'qr code for website link',
    'wifi qr code generator',
    'vcard qr code generator',
    'qr code business card',
    'qr code svg',
    'qr code png download',
    'static qr code generator',
    'custom color qr code',
  ],
  intro: 'Turn a link, Wi-Fi login or contact card into a QR code you can download as PNG or SVG.',
  howTo: [
    'Choose a type: URL, Text, Wi-Fi, Email, Phone or Contact.',
    'Fill in the fields. For an open Wi-Fi network, pick None (open network).',
    'Adjust Error correction, Quiet zone and colors if you need to.',
    'Press Download PNG or Download SVG.',
    'Scan the downloaded file with your phone camera once before you print or share it.',
  ],
  sections: [
    {
      heading: 'Wi-Fi and contact card QR codes',
      body: [
        'The built-in camera on iPhone and most Android phones offers to join the network as soon as it reads a Wi-Fi code.',
        'Contact mode creates a vCard 3.0; scanning it opens an “Add contact” screen. Every field makes the pattern denser, so on a business card keep only what people need.',
      ],
    },
    {
      heading: 'Choosing error correction',
      body: [
        'Level L recovers about 7% damage, M about 15%, Q about 25% and H about 30%. Higher levels make the pattern denser but never change what the code contains.',
        'M is the default and suits screens and clean print. Use Q or H for outdoor signs, scuffed stickers or a logo over the center; L keeps long content easier to scan.',
      ],
    },
    {
      heading: 'Print size, quiet zone and colors',
      body: [
        'Keep a blank margin of at least 4 modules on every side, called the quiet zone. Plan on a scanning distance of about 10 times the code’s width: a sign scanned from 10 feet away needs a code about 1 foot wide.',
        'Keep a dark foreground on a light background; light modules on a dark background confuse many scanners. Send the SVG to your printer; PNG is fine for websites and slides.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is this QR code generator really free?',
      a: 'Yes. There is no sign-up, no watermark and no limit on how many codes you make.',
    },
    {
      q: 'Do the QR codes expire?',
      a: 'No. These are static codes with your content encoded directly in the image, so they work as long as the link or information is still valid.',
    },
    {
      q: 'Can I change the link after printing?',
      a: 'Not with a static code; generate a new one. Changing the destination later requires a dynamic QR code service, usually for a monthly fee, or a redirect on your own website.',
    },
    {
      q: 'Why won’t my QR code scan?',
      a: 'The usual causes are low contrast or inverted colors, a code printed too small, a missing quiet zone, or too much content. Switch back to black on white, print it larger or shorten the URL.',
    },
    {
      q: 'Can I use a QR code commercially?',
      a: 'Yes. “QR Code” is a registered trademark of DENSO WAVE, but the technology is an open ISO/IEC 18004 standard that anyone can use without a license fee.',
    },
    {
      q: 'Is my Wi-Fi password sent anywhere?',
      a: 'No. URLs, passwords and contact details never leave your device.',
    },
  ],
  related: ['password-generator', 'random-number', 'word-counter', 'birthday-candles', 'led-marquee'],
  priority: 80,
  updated: '2026-10-29',
});
