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
    'Pick something to freeze from the tiles below the picture.',
    'Press “Dip it in” and the basket lowers it into the flask. The display shows the time, the temperature at its center and how much of it has frozen.',
    'Press “Take it out” when you think it is cold enough. When the button starts to glow, it has frozen through and has nearly stopped boiling.',
    'Then pick one: hit it with the hammer, drop it from about 3 ft, or let it warm up. A short note explains why it broke or held.',
    'For a better look, turn on “Slow motion”, switch the camera with the button at the top left, or drag the picture.',
    'Choose “Versus” to freeze two things together and give them the same hammer blow or drop. Which one breaks?',
    'Press “Dare a friend” for a picture and link that keep the answer hidden.',
  ],
  sections: [
    {
      heading: 'Why does liquid nitrogen boil so hard?',
      body: [
        'Liquid nitrogen boils at −196°C (−321°F). Anything at room temperature is more than 200 degrees hotter, so the liquid touching it flashes into gas and the flask churns.',
        'At first a layer of nitrogen gas wraps the object and keeps the liquid off it, which actually slows the cooling. This is the Leidenfrost effect. Once the object is only a few dozen degrees warmer than the liquid, the gas layer collapses, the liquid touches the surface and the boiling suddenly gets wilder for a moment, then calms down as the object nears −196°C. The white fog is not nitrogen, which is invisible, but water vapor in the air condensing into tiny droplets.',
      ],
    },
    {
      heading: 'Why do frozen things shatter?',
      body: [
        'Fruit, vegetables and slime are mostly water, so frozen through they are lumps of ice, and ice that cold is very brittle. Rubber goes through its glass transition somewhere between about −50 and −70°C, below which it stops stretching and breaks like glass. That is why a frozen balloon, rubber ball or hose can shatter.',
        'Stainless steel is different: it stays tough at liquid nitrogen temperatures, which is why dewars are usually made of it. A superconductor below −181°C pins a magnet’s field in place, so it can float above the magnet. This is called flux pinning.',
      ],
    },
    {
      heading: 'How are the times and results worked out?',
      body: [
        'Each object has a rough size, shape and material (water content, density, heat conduction and heat capacity). The simulator works out layer by layer how heat flows out of it, including the extra heat that has to leave when water freezes. How fast the nitrogen takes heat away changes with the temperature difference, which is how the gas layer forms and breaks down.',
        'A hammer blow is about 15 joules, and a drop is a fall of about 1 meter (3 ft) onto a steel plate. Whether something breaks compares that energy with roughly what each thing can take once frozen. These are estimates: real objects differ in size, ripeness and temperature, and the times on screen are sped up. Everything runs in your browser and nothing is uploaded.',
      ],
    },
  ],
  faq: [
    {
      q: 'How long does it take to freeze a banana in liquid nitrogen?',
      a: 'The simulator estimates 7 to 8 minutes for a banana, more than 10 minutes for a tomato and well under a minute for rose petals and lettuce leaves. Thicker, wetter things take longer, so if you take one out too soon the middle is still soft.',
    },
    {
      q: 'Is it safe to eat snacks or ice cream made with liquid nitrogen?',
      a: 'Never eat or drink anything that is still smoking or may still hold liquid nitrogen. It turns into a large volume of gas inside the body and can freeze the mouth, throat and stomach; people have needed surgery after eating such snacks. In 2018 the US FDA advised people to avoid foods prepared with liquid nitrogen at the point of sale.',
    },
    {
      q: 'Can you touch liquid nitrogen?',
      a: 'No. Liquid nitrogen, and anything that has been in it, can cause severe cold burns within seconds, and a splash in the eyes is worse. Videos where someone seems fine do not mean you will be. Please do not copy them.',
    },
    {
      q: 'Can you keep liquid nitrogen in a closed bottle?',
      a: 'Never. One liter of liquid nitrogen becomes about 700 liters of gas. In a sealed bottle or container the pressure keeps rising until it bursts. Real dewars always have a vent for the gas to escape, which is why the flask in the simulator is open.',
    },
    {
      q: 'Can liquid nitrogen suffocate you?',
      a: 'Yes. The gas it gives off pushes the oxygen out of the air and has no smell, so in an elevator, a car or a small room it can make someone pass out without warning. Never keep or carry liquid nitrogen in a closed space or a car, and never pour it on people or animals.',
    },
    {
      q: 'Does it work on a phone?',
      a: 'Yes. Any phone or computer browser with WebGL 2 can run it. Older phones, or phones in low power mode, may run slowly or not show the 3D view.',
    },
    {
      q: 'Why is there no sound?',
      a: 'Browsers only allow sound after you tap the page or a button. Check that the speaker button at the top right is on and that your phone is not on silent.',
    },
  ],
  related: ['vacuum-chamber', 'crush-simulator', 'earthquake-simulator'],
  priority: 40,
  updated: '2026-12-09',
});
