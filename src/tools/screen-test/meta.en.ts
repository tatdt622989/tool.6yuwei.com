import { defineTool } from '../types';

export default defineTool({
  slug: 'screen-test',
  name: 'Dead Pixel Test',
  seoTitle: 'Dead Pixel Test: Check Your Screen for Stuck Pixels and Bleed',
  description:
    'Free full-screen dead pixel test for monitors, laptops, TVs and phones. Cycle solid colors to find dead or stuck pixels, then check backlight bleed and banding.',
  category: 'test',
  icon: 'Monitor',
  keywords: [
    'dead pixel test',
    'dead pixel checker',
    'stuck pixel test',
    'screen test',
    'monitor test',
    'pixel test',
    'backlight bleed test',
    'monitor uniformity test',
    'screen color test',
    'lcd test',
    'oled screen test',
    'gradient banding test',
    'new monitor test',
    'phone screen test',
  ],
  intro: 'Fill your screen with pure colors to spot dead, stuck and hot pixels in seconds, then use the gradient and uniformity patterns to check banding and backlight bleed.',
  howTo: [
    'Clean the screen with a dry microfiber cloth so dust isn’t mistaken for a dead pixel.',
    'Choose “Dead pixel test” and press “Start full screen”, or tap a color swatch to start from that color.',
    'Click or press → for the next color and ← to go back; check the whole screen, including the corners, on each color.',
    'Press Esc to exit. For bleed and clouding, run “Uniformity and backlight bleed” in a dark room with brightness turned up.',
  ],
  sections: [
    {
      heading: 'Dead, stuck and hot pixels',
      body: [
        'A dead pixel never lights up and shows as a black dot on the white screen. A stuck pixel has one or two subpixels permanently on and shows as a red, green or blue dot on the black or gray screens. A hot pixel is fully stuck on and shows as a white dot on black.',
      ],
    },
    {
      heading: 'Dead pixel policies and returns',
      body: [
        'Most monitor makers follow the ISO 9241-307 pixel classes and only replace a panel once a certain number of bright or dark pixels is reached. Some brands, such as Dell with its Premium Panel Guarantee, replace even a single bright pixel during the warranty.',
        'Test as soon as the screen arrives: retailers such as Amazon, Best Buy and Costco accept returns within their return window regardless of the manufacturer’s pixel policy. Photograph the defect on the color where it shows most.',
      ],
    },
    {
      heading: 'Backlight bleed, IPS glow and uniformity',
      body: [
        'Backlight bleed shows up as bright patches around the edges of a black screen and stays put when you move your head; IPS glow is a silvery sheen that changes with viewing angle.',
        'The gray patterns reveal clouding (mura) and the dirty screen effect common on large TVs. OLED screens have no backlight, so use the 10% and 25% gray patterns to look for banding and burn-in.',
      ],
    },
    {
      heading: 'Gradients and color banding',
      body: [
        'Clear steps in a black-to-white gradient usually mean a 6-bit panel with dithering, an aggressive picture mode, or a cable running at reduced color depth. If the darkest of the 32 grayscale steps merge, your black level or gamma setting is crushing shadow detail.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is it a dead pixel or just dust?',
      a: 'Dust moves or disappears when you wipe the screen and often looks blurry. A dead or stuck pixel is a sharp dot that stays in exactly the same place on every color.',
    },
    {
      q: 'Can a stuck pixel fix itself?',
      a: 'Sometimes, after hours of use, after flashing colors, or after gently massaging the spot through a cloth with the screen off. A pixel that is black on every color is more likely dead and permanent.',
    },
    {
      q: 'Can I test a phone or tablet screen?',
      a: 'Yes. iPhone Safari doesn’t allow web pages to go full screen, so the colors fill the window instead; add the page to your Home Screen or turn the phone sideways to hide most of the toolbars.',
    },
    {
      q: 'Does this test work on a TV?',
      a: 'Yes. Open the page in the TV’s browser, or cast a laptop browser window to the TV. On a mirrored screen, scaling can soften single pixels, so look closely.',
    },
  ],
  related: ['keyboard-tester', 'webcam-test', 'mic-test', 'led-marquee', 'image-resizer'],
  priority: 60,
  updated: '2026-10-29',
});
