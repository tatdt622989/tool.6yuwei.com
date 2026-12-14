import { defineTool } from '../types';

export default defineTool({
  slug: 'calculator',
  name: 'Online Calculator',
  seoTitle: 'Online Calculator: Free Basic and Scientific Calculator',
  description:
    'Free online calculator with a basic mode for daily math and a scientific mode for sin, cos, tan, log, roots, powers and factorials. Keyboard input and history.',
  category: 'calc',
  icon: 'Calculator',
  keywords: [
    'calculator',
    'online calculator',
    'free calculator',
    'scientific calculator',
    'free online scientific calculator',
    'calculator online',
    'basic calculator',
    'simple calculator',
    'desktop calculator',
    'percent calculator',
    'trig calculator',
    'square root calculator',
    'exponent calculator',
    'factorial calculator',
    'log calculator',
    'calculator with history',
  ],
  intro: 'A full-size calculator with basic and scientific modes, keyboard input and a history of earlier answers.',
  howTo: [
    'Pick Basic for everyday arithmetic or Scientific for trig, logarithms, roots and powers.',
    'Tap the keys or type on your keyboard, then press = or Enter.',
    'Tap a calculation in the history to edit it again.',
  ],
  sections: [
    {
      heading: 'Order of operations',
      body: [
        'The calculator follows PEMDAS: parentheses, exponents, multiplication and division from left to right, then addition and subtraction from left to right. So 12 × (3 + 4) ÷ 2 is 42, and 2 + 3 × 4 is 14, not 20.',
        'A leading minus sign applies after the exponent: −3² is −9, while (−3)² is 9. When an expression looks ambiguous, such as 6 ÷ 2(1 + 2), add parentheses.',
      ],
    },
    {
      heading: 'How the percent key works',
      body: [
        'On its own, 50% is 0.5, and after a multiplication it takes a share: 80 × 15% gives 12. After a plus or minus it adds or removes a percentage of the first number: 200 + 15% gives 230, and 100 − 20% gives 80.',
        'To add a 20% tip to a $45.50 bill, enter 45.50 + 20% and get 54.6, or $54.60.',
      ],
    },
    {
      heading: 'Scientific mode',
      body: [
        'Scientific mode adds sin, cos and tan with their inverses, log, ln, square and cube roots, xʸ, eˣ, 10ˣ, factorial, absolute value, π, e and Ans. Choose DEG or RAD before using trig keys: sin(30) is 0.5 in degrees.',
        'Results are rounded to 12 significant digits, and very large or very small numbers switch to E notation (1.5E+20). $1,000 growing 5% a year for three years is 1000 × 1.05^3 = 1,157.63.',
      ],
    },
    {
      heading: 'Keyboard shortcuts',
      body: [
        'Type digits and + − * / ^ ( ) % !, press Enter or = to calculate, Backspace to delete one character and Esc to clear everything.',
      ],
    },
  ],
  faq: [
    {
      q: 'Is this calculator free?',
      a: 'Yes. It works in any modern browser on phones, tablets and computers.',
    },
    {
      q: 'Why does sin(30) not give 0.5?',
      a: 'The calculator is set to radians. Switch the angle unit to DEG and sin(30) returns 0.5.',
    },
    {
      q: 'Can I see my previous calculations?',
      a: 'Yes. Each expression and result goes into the history below the keypad; tap an entry to bring it back, or clear the history at any time.',
    },
  ],
  related: ['percentage-calculator', 'discount-calculator', 'unit-converter', 'compound-interest', 'bmi-calculator'],
  priority: 95,
  updated: '2026-10-29',
});
