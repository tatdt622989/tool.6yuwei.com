import { defineTool } from '../types';

export default defineTool({
  slug: 'vacuum-chamber',
  name: 'Vacuum Chamber Simulator',
  seoTitle: 'Vacuum Chamber Simulator: What Happens to a Marshmallow?',
  description:
    'Put a marshmallow, hot coffee, a drone, a candle or 16 other things in a 3D vacuum chamber, pump out the air and see what happens. Free, no sign-up.',
  category: 'party',
  icon: 'FlaskConical',
  keywords: ['vacuum chamber simulator', 'vacuum chamber experiment', 'marshmallow in a vacuum', 'water boiling in a vacuum', 'chip bag in vacuum chamber', 'drone in a vacuum chamber', 'candle in a vacuum', 'feather and ball vacuum', 'egg in a bottle', 'bell jar experiment', 'what happens in a vacuum', 'physics simulator'],
  intro: 'Put it in, pump out the air, and see what it turns into.',
  howTo: [
    'Pick something to put under the glass.',
    'Press “Pump it out” to see the pressure and the matching altitude; press again to pause.',
    'Press “Let air in” when the pump is done; some things only get strange now.',
    'Turn on “Slow motion”, switch the camera or drag the picture for a better look.',
    'Choose “Versus” to see which of two things gets bigger.',
    'Use “Stop at” to halt at the air of Denali, Everest or a cruising airliner.',
    'Press “Dare a friend” for a picture and link that keep the answer hidden.',
  ],
  sections: [
    {
      heading: 'Why do things swell when the air is gone?',
      body: [
        'At sea level the air pushes on everything with about 14.7 pounds per square inch, and the gas inside marshmallows or chip bags pushes back just as hard.',
        'Pump the outside air away and the gas inside expands: at a steady temperature, half the pressure means twice the volume (Boyle’s law). A diamond has no gas and no liquid inside, so it stays the same.',
      ],
    },
    {
      heading: 'How can water boil and freeze without a stove or a freezer?',
      body: [
        'Lower pressure means a lower boiling point: 212°F at sea level’s 101 kPa, body temperature at about 62,000 ft (the Armstrong limit), and 72°F at around 2.6 kPa.',
        'Boiling takes heat, so the water cools itself as it boils and the rest turns to ice near 32°F. The real experiment takes several minutes; here it is sped up.',
      ],
    },
    {
      heading: 'How real are the numbers?',
      body: [
        'Altitude comes from the 1976 US Standard Atmosphere: about 31 kPa on top of Everest and 24 kPa at 34,800 ft, where airliners cruise. Real pressure changes with the weather.',
        'Gas expansion, boiling points and the fading bell follow physics formulas. When a bag bursts, how far a marshmallow stretches and when a drone drops or a candle goes out all vary, so those points are estimates.',
      ],
    },
  ],
  faq: [
    {
      q: 'What happens to a marshmallow in a vacuum chamber?',
      a: 'It swells to roughly two or three times its volume, then its bubbles tear and leak, so when the air comes back it shrivels to less than its original size.',
    },
    {
      q: 'Will a bag of chips explode on a plane?',
      a: 'Usually not. Cabins are pressurized to about 6,000 to 8,000 ft, so the bag puffs up but normally holds; this simulator uses the air outside the plane.',
    },
    {
      q: 'Do a feather and a steel ball really land together in a vacuum?',
      a: 'Yes. Falling speed does not depend on weight; a feather is slow only because of air drag.',
    },
    {
      q: 'Can I try this at home?',
      a: 'Do not pump the air out of an ordinary glass jar or bottle, because the air outside can make it implode. Use a purpose-built vacuum chamber with someone who knows how to run it.',
    },
    {
      q: 'Why can’t I hear anything?',
      a: 'Browsers only play sound after you tap or click something; also check the speaker button and your phone’s silent switch. With the alarm clock, going silent is the whole point.',
    },
  ],
  related: ['crush-simulator', 'earthquake-simulator', 'reaction-test'],
  priority: 40,
  updated: '2026-12-08',
});
