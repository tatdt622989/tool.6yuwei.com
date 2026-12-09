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
    'Pick something from the tiles below the picture. It sits on top of the cutters.',
    'Press “Start”. The two shafts turn toward each other, hook it and pull it through. The display shows the motor load and the time; press again to pause.',
    'If the load goes past 100 %, the machine stops, reverses and tries again. After 3 tries it gives up and leaves the thing on top. A short note below explains what happened.',
    'For a better look, turn on “Slow motion”, switch the camera with the button at the top left, or drag the picture.',
    'Choose “Versus” to drop two things in side by side and see which one is harder to shred.',
    'Press “Dare a friend” for a picture and link that keep the answer hidden.',
  ],
  sections: [
    {
      heading: 'How does a twin-shaft shredder work?',
      body: [
        'An industrial twin-shaft shredder has two parallel shafts, each stacked with hooked cutter discs. The discs of one shaft sit between the discs of the other, and the shafts turn toward each other. The hooks grab whatever lands on them and pull it down, and the edges of the discs shear it, so it comes out in strips about as wide as a disc.',
        'The shafts turn slowly, often only 20 to 30 times a minute, but with enormous force. Recycling plants use them for wood, pallets, plastic, tires, appliance housings and hard drives. It is a different machine from an office paper shredder or a garden wood chipper.',
      ],
    },
    {
      heading: 'Why does it stop and run backwards?',
      body: [
        'When the hooks bite into something too hard or too springy, the motor needs more force than it can give: it overloads. The controller notices, stops the shafts, runs them backwards for a moment to let go, then tries again. Biting from a slightly different spot is often enough.',
        'If it still cannot get through after a few tries, the machine stops and raises an alarm, so the motor does not burn out and the shafts are not damaged. This simulator gives up after 3 tries; on a real machine the operator sets the number.',
      ],
    },
    {
      heading: 'Where do the load numbers come from?',
      body: [
        'The load on the display is the force the motor needs divided by the most it can give. It is estimated from how hard each material is to cut and how much of it is between the hooks at once: a watermelon or a foam block takes almost nothing, a die-cast car or a hard drive gets close to the limit, a tire goes over it on the first bite, and a steel bar goes far past it.',
        'The shaft speed, how fast things are pulled in and the size of the pieces follow common specs for mid-size twin-shaft shredders. Real numbers vary from machine to machine and material to material. Everything runs in your browser and nothing is uploaded.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can an industrial shredder shred a bowling ball?',
      a: 'It depends on the machine. A bowling ball is round, hard and much bigger than the gap between the hooks, so a mid-size shredder cannot grip it and just keeps knocking it around. Large shredders with heavier cutters can crack one.',
    },
    {
      q: 'Why does a shredder reverse by itself?',
      a: 'That is overload protection. When the hooks hit something they cannot get through, the motor stops, runs backwards to free it, then tries again. That lets the hooks bite somewhere else and protects the motor and the shafts.',
    },
    {
      q: 'What must never go into a shredder?',
      a: 'Lithium batteries and phones or tablets with a battery inside catch fire when they are punctured. Aerosol cans and gas canisters hold flammable gas under pressure and can explode when torn open. They have to come out first and go to a proper recycling point, and this simulator leaves them out too.',
    },
    {
      q: 'Is this the same as a paper shredder or a wood chipper?',
      a: 'No. A paper shredder cuts paper into strips with thin blades, and a wood chipper slices branches into chips with a fast spinning knife. A twin-shaft shredder turns slowly with a lot of force and tears big things apart between two shafts.',
    },
    {
      q: 'Does it work on a phone?',
      a: 'Yes. Any phone or computer browser with WebGL 2 can run it. Older phones, or phones in low power mode, may be slow or unable to show the 3D picture.',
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
