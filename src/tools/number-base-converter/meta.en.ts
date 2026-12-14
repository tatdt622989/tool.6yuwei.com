import { defineTool } from '../types';

export default defineTool({
  slug: 'number-base-converter',
  name: 'Number Base Converter',
  seoTitle: 'Number Base Converter: Binary, Decimal, Hex and Octal Calculator',
  description:
    'Convert between binary, octal, decimal, hex and any base from 2 to 36 as you type. Free, exact for big numbers, and with a two’s complement view for 8 to 64 bits.',
  category: 'dev',
  icon: 'Binary',
  keywords: [
    'number base converter',
    'binary to decimal',
    'decimal to binary',
    'hex to decimal',
    'decimal to hex',
    'binary to hex',
    'hex to binary',
    'octal converter',
    'base converter',
    'binary converter',
    'hex converter',
    'twos complement calculator',
    'base 36 converter',
    'radix converter',
  ],
  intro:
    'Type a whole number in binary, octal, decimal, hex or any base from 2 to 36 and every other base updates instantly.',
  howTo: [
    'Type an integer into any field. Prefixes like 0x and 0b, minus signs and grouped digits are accepted.',
    'For other bases, pick one next to “Custom base (2–36)”.',
    'Use “Group digits” or “Uppercase letters” to change the display, then click “Copy”.',
    'Under “Two’s complement”, pick 8, 16, 32 or 64 bits to see the stored bits and the signed and unsigned values.',
  ],
  sections: [
    {
      heading: 'How base conversion works',
      body: [
        'Each digit is worth the base raised to the power of its position: binary 1101 is 1×8 + 1×4 + 0×2 + 1×1 = 13. To go the other way, divide by the base repeatedly and read the remainders from last to first.',
        'Every hex digit maps to exactly four bits, so 0xFF is 1111 1111, which is 255. Octal maps to three bits per digit.',
      ],
    },
    {
      heading: 'Where you meet binary, hex and octal',
      body: [
        'Hex appears in web colors (#FF5733 is red 255, green 87, blue 51), memory addresses and hash values; binary in bit flags and subnet masks. Octal survives mainly in Unix file permissions such as chmod 755, and base 36 in short IDs and URL shorteners.',
      ],
    },
    {
      heading: 'Two’s complement and signed integers',
      body: [
        'Negative integers are stored in two’s complement: invert every bit of the positive number and add 1, so in 8 bits -42 is 1101 0110 (0xD6). Read as unsigned, the same bits are 214.',
        'An n-bit signed integer ranges from -2^(n-1) to 2^(n-1) - 1: -128 to 127 for 8 bits and -2,147,483,648 to 2,147,483,647 for 32 bits. A value that doesn’t fit keeps only its lowest bits.',
      ],
    },
    {
      heading: 'Exact results for very large numbers',
      body: [
        'JavaScript numbers lose precision above 2^53 - 1 (9,007,199,254,740,991); here a 128-bit hash or a database ID with 20 digits converts exactly.',
      ],
    },
  ],
  faq: [
    {
      q: 'How do I convert binary to decimal?',
      a: 'Multiply each bit by its place value (1, 2, 4, 8, 16 and so on from the right) and add them up: 101101 is 32 + 8 + 4 + 1 = 45.',
    },
    {
      q: 'How do I convert decimal to hex?',
      a: 'Divide by 16 repeatedly and write the remainders backwards, using A–F for 10–15. 1000 ÷ 16 = 62 r 8, 62 ÷ 16 = 3 r 14 (E), 3 ÷ 16 = 0 r 3, so 1000 is 0x3E8.',
    },
    {
      q: 'Can I convert fractions or decimals like 0.5?',
      a: 'No, whole numbers only. Fractions often have no exact form in another base; 0.1 in binary repeats forever.',
    },
    {
      q: 'What does two’s complement mean for -1?',
      a: 'All ones: 0xFF in 8 bits, 0xFFFF in 16 bits and 0xFFFFFFFF in 32 bits, which read as unsigned are 255, 65,535 and 4,294,967,295.',
    },
  ],
  related: ['calculator', 'color-converter', 'base64', 'hash-generator', 'timestamp-converter'],
  priority: 55,
  updated: '2026-10-29',
});
