import { defineTool } from '../types';

export default defineTool({
  slug: 'liquid-nitrogen',
  name: 'Liquid Nitrogen Simulator',
  seoTitle: 'Liquid Nitrogen Simulator: Freeze It, Then Smash It',
  description:
    'Dip a rose, a banana, a balloon, a tomato, a superconductor or 9 other things in 3D liquid nitrogen at −196°C, then hammer it, drop it or let it thaw. Free, no sign-up.',
  category: 'party',
  icon: 'ThermometerSnowflake',
  keywords: ['liquid nitrogen simulator', 'liquid nitrogen experiment', 'what happens if you put a banana in liquid nitrogen', 'liquid nitrogen vs', 'rose in liquid nitrogen', 'balloon in liquid nitrogen', 'tomato in liquid nitrogen', 'egg in liquid nitrogen', 'rubber ball liquid nitrogen', 'superconductor levitation', 'Leidenfrost effect', 'frozen banana hammer', 'physics simulator'],
  intro: 'Dip it in, take it out, and hit it.',
  howTo: [
    'Pick something and press “Dip it in”.',
    'When the button starts to glow, it has frozen through. Press “Take it out”.',
    'Pick one: hit it with the hammer, drop it from about 3 ft, or let it warm up.',
    'Choose “Versus” to freeze two things together and see which one breaks.',
    'Press “Dare a friend” for a picture and link that keep the answer hidden.',
  ],
  sections: [
    {
      heading: 'Why does liquid nitrogen boil so hard?',
      body: [
        'Liquid nitrogen boils at −196°C (−321°F), so anything at room temperature makes the liquid touching it flash into gas.',
        'At first a layer of nitrogen gas wraps the object and slows the cooling: the Leidenfrost effect. When the layer collapses the boiling suddenly gets wilder, then calms as the object nears −196°C. The white fog is not nitrogen but water vapor in the air condensing into tiny droplets.',
      ],
    },
    {
      heading: 'Why do frozen things shatter?',
      body: [
        'Fruit, vegetables and slime are mostly water, so frozen through they become very brittle ice. Rubber goes through its glass transition at about −50 to −70°C and then breaks like glass, which is why a frozen balloon or rubber ball can shatter.',
        'Stainless steel stays tough at liquid nitrogen temperatures. A superconductor below −181°C pins a magnet’s field in place, so it can float above the magnet (flux pinning).',
      ],
    },
    {
      heading: 'Times and results are estimates',
      body: [
        'A hammer blow is about 15 joules, and a drop is a fall of about 1 meter (3 ft) onto a steel plate. Real objects differ in size, ripeness and temperature, and the times on screen are sped up.',
      ],
    },
  ],
  faq: [
    {
      q: 'How long does it take to freeze a banana in liquid nitrogen?',
      a: 'The simulator estimates 7 to 8 minutes for a banana, more than 10 minutes for a tomato and well under a minute for rose petals and lettuce leaves.',
    },
    {
      q: 'Is it safe to eat snacks or ice cream made with liquid nitrogen?',
      a: 'Never eat or drink anything that is still smoking: liquid nitrogen turns into a large volume of gas inside the body and can freeze the mouth, throat and stomach, and people have needed surgery. In 2018 the US FDA advised people to avoid foods prepared with liquid nitrogen at the point of sale.',
    },
    {
      q: 'Can you touch liquid nitrogen?',
      a: 'No. Liquid nitrogen, and anything that has been in it, can cause severe cold burns within seconds, and a splash in the eyes is worse. Please do not copy online videos.',
    },
    {
      q: 'Can you keep liquid nitrogen in a closed bottle?',
      a: 'Never. One liter of liquid nitrogen becomes about 700 liters of gas, and a sealed container keeps building pressure until it bursts.',
    },
    {
      q: 'Can liquid nitrogen suffocate you?',
      a: 'Yes. The gas pushes the oxygen out of the air and has no smell, so in an elevator, a car or a small room it can make someone pass out without warning. Never keep it in a closed space or a car, and never pour it on people or animals.',
    },
    {
      q: 'Does it work on a phone?',
      a: 'Yes. Older phones, or phones in low power mode, may run slowly or not show the 3D view.',
    },
    {
      q: 'Why is there no sound?',
      a: 'Tap the page or a button first. Also check that the speaker button at the top right is on and your phone is not on silent.',
    },
  ],
  related: ['vacuum-chamber', 'crush-simulator', 'earthquake-simulator'],
  priority: 40,
  updated: '2026-12-09',
});
