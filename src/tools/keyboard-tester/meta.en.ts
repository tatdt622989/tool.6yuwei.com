import { defineTool } from '../types';

export default defineTool({
  slug: 'keyboard-tester',
  name: 'Keyboard Tester',
  seoTitle: 'Keyboard Tester: Test Every Key and N-Key Rollover Online',
  description:
    'Free online keyboard tester with a full US layout. Press keys to find dead or stuck keys, check ghosting and n-key rollover, and see event.key and event.code.',
  category: 'test',
  icon: 'Command',
  keywords: [
    'keyboard tester',
    'keyboard test',
    'key tester',
    'online keyboard tester',
    'keyboard checker',
    'test keyboard keys',
    'keyboard ghosting test',
    'n key rollover test',
    'nkro test',
    'laptop keyboard test',
    'mechanical keyboard tester',
    'keyboard not working test',
    'keycode checker',
  ],
  intro:
    'Press any key to see it light up on a full-size US keyboard and find keys that don’t register, keys that stick, and how many keys your keyboard can detect at once.',
  howTo: [
    'Click the keyboard diagram first.',
    'Press each key once. Keys turn orange while held and green once tested.',
    'Hold several keys together to see “Max at once”.',
    'Untick “Show numpad” for a laptop or tenkeyless keyboard.',
  ],
  sections: [
    {
      heading: 'How to find a dead or sticky key',
      body: [
        'A key that never turns green is not reaching the computer. Try it in another app and on another computer: if it fails everywhere, it is the hardware; if it fails on one computer only, check drivers, remapping software such as PowerToys Keyboard Manager or Karabiner-Elements, or Filter Keys.',
        'A key that stays orange after you let go is sticking. Chatter, where one press types twice, shows up as the “Key presses” counter jumping by two.',
      ],
    },
    {
      heading: 'Ghosting, key blocking and n-key rollover',
      body: [
        'Cheap and laptop keyboards share electrical lines between keys, so some combinations of three or more keys can’t all be detected; a blocked key simply doesn’t light up.',
        'Standard USB boot protocol reports 6 keys plus modifiers (6KRO). N-key rollover (NKRO) means every key can be held together.',
      ],
    },
    {
      heading: 'event.key, event.code and keyCode explained',
      body: [
        'event.key is the character or action the key produces with your layout and modifiers, such as “a”, “A” or “Enter”. event.code is the physical key position, such as KeyA, and stays the same on AZERTY or Dvorak. keyCode is the older numeric code many legacy scripts still read.',
      ],
    },
    {
      heading: 'Keys that a browser can’t see',
      body: [
        'Fn and many brightness, volume and media keys are handled by the keyboard or the operating system, so they won’t appear even on a working keyboard.',
        'Ctrl and Command shortcuts still reach the browser, so you can always switch tabs or close the page.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I test n-key rollover?',
      a: 'Hold down as many keys as you can, such as A, S, D, F and J, K, L, ;. Above 6 in “Max at once” means NKRO is active; some keyboards need a key combination or USB setting to switch it on.',
    },
    {
      q: 'Does this work with Mac keyboards?',
      a: 'Yes. Modifier keys show as Control, Option and Cmd, and Delete and Return replace Backspace and Enter.',
    },
    {
      q: 'Can I test a laptop keyboard?',
      a: 'Yes. Keys that need Fn, like Home or Page Up on compact laptops, light up as long as the laptop sends the standard key code.',
    },
    {
      q: 'Why does my keyboard type the wrong characters?',
      a: 'If event.code is right but event.key is wrong, the hardware is fine and the system is using another layout, such as UK instead of US. Change it under Settings > Time & language > Language & region on Windows, or System Settings > Keyboard > Input Sources on a Mac.',
    },
  ],
  related: ['typing-test', 'cps-test', 'screen-test', 'reaction-test'],
  priority: 70,
  updated: '2026-10-29',
});
