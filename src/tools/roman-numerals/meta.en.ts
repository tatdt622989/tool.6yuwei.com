import { defineTool } from '../types';

export default defineTool({
  slug: 'roman-numerals',
  name: 'Roman Numeral Converter',
  seoTitle: 'Roman Numeral Converter – Numbers, Years and Dates',
  description:
    'Convert numbers to Roman numerals and back, from 1 to 3,999 or up to 3,999,999 with the bar. Also converts years and dates and checks if a numeral is valid.',
  category: 'convert',
  icon: 'Landmark',
  keywords: [
    'roman numeral converter',
    'roman numerals',
    'roman numerals converter',
    'number to roman numerals',
    'roman numerals to numbers',
    'roman numeral translator',
    'roman numerals chart',
    'roman numeral date converter',
    'year in roman numerals',
    '2026 in roman numerals',
    'roman numerals 1 to 100',
    'roman numeral for 4',
    'roman numeral tattoo date',
    'roman numerals with bar',
    'how to write roman numerals',
    'is iiii a roman numeral',
  ],
  intro: 'Type a number to get its Roman numeral, or type a Roman numeral to get the number.',
  howTo: [
    'Type a number or a Roman numeral; the other box converts as you type.',
    'Tick Allow numbers up to 3,999,999 for larger numbers with the bar (vinculum).',
    'Use Date to Roman numerals for birthdays, anniversaries and tattoo dates.',
  ],
  sections: [
    {
      heading: 'How Roman numerals work',
      body: [
        'Roman numerals use seven letters: I = 1, V = 5, X = 10, L = 50, C = 100, D = 500 and M = 1,000. Write from the largest value to the smallest and add them up.',
        'A smaller numeral placed before a larger one is subtracted, using only six pairs: IV = 4, IX = 9, XL = 40, XC = 90, CD = 400 and CM = 900.',
        'Convert place by place: 1994 is M + CM + XC + IV = MCMXCIV.',
      ],
    },
    {
      heading: 'Rules for valid Roman numerals',
      body: [
        'I, X, C and M can repeat up to three times in a row; V, L and D never repeat. Only I, X and C subtract, and only from the next two larger letters, so 99 is XCIX, not IC.',
      ],
    },
    {
      heading: 'Large numbers: the bar (vinculum)',
      body: [
        'Standard Roman numerals stop at 3,999 (MMMCMXCIX). A bar over a numeral multiplies it by 1,000: V̅ = 5,000, X̅ = 10,000, C̅ = 100,000 and M̅ = 1,000,000.',
        'So 4,000 is I̅V̅ and 3,999,999 is M̅M̅M̅C̅M̅X̅C̅I̅X̅CMXCIX.',
      ],
    },
    {
      heading: 'Years and dates',
      body: [
        '2000 is MM, 1999 is MCMXCIX and 1776 is MDCCLXXVI.',
        'For a date, convert the month, day and year separately: July 4, 1776 is VII.IV.MDCCLXXVI in US order. Most of the world writes the day first, so check the order before you engrave or tattoo a date.',
      ],
    },
  ],
  faq: [
    {
      q: 'What is 2026 in Roman numerals?',
      a: '2026 is MMXXVI: MM (2,000) + XX (20) + VI (6).',
    },
    {
      q: 'How do you write 4 in Roman numerals: IV or IIII?',
      a: 'The standard form is IV (5 − 1). IIII appears on many clock faces, but it isn’t used in standard writing.',
    },
    {
      q: 'Is there a Roman numeral for zero?',
      a: 'No. Medieval scholars wrote nulla, sometimes abbreviated N, when they needed one.',
    },
  ],
  related: ['fraction-calculator', 'gpa-calculator', 'password-generator', 'word-counter', 'exact-time'],
  priority: 60,
  updated: '2026-10-29',
});
