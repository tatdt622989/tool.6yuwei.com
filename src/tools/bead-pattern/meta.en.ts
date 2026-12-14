import { defineTool } from '../types';

export default defineTool({
  slug: 'bead-pattern',
  name: 'Bead Pattern Maker',
  seoTitle: 'Bead Pattern Maker: Turn a Photo into a Perler-Style Pattern',
  description:
    'Free bead pattern generator: turn any photo into a fuse bead pattern for Perler, Hama or Artkal style beads, with bead counts per color and pegboards needed.',
  category: 'image',
  icon: 'Grid3x3',
  keywords: [
    'perler bead pattern maker',
    'bead pattern generator',
    'photo to bead pattern',
    'fuse bead pattern',
    'perler bead pattern generator',
    'picture to perler beads',
    'hama bead pattern maker',
    'pixel art bead pattern',
    'melty bead pattern',
    'bead pattern from photo',
  ],
  intro:
    'Upload a photo or picture and get a printable fuse bead pattern that counts how many beads and pegboards you need.',
  howTo: [
    'Choose a photo, drag a file onto the box, or paste with Ctrl/Cmd + V.',
    'Under “Width (beads)”, choose 29, 58 or 87, or type your own number; the height follows the picture.',
    'Choose a “Palette” and a color limit. Tick “Dithering” for photos and “Leave transparent and white background empty” to skip the backdrop.',
    'To fix a bead, pick a color or the eraser under “Edit colors” and tap the pattern.',
    'Press “Download PNG” or “Print”.',
  ],
  sections: [
    {
      heading: 'Choosing a pattern size',
      body: [
        'Large square pegboards are commonly 29 × 29 pegs: a width of 29 fills 1 board, 58 fills 4 and 87 fills 9. Standard fuse beads are about 5 mm, so 29 beads come out at roughly 14.5 cm (5.7 in) and 58 beads at about 29 cm (11.4 in).',
        'Cartoons, logos and lettering look good at 29 across; faces and landscapes usually need 58 or more. The red lines show where each pegboard ends, so a big piece can be built one board at a time.',
      ],
    },
    {
      heading: 'How many beads to buy',
      body: [
        'The shopping list shows how many beads of each color you need, plus the total; have a few extra of the main colors. If the list is long, lower the color limit for fewer colors and a cleaner pattern.',
      ],
    },
    {
      heading: 'Ironing tips',
      body: [
        'Cover the design with ironing or parchment paper, use a medium setting with the steam off and keep the iron moving in small circles. Stop when the beads have just melted together; ironing too long closes the holes and can warp the piece.',
        'A light press on the other side makes it stronger. Set a heavy book on it while warm and let it cool so it stays flat. When kids are making beads, an adult should handle the iron.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is this bead pattern maker free, and is my photo uploaded?',
      a: 'It is free, and your picture is never uploaded to a server.',
    },
    {
      q: 'Do the colors match Perler, Hama or Artkal color codes?',
      a: 'No. The palette uses approximate, generic bead colors, and shades vary by brand and even between batches, so compare with real beads or the brand’s color chart before you buy.',
    },
    {
      q: 'How many beads fit on one pegboard?',
      a: 'A large 29 × 29 pegboard holds 841 beads. If your board is a different size, enter it under “Pegboard size (pegs per side)”.',
    },
    {
      q: 'Why does my photo pattern look noisy?',
      a: 'Crop the photo so the subject fills the frame, use a larger width and a lower color limit, and leave dithering off for cartoons.',
    },
    {
      q: 'How do I print the pattern?',
      a: 'Press “Print” to print only the stats, the pattern and the shopping list. On a black-and-white printer, tick “Show a symbol on each bead”.',
    },
  ],
  related: ['image-crop', 'image-resizer', 'color-converter', 'heic-to-jpg', 'image-compressor'],
  priority: 50,
  updated: '2026-11-04',
});
