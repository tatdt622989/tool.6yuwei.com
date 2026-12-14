import { defineTool } from '../types';

export default defineTool({
  slug: 'fraction-calculator',
  name: 'Fraction Calculator',
  seoTitle: 'Fraction Calculator – Add, Subtract, Multiply, Divide with Steps',
  description:
    'Free fraction calculator with steps. Add, subtract, multiply and divide fractions and mixed numbers, simplify the answer, and convert decimals to fractions.',
  category: 'calc',
  icon: 'Divide',
  keywords: [
    'fraction calculator',
    'fraction calculator with steps',
    'mixed number calculator',
    'mixed fraction calculator',
    'adding fractions calculator',
    'subtracting fractions calculator',
    'multiplying fractions calculator',
    'dividing fractions calculator',
    'simplify fractions calculator',
    'decimal to fraction',
    'fraction to decimal',
    'improper fraction to mixed number',
    'repeating decimal to fraction',
    'how to add fractions with different denominators',
    'fraction simplifier',
  ],
  intro:
    'Type two fractions, mixed numbers or decimals and pick an operation to get the answer in lowest terms, as a mixed number and as a decimal, with every step written out.',
  howTo: [
    'Enter the first number as a fraction (3/4), a mixed number with a space (1 1/2), a whole number or a decimal.',
    'Pick +, −, × or ÷ and enter the second number.',
    'Use Decimal to fraction and fraction to decimal to convert a single number, including repeating decimals such as 0.(3).',
  ],
  sections: [
    {
      heading: 'How to add and subtract fractions',
      body: [
        'Rewrite both fractions over the least common denominator, then add or subtract the numerators and keep the denominator: 1/2 + 1/3 = 3/6 + 2/6 = 5/6.',
        'Convert mixed numbers to improper fractions first, 3 1/4 = (3 × 4 + 1)/4 = 13/4, so 3 1/4 − 1 5/8 = 26/8 − 13/8 = 13/8 = 1 5/8.',
      ],
    },
    {
      heading: 'How to multiply and divide fractions',
      body: [
        'To multiply, multiply the numerators and the denominators, then simplify: 2/3 × 9/10 = 18/30 = 3/5. You don’t need a common denominator.',
        'To divide, flip the second fraction and multiply: 2 1/2 ÷ 1/4 = 5/2 × 4/1 = 20/2 = 10. Dividing by zero is undefined.',
      ],
    },
    {
      heading: 'Simplifying fractions and mixed numbers',
      body: [
        'Divide the numerator and denominator by their greatest common factor (GCF): for 18/30 the GCF is 6, so 18/30 = 3/5.',
        'An improper fraction has a numerator larger than its denominator; to write it as a mixed number, divide: 13/8 is 1 with 5 left over, so 13/8 = 1 5/8.',
      ],
    },
    {
      heading: 'Converting decimals and fractions',
      body: [
        'Decimal to fraction: write the digits over a power of ten and simplify, 0.375 = 375/1000 = 3/8. Fraction to decimal: divide, 5/8 = 5 ÷ 8 = 0.625.',
        'Type a repeating decimal with the repeating part in parentheses, 0.1(6), or with three dots, 0.1666…; it equals 1/6.',
        'Common equivalents: 1/8 = 0.125, 1/4 = 0.25, 3/8 = 0.375, 1/2 = 0.5, 5/8 = 0.625, 3/4 = 0.75, 7/8 = 0.875, 1/3 ≈ 0.333 and 2/3 ≈ 0.667.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I enter a mixed number?',
      a: 'Type the whole number, a space and the fraction: 2 3/4. For a negative mixed number, put the minus sign in front: -2 3/4.',
    },
    {
      q: 'What is 0.333… as a fraction?',
      a: 'It is exactly 1/3. Any single digit repeating forever is that digit over 9: 0.777… = 7/9.',
    },
    {
      q: 'Can I use decimals in the fraction calculator?',
      a: 'Yes. Decimals are converted to exact fractions first, so 0.5 + 1/3 gives exactly 5/6, with no rounding error.',
    },
  ],
  related: ['tip-calculator', 'sales-tax-calculator', 'gpa-calculator', 'roman-numerals', 'bmi-calculator'],
  priority: 70,
  updated: '2026-10-29',
});
