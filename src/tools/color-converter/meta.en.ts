import { defineTool } from '../types';

export default defineTool({
  slug: 'color-converter',
  name: 'Color Converter',
  seoTitle: 'Color Converter: HEX to RGB, HSL and OKLCH with Contrast Checker',
  description:
    'Free color converter. Paste a HEX, RGB, HSL or OKLCH code to convert it to every other format, then check its WCAG contrast ratio with white and black text.',
  category: 'dev',
  icon: 'Palette',
  keywords: [
    'color converter',
    'hex to rgb',
    'rgb to hex',
    'hex to hsl',
    'hsl to hex',
    'color code converter',
    'oklch converter',
    'hex to oklch',
    'color picker',
    'contrast checker',
    'wcag contrast ratio',
    'css color converter',
    'rgba to hex',
  ],
  intro:
    'Convert any CSS color between HEX, RGB, HSL and OKLCH, and see right away whether white or black text on it passes WCAG contrast.',
  howTo: [
    'Type or paste a color into “Enter any color code”, such as #2456e3, rgb(36, 86, 227), hsl(224, 77%, 52%) or oklch(0.53 0.21 265), or click the swatch to pick one.',
    'Check the contrast checker for the ratio and AA / AAA results with white and black text.',
  ],
  sections: [
    {
      heading: 'HEX, RGB, HSL and OKLCH explained',
      body: [
        'HEX (#2456e3) and RGB (rgb(36, 86, 227)) say the same thing: red, green and blue from 0 to 255, with HEX written in base 16. A fourth pair, as in #2456e380, adds transparency.',
        'HSL (hue, saturation, lightness) is easy to tweak by hand, but equal lightness doesn’t look equally bright: hsl(60, 100%, 50%) yellow looks far lighter than hsl(240, 100%, 50%) blue.',
        'OKLCH, supported in all major browsers since 2023, fixes that: colors with the same L look equally light, which makes it a good choice for palettes and design-system scales.',
      ],
    },
    {
      heading: 'WCAG color contrast requirements',
      body: [
        'WCAG 2.1 and 2.2 measure contrast from 1:1 to 21:1. Level AA, the target in most accessibility laws including the ADA Title II rule, Section 508 and the European Accessibility Act, needs 4.5:1 for normal text and 3:1 for large text; AAA needs 7:1 and 4.5:1.',
        'Large text means at least 18pt (24px) regular or 14pt (about 18.66px) bold. #767676 gray on white is 4.54:1 and passes AA; #777777 is 4.48:1 and fails.',
      ],
    },
    {
      heading: 'Writing colors in CSS',
      body: [
        'Modern CSS accepts space-separated color functions: rgb(36 86 227 / 50%), hsl(224 77% 52%) and oklch(0.53 0.21 265).',
        'When an OKLCH color falls outside sRGB, the browser clips it to the nearest color the screen can show.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I convert HEX to RGB?',
      a: 'Split the six digits into pairs and convert each from base 16: for #ff6347, ff = 255, 63 = 99 and 47 = 71, so it is rgb(255, 99, 71).',
    },
    {
      q: 'What contrast ratio do I need for accessibility?',
      a: 'For WCAG AA, normal text needs 4.5:1 and large text 3:1. User-interface components and icons need 3:1 against their surroundings.',
    },
    {
      q: 'Does it support transparent colors?',
      a: 'Yes: #RRGGBBAA, rgba() or the / alpha syntax. The contrast check uses the color as it would appear over a white background.',
    },
    {
      q: 'Can I enter color names like “tomato” or “navy”?',
      a: 'Not at the moment. Enter the color as HEX, rgb(), hsl() or oklch().',
    },
  ],
  related: ['image-converter', 'html-entities', 'markdown-preview', 'bead-pattern', 'json-formatter'],
  priority: 60,
  updated: '2026-10-29',
});
