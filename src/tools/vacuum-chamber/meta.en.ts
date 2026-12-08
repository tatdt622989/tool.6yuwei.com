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
    'Pick something to put under the glass from the tiles below the picture.',
    'Press “Pump it out”. The display shows the pressure and how high up the air is that thin. Press again to pause.',
    'When the pump is done, press “Let air in”. Some things only get strange now, and a short note tells you why.',
    'For a better look, turn on “Slow motion”, switch the camera with the button at the top left, or drag the picture.',
    'Choose “Versus” to put two things in together and see which one gets bigger.',
    'Use “Stop at” to halt at the air of Denali, Everest or a cruising airliner.',
    'Press “Dare a friend” for a picture and link that keep the answer hidden.',
  ],
  sections: [
    {
      heading: 'Why do things swell when the air is gone?',
      body: [
        'At sea level the air pushes on everything with about 14.7 pounds per square inch. Marshmallows, shaving foam and chip bags have gas inside that pushes back just as hard, so you never notice.',
        'Pump the outside air away and only the inside push is left, so the gas expands. At a steady temperature, half the pressure means twice the volume. That is Boyle’s law. A diamond has no gas and no liquid inside, so it looks the same from start to finish.',
      ],
    },
    {
      heading: 'How can water boil and freeze without a stove or a freezer?',
      body: [
        'Water boils at 212°F only because the air at sea level presses on it with 101 kPa. Lower the pressure and the boiling point drops. At about 62,000 ft, called the Armstrong limit, water boils at body temperature. At around 2.6 kPa it boils at 72°F.',
        'Boiling takes heat, and with no stove the water takes it from itself, so it gets colder as it boils. Near 32°F the rest turns to ice. The real experiment takes several minutes; here it is sped up.',
      ],
    },
    {
      heading: 'How real are the numbers?',
      body: [
        'Altitude comes from the 1976 US Standard Atmosphere: about 31 kPa on top of Everest and 24 kPa at 34,800 ft, where airliners cruise. Real pressure changes with the weather.',
        'Gas expansion, boiling points and the fading bell follow physics formulas. When a bag bursts, how far a marshmallow stretches and how thin the air gets before a drone drops or a candle goes out all vary, so those points are estimates. Everything runs in your browser and nothing is uploaded.',
      ],
    },
  ],
  faq: [
    {
      q: 'What happens to a marshmallow in a vacuum chamber?',
      a: 'It swells to roughly two or three times its volume as its air bubbles expand. Then the bubbles tear and leak, and when the air comes back the marshmallow shrivels to less than its original size.',
    },
    {
      q: 'Will a bag of chips explode on a plane?',
      a: 'Usually not. Airliner cabins are pressurized to about 6,000 to 8,000 ft, so the bag puffs up but normally holds. This simulator exposes the bag to the air outside the plane.',
    },
    {
      q: 'Do a feather and a steel ball really land together in a vacuum?',
      a: 'Yes. How fast something falls does not depend on its weight. A feather is slow only because air drag matters so much to it. In 1971 an Apollo 15 astronaut dropped a hammer and a feather on the Moon, and they landed together.',
    },
    {
      q: 'Can I try this at home?',
      a: 'Do not pump the air out of an ordinary glass jar or bottle, because the air outside can make it implode. Use a purpose-built vacuum chamber with someone who knows how to run it.',
    },
    {
      q: 'Why can’t I hear anything?',
      a: 'Browsers only play sound after you tap or click something. Check the speaker button at the top right and your phone’s silent switch. If you picked the alarm clock, going silent is the whole point.',
    },
  ],
  related: ['crush-simulator', 'earthquake-simulator', 'reaction-test'],
  priority: 40,
  updated: '2026-12-08',
});
