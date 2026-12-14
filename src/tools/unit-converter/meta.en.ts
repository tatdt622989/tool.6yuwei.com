import { defineTool } from '../types';

export default defineTool({
  slug: 'unit-converter',
  name: 'Unit Converter',
  seoTitle: 'Unit Converter: Feet to Meters, Pounds to kg, °F to °C and More',
  description:
    'Unit converter for length, weight, temperature, area, volume, speed and data. Convert inches to cm, lbs to kg, Fahrenheit to Celsius and cups to mL instantly.',
  category: 'convert',
  icon: 'Ruler',
  keywords: [
    'unit converter',
    'measurement converter',
    'metric conversion calculator',
    'inches to cm',
    'cm to inches',
    'feet to meters',
    'lbs to kg',
    'kg to lbs',
    'fahrenheit to celsius',
    'celsius to fahrenheit',
    'cups to ml',
    'gallons to liters',
    'square feet to square meters',
    'mph to km/h',
    'gb vs gib',
  ],
  intro: 'Convert between US customary and metric units in one place: length, weight, temperature, area, volume, speed and data.',
  howTo: [
    'Pick a conversion type at the top, such as Length, Weight or Temperature.',
    'Type a number in Value and choose the unit you are converting from.',
    'Choose the unit you want under Result; the swap button flips the two units.',
  ],
  sections: [
    {
      heading: 'US customary vs. metric at a glance',
      body: [
        'The anchors are exact by definition: 1 inch = 2.54 cm, 1 foot = 30.48 cm, 1 mile = 1.609344 km, and 1 pound = 0.45359237 kg.',
        'A height of 5 ft 10 in (70 inches) is 177.8 cm, and a speed limit of 65 mph is roughly 104.6 km/h.',
      ],
    },
    {
      heading: 'Kitchen and liquid measurements',
      body: [
        '1 US cup = 8 fluid ounces ≈ 236.6 mL, 1 tablespoon = 3 teaspoons ≈ 14.8 mL, and 4 quarts = 1 gallon (≈ 3.785 L).',
        'A cup of flour or sugar weighs a different amount depending on the ingredient, so a volume converter can give you mL, not grams.',
      ],
    },
    {
      heading: 'Fahrenheit, Celsius and Kelvin',
      body: [
        '°C = (°F − 32) × 5/9 and °F = °C × 9/5 + 32: 37 °C = 98.6 °F, and an oven at 350 °F is about 177 °C. Kelvin starts at absolute zero (−273.15 °C).',
      ],
    },
    {
      heading: 'Why a 1 TB drive shows 931 GB',
      body: [
        'Drive makers count 1 GB as 1,000,000,000 bytes, while Windows counts in binary units (1 GiB = 1,073,741,824 bytes) but still labels them GB, so a 1 TB drive shows about 931.3 GB and nothing is missing.',
        'Internet speeds are quoted in bits: a 500 Mbps connection moves at most 62.5 MB per second, because 1 byte = 8 bits.',
      ],
    },
  ],
  faq: [
    {
      q: 'How many centimeters are in an inch?',
      a: 'Exactly 2.54 cm, so a 27-inch monitor measures about 68.6 cm diagonally.',
    },
    {
      q: 'How do I convert pounds to kilograms?',
      a: 'Multiply pounds by 0.45359237, or divide by about 2.2046; 150 lb ≈ 68.04 kg.',
    },
    {
      q: 'What is 100 °F in Celsius?',
      a: '(100 − 32) × 5/9 ≈ 37.8 °C.',
    },
    {
      q: 'How many mL are in a cup?',
      a: 'A US cup is about 236.6 mL. A metric cup used in Australia and elsewhere is 250 mL, and a Japanese cup is 200 mL.',
    },
    {
      q: 'How many square feet are in an acre?',
      a: 'One acre is 43,560 sq ft, about 4,046.9 m² or 0.405 hectares.',
    },
    {
      q: 'Are the ton and gallon US or UK units?',
      a: 'Ton means the US short ton (2,000 lb) and gallon the US gallon (about 3.785 L). The metric ton (1,000 kg) and the imperial UK gallon (about 4.546 L) are listed separately.',
    },
  ],
  related: ['bmi-calculator', 'percentage-calculator', 'calculator', 'exchange-rate'],
  priority: 60,
  updated: '2026-10-29',
});
