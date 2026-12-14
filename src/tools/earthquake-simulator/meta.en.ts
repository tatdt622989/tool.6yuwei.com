import { defineTool } from '../types';

export default defineTool({
  slug: 'earthquake-simulator',
  name: 'Earthquake Simulator',
  seoTitle: 'Earthquake Simulator: Brace the Building and Shake It',
  description:
    'Free 3D earthquake simulator game. Brace a shop, a bridge or a skinny tower on a $600 budget, shake it slow and fast, and see what breaks first. No sign-up.',
  category: 'party',
  icon: 'Building2',
  keywords: ['earthquake simulator', 'earthquake simulator game', 'earthquake building simulator', 'earthquake simulator house', 'shake table', 'earthquake proof building game', 'cross bracing', 'base isolation', 'tuned mass damper', 'soft story building', 'bridge earthquake', 'physics simulator'],
  intro: 'Add the steel yourself and see how hard a quake it can take.',
  howTo: [
    'Pick a building and press “Slow” or “Fast” to see how it falls as it is.',
    'After a fall, press “Fix it” and the bar that broke first blinks.',
    'Tap two dots (or drag from one to the other) to add a steel bar; tap a bar to remove it.',
    'Short bars cost $100, diagonals $140 and long ones $220; slide pads and a big hanging ball are for sale too. Every building has a $600 budget.',
    'The same design has to stand level 6 in both quakes; the redder a bar, the harder it is working.',
    'Once it stands, press “Dare a friend” to see whether they can do it for less.',
  ],
  sections: [
    {
      heading: 'Why does one building fear slow shaking and another fast?',
      body: [
        'Every building has a speed at which it likes to sway. When the ground moves at that same speed, each push adds to the last one; that is called resonance.',
        'Short stiff buildings sway quickly and tall flexible ones slowly; a building of about ten stories takes roughly one second to sway over and back. So in the same earthquake one building can swing wildly while its neighbor hardly moves.',
      ],
    },
    {
      heading: 'What do the braces, the pads and the ball do?',
      body: [
        'A square frame is easy to push over sideways; a diagonal turns it into triangles, which hold their shape. A shop with fewer columns downstairs gathers all the force on that floor, which engineers call a soft story.',
        'The pads work like base isolation, so the building does not have to follow every jerk of the ground. The ball is a tuned mass damper that swings a little behind the building and pulls it back; the one inside Taipei 101 weighs 660 metric tons and mainly calms the sway from strong wind.',
      ],
    },
    {
      heading: 'What do levels 1 to 6 mean?',
      body: [
        'They roughly follow the top six steps of the Japanese intensity scale: 4, 5 Lower, 5 Upper, 6 Lower, 6 Upper and 7. Intensity is how hard the ground shakes in one place; magnitude is the size of the earthquake itself.',
        'Each level lasts about 2.4 seconds. The shaking was made for this game and is not a recording of a real earthquake.',
      ],
    },
  ],
  faq: [
    {
      q: 'Can this tell me whether my house is earthquake safe?',
      a: 'No, it is a simplified game. For a real building, ask a licensed structural engineer, and check whether your city or state helps pay for retrofits.',
    },
    {
      q: 'Why did my building fall in the fast quake after I added braces?',
      a: 'Bracing makes the building stiffer, so it sways faster and meets the fast quake head on; move a brace or let every floor share the load. That is a result of the game, not a reason to skip bracing a real building.',
    },
    {
      q: 'Do I get money back for removing a column?',
      a: 'No, only what you add counts. Removing a bar the building came with is free, and so is putting it back.',
    },
    {
      q: 'Will my friend see my design?',
      a: 'Not at first, only what you spent. They can look once theirs stands, or after a fall once they have had four tries.',
    },
    {
      q: 'What should I do in a real earthquake?',
      a: 'Drop, Cover, and Hold On: get down, get under a sturdy table or protect your head and neck with your arms, and hold on until the shaking stops. Do not run outside and do not use elevators.',
    },
  ],
  related: ['vacuum-chamber', 'reaction-test', 'spin-wheel'],
  priority: 40,
  updated: '2026-12-08',
});
