import { defineTool } from '../types';

export default defineTool({
  slug: 'shredder-simulator',
  name: 'Shredder Simulator',
  seoTitle: 'Industrial Shredder Simulator: Watermelon, Tire, Bowling Ball vs Shredder',
  description:
    'Drop a watermelon, a basketball, a keyboard, a hard drive, a tire, a bowling ball or a steel bar into a 3D twin-shaft industrial shredder and watch it get torn apart. See the motor load, and what happens when it overloads. Free, no sign-up.',
  category: 'party',
  icon: 'Cog',
  keywords: ['shredder simulator', 'industrial shredder', 'industrial shredder vs', 'twin shaft shredder', 'shredding machine', 'shredder vs bowling ball', 'shredder vs watermelon', 'shredder vs tire', 'shredder vs steel', 'shredding a keyboard', 'shredding a hard drive', 'satisfying shredding', 'physics simulator'],
  intro: 'Drop it in, start the motor, and see if it survives.',
  howTo: [
    'Pick something from the tiles below the picture.',
    'Press “Start”; the display shows the motor load and the time. Press again to pause.',
    'Past 100 % load the machine stops, reverses and tries again; after 3 tries it gives up, and a note below explains why.',
    'Turn on “Slow motion”, switch the camera with the button at the top left, or drag the picture.',
    'Choose “Versus” to drop two things in side by side, or “Dare a friend” for a picture and link that keep the answer hidden.',
  ],
  sections: [
    {
      heading: 'How does a twin-shaft shredder work?',
      body: [
        'Two parallel shafts stacked with hooked cutter discs turn toward each other: the hooks grab whatever lands on them and pull it down, and the disc edges shear it into strips about as wide as a disc.',
        'The shafts turn slowly, often only 20 to 30 times a minute, but with enormous force. Recycling plants use them for wood, pallets, plastic, tires, appliance housings and hard drives.',
      ],
    },
    {
      heading: 'Why does it stop and run backwards?',
      body: [
        'When the hooks bite into something too hard or too springy, the motor overloads. The controller stops the shafts, runs them backwards to let go, then tries again; biting from a different spot is often enough.',
        'If it still cannot get through after a few tries, the machine stops and raises an alarm so the motor and shafts are not damaged. This simulator gives up after 3 tries.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can an industrial shredder shred a bowling ball?',
      a: 'It depends on the machine. A bowling ball is round, hard and much bigger than the gap between the hooks, so a mid-size shredder cannot grip it; large shredders with heavier cutters can crack one.',
    },
    {
      q: 'What must never go into a shredder?',
      a: 'Lithium batteries and phones or tablets with a battery inside catch fire when punctured, and aerosol cans and gas canisters can explode when torn open. Take them out first and bring them to a proper recycling point.',
    },
    {
      q: 'Is this the same as a paper shredder or a wood chipper?',
      a: 'No. A paper shredder cuts paper into strips with thin blades and a wood chipper slices branches with a fast spinning knife; a twin-shaft shredder turns slowly with a lot of force and tears big things apart.',
    },
    {
      q: 'Why can’t I hear anything?',
      a: 'Browsers only play sound after you tap or click something. Check the speaker button at the top right and your phone’s silent switch.',
    },
  ],
  related: ['crush-simulator', 'vacuum-chamber', 'earthquake-simulator'],
  priority: 40,
  updated: '2026-12-09',
});
